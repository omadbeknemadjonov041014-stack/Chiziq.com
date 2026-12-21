// Chiziqjon: stikmen video ustaxonasi. Node 18+, kutubxona kerak emas.
// Capuz kaliti FAQAT serverdagi CAPUZ_KEY o'zgaruvchisida turadi. Kodga yozmang!
const http = require('http');
const KEY = process.env.CAPUZ_KEY, PORT = process.env.PORT || 3000;
const VOICE = process.env.CAPUZ_VOICE || 'Davronbek';
const DAILY = +process.env.DAILY_CHARS || 20000, PER_IP = +process.env.IP_CHARS || 4000;
let day = '', total = 0, ips = new Map();

const HTML = String.raw`<!doctype html><html lang="uz"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Chiziqjon studiyasi</title>
<link href="https://fonts.googleapis.com/css2?family=Onest:wght@400;600;800&family=Unbounded:wght@600;800&display=swap" rel="stylesheet">
<style>
:root{--bg:#160f2e;--card:#ffffff12;--ink:#f6f1ff;--gold:#ffcc4d;--pink:#ff5c8a;--mint:#5ce1c6}
*{box-sizing:border-box}html{background:var(--bg)}
body{margin:0;min-height:100vh;padding:18px;font:16px Onest,sans-serif;color:var(--ink);overflow-x:hidden}
body:before,body:after{content:"";position:fixed;z-index:-1;width:70vmax;height:70vmax;border-radius:50%;filter:blur(90px);opacity:.35;background:var(--pink);top:-30vmax;left:-20vmax;animation:drift 14s ease-in-out infinite alternate}
body:after{background:#4b5dff;top:auto;left:auto;bottom:-35vmax;right:-25vmax;animation-delay:-7s}
@keyframes drift{to{transform:translate(18vmax,12vmax) scale(1.2)}}
main{max-width:900px;margin:auto;display:grid;gap:18px}
header{display:flex;justify-content:space-between;align-items:center}
h1{margin:0;font:800 clamp(22px,7vw,40px) Unbounded,sans-serif;background:linear-gradient(90deg,var(--gold),var(--pink),var(--mint),var(--gold));background-size:300%;-webkit-background-clip:text;color:transparent;animation:shine 6s linear infinite}
@keyframes shine{to{background-position:300%}}
button,a.btn{font:600 16px Onest;color:var(--ink);background:var(--card);border:1px solid #fff3;border-radius:14px;padding:13px 18px;cursor:pointer;text-decoration:none;text-align:center;transition:transform .2s}
button:hover,a.btn:hover{transform:translateY(-2px)}button:disabled{opacity:.5}
input{width:100%;font:inherit;color:var(--ink);background:#0006;border:1px solid #fff3;border-radius:14px;padding:15px}
.stage{padding:3px;border-radius:22px;background:conic-gradient(from var(--a),var(--gold),var(--pink),#4b5dff,var(--mint),var(--gold));animation:spin 5s linear infinite}
@property --a{syntax:"<angle>";inherits:false;initial-value:0deg}@keyframes spin{to{--a:360deg}}
canvas{display:block;width:100%;border-radius:19px;background:#0d0920}
.go{background:linear-gradient(90deg,var(--gold),var(--pink));color:#1a0d24;border:0;font:800 17px Unbounded}
#make,.bar{width:100%}.form{display:grid;gap:10px}
.bar{height:8px;background:var(--card);border-radius:9px;overflow:hidden}.bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,var(--mint),var(--gold));transition:width .6s}
#strip{display:flex;gap:10px;overflow-x:auto}#strip img{width:128px;border-radius:10px;animation:pop .5s cubic-bezier(.2,1.6,.4,1)}
@keyframes pop{from{transform:scale(.4) rotate(-8deg);opacity:0}}
dialog{width:min(92vw,420px);background:#231946;color:var(--ink);border:1px solid #fff3;border-radius:20px}dialog[open]{display:grid;gap:12px;animation:pop .35s}
#msg{margin:0;min-height:22px}
@media(prefers-reduced-motion:reduce){*,body:before,body:after{animation:none!important}}
</style></head><body><main>
<header><h1>Chiziqjon</h1><button id="open">Sozlamalar</button></header>
<div class="stage"><canvas id="cv" width="1280" height="720"></canvas></div>
<div class="form"><input id="topic" placeholder="Mavzuni yozing: qishda odam tanasi qanday o‘zgaradi?"><button class="go" id="make">Video tayyorlash</button></div>
<div class="bar"><i id="pr"></i></div><p id="msg" role="status"></p><div id="strip"></div>
<a class="btn go" id="dl" hidden>Videoni yuklab olish</a>
</main>
<dialog id="dlg"><b>Gemini API kaliti</b><span id="st"></span><input id="g" type="password" placeholder="Kalitni joylang" autocomplete="off">
<button class="go" id="save">Saqlash</button><a class="btn" href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">API kalit olish</a>
<small>Rasm yaratish uchun Google AI Studio’da to‘lov (billing) yoqilgan bo‘lishi kerak.</small><button id="del">Kalitni o‘chirish</button><button id="close">Yopish</button></dialog>
<script>
var $=function(i){return document.getElementById(i)},key='',ac,dest;
function say(t,p){$('msg').textContent=t;if(p!=null)$('pr').style.width=p+'%'}
function db(mode,fn){return new Promise(function(ok,no){var o=indexedDB.open('chiziqjon',1);o.onupgradeneeded=function(){o.result.createObjectStore('s')};o.onerror=no;o.onsuccess=function(){var t=o.result.transaction('s',mode),r=fn(t.objectStore('s'));t.oncomplete=function(){ok(r.result)};t.onerror=no}})}
function get(k){return db('readonly',function(s){return s.get(k)})}function put(k,v){return db('readwrite',function(s){return s.put(v,k)})}
function status(){$('st').textContent=key?'Saqlangan: ••••'+key.slice(-4):'Hali kiritilmagan'}
async function load(){try{var x=await get('g');if(x)key=new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:x.iv},await get('aes'),x.d))}catch(e){}status()}
$('open').onclick=function(){$('dlg').showModal()};$('close').onclick=function(){$('dlg').close()};
$('save').onclick=async function(){var v=$('g').value.trim();if(!v)return;key=v;$('g').value='';
try{var a=await get('aes');if(!a){a=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);await put('aes',a)}var iv=crypto.getRandomValues(new Uint8Array(12));await put('g',{iv:iv,d:await crypto.subtle.encrypt({name:'AES-GCM',iv:iv},a,new TextEncoder().encode(v))});status()}catch(e){$('st').textContent='Saqlanmadi, sahifa yopilguncha ishlaydi.'}};
$('del').onclick=async function(){key='';try{await put('g',null)}catch(e){}status()};

async function gem(path,body,again){var r,j;
try{r=await fetch('/gem',{method:'POST',headers:{'Content-Type':'application/json','x-gemini-key':key},body:JSON.stringify({path:path,body:body})});j=await r.json()}
catch(e){if(!again)return gem(path,body,true);throw Error('Internet yoki server bilan aloqa uzildi. Qayta urinib ko‘ring.')}
if((r.status==429||r.status==503)&&!again){await new Promise(function(f){setTimeout(f,30000)});return gem(path,body,true)}
if(!r.ok)throw Error('Gemini: '+((j.error&&j.error.message)||j.error||r.status));return j}
async function models(){var l=(await gem('models?pageSize=200')).models.filter(function(m){return (m.supportedGenerationMethods||[]).includes('generateContent')}).map(function(m){return m.name});
var t=l.filter(function(n){return /gemini-[\d.]+-flash$/.test(n)}).sort(function(a,b){return b.localeCompare(a,undefined,{numeric:true})})[0]||'models/gemini-flash-latest';
var im=['3.1-flash-image','3.1-flash-lite-image','2.5-flash-image'].map(function(v){return 'models/gemini-'+v}).find(function(n){return l.includes(n)})||l.find(function(n){return /flash.*image/.test(n)});
if(!im)throw Error('Kalitingizda rasm modeli topilmadi.');return[t,im]}
var STYLE='Detailed hand-painted 2D comic illustration, rich textured background, soft cinematic light, muted warm palette. Main character: stickman with big round white head, simple expressive face, thin black limbs. No text, no letters, no watermark. ';
async function picture(model,prompt,ref){var parts=[{text:STYLE+prompt}];if(ref)parts.push({inlineData:ref},{text:'Keep the same character design and art style as this image, but draw the new scene.'});
var j=await gem(model+':generateContent',{contents:[{parts:parts}],generationConfig:{responseModalities:['TEXT','IMAGE'],imageConfig:{aspectRatio:'16:9'}}});
var p=((j.candidates||[])[0]?.content?.parts||[]).find(function(x){return x.inlineData});if(!p)throw Error('Gemini rasm qaytarmadi. Mavzuni biroz o‘zgartiring.');return p.inlineData}
async function voice(text){var r=await fetch('/tts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:text})});if(!r.ok)throw Error((await r.json()).error);return ac.decodeAudioData(await r.arrayBuffer())}

var cv=$('cv'),x=cv.getContext('2d'),S=[],tags='',t0=0,len=0,rec=null;
$('make').onclick=async function(){var topic=$('topic').value.trim();if(!key){$('dlg').showModal();return}if(!topic)return say('Mavzuni yozing.');
if(!ac){ac=new AudioContext();dest=ac.createMediaStreamDestination()}ac.resume();$('make').disabled=true;$('dl').hidden=true;$('strip').innerHTML='';S=[];len=0;
try{say('Ssenariy yozilmoqda…',5);var m=await models();
var j=await gem(m[0]+':generateContent',{contents:[{parts:[{text:'Mavzu: '+topic+'. YouTube uchun 50-60 soniyalik qiziqarli stikmen video ssenariysi yoz. 11 ta sahna. Matn o‘zbek lotin alifbosida, faktlar aniq bo‘lsin, birinchi gap qiziqtirsin. Faqat JSON: {"tags":"#... #... #...","scenes":[{"text":"diktor gapi, 8-14 so‘z","image":"English description of the scene, action, emotion, background"}]}'}]}],generationConfig:{responseMimeType:'application/json'}});
var d=JSON.parse(j.candidates[0].content.parts[0].text),ref=null,n=d.scenes.length,list=[];tags=d.tags.toUpperCase();
for(var i=0;i<n;i++){var s=d.scenes[i];say('Rasm chizilmoqda: '+(i+1)+'/'+n,8+i/n*62);var p=await picture(m[1],s.image,ref);ref=ref||p;var img=new Image();img.src='data:'+p.mimeType+';base64,'+p.data;await img.decode();$('strip').append(img);list.push({text:s.text,img:img})}
for(var i=0;i<n;i++){say('Ovoz yozilmoqda: '+(i+1)+'/'+n,70+i/n*15);list[i].buf=await voice(list[i].text);list[i].at=len;list[i].dur=list[i].buf.duration+.25;len+=list[i].dur}
S=list;record()}catch(e){say(e.message);$('make').disabled=false}};

function record(){var st=cv.captureStream(30);dest.stream.getAudioTracks().forEach(function(a){st.addTrack(a)});
var type=['video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/mp4','video/webm'].find(function(t){return MediaRecorder.isTypeSupported(t)}),parts=[],ext=type.includes('mp4')?'mp4':'webm';
rec=new MediaRecorder(st,{mimeType:type,videoBitsPerSecond:6e6});rec.ondataavailable=function(e){parts.push(e.data)};
rec.onstop=function(){$('dl').href=URL.createObjectURL(new Blob(parts,{type:type}));$('dl').download='chiziqjon.'+ext;$('dl').hidden=false;$('make').disabled=false;say('Video tayyor.',100)};
t0=ac.currentTime+.15;S.forEach(function(s){var a=ac.createBufferSource();a.buffer=s.buf;a.connect(dest);a.connect(ac.destination);a.start(t0+s.at)});len+=3;rec.start();say('Video yig‘ilmoqda, ekrandan chiqmang…',88)}

function shot(s,u,i,alpha){var z=1.06+(i%2?1-u:u)*.1,w=1280*z,h=720*z,k=Math.max(w/s.img.width,h/s.img.height),iw=s.img.width*k,ih=s.img.height*k;
x.globalAlpha=alpha;x.drawImage(s.img,(1280-iw)/2+[1,-1,0][i%3]*(u-.5)*50,(720-ih)/2,iw,ih);x.globalAlpha=1}
function box(a,b,w,h,c){x.fillStyle=c;x.beginPath();x.roundRect(a,b,w,h,18);x.fill()}
function words(s,u){var w=s.text.split(' '),sum=s.text.length,acc=0,cur=0;for(var i=0;i<w.length;i++){acc+=w[i].length+1;if(u*sum<acc){cur=i;break}cur=i}
var from=Math.floor(cur/4)*4,g=w.slice(from,from+4),size=50;x.font='800 '+size+'px Onest';var tw=x.measureText(g.join(' ')).width;if(tw>1180){size=size*1180/tw;x.font='800 '+size+'px Onest';tw=1180}
var px=640-tw/2;box(px-24,612,tw+48,78,'#000c');x.textAlign='left';x.textBaseline='middle';g.forEach(function(t,i){x.fillStyle=from+i==cur?'#ffd42a':'#fff';x.fillText(t,px,653);px+=x.measureText(t+' ').width})}
function center(t,y,size,c){x.font='800 '+size+'px Onest';x.textAlign='center';x.textBaseline='middle';x.fillStyle=c;x.fillText(t,640,y)}
function draw(){requestAnimationFrame(draw);var now=performance.now()/1000;x.fillStyle='#0d0920';x.fillRect(0,0,1280,720);
if(!S.length){for(var i=0;i<60;i++){x.fillStyle='hsla('+(i*23)+',90%,70%,.5)';x.beginPath();x.arc((i*211+now*30*(1+i%3))%1280,(i*97)%720+Math.sin(now+i)*20,2+i%4,0,7);x.fill()}center('Mavzuni yozing, video shu yerda jonlanadi',360,38,'#f6f1ff');return}
var t=Math.max(0,ac.currentTime-t0),i=S.length-1;while(i&&S[i].at>t)i--;var s=S[i],u=Math.min(1,(t-s.at)/s.dur),end=len-3;
shot(s,u,i,1);if(i&&t-s.at<.3&&t<end)shot(S[i-1],1,i-1,1-(t-s.at)/.3);
for(var k=0;k<50;k++){x.fillStyle='#fff8';x.beginPath();x.arc((k*173+Math.sin(now+k)*30)%1280,(k*89+now*(25+k%5*9))%720,1+k%3,0,7);x.fill()}
center(tags,30,22,'#ffd76a');
if(t<end){words(s,Math.min(1,(t-s.at)/s.buf.duration));var q=t-end*.5;if(q>0&&q<2.6){var y=610-Math.min(1,q*4)*90;box(500,y,280,64,q>1.3?'#444':'#e32636');center(q>1.3?'✓ OBUNA BO‘LINDI':'OBUNA BO‘LING',y+32,24,'#fff')}}
else{x.fillStyle='#000a';x.fillRect(0,0,1280,720);var z=1+Math.sin(now*6)*.05;box(640-200*z,360-50*z,400*z,100*z,'#e32636');center('OBUNA BO‘LING',360,42*z,'#fff');center('Yangi videolar uchun',460,28,'#fff')}
if(rec&&rec.state=='recording'){$('pr').style.width=88+12*Math.min(1,t/len)+'%';if(t>=len)rec.stop()}}
draw();load();
</script></body></html>`;

function send(res, code, type, body) { res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' }); res.end(body); }
const fail = (res, code, msg) => send(res, code, 'application/json', JSON.stringify({ error: msg }));

// Gemini so'rovini uzatadi. Foydalanuvchi kaliti saqlanmaydi va logga yozilmaydi.
function gemini(req, res) {
  const chunks = []; let size = 0;
  req.on('data', c => { size += c.length; if (size > 8e6) req.destroy(); else chunks.push(c); });
  req.on('end', async () => {
    try {
      const { path, body } = JSON.parse(Buffer.concat(chunks).toString());
      const key = req.headers['x-gemini-key'];
      if (!key || !/^models(\?pageSize=200|\/[\w.-]+:generateContent)$/.test(path)) return fail(res, 400, 'So‘rov noto‘g‘ri');
      const r = await fetch('https://generativelanguage.googleapis.com/v1beta/' + path, {
        method: body ? 'POST' : 'GET',
        headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined
      });
      send(res, r.status, 'application/json', Buffer.from(await r.arrayBuffer()));
    } catch (e) { fail(res, 502, 'Server Gemini bilan bog‘lana olmadi'); }
  });
}

http.createServer((req, res) => {
  if (req.method === 'GET' && req.url.split('?')[0] === '/') return send(res, 200, 'text/html; charset=utf-8', HTML);
  if (req.method !== 'POST' || (req.url !== '/tts' && req.url !== '/gem')) return fail(res, 404, 'Topilmadi');
  // Boshqa saytlardan chaqirishni to'sadi
  const origin = req.headers.origin;
  if (!origin || origin.split('//')[1] !== req.headers.host) return fail(res, 403, 'Ruxsat yo‘q');
  if (req.url === '/gem') return gemini(req, res);
  let raw = '';
  req.on('data', c => { raw += c; if (raw.length > 5000) req.destroy(); });
  req.on('end', async () => {
    try {
      const { text } = JSON.parse(raw);
      if (typeof text !== 'string' || !text || text.length > 300) return fail(res, 400, 'Matn noto‘g‘ri');
      if (!KEY) return fail(res, 500, 'Serverda CAPUZ_KEY o‘rnatilmagan');
      const today = new Date().toISOString().slice(0, 10);
      if (today !== day) { day = today; total = 0; ips = new Map(); }
      const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress).split(',').pop().trim();
      const used = ips.get(ip) || 0;
      if (total + text.length > DAILY || used + text.length > PER_IP) return fail(res, 429, 'Bugungi ovoz limiti tugadi');
      total += text.length; ips.set(ip, used + text.length);
      const r = await fetch('https://capuz.uz/api/v1/tts', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, voice: VOICE, format: 'mp3' })
      });
      if (!r.ok) { const j = await r.json().catch(() => ({})); return fail(res, r.status, 'Capuz: ' + (j.error?.message || r.status)); }
      send(res, 200, 'audio/mpeg', Buffer.from(await r.arrayBuffer()));
    } catch (e) { fail(res, 500, 'Server xatosi'); }
  });
}).listen(PORT, () => console.log('Chiziqjon: http://localhost:' + PORT));
