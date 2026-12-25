const VERSION='dc46985c4724e380';
const PRECACHE=["/rhythmcut/","/rhythmcut/index.html","/rhythmcut/site.webmanifest","/rhythmcut/app-icon.svg","/rhythmcut/app-icon-192.png","/rhythmcut/app-icon-512.png","/rhythmcut/assets/EditTakeScreen-rynUFJ7O.js","/rhythmcut/assets/PostScreen-9WsmVYa-.js","/rhythmcut/assets/ProgressBar-D3s66hmB.js","/rhythmcut/assets/Recorder-PK_D82CM.js","/rhythmcut/assets/SafeAreaOverlay-D1BYV1z2.js","/rhythmcut/assets/SmartPlayer-CWa5RUFx.js","/rhythmcut/assets/audioAnalysis.worker-CFJQlkH7.js","/rhythmcut/assets/check-BKq7G7QK.js","/rhythmcut/assets/export.worker-D0wYtYfQ.js","/rhythmcut/assets/index-CfFYhjey.css","/rhythmcut/assets/index-G-1llXTV.js","/rhythmcut/assets/magnet-BTVzQ32S.js","/rhythmcut/assets/musicSemantic.worker-D-Id_Wjm.js","/rhythmcut/assets/nativeExport-vVsCUSh3.js","/rhythmcut/assets/performanceDetector-DvfD8L-y.js","/rhythmcut/assets/planner.worker-BpnV3SCB.js","/rhythmcut/assets/preparedFrames.worker-CooTlqNv.js","/rhythmcut/assets/previewPreparation.worker-Baxt_Kob.js","/rhythmcut/assets/sceneAnalysis.worker-RLs59s1U.js","/rhythmcut/assets/scissors-BCWQjg_Q.js","/rhythmcut/assets/src-D_LvfysY.js","/rhythmcut/assets/subjectDetector-DHkAp2QK.js","/rhythmcut/assets/takeAnalysis.worker-AiCSt2Ea.js","/rhythmcut/assets/transformers.web-DRY6hAZc.js","/rhythmcut/assets/transformers.web-DgahnZ-K.js","/rhythmcut/assets/useWakeLock-C15DKvHh.js","/rhythmcut/assets/vision_bundle-CKPmBqD6.js","/rhythmcut/assets/worker-BOtfBjWk.js"];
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
