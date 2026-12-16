/* CinéClub : réception des notifications. Le texte est récupéré auprès de l'appli (notification sans contenu chiffré). */
var EXEC='https://script.google.com/macros/s/AKfycbz4bLWbmtVsYkVR_7OmWXChgFiarHkR9fNf09cFPOqEQDYJaxjU9jbn2QxQj7B_tu4PDw/exec';
self.addEventListener('install',function(){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
self.addEventListener('push',function(e){
  e.waitUntil(self.registration.pushManager.getSubscription().then(function(s){
    return fetch(EXEC+'?notif=1&ep='+encodeURIComponent(s?s.endpoint:''),{cache:'no-store'}).then(function(r){return r.json()});
  }).then(function(d){return d&&d.items||[]},function(){return []}).then(function(items){
    if(!items.length)items=[{title:'CinéClub',body:'Du nouveau dans l’appli CinéClub !'}];
    return Promise.all(items.map(function(it,i){
      return self.registration.showNotification(it.title||'CinéClub',{body:it.body||'',icon:'icon-192.png',badge:'icon-192.png',tag:(it.tag||'cc')+'-'+Date.now()+'-'+i,data:{url:'./'}});
    }));
  }));
});
self.addEventListener('notificationclick',function(e){
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(l){
    for(var i=0;i<l.length;i++)if('focus' in l[i])return l[i].focus();
    return self.clients.openWindow('./');
  }));
});
