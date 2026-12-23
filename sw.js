/* Le club marseillais : réception des notifications. Le texte est récupéré auprès de l'appli (notification sans contenu chiffré). */
var EXEC='https://script.google.com/macros/s/AKfycbz4bLWbmtVsYkVR_7OmWXChgFiarHkR9fNf09cFPOqEQDYJaxjU9jbn2QxQj7B_tu4PDw/exec';
self.addEventListener('install',function(){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
self.addEventListener('push',function(e){
  e.waitUntil(self.registration.pushManager.getSubscription().then(function(s){
    return fetch(EXEC+'?notif=1&ep='+encodeURIComponent(s?s.endpoint:''),{cache:'no-store'}).then(function(r){return r.json()});
  }).then(function(d){return d&&d.items||[]},function(){return []}).then(function(items){
    if(!items.length)items=[{title:'Le club marseillais',body:'Du nouveau dans l’appli !',sp:'g'}];
    return Promise.all(items.map(function(it,i){
      /* logo de l'espace concerné : ticket rouge (Ciné Club), épingle bleue (Activités), logo du club sinon */
      var ic=it.sp==='a'?'icon-activites.png':it.sp==='g'?'icon-192.png?v=2':'icon-cine.png';
      return self.registration.showNotification(it.title||'Le club marseillais',{body:it.body||'',icon:ic,badge:'badge.png',tag:(it.tag||'cc')+'-'+Date.now()+'-'+i,data:{url:it.sp==='a'?'./?e=a':it.sp==='g'?'./':'./?e=c',sp:it.sp||'c'}});
    }));
  }));
});
self.addEventListener('notificationclick',function(e){
  e.notification.close();var d=e.notification.data||{};
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(l){
    for(var i=0;i<l.length;i++)if('focus' in l[i]){if(d.sp==='a'||d.sp==='c')l[i].postMessage({go:d.sp});return l[i].focus()}
    return self.clients.openWindow(d.url||'./');
  }));
});
