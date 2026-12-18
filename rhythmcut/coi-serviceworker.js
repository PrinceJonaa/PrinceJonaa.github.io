const VERSION='40759e61ed2e708b';
const PRECACHE=["/rhythmcut/","/rhythmcut/index.html","/rhythmcut/site.webmanifest","/rhythmcut/app-icon.svg","/rhythmcut/app-icon-192.png","/rhythmcut/app-icon-512.png","/rhythmcut/assets/EditTakeScreen-DbKuiPhJ.js","/rhythmcut/assets/PostScreen-Bs51Kplv.js","/rhythmcut/assets/ProgressBar-Cwgb_zEz.js","/rhythmcut/assets/Recorder-HERqHRVd.js","/rhythmcut/assets/SmartPlayer-BCmll_rc.js","/rhythmcut/assets/audioAnalysis.worker-CFJQlkH7.js","/rhythmcut/assets/download-CntcW3KE.js","/rhythmcut/assets/export.worker-CVxMsPCA.js","/rhythmcut/assets/index-BGgs9h4u.css","/rhythmcut/assets/index-DzXpyEnE.js","/rhythmcut/assets/magnet-BTiVSFw7.js","/rhythmcut/assets/musicSemantic.worker-D-Id_Wjm.js","/rhythmcut/assets/nativeExport-BU0h0k6E.js","/rhythmcut/assets/performanceDetector-DvfD8L-y.js","/rhythmcut/assets/planner.worker-shMKyF9f.js","/rhythmcut/assets/preparedFrames.worker-CooTlqNv.js","/rhythmcut/assets/previewPreparation.worker-B-K_a5b8.js","/rhythmcut/assets/sceneAnalysis.worker-RLs59s1U.js","/rhythmcut/assets/scissors-CkaJFYjc.js","/rhythmcut/assets/src-D-O9rYNV.js","/rhythmcut/assets/subjectDetector-DHkAp2QK.js","/rhythmcut/assets/takeAnalysis.worker-VuCa5Qic.js","/rhythmcut/assets/transformers.web-DRY6hAZc.js","/rhythmcut/assets/transformers.web-DgahnZ-K.js","/rhythmcut/assets/triangle-exclamation-point-C9b_RAQW.js","/rhythmcut/assets/videoImport-CLkRKX_G.js","/rhythmcut/assets/vision_bundle-CKPmBqD6.js","/rhythmcut/assets/worker-BOtfBjWk.js","/rhythmcut/assets/x-DFJO4OIn.js"];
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
