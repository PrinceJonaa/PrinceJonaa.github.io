import {readFile,writeFile} from 'node:fs/promises';
const {commit,version,sourceRef}=JSON.parse(await readFile('rhythmcut/release.json','utf8'));
if(sourceRef!=='main'||!/^[a-f0-9]{40}$/.test(commit)||!/^[0-9]+\.[0-9]+\.[0-9]+(?:[-+][A-Za-z0-9.-]+)?$/.test(version))throw Error('Invalid download identity');
const tag=encodeURIComponent('web-v'+version+'-'+commit);
const base='https://github.com/PrinceJonaa/PrinceJonaa.github.io/releases/download/'+tag+'/';
const name='rhythmcut-web-'+version+'-'+commit+'.zip';
await writeFile('rhythmcut/download.html', `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Download RhythmCut</title><link rel="stylesheet" href="/assets/universe.css"><link rel="canonical" href="https://princejona.me/rhythmcut/download.html"></head>
<body><main class="shell" style="max-width:48rem;padding:3rem 1rem"><nav aria-label="Breadcrumb"><a href="/apps/">Applications</a> / <a href="/rhythmcut/">RhythmCut</a></nav><section class="section"><h1>Download RhythmCut</h1><p>Web build ${version} · <code>${commit.slice(0,12)}</code></p><p>Self-host the browser application at /rhythmcut/ on HTTPS or localhost. Optional server features may require the hosted API. Keep a backup of your projects and original media.</p><p><a class="btn" href="${base+encodeURIComponent(name)}">Download web ZIP</a> <a class="btn" href="${base}SHA256SUMS.txt">SHA-256 checksums</a> <a class="btn" href="${base}release.json">Release metadata</a></p><p><a href="/rhythmcut/">Open online editor</a></p></section></main></body></html>
`);
