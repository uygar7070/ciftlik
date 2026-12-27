/* Oyunu siteye bağlayan parça: giriş, kayıt, sunucu saati, hesap */
(()=>{const A=window.AYAR||{},$=i=>document.getElementById(i),bekle=ms=>new Promise(r=>setTimeout(r,ms)),KEY='dede-ciftligi';
let ku=null;/* oturum */const say=(k,v)=>{try{return v===undefined?localStorage.getItem(k):v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{return null}};
const hata=()=>Object.assign(new Error('unavailable'),{code:'unavailable'});
window.ONSITE=1;
const sb=A.url&&A.key?supabase.createClient(A.url,A.key,{auth:{flowType:'pkce',storageKey:'dede-oturum'}}):null;
/* saat */
async function saatKur(){const a=Date.now();try{const{data,error}=await Promise.race([sb.rpc('saat'),bekle(4000).then(()=>({error:1}))]);if(error)throw 0;const b=Date.now();window.__kay=Math.round(+data-(a+b)/2);say('dede-saat',window.__kay)}catch{window.__kay??=+say('dede-saat')||0}}
/* oyunun beklediği veri arayüzü */
const snap=(id,v)=>({id,exists:v!==undefined&&v!==null,data:()=>v,metadata:{fromCache:false}});
const yaz=async(t,r)=>{const{error}=await sb.from(t).upsert(r);if(error)throw hata()};
const doc=p=>{const[k,id]=p.split('/');if(k==='data')return{get:oku1,set:v=>yaz('oyun',{id:ku.id,veri:v}),bak:async()=>{const{data,error}=await sb.from('oyun').select('no:veri->no,at:veri->at,cz:veri->cz').eq('id',ku.id).maybeSingle();if(error)throw hata();return data}};
 return{set:v=>yaz('ortak',{kol:k,id,veri:v}),get:async()=>{const{data,error}=await sb.from('ortak').select('veri').eq('kol',k).eq('id',id).maybeSingle();if(error)throw hata();return snap(id,data?.veri)}}};
/* asıl kayıt gelene kadar dener, böylece internet sonradan gelince de bağlanır */
let okP=null;const oku1=()=>okP||(okP=(async()=>{for(;;){const{data,error}=await sb.from('oyun').select('veri').eq('id',ku.id).maybeSingle().then(r=>r,()=>({error:1}));if(!error)return snap(ku.id,data?.veri);await bekle(5000)}})().finally(()=>okP=null));
/* ortak bilgiler: ilk seferde hepsi, sonra yarım dakikada bir yalnız değişenler */
const din={};let son=null;
async function ilk(k){const D=din[k];son??=new Date(Date.now()+(window.__kay||0)-6e4).toISOString();for(;;){const{data,error}=await sb.from('ortak').select('id,veri,guncel').eq('kol',k).gt('guncel',new Date(Date.now()-14*864e5).toISOString()).order('guncel',{ascending:false}).limit(D.n).then(r=>r,()=>({error:1}));if(din[k]!==D)return;
  if(!error){for(const r of data)D.m.set(r.id,r.veri);D.v=1;return ver(D)}D.e?.(hata());await bekle(8000)}}
const ver=D=>D.cb({docs:[...D.m].map(([i,v])=>snap(i,v)),metadata:{fromCache:false}});
let sonY=0;async function yeni(){if(document.hidden||!son||!ku||Date.now()-sonY<3000)return;sonY=Date.now();const{data,error}=await sb.from('ortak').select('kol,id,veri,guncel').in('kol',Object.keys(din)).gt('guncel',son).order('guncel').limit(500).then(r=>r,()=>({error:1}));if(error||!data?.length)return;const t=new Set;for(const r of data){son=r.guncel;const D=din[r.kol];if(D?.v){D.m.set(r.id,r.veri);t.add(D)}}t.forEach(ver)}
window.OYUNTAZE=()=>yeni();
window.KMP=Object.fromEntries(['durum','al'].map(k=>[k,async()=>{const{data,error}=await sb.rpc('kampanya_'+k);if(error)throw hata();return data}]));
const col=k=>({limit:n=>({onSnapshot(cb,e){const D=din[k]={n,cb,e,m:new Map,v:0};ilk(k);return()=>{if(din[k]===D)delete din[k]}}})});
/* köylü yorumları */
const YOE=['Ekinler biraz susuz kalmış, benden söylemesi.','Fotoğraf eğri, ufuk çizgisi kaymış evladım.','Deden olsa şu köşeyi bir düzeltirdi.','Güzel de, çitin boyası nerede?','Ben olsam arayı bu kadar sık ekmezdim.','Bu saatte fotoğraf mı çekilir, iş bekler.','Komşunun tarlası daha dik duruyor, darılma.','Şu otları da yolsaydın tam olurdu.','Eh, fena değil. Daha iyisini de gördük.'],
 YOR=['Maşallah, deden görse gözleri dolardı.','Bu manzaraya karşı bir çay içilir.','Eline sağlık, köyün yüzü güldü.','Ben böyle bakımlı çiftlik görmedim.','Fotoğraf güzel de bana düşen pay nerede?','Çerçeveletip kahveye asalım bunu.','Komşu, sırrını bize de söyle.','Bereketi bol olsun, nazar değmesin.','Yarın uğrarım, sofrayı kur.','Bizim oğlana göstereceğim, örnek alsın.','Şuraya bak, kartpostal gibi olmuş.','Emek verince böyle oluyor işte.'];
const sec=(l,n)=>[...l].sort(()=>Math.random()-.5).slice(0,n);
const smp={json:async p=>{await bekle(900);const k=sec((/Köylüler: (.*)/.exec(p)?.[1]||'Muhtar Rıza').split(', '),3),y=sec([...sec(YOR,1),...sec(YOE,1),...sec([...YOR,...YOE],6)].filter((v,i,l)=>l.indexOf(v)===i).slice(0,3),3);return k.map((a,i)=>({k:a,y:y[i]}))}};
window.claude={use:async n=>n==='sample'?smp:!sb||!ku?null:n==='db'?{doc,collection:col}:n==='user'?{id:async()=>ku.id}:null};

/* giriş */
const mesaj=t=>{$('gmes').textContent=t||''};let basla=0;
async function ac(){if(basla)return;basla=1;$('giris').hidden=true;if(sb){const o=say('dede-sahip');if(ku&&o&&o!==ku.id)say(KEY,null);if(ku)say('dede-sahip',ku.id);await saatKur();setInterval(yeni,20000);document.addEventListener('click',e=>{if(e.target.closest('#oTab,#ap-sosyal,#ap-ark,#rank'))yeni()});setInterval(()=>document.hidden||saatKur(),3e5);document.addEventListener('visibilitychange',()=>{if(!document.hidden){saatKur();yeni()}})}window.OYUN();hesapCiz()}
async function kur(){if(!sb)return ac();$('gg').hidden=!A.google;let s=null;try{s=(await sb.auth.getSession()).data.session}catch{}
 sb.auth.onAuthStateChange((o,x)=>{if(x?.user)ku=x.user;if(o==='SIGNED_OUT'&&basla)location.replace('./')});
 const h=new URLSearchParams(location.search).get('error_description');if(h||location.search.includes('code='))history.replaceState(null,'','./');if(s){ku=s.user;return ac()}$('giris').hidden=false;if(h)mesaj('Google ile giriş tamamlanmadı. Yeniden deneyebilirsin.')}
$('gm').onclick=async e=>{e.target.disabled=true;mesaj('Çiftliğin hazırlanıyor.');const{data,error}=await sb.auth.signInAnonymously().catch(()=>({error:1}));e.target.disabled=false;if(error||!data?.user)return mesaj(navigator.onLine?'Şu an giriş yapılamadı. Biraz sonra yeniden dene.':'İnternet bağlantın yok. Bağlanınca yeniden dene.');ku=data.user;mesaj('');ac()};
/* çiftlik anahtarı */
/* eski adresten gelenler: anahtar bölümü yalnız yeni adreste çıkar */
if(sb&&!/netlify\.app$/.test(location.hostname)){$('gtas').hidden=false;$('gk').hidden=true;$('gtk').onclick=()=>{$('gkf').hidden=false;$('gtas').after($('gkf'));$('gtas').hidden=true;$('gki').focus()}}
$('gk').onclick=()=>{$('gkf').hidden=!$('gkf').hidden;if(!$('gkf').hidden)$('gki').focus()};
$('gkf').onsubmit=async e=>{e.preventDefault();const k=$('gki').value.toUpperCase().replace(/[^A-Z0-9]/g,'');if(k.length!==12)return mesaj('Anahtar 12 harf ve rakamdan oluşur.');$('gkb').disabled=true;mesaj('Çiftliğin aranıyor.');let y=0;
 try{const{data,error}=await sb.auth.signInAnonymously();if(error||!data?.user)throw 0;ku=data.user;const r=await sb.rpc('anahtar_kullan',{kod:k});if(r.error)throw 0;if(r.data){say(KEY,null);mesaj('');ac();return}y=1;await sb.rpc('hesap_sil')}catch{}
 await sb.auth.signOut({scope:'local'}).catch(()=>{});ku=null;$('gkb').disabled=false;mesaj(y?'Bu anahtarla bir çiftlik bulunamadı. Harfleri kontrol et.':'Şu an bağlanılamadı. Biraz sonra yeniden dene.')};
if(/FBAN|FBAV|Instagram|Line\/|; wv\)/.test(navigator.userAgent))$('gic').hidden=false;
const donus=()=>location.origin+location.pathname;
$('gg').onclick=async()=>{const{error}=await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:donus()}});if(error)mesaj('Google girişi açılamadı. Biraz sonra yeniden dene.')};
/* ayarlardaki hesap bölümü */
let ist=null;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();ist=e;hesapCiz()});window.addEventListener('appinstalled',()=>{ist=null;hesapCiz()});
const ios=/iPhone|iPad/.test(navigator.userAgent)||navigator.maxTouchPoints>1&&/Mac/.test(navigator.userAgent),tam=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone;
function hesapCiz(){const mis=ku?.is_anonymous;$('hes').innerHTML=(tam()?'':ist?'<button class="btn" data-hs="kur">Telefona uygulama olarak ekle</button>':ios?'<p class="hn">Uygulama gibi kullanmak için Paylaş düğmesine, sonra Ana Ekrana Ekle seçeneğine bas.</p>':'')+(!ku?'<p class="hn">Çevrimdışı oynuyorsun. Çiftliğin yalnızca bu cihazda.</p>':(mis?`<p class="hn">Misafir oynuyorsun. Anahtarını almazsan, tarayıcı verilerini sildiğinde çiftliğin kaybolur.</p><button class="btn" data-hs="anahtar">Çiftlik anahtarımı al</button><div id="hanh" hidden></div>${A.google?'<button class="btn" data-hs="bagla">Google hesabına bağla</button>':''}`:'<p class="hn" id="hmail"></p><button class="btn alt" data-hs="cik">Çıkış yap</button>')+'<button class="btn alt" data-hs="sil">Hesabımı ve çiftliğimi sil</button>')+'<a class="hn" href="gizlilik.html" target="_blank" rel="noopener">Gizlilik ve kişisel veriler</a>';if($('hmail'))$('hmail').textContent='Giriş yapan: '+(ku.email||'Google hesabı')}
let silE=0;$('hes').addEventListener('click',async e=>{const b=e.target.closest('[data-hs]'),h=b?.dataset.hs;if(!h)return;const d=t=>{b.textContent=t};
 if(h==='kur'){ist?.prompt();return}
 if(h==='anahtar'){d('Hazırlanıyor');window.OYUNKAYDET?.();const{data,error}=await sb.rpc('anahtar_al').then(r=>r,()=>({error:1}));if(error||!data)return d('Alınamadı, yeniden dene');const k=data.match(/.{4}/g).join('-');d('Yeni anahtar al');$('hanh').hidden=false;$('hanh').innerHTML='<b class="anh"></b><p class="hn">Bunu bir yere yaz ya da kendine gönder. Başka cihazda giriş ekranındaki "Çiftlik anahtarım var" düğmesine basıp yazarsan çiftliğin oraya taşınır. Kimseyle paylaşma. Yeni anahtar alırsan eskisi geçersiz olur.</p><button class="btn alt" data-hs="kopya" style="width:100%">Kopyala</button>';$('hanh').firstChild.textContent=k;return}
 if(h==='kopya'){const t=$('hanh').firstChild;try{await navigator.clipboard.writeText('Çiftlik anahtarım: '+t.textContent+' '+donus());d('Kopyalandı')}catch{getSelection().selectAllChildren(t);d('Seçildi, basılı tutup kopyala')}return}
 if(h==='bagla'){const{error}=await sb.auth.linkIdentity({provider:'google',options:{redirectTo:donus()}}).catch(()=>({error:1}));if(error)d('Açılamadı, yeniden dene');return}
 if(h==='cik'){d('Çıkılıyor');window.OYUNKAYDET?.();await bekle(1500);await sb.auth.signOut({scope:'local'});say(KEY,null);return}
 if(h==='sil'){if(!silE){silE=1;d('Geri alınamaz. Silmek için yeniden bas');setTimeout(()=>{silE=0;if(b.isConnected)d('Hesabımı ve çiftliğimi sil')},4500);return}
  d('Siliniyor');const{error}=await sb.rpc('hesap_sil').then(r=>r,()=>({error:1}));if(error)return d('Silinemedi, yeniden dene');window.OYUNSIL=1;say(KEY,null);say('dede-sahip',null);await sb.auth.signOut({scope:'local'}).catch(()=>{});location.replace('./')}});
/* yeni sürüm: açık kalan oyun eski kodla sürmesin. Oyuncu dönünce ya da bir süre dokunmayınca kendisi yenilenir, oynuyorsa düğme çıkar */
let ySon=0,yVar='',yDok=Date.now(),yBek=0;const yBu=(document.querySelector('script[src*="oyun.js?v="]')?.src.match(/v=(\w+)/)||[])[1],yAl=(()=>{try{return sessionStorage}catch{return null}})();
async function yYenile(){if(yBek)return;yBek=1;try{yAl?.setItem('dede-surum',yVar)}catch{}try{window.OYUNKAYDET?.()}catch{}await bekle(1800);location.reload()}
const ySerbest=()=>!document.querySelector('dialog[open]')&&!/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName||'');
async function yBak(don){if(!yBu||document.hidden)return;if(!yVar&&Date.now()-ySon>(don?15e3:12e4)){ySon=Date.now();try{const r=await fetch('sw.js?t='+ySon,{cache:'no-store'}),v=r.ok&&(await r.text()).match(/V='(\w+)'/)?.[1];if(v&&v!==yBu&&yAl?.getItem('dede-surum')!==v)yVar=v}catch{}}
 if(!yVar)return;if(ySerbest()&&(don||Date.now()-yDok>4e4))return yYenile();if(!$('ysur')){const b=document.createElement('button');b.id='ysur';b.className='btn';b.textContent='Oyun yenilendi, dokun ve güncelle';b.style.cssText='position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top) + 74px);z-index:900;width:max-content;max-width:92vw';b.onclick=()=>{b.textContent='Kaydediliyor';yYenile()};document.body.append(b)}}
document.addEventListener('pointerdown',()=>{yDok=Date.now()},true);document.addEventListener('visibilitychange',()=>{if(!document.hidden)yBak(1)});setInterval(()=>yBak(0),2e4);
if('serviceWorker'in navigator&&location.protocol==='https:'||location.hostname==='localhost')navigator.serviceWorker?.register('sw.js').catch(()=>{});
kur()})();
