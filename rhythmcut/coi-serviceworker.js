const VERSION='1f82a56e8f84693b';
const PRECACHE=["/rhythmcut/","/rhythmcut/index.html","/rhythmcut/site.webmanifest","/rhythmcut/app-icon.svg","/rhythmcut/app-icon-192.png","/rhythmcut/app-icon-512.png","/rhythmcut/assets/EditTakeScreen-DKQrwu9j.js","/rhythmcut/assets/PostScreen-De_zp00W.js","/rhythmcut/assets/ProgressBar-r51yPZNR.js","/rhythmcut/assets/Recorder-Do0bZNMI.js","/rhythmcut/assets/SafeAreaOverlay-CXf_rs9r.js","/rhythmcut/assets/SmartPlayer-D-waDT-w.js","/rhythmcut/assets/SmartPlayer-PHfulcum.css","/rhythmcut/assets/audioAnalysis.worker-CyIz5L_S.js","/rhythmcut/assets/export.worker-pCKOBcvF.js","/rhythmcut/assets/importSync-CyO60ahj.js","/rhythmcut/assets/importSync.worker-D5tosl3S.js","/rhythmcut/assets/index-Bee8n8Xk.js","/rhythmcut/assets/index-CVZ_5nXr.css","/rhythmcut/assets/musicGrid-CZt_TYkr.js","/rhythmcut/assets/musicSemantic.worker-D-Id_Wjm.js","/rhythmcut/assets/nativeExport-C6spMelb.js","/rhythmcut/assets/performanceDetector-n_nbyRTK.js","/rhythmcut/assets/planner.worker-DLpvpu82.js","/rhythmcut/assets/preparedFrames.worker-CooTlqNv.js","/rhythmcut/assets/previewPreparation.worker-Baxt_Kob.js","/rhythmcut/assets/replacementTake-Cm4xzqiF.js","/rhythmcut/assets/sceneAnalysis.worker-RLs59s1U.js","/rhythmcut/assets/subjectDetector-RQDHa9_J.js","/rhythmcut/assets/takeAnalysis.worker-sbmw5wuj.js","/rhythmcut/assets/transformers.web-DRY6hAZc.js","/rhythmcut/assets/transformers.web-DgahnZ-K.js","/rhythmcut/assets/useWakeLock-up5bWpcY.js","/rhythmcut/assets/videoImport-BvcUOwYv.js","/rhythmcut/assets/vision_bundle-CLSz89Kl.js","/rhythmcut/assets/wavExport-2LKYuGea.js","/rhythmcut/assets/worker-BOtfBjWk.js"];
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
