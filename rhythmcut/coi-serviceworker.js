const VERSION='97419d51fecb822e';
const PRECACHE=["/rhythmcut/","/rhythmcut/index.html","/rhythmcut/site.webmanifest","/rhythmcut/app-icon.svg","/rhythmcut/app-icon-192.png","/rhythmcut/app-icon-512.png","/rhythmcut/assets/EditTakeScreen-COwhXDld.js","/rhythmcut/assets/PostScreen-BgWOwz29.js","/rhythmcut/assets/ProgressBar-C3PDNZax.js","/rhythmcut/assets/Recorder-KYmuAVXZ.js","/rhythmcut/assets/SafeAreaOverlay-DPfJpRpD.js","/rhythmcut/assets/SmartPlayer-CJcNGBeX.js","/rhythmcut/assets/SmartPlayer-tKTH7fq8.css","/rhythmcut/assets/audioAnalysis.worker-CyIz5L_S.js","/rhythmcut/assets/export.worker-WbBvyfOA.js","/rhythmcut/assets/importSync-CzkFjLoF.js","/rhythmcut/assets/importSync.worker-D5tosl3S.js","/rhythmcut/assets/index-BKGmsyCf.js","/rhythmcut/assets/index-BrV6OV7v.css","/rhythmcut/assets/musicGrid-BVfOHKYI.js","/rhythmcut/assets/musicSemantic.worker-D-Id_Wjm.js","/rhythmcut/assets/nativeExport-DuBfu6CJ.js","/rhythmcut/assets/performanceDetector-n_nbyRTK.js","/rhythmcut/assets/planner.worker-J5yIkZvQ.js","/rhythmcut/assets/preparedFrames.worker-CooTlqNv.js","/rhythmcut/assets/previewPreparation.worker-Baxt_Kob.js","/rhythmcut/assets/replacementTake-Cb3CmP6_.js","/rhythmcut/assets/sceneAnalysis.worker-RLs59s1U.js","/rhythmcut/assets/subjectDetector-RQDHa9_J.js","/rhythmcut/assets/takeAnalysis.worker-sbmw5wuj.js","/rhythmcut/assets/transformers.web-DRY6hAZc.js","/rhythmcut/assets/transformers.web-DgahnZ-K.js","/rhythmcut/assets/useWakeLock-CaQCbrmC.js","/rhythmcut/assets/videoImport-CSOTN2By.js","/rhythmcut/assets/vision_bundle-CLSz89Kl.js","/rhythmcut/assets/wavExport-BecsZSmw.js","/rhythmcut/assets/worker-BOtfBjWk.js"];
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
