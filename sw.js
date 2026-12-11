// Anwa AlArab PWA v0.11.1: cache the static app shell; never cache external weather.
const VERSION='anwa-al-arab-v011-fresh';
const CORE=['./','./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.svg'];
self.addEventListener('install', event=>{
 event.waitUntil(caches.open(VERSION).then(cache=>cache.addAll(CORE.map(url=>new Request(new URL(url,self.registration.scope).href,{cache:'reload'})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate', event=>{
 event.waitUntil(Promise.all([
  caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('anwa-al-arab-')&&key!==VERSION).map(key=>caches.delete(key)))),
  self.clients.claim()
 ]));
});
self.addEventListener('fetch', event=>{
 const request=event.request;
 if(request.method!=='GET')return;
 const url=new URL(request.url);
 if(url.origin!==self.location.origin)return;
 if(request.mode==='navigate'){
  event.respondWith(fetch(request,{cache:'no-store'}).then(response=>{
    if(response.ok){const copy=response.clone();event.waitUntil(caches.open(VERSION).then(cache=>cache.put('./index.html',copy)));}
    return response;
  }).catch(async()=>await caches.match(request)||await caches.match('./index.html')));
  return;
 }
 event.respondWith(caches.match(request).then(cached=>cached||fetch(request)));
});