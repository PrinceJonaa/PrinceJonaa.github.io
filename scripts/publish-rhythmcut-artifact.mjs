import { mkdtemp, readFile, writeFile, stat, rm, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { createWriteStream } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { Readable } from 'node:stream';
import { spawnSync } from 'node:child_process';

const origin = 'https://rhythmcut.vercel.app/rhythmcut/';
const root = resolve('.');
const temp = await mkdtemp(join(tmpdir(), 'rhythmcut-pages-'));
const expectedSha = /^[a-f0-9]{40}$/;
const request = async name => {
  const response = await fetch(origin + name, { headers: { 'Cache-Control': 'no-cache' } });
  if (!response.ok) throw new Error(name + ': upstream HTTP ' + response.status);
  return response;
};

const extractPython = [
  'import pathlib, shutil, sys, tarfile',
  'archive, destination = sys.argv[1:]',
  'root=pathlib.Path(destination).resolve()',
  'seen=set()',
  'total=0',
  'with tarfile.open(archive, "r:gz") as tar:',
  '  members=tar.getmembers()',
  '  if not 10 <= len(members) <= 20000: raise RuntimeError("Unexpected release member count")',
  '  for member in members:',
  '    parts=pathlib.PurePosixPath(member.name).parts',
  '    if member.name.startswith("/") or ".." in parts or not (member.isfile() or member.isdir()): raise RuntimeError("Unsafe release member")',
  '    if any(part in {".git", ".env", "node_modules"} or part.startswith(".env.") for part in parts): raise RuntimeError("Private build material is forbidden")',
  '    target=(root / member.name).resolve()',
  '    if not target.is_relative_to(root): raise RuntimeError("Archive path escapes staging")',
  '    if member.isfile():',
  '      if member.name in seen: raise RuntimeError("Duplicate path in release")',
  '      seen.add(member.name)',
  '      total+=member.size',
  '      if total > 900000000: raise RuntimeError("Expanded archive too large")',
  '  for member in members:',
  '    target=(root / member.name).resolve()',
  '    if member.isdir(): target.mkdir(parents=True,exist_ok=True)',
  '    else:',
  '      target.parent.mkdir(parents=True,exist_ok=True)',
  '      with tar.extractfile(member) as src, target.open("wb") as out: shutil.copyfileobj(src,out)',
  'print("Safe release archive extracted:", len(seen), "files", total, "bytes")'
].join('\n');

const jsonResponse = async name => (await request(name)).json();
try {
  const [release, info] = await Promise.all([jsonResponse('release.json'), jsonResponse('release-info.json')]);
  if (!expectedSha.test(release.commit || '') || release.sourceRef !== 'main' || release.path !== '/rhythmcut/') {
    throw new Error('Production release is not pinned to an approved main source SHA');
  }
  if (release.app !== 'RhythmCut' || info.app !== release.app || info.path !== release.path || info.kind !== 'static-browser-build' ||
      info.commit !== release.commit || info.version !== release.version || info.sourceRef !== 'main' || info.manifest !== 'release.json') {
    throw new Error('Published artifact identity disagrees with the production release');
  }
  const stage = join(temp, 'dist');
  await mkdir(stage);
  let bytes = 0;
  // Transitional fallback for the one deployed pre-0.6 release only.
  if (release.commit === '281d4dd4c071ceda187acfe22f72ce6097ee09c0' && release.version === '0.5.2') {
  const archive = join(temp, 'release.tar.gz');
  const response = await request('rhythmcut-release.tar.gz');
  const contentLength = Number(response.headers.get('content-length') || 0);
  if (contentLength > 120000000) throw new Error('Public release archive too large');
  if (!response.body) throw new Error('Release archive has no response body');
  await pipeline(Readable.fromWeb(response.body), createWriteStream(archive));
  bytes = (await stat(archive)).size;
  if (bytes < 50000 || bytes > 120000000) throw new Error('Unexpected archive size: ' + bytes);
  const extracted = spawnSync('python3', ['-c', extractPython, archive, stage], { encoding: 'utf8' });
  if (extracted.status !== 0) throw new Error('Unsafe/invalid release archive: ' + extracted.stderr);
  console.log(extracted.stdout.trim());
  } else {
    const manifest = await jsonResponse('release-files.json');
    if (manifest.commit !== release.commit || manifest.version !== release.version ||
        !Array.isArray(manifest.files) || manifest.files.length < 10 || manifest.files.length > 20000) {
      throw new Error('Invalid browser asset inventory');
    }
    const seen = new Set();
    for (const file of manifest.files) {
      const parts = typeof file.path === 'string' ? file.path.split('/') : [];
      if (!parts.length || parts.some(part => !part || part === '.' || part === '..' ||
          part === '.git' || part === 'node_modules' || part.startsWith('.env') ||
          /[\\\x00-\x1f\x7f]/.test(part)) ||
          /\.(?:zip|tar|tar\.gz|tgz)$/i.test(file.path) || file.path === 'release-files.json' ||
          seen.has(file.path) || !Number.isSafeInteger(file.bytes) || file.bytes < 0 ||
          file.bytes > 150000000 || !/^[a-f0-9]{64}$/.test(file.sha256)) {
        throw new Error('Unsafe browser asset inventory entry');
      }
      seen.add(file.path);
      bytes += file.bytes;
      if (bytes > 900000000) throw new Error('Browser asset inventory too large');
    }
    if (!seen.has('index.html') || !seen.has('release.json') || !seen.has('release-info.json')) {
      throw new Error('Browser asset inventory is incomplete');
    }
    // Bounded batches, with exact byte counts and digests before staging.
    for (let i = 0; i < manifest.files.length; i += 4) {
      await Promise.all(manifest.files.slice(i, i + 4).map(async file => {
        const path = file.path.split('/').map(encodeURIComponent).join('/');
        const url = new URL('/' + path, origin);
        const response = await fetch(url, { cache: 'no-store', redirect: 'error' });
        if (!response.ok || !response.body) throw new Error('Failed browser asset: ' + file.path);
        const target = join(stage, file.path);
        await mkdir(resolve(target, '..'), { recursive: true });
        let received = 0;
        const hash = createHash('sha256');
        await pipeline(Readable.fromWeb(response.body), async function* (source) {
          for await (const chunk of source) {
            received += chunk.length;
            if (received > file.bytes) throw new Error('Browser asset exceeded expected size: ' + file.path);
            hash.update(chunk);
            yield chunk;
          }
        }, createWriteStream(target));
        if (received !== file.bytes || hash.digest('hex') !== file.sha256) {
          throw new Error('Browser asset digest mismatch: ' + file.path);
        }
      }));
    }
    console.log('Verified individual browser assets:', seen.size, 'files', bytes, 'bytes');
  }
  const built = JSON.parse(await readFile(join(stage, 'release.json'), 'utf8'));
  const packaged = JSON.parse(await readFile(join(stage, 'release-info.json'), 'utf8'));
  if (built.app !== 'RhythmCut' || built.path !== '/rhythmcut/' || packaged.app !== built.app || packaged.path !== built.path || packaged.kind !== 'static-browser-build' ||
      built.commit !== release.commit || built.version !== release.version || built.sourceRef !== 'main' ||
      packaged.commit !== built.commit || packaged.version !== built.version) {
    throw new Error('Downloaded files do not match verified public release manifest');
  }
  for (const asset of ['index.html', 'coi-serviceworker.js', 'site.webmanifest',
    'fonts/BarlowCondensed-SemiBold.ttf', 'vision/wasm/vision_wasm_module_internal.wasm',
    'onnx/ort-wasm-simd-threaded.wasm', 'rust/rhythmcut_audio.wasm']) {
    if ((await stat(join(stage, asset))).size === 0) throw new Error('Missing release asset: ' + asset);
  }
  const shell = '<script type="module" src="/assets/app-return.js"></script>';
  const canonical = '<link rel="canonical" href="https://princejona.me/rhythmcut/" />';
  let html = await readFile(join(stage, 'index.html'), 'utf8');
  const originalHtml = html;
  // Pages is the public canonical host; upstream Vercel artifacts must not
  // silently remove this tag when the next verified release is published.
  if (!html.includes(canonical)) {
    const existing = /<link\s+rel=["']canonical["'][^>]*>/i;
    if (existing.test(html)) html = html.replace(existing, canonical);
    else {
      if (!html.includes('</head>')) throw new Error('Upstream app HTML is missing head close');
      html = html.replace('</head>', '  ' + canonical + '\n</head>');
    }
  }
  if (!html.includes(shell)) {
    if (!html.includes('</body>')) throw new Error('Upstream app HTML is missing body close');
    html = html.replace('</body>', shell + '</body>');
  }
  if (html !== originalHtml) await writeFile(join(stage, 'index.html'), html);
  if (!html.includes('/rhythmcut/assets/')) throw new Error('Incorrect public asset prefix');
  if ((await stat('assets/app-return.js')).size === 0) throw new Error('Website return shell missing');
  const copy = spawnSync('rsync', ['-a', '--delete', '--exclude=rhythmcut-release.tar.gz', stage + '/', 'rhythmcut/'], { stdio: 'inherit' });
  if (copy.status !== 0) throw new Error('Refusing to publish after failed staged copy');

  const file = 'assets/registry.js';
  const registry = await readFile(file, 'utf8');
  const match = /rhythmcut:\{[^}]*\}/.exec(registry);
  if (!match) throw new Error('RhythmCut public evidence record was not found');
  let entry = match[0];
  const patchField = (key, value) => {
    const pattern = new RegExp('\\b' + key + ":'[^']*'");
    if (!pattern.test(entry)) throw new Error('Missing registry field: ' + key);
    entry = entry.replace(pattern, key + ":'" + String(value).replaceAll("'", '') + "'");
  };
  patchField('sourceCommit', release.commit);
  patchField('builtArtifactCommit', release.commit);
  // A source commit is not a verified Pages deployment identifier.
  entry = entry.replace(/servedDeploymentId:(?:'[^']*'|null)/, 'servedDeploymentId:null');
  patchField('releaseVersion', release.version);
  patchField('builtAt', built.builtAt || '');
  patchField('lastKnownIssue', 'Pages publication awaiting independent live acceptance; physical iPhone performance is not certified.');
  entry = entry.replace('deploymentVerifiedAt:reviewedAt', 'deploymentVerifiedAt:null');
  await writeFile(file, registry.replace(match[0], entry));
  console.log('Staged verified production RhythmCut', release.version, release.commit, bytes + '-byte verified publication');
} finally {
  await rm(temp, { recursive: true, force: true });
}
