// النت أولًا عشان التحديثات توصل فورًا، والنسخة المحفوظة لو مفيش نت
const C='durr-quiz-19';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','manifest.webmanifest','icon-192.png','icon-512.png','badge.png'])))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('durr-quiz-')&&x!=C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!='GET'||new URL(e.request.url).origin!=location.origin)return;
 e.respondWith(fetch(e.request.url,{cache:'no-cache'}).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,k)))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});

/* الإشعارات: إشعار للّعب ثم إشعار للمشاركة بالتبادل.
   رسالة الأكاديمية إن وُجدت، وإلا رسالة تناسب حال الطالب من جهازه */
const API='https://script.google.com/macros/s/AKfycbwKnKNGyF82JDpgd-rN14df7wThiqWZYIic5n6M31UtsUBSrKNjvbPl8MY7KvhuMv9ELw/exec';
const rd=async k=>{try{return await(await(await caches.open('durr-state')).match(k)).json()}catch{return{}}};
const wr=async(k,o)=>{try{await(await caches.open('durr-state')).put(k,new Response(JSON.stringify(o)))}catch{}};
const dayNo=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);
const pick=(s,c)=>{
 if(c%2==0){
  const k=c/2%3,ya=s.nm?' يا '+s.nm:'';
  if(k==1&&(s.w||0)<8)return[`${s.w?'سمكة جديدة':'سلحفاة صديقة'} في انتظارك${ya}`,'شارك التطبيق مع صاحبك واكسبها',1];
  return k==2?['من يجيب أكثر، أنت أم صاحبك؟','أرسل له التحدي الآن',1]:['الدال على الخير كفاعله','أهدِ «بنك المعلومات» لصديق تحبه',1];
 }
 const t=dayNo(),gap=s.d?t-s.d:0,ya=s.nm?' يا '+s.nm:'';
 if(gap==1&&s.k>1)return[`معك ${s.k==2?'يومان متتاليان':s.k<11?s.k+' أيام متتالية':s.k+' يومًا متتاليًا'}${ya}`,'العب جولة اليوم لتحافظ عليها'];
 if(gap>=3&&t-(s.g||0)>=7)return['5 لآلئ هدية في انتظارك'+ya,'ادخل اليوم واستلمها، ثم ابدأ تحديًا جديدًا'];
 return['السلحفاة في انتظارك'+ya,`ابدأ تحدي ${s.a=='1'?'الـ10 أسئلة':'الـ20 سؤالًا'} واحصل على شهادة تقدير`];
};
self.addEventListener('push',e=>e.waitUntil((async()=>{
 const s=await rd('state.json'),l=await rd('log.json');let m={};
 for(let i=0;i<2&&!('ok' in m);i++)try{
  if(i)await new Promise(r=>setTimeout(r,500+Math.random()*3000));
  const a=new AbortController(),x=setTimeout(()=>a.abort(),6000),j=await(await fetch(API+'?n='+(s.n||0),{signal:a.signal})).json();clearTimeout(x);m={...j,ok:1};
 }catch{}
 const own=m.m&&m.i!=l.i;if(!own)l.c=(l.c||0)+1;
 const[h,b,sh]=own?['أكاديمية الدر المنثور',m.m]:pick(s,l.c);if(own)l.i=m.i;
 await self.registration.showNotification(h,{body:b,icon:'icon-192.png',badge:'badge.png',lang:'ar',dir:'rtl',tag:'durr',renotify:true,data:{s:sh?1:0}});
 await wr('log.json',l);
})()));
self.addEventListener('notificationclick',e=>{const s=e.notification.data?.s;e.notification.close();e.waitUntil((async()=>{
 const w=(await clients.matchAll({type:'window',includeUncontrolled:true})).find(c=>c.url.startsWith(self.registration.scope));
 if(w)try{await w.focus();return w.postMessage({tap:1,s})}catch{}
 return clients.openWindow('./?n=1'+(s?'&s=1':''));
})())});
