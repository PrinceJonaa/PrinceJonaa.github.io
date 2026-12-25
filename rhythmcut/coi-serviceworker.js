const VERSION='a51b2499b54ed1bc';
const PRECACHE=["/rhythmcut/","/rhythmcut/index.html","/rhythmcut/site.webmanifest","/rhythmcut/app-icon.svg","/rhythmcut/app-icon-192.png","/rhythmcut/app-icon-512.png","/rhythmcut/assets/EditTakeScreen-CJ1_zROS.js","/rhythmcut/assets/PostScreen-C8oI1Z9l.js","/rhythmcut/assets/ProgressBar-C-W2R5YF.js","/rhythmcut/assets/Recorder-CW7RZu9F.js","/rhythmcut/assets/SafeAreaOverlay-BzEW8k20.js","/rhythmcut/assets/SmartPlayer-UJPTV0jF.js","/rhythmcut/assets/audioAnalysis.worker-CFJQlkH7.js","/rhythmcut/assets/export.worker-z12D2BAM.js","/rhythmcut/assets/index-BZZu7K-2.js","/rhythmcut/assets/index-CPZiUyh0.css","/rhythmcut/assets/maximize-2-Bk7nUgRT.js","/rhythmcut/assets/musicSemantic.worker-D-Id_Wjm.js","/rhythmcut/assets/nativeExport-D_AxzYne.js","/rhythmcut/assets/performanceDetector-DvfD8L-y.js","/rhythmcut/assets/planner.worker-BpnV3SCB.js","/rhythmcut/assets/preparedFrames.worker-CooTlqNv.js","/rhythmcut/assets/previewPreparation.worker-Baxt_Kob.js","/rhythmcut/assets/sceneAnalysis.worker-RLs59s1U.js","/rhythmcut/assets/scissors-BVuyEFdb.js","/rhythmcut/assets/sliders-horizontal-CGtkuTUd.js","/rhythmcut/assets/src-D7M3yk_F.js","/rhythmcut/assets/subjectDetector-DHkAp2QK.js","/rhythmcut/assets/takeAnalysis.worker-AiCSt2Ea.js","/rhythmcut/assets/transformers.web-DRY6hAZc.js","/rhythmcut/assets/transformers.web-DgahnZ-K.js","/rhythmcut/assets/useWakeLock-veeMqcMZ.js","/rhythmcut/assets/vision_bundle-CKPmBqD6.js","/rhythmcut/assets/worker-BOtfBjWk.js"];
const CACHE='rhythmcut-shell-'+VERSION;
const isolated=response=>{
  if(!response||response.type==='opaque'||response.status===0)return response;
  const headers=new Headers(response.headers);
  headers.set('Cross-Origin-Opener-Policy','same-origin');headers.set('Cross-Origin-Embedder-Policy','require-corp');
  return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
};
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(PRECACHE))));
self.addEventListener('message',event=>{if(event.data?.kind==='activate-update')self.skipWaiting();});
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith('rhythmcut-shell-')&&key!==CACHE)await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const request=event.request,url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==self.location.origin||!url.pathname.startsWith('/rhythmcut/')||url.pathname.includes('/api/'))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const navigation=request.mode==='navigate';
    const immutable=/\/assets\/|\/vision\/|\/rust\/|\/onnx\//.test(url.pathname);
    if(immutable){const cached=await cache.match(request);if(cached)return isolated(cached);}
    try {
      const response=await fetch(request);
      if(response.ok&&(navigation||immutable||PRECACHE.includes(url.pathname)))await cache.put(navigation?'/rhythmcut/':request,response.clone());
      return isolated(response);
    }catch(error){
      const cached=await cache.match(navigation?'/rhythmcut/':request);
      if(cached)return isolated(cached);throw error;
    }
  })());
});
