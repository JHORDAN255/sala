import http from "node:http";
import { WebSocketServer } from "ws";

const PAGE = String.raw`<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Sala en vivo</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;800&family=DM+Sans:wght@400;500;700&display=swap" rel="stylesheet">
<style>
:root{--bg:#0e1424;--card:#18213a;--card2:#202b4a;--ink:#f3f6ff;--mut:#93a0c4;--line:#2a3658;--acc:#c6f432;--fg:#10200a;--ok:#34d399;--bad:#ff5a5f;
--c0:#ff5a5f;--c1:#38bdf8;--c2:#fbbf24;--c3:#34d399;--c4:#a78bfa}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
body{margin:0;min-height:100vh;background:radial-gradient(1000px 500px at 50% -10%,#1c2a55 0,transparent 70%),var(--bg);color:var(--ink);font:16px/1.45 'DM Sans',system-ui,sans-serif}
main{max-width:680px;margin:0 auto;padding:max(20px,env(safe-area-inset-top)) 16px 40px}
h1,h2,h3,.pin,.num{font-family:'Baloo 2','DM Sans',system-ui,sans-serif;margin:0}
h1{font-size:2.4rem;font-weight:800;text-align:center;letter-spacing:-.01em;margin:6px 0 2px}h1 span{color:var(--acc)}
h2{font-size:1.35rem;font-weight:800;margin-bottom:10px}
.msg{color:var(--mut);margin:6px 0;text-align:center}.hid{display:none!important}
.card{background:var(--card);border:1px solid var(--line);border-radius:22px;padding:18px;margin:0 0 14px}
label{display:block;font-weight:700;margin:2px 0 6px;color:var(--mut);font-size:.85rem;text-transform:uppercase;letter-spacing:.06em}
input,textarea{font:inherit;width:100%;padding:13px 14px;border-radius:14px;border:2px solid var(--line);background:var(--bg);color:var(--ink);margin:0 0 10px}
input:focus,textarea:focus{outline:0;border-color:var(--acc)}
button{font:inherit;font-weight:700;cursor:pointer;border:0;border-radius:14px;padding:13px 18px;background:var(--card2);color:var(--ink);transition:transform .1s,filter .15s}
button:active:not(:disabled){transform:scale(.97)}button:disabled{cursor:default}
button.p{width:100%;background:var(--acc);color:var(--fg);font-size:1.05rem;box-shadow:0 4px 0 #8fb61c}
button.p:active{transform:translateY(3px);box-shadow:0 1px 0 #8fb61c}
.avs{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;margin-bottom:12px}
.av{aspect-ratio:1;display:grid;place-items:center;font-size:1.9rem;line-height:1;padding:0;border-radius:50%;background:var(--card2);border:3px solid transparent}
.av[aria-pressed=true]{border-color:var(--acc);background:color-mix(in srgb,var(--acc) 22%,var(--card2));transform:scale(1.1)}
.me{display:flex;align-items:center;gap:12px;margin-bottom:12px}.me .big{font-size:3rem;line-height:1}
.pin{font-size:4rem;font-weight:800;letter-spacing:.14em;text-align:center;color:var(--acc);line-height:1.1}
.link{word-break:break-all;color:var(--ink);font-weight:700}
.chips{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:12px 0}
.chip{display:flex;align-items:center;gap:8px;background:var(--card2);border-radius:999px;padding:6px 14px 6px 8px;font-weight:700;animation:pop .3s}
.chip i{font-style:normal;font-size:1.4rem}
@keyframes pop{from{transform:scale(.6);opacity:0}}
.top{display:flex;align-items:center;gap:12px;margin-bottom:12px}
.top .cnt{font-weight:700;color:var(--mut);white-space:nowrap}
.bar{flex:1;height:12px;background:var(--card2);border-radius:6px;overflow:hidden}.bar i{display:block;height:100%;background:var(--acc);border-radius:6px}
.clock{min-width:52px;height:52px;border-radius:50%;display:grid;place-items:center;background:var(--card2);font-size:1.5rem;font-weight:800;font-family:'Baloo 2',sans-serif}
.clock.low{background:var(--bad);animation:beat .5s infinite alternate}@keyframes beat{to{transform:scale(1.12)}}
.q{font-size:1.4rem;font-weight:800;text-align:center;padding:22px 14px;margin:0 0 12px;line-height:1.3;font-family:'Baloo 2','DM Sans',sans-serif}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.ftop{display:flex;justify-content:space-between;align-items:center;gap:10px;position:sticky;top:0;z-index:5;padding:8px 0;margin-bottom:6px;background:var(--bg)}
.fck{font:800 1.7rem 'Baloo 2',sans-serif;background:var(--card2);border-radius:14px;padding:4px 14px}.fck.low{background:var(--bad);animation:beat .5s infinite alternate}
.fnav{display:flex;gap:10px;margin:12px 0}.fnav button{flex:1}.fnav button:disabled{opacity:.4}
.fmap{display:grid;grid-template-columns:repeat(auto-fill,minmax(40px,1fr));gap:6px;margin:10px 0 14px}.fm{padding:8px 0;border-radius:10px;font-size:.9rem}.fm.on{background:var(--acc);color:var(--fg)}.fm.cur{outline:3px solid var(--ink)}
.rv{font-size:.95rem}.rv div{margin-top:4px;color:var(--mut)}
.ans{min-height:104px;display:flex;flex-direction:column;align-items:flex-start;justify-content:space-between;gap:6px;text-align:left;padding:12px 14px;border-radius:18px;color:#101524;font-size:1.02rem;line-height:1.25;box-shadow:0 5px 0 rgba(0,0,0,.28)}
.ans:active:not(:disabled){transform:translateY(4px);box-shadow:0 1px 0 rgba(0,0,0,.28)}
.ans b{display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:rgba(0,0,0,.2);color:#fff;font-size:.9rem}
.ans:nth-child(1){background:var(--c0)}.ans:nth-child(2){background:var(--c1)}.ans:nth-child(3){background:var(--c2)}.ans:nth-child(4){background:var(--c3)}.ans:nth-child(5){background:var(--c4);grid-column:1/-1;min-height:80px}
.ans.dim{opacity:.28;filter:saturate(.4)}.ans.mine{outline:4px solid #fff;outline-offset:2px}
.ans.good{opacity:1;filter:none;outline:4px solid var(--ok);outline-offset:2px}.ans.good b{background:var(--ok);color:#06251b}
.ans.wrong{opacity:.5}
.status{text-align:center;font-weight:700;margin:14px 0 4px;min-height:1.5em}
.gain{font-family:'Baloo 2',sans-serif;font-size:2.2rem;font-weight:800;text-align:center;line-height:1.1}.gain.ok{color:var(--ok)}.gain.no{color:var(--bad)}
.expl{background:var(--card2);border-radius:14px;padding:10px 14px;margin:10px 0;color:var(--mut)}
.row{display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:14px;background:var(--card2);margin:6px 0;font-weight:700}
.row.you{outline:2px solid var(--acc)}.row .rk{min-width:1.8rem;text-align:center;color:var(--mut)}.row .nm{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.row .em{font-size:1.4rem}
.podium{display:flex;align-items:flex-end;justify-content:center;gap:10px;margin:18px 0 10px;min-height:230px}
.pod{flex:1;max-width:170px;text-align:center;font-weight:700}.pod .em{font-size:2.6rem;line-height:1.1}.pod .nm{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pod .blk{margin-top:6px;border-radius:14px 14px 0 0;display:grid;place-items:start center;padding-top:8px;font-family:'Baloo 2',sans-serif;font-size:2rem;font-weight:800;color:#101524;animation:rise .8s cubic-bezier(.2,.8,.2,1) backwards}
.pod.p1 .blk{height:140px;background:#fbbf24}.pod.p2 .blk{height:100px;background:#cbd5e1;animation-delay:.2s}.pod.p3 .blk{height:70px;background:#fb923c;animation-delay:.4s}
@keyframes rise{from{height:0}}.pod small{color:var(--mut);display:block}
.rain{position:fixed;top:-2rem;z-index:99;font-size:1.6rem;pointer-events:none;animation:fall 2.8s linear forwards}@keyframes fall{to{transform:translateY(112vh) rotate(360deg)}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
@media(max-width:380px){.avs{grid-template-columns:repeat(4,1fr)}.pin{font-size:3.2rem}}
</style></head><body><main>
<h1>Sala <span>en vivo</span></h1><p class="msg" id="msg" role="status"></p>
<div id="home">
<div class="card"><label>Elige tu personaje</label><div class="avs" id="avs"></div><label for="nick">Tu apodo</label><input id="nick" maxlength="20" placeholder="Ej.: Mano" autocomplete="off"></div>
<div class="card"><h2>Unirme a una partida</h2><input id="pin" inputmode="numeric" maxlength="6" placeholder="PIN de 6 dígitos"><button class="p" id="jn">Unirme</button></div>
<div class="card"><h2>Crear partida</h2><p class="msg" id="exinfo" style="text-align:left">Aún no hay examen. Envíalo desde tu app o pega aquí su código.</p><textarea id="paste" rows="3" placeholder="Código del examen (SALA1:...)"></textarea><button class="p" id="mk">Crear partida</button></div>
</div>
<div id="lobby" class="card hid"><p class="msg">PIN de la partida</p><div class="pin" id="lpin"></div><p class="msg">Entra a <span class="link" id="llink"></span></p><div class="chips" id="lpl"></div><p class="msg" id="lcount"></p><div id="lact"></div></div>
<div id="game" class="hid"></div>
<div id="end" class="hid"></div>
</main><script>
var $=function(i){return document.getElementById(i)},ws=null,exam=null,ended=false,tm=null,host=false,AVS=["🦊","🐼","🐯","🦁","🐸","🐙","🦄","🐲","🦉","🐧","🐵","🐨"],av=Math.floor(Math.random()*AVS.length),myNick="",answered=false,curQ=null;
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function em(a){return AVS[a]||AVS[0]}
function scr(n){["home","lobby","game","end"].forEach(function(x){$(x).classList.toggle("hid",x!==n)})}
function err(t){$("msg").textContent=t}
function drawAvs(){$("avs").innerHTML=AVS.map(function(e,i){return'<button class="av" data-i="'+i+'" aria-pressed="'+(i===av)+'" aria-label="Personaje '+(i+1)+'">'+e+"</button>"}).join("");
 document.querySelectorAll(".av").forEach(function(b){b.onclick=function(){av=+b.dataset.i;drawAvs()}})}
drawAvs();
function parseExam(t){t=(t||"").trim();var x=null;
 try{x=JSON.parse(t)}catch(e){var i=t.indexOf("SALA1:"),j=t.indexOf("#e="),b=i>=0?t.slice(i+6):j>=0?t.slice(j+3):t;b=b.replace(/[^A-Za-z0-9_\-+\/=]/g,"").replace(/-/g,"+").replace(/_/g,"/");try{x=JSON.parse(decodeURIComponent(escape(atob(b))))}catch(e2){x=null}}
 return x&&Array.isArray(x.qs)&&x.qs.length?x:null}
function loadHash(){var h=location.hash.slice(1),k=h.indexOf("="),key=k<0?"":h.slice(0,k),v=k<0?"":h.slice(k+1);
 if(key==="pin")$("pin").value=v.slice(0,6);
 if(key==="e"){try{var b=v.replace(/-/g,"+").replace(/_/g,"/").replace(/ /g,"+");exam=JSON.parse(decodeURIComponent(escape(atob(b))));$("exinfo").textContent="Examen cargado: "+exam.qs.length+" preguntas.";$("paste").classList.add("hid")}catch(e){exam=null;err("No se pudo leer el examen del enlace. Pega el código a mano.")}}}
function conn(first){var u=(location.protocol==="https:"?"wss://":"ws://")+location.host+"/";ws=new WebSocket(u);
 ws.onopen=function(){ws.send(JSON.stringify(first))};ws.onmessage=function(e){on(JSON.parse(e.data))};
 ws.onclose=function(){if(!ended)err("Conexión cerrada. Recarga la página para volver a entrar.")}}
$("mk").onclick=function(){var n=$("nick").value.trim();if(!n){err("Escribe tu apodo.");return}
 if(!exam){exam=parseExam($("paste").value);if(!exam){err("El examen pegado no es válido.");return}}
 myNick=n;err("");conn({t:"create",nick:n,av:av,exam:exam,secs:20})};
$("jn").onclick=function(){var n=$("nick").value.trim(),p=$("pin").value.trim();if(!n||!p){err("Escribe tu apodo y el PIN.");return}myNick=n;err("");conn({t:"join",nick:n,av:av,pin:p})};
function rows(b,meRank){return b.slice(0,5).map(function(p,i){return'<div class="row'+(i+1===meRank?" you":"")+'"><span class="rk">'+(["🥇","🥈","🥉"][i]||(i+1))+'</span><span class="em">'+em(p.a)+'</span><span class="nm">'+esc(p.n)+"</span><b>"+p.s+"</b></div>"}).join("")}
function pick(i){var b=document.querySelectorAll(".ans")[i];if(b&&!answered&&!b.disabled)b.click()}
document.addEventListener("keydown",function(e){var k=e.key.toLowerCase(),i="abcde".indexOf(k);if(i<0)i="12345".indexOf(k);if(i>=0&&!$("game").classList.contains("hid")&&document.activeElement.tagName!=="INPUT")pick(i)});
function confetti(){for(var i=0;i<28;i++){var s=document.createElement("span");s.className="rain";s.textContent=["🎉","✨","⭐","🏆"][i%4];s.style.left=Math.random()*100+"vw";s.style.animationDelay=Math.random()*.8+"s";document.body.appendChild(s);setTimeout(function(x){x.remove()},4000,s)}}
function on(m){
 if(m.t==="err"){err(m.m);return}
 if(m.t==="full"){fullStart(m);return}
 if(m.t==="fdone"){fullDone(m);return}
 if(m.t==="room"){host=m.host;scr("lobby");$("lpin").textContent=m.pin;$("llink").textContent=location.host+"/#pin="+m.pin;
  $("lpl").innerHTML=m.players.map(function(p){return'<span class="chip"><i>'+em(p.a)+"</i>"+esc(p.n)+"</span>"}).join("");
  $("lcount").textContent=m.players.length+(m.players.length===1?" jugador":" jugadores")+(m.full?" · 📝 Examen completo: "+m.nq+" preguntas, "+Math.round(m.mins)+" min":"");
  $("lact").innerHTML=host?'<button class="p" id="st">Iniciar partida</button>':'<p class="msg">Esperando que el anfitrión inicie...</p>';
  if(host)$("st").onclick=function(){ws.send(JSON.stringify({t:"start"}))}}
 if(m.t==="q"){scr("game");clearInterval(tm);answered=false;curQ=m;var end=Date.now()+m.secs*1000;
  $("game").innerHTML='<div class="top"><span class="cnt">'+(m.i+1)+" / "+m.total+'</span><div class="bar"><i id="tb" style="width:100%"></i></div><div class="clock" id="ck">'+m.secs+'</div></div><div class="card q">'+esc(m.q)+'</div><div class="grid">'+m.o.map(function(o,i){return'<button class="ans" data-i="'+i+'"><b>'+"ABCDE"[i]+"</b><span>"+esc(o)+"</span></button>"}).join("")+'</div><div class="status" id="gs"></div><div id="gn"></div>';
  document.querySelectorAll(".ans").forEach(function(b){b.onclick=function(){if(answered)return;answered=true;ws.send(JSON.stringify({t:"answer",i:+b.dataset.i}));document.querySelectorAll(".ans").forEach(function(x){x.disabled=true;if(x!==b)x.classList.add("dim")});b.classList.add("mine");$("gs").textContent="Respuesta enviada ✓ Esperando a los demás..."}});
  tm=setInterval(function(){var l=Math.max(0,end-Date.now());$("tb").style.width=(100*l/(m.secs*1000))+"%";var s=Math.ceil(l/1000);$("ck").textContent=s;$("ck").classList.toggle("low",s<=5&&s>0);if(l<=0)clearInterval(tm)},100)}
 if(m.t==="reveal"){clearInterval(tm);$("ck").classList.remove("low");document.querySelectorAll(".ans").forEach(function(b,i){b.disabled=true;b.classList.remove("dim","mine");if(i===m.c)b.classList.add("good");else b.classList.add("wrong")});
  var ok=m.gain>0;
  $("gs").innerHTML='<div class="gain '+(ok?"ok":"no")+'">'+(ok?"¡Correcto! +"+m.gain:(m.mine<0?"Sin respuesta":"Incorrecto"))+"</div>"+(m.e?'<div class="expl">'+esc(m.e)+"</div>":"");
  $("gn").innerHTML='<p class="msg">Vas en el puesto '+m.rank+" de "+m.n+"</p>"+rows(m.board,m.rank)+(host?'<br><button class="p" id="nx">'+(m.last?"Ver podio":"Siguiente")+"</button>":'<p class="msg">Siguiente pregunta en unos segundos...</p>');
  if(host)$("nx").onclick=function(){ws.send(JSON.stringify({t:"next"}))}}
 if(m.t==="end"){ended=true;scr("end");var b=m.board,pod=function(i,c){var p=b[i];return p?'<div class="pod '+c+'"><div class="em">'+em(p.a)+'</div><div class="nm">'+esc(p.n)+"</div><small>"+p.s+(m.full?' aciertos':' pts')+'</small><div class="blk">'+(i+1)+"</div></div>":""};
  $("end").innerHTML='<h2 style="text-align:center">Podio</h2><div class="podium">'+pod(1,"p2")+pod(0,"p1")+pod(2,"p3")+"</div>"+(b.length>3?b.slice(3,8).map(function(p,i){return'<div class="row"><span class="rk">'+(i+4)+'</span><span class="em">'+em(p.a)+'</span><span class="nm">'+esc(p.n)+"</span><b>"+p.s+"</b></div>"}).join(""):"")+'<br><button class="p" onclick="location.href=location.pathname">Jugar de nuevo</button>';
  if(m.full){FREV=m.rev;FOK=m.ok;$("end").insertAdjacentHTML("beforeend",revHTML())}if(m.rank===1)confetti()}
}

var FQ=[],FA=[],FI=0,FEND=0,ftm=null,FREV=null,FOK=0,fsure=false;
function fclock(l){var s=Math.max(0,Math.ceil(l/1000)),h=Math.floor(s/3600),mi=Math.floor(s%3600/60),se=s%60;return h+":"+(mi<10?"0":"")+mi+":"+(se<10?"0":"")+se}
function fullStart(m){scr("game");FQ=m.qs;FA=[];FI=0;fsure=false;FEND=Date.now()+m.left;clearInterval(ftm);fdraw();
 ftm=setInterval(function(){var l=Math.max(0,FEND-Date.now()),c=$("fck");if(c){c.textContent="⏱️ "+fclock(l);c.classList.toggle("low",l<300000&&l>0)}},500)}
function fdraw(){var q=FQ[FI],n=FQ.length,d=0,i;for(i=0;i<n;i++)if(FA[i]!=null)d++;
 $("game").innerHTML='<div class="ftop"><div class="fck" id="fck">⏱️ '+fclock(FEND-Date.now())+'</div><span class="cnt">Respondidas '+d+" / "+n+'</span></div><div class="card q">'+(FI+1)+". "+esc(q.q)+'</div><div class="grid">'+q.o.map(function(o,k){return'<button class="ans'+(FA[FI]===k?" mine":"")+'" data-i="'+k+'"><b>'+"ABCDE"[k]+"</b><span>"+esc(o)+"</span></button>"}).join("")+'</div><div class="fnav"><button id="fp"'+(FI?"":" disabled")+'>← Anterior</button><button id="fn"'+(FI<n-1?"":" disabled")+'>Siguiente →</button></div><div class="fmap">'+FQ.map(function(_,k){return'<button class="fm'+(FA[k]!=null?" on":"")+(k===FI?" cur":"")+'" data-k="'+k+'">'+(k+1)+"</button>"}).join("")+'</div><button class="p" id="fsb">'+(fsure?"¿Entregar ya? Faltan "+(n-d)+" sin responder. Toca otra vez":"Entregar examen")+"</button>";
 document.querySelectorAll("#game .ans").forEach(function(b){b.onclick=function(){var k=+b.dataset.i;FA[FI]=k;ws.send(JSON.stringify({t:"fa",i:FI,a:k}));fsure=false;fdraw()}});
 $("fp").onclick=function(){FI--;fsure=false;fdraw()};$("fn").onclick=function(){FI++;fsure=false;fdraw()};
 document.querySelectorAll(".fm").forEach(function(b){b.onclick=function(){FI=+b.dataset.k;fsure=false;fdraw()}});
 $("fsb").onclick=function(){if(!fsure){fsure=true;fdraw();return}ws.send(JSON.stringify({t:"fsub"}));clearInterval(ftm);$("game").innerHTML='<p class="msg">Entregando...</p>'}}
function revHTML(){if(!FREV)return"";var h='<h3 style="margin:18px 0 8px">Tu revisión: '+FOK+" / "+FQ.length+" correctas</h3>";
 FREV.forEach(function(r,i){var q=FQ[i],ok=r.m===r.c;h+='<div class="card rv"><b>'+(i+1)+". "+(ok?"✅":(r.m<0?"⚪ Sin responder":"❌"))+"</b> "+esc(q.q)+(ok?"":"<div>Tu respuesta: "+(r.m<0?"—":esc(q.o[r.m]))+"</div>")+"<div>Correcta: <b>"+esc(q.o[r.c])+"</b></div>"+(r.e?'<div class="expl">'+esc(r.e)+"</div>":"")+"</div>"});return h}
function fullDone(m){FREV=m.rev;FOK=m.ok;clearInterval(ftm);$("game").innerHTML='<div class="card" style="text-align:center"><h2>¡Examen entregado! 🎉</h2><div class="pin">'+m.ok+" / "+m.nq+'</div><p class="msg">Esperando a los demás para ver el podio...</p></div>'+revHTML()}
loadHash();
</script></body></html>
`;

const rooms = new Map();
const send = (ws, m) => { if (ws.readyState === 1) ws.send(JSON.stringify(m)); };
const sorted = (r) => [...r.players.values()].sort((a, b) => b.s - a.s || (a.ft || 0) - (b.ft || 0));
const board = (r) => sorted(r).map((p) => ({ n: p.n, a: p.a, s: p.s }));
const bc = (r, m) => r.players.forEach((p) => send(p.ws, m));
const lobby = (r) => r.players.forEach((p) => send(p.ws, { t: "room", pin: r.pin, host: p.ws === r.host, players: board(r), full: r.mode === "full", nq: r.qs.length, mins: r.total / 60 }));

function clean(ex) {
  if (!ex || !Array.isArray(ex.qs)) return null;
  const qs = ex.qs.slice(0, 80).filter((q) => q && typeof q.q === "string" && q.q.length <= 600 && Array.isArray(q.o) && q.o.length >= 2 && q.o.length <= 5 && q.o.every((o) => typeof o === "string" && o.length <= 200) && Number.isInteger(q.c) && q.c >= 0 && q.c < q.o.length)
    .map((q) => ({ q: q.q, o: q.o, c: q.c, e: typeof q.e === "string" ? q.e.slice(0, 400) : "" }));
  return qs.length ? qs : null;
}
function ask(r) {
  const q = r.qs[r.i];
  r.state = "q"; r.t0 = Date.now(); r.ans = new Map();
  bc(r, { t: "q", i: r.i, total: r.qs.length, q: q.q, o: q.o, secs: r.secs });
  clearTimeout(r.tm); r.tm = setTimeout(() => reveal(r), r.secs * 1000 + 400);
}
function reveal(r) {
  if (r.state !== "q") return;
  clearTimeout(r.tm); r.state = "r";
  const q = r.qs[r.i];
  r.players.forEach((p) => {
    const a = r.ans.get(p.id); p.last = 0;
    if (a && a.i === q.c) { p.last = Math.round(500 + 500 * Math.max(0, 1 - a.ms / (r.secs * 1000))); p.s += p.last; }
  });
  const so = sorted(r), b = board(r), last = r.i === r.qs.length - 1;
  r.players.forEach((p) => { const a = r.ans.get(p.id); send(p.ws, { t: "reveal", c: q.c, e: q.e, mine: a ? a.i : -1, gain: p.last, board: b, last, rank: so.indexOf(p) + 1, n: so.length }); });
  r.tm = setTimeout(() => next(r), 8000);
}
function next(r) {
  if (r.state !== "r") return;
  clearTimeout(r.tm); r.i++;
  if (r.i >= r.qs.length) { r.state = "end"; { const so = sorted(r), b = board(r); r.players.forEach((p) => send(p.ws, { t: "end", board: b, rank: so.indexOf(p) + 1 })); } return; }
  ask(r);
}
function startFull(r) {
  r.state = "full";
  const qs = r.qs.map((q) => ({ q: q.q, o: q.o }));
  r.players.forEach((p) => { p.fa = []; p.sub = false; send(p.ws, { t: "full", qs, left: r.total * 1000 }); });
  clearTimeout(r.tm); r.tm = setTimeout(() => finishFull(r), r.total * 1000 + 2000);
}
const fscore = (r, p) => { p.s = r.qs.reduce((a, q, i) => a + (p.fa[i] === q.c ? 1 : 0), 0); };
const frev = (r, p) => r.qs.map((q, i) => ({ c: q.c, m: p.fa[i] == null ? -1 : p.fa[i], e: q.e }));
function finishFull(r) {
  if (r.state !== "full") return;
  clearTimeout(r.tm); r.state = "end";
  r.players.forEach((p) => { if (!p.sub) { p.sub = true; p.ft = Date.now(); } fscore(r, p); });
  const so = sorted(r), b = board(r);
  r.players.forEach((p) => send(p.ws, { t: "end", full: true, board: b, rank: so.indexOf(p) + 1, ok: p.s, rev: frev(r, p) }));
}
const chk = (r) => { if ([...r.players.values()].every((p) => p.sub)) finishFull(r); };
function join(r, ws, nick, av) {
  let n = nick, k = 2;
  while ([...r.players.values()].some((p) => p.n === n)) n = nick + " " + k++;
  ws.room = r; r.players.set(ws.id, { id: ws.id, n, a: Number.isInteger(av) && av >= 0 && av < 12 ? av : 0, s: 0, ws, last: 0 });
  lobby(r);
}
const server = http.createServer((req, res) => {
  const p = new URL(req.url, "http://x").pathname;
  if (p === "/healthz") { res.writeHead(200, { "content-type": "text/plain" }); res.end("ok"); return; }
  if (p === "/" || p === "/sala") {
    res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
    res.end(PAGE); return;
  }
  res.writeHead(404, { "content-type": "text/plain; charset=utf-8" }); res.end("No encontrado");
});
const wss = new WebSocketServer({ server, maxPayload: 256 * 1024 });
wss.on("connection", (ws) => {
  ws.id = Math.random().toString(36).slice(2);
  ws.alive = true; ws.on("pong", () => { ws.alive = true; });
  ws.on("message", (raw) => {
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (!m || typeof m !== "object") return;
    const nick = String(m.nick || "").trim().slice(0, 20);
    if (m.t === "create" && !ws.room) {
      const qs = clean(m.exam);
      if (!qs || !nick) return send(ws, { t: "err", m: "Examen invalido o falta el apodo." });
      let pin; do { pin = String(Math.floor(100000 + Math.random() * 900000)); } while (rooms.has(pin));
      const secs = Math.min(60, Math.max(10, Number(m.secs) || 20));
      const r = { pin, host: ws, qs, secs, state: "lobby", i: -1, players: new Map(), ans: new Map(), ts: Date.now(), mode: m.exam && m.exam.mode === "full" ? "full" : "kahoot", total: Math.min(9000, Math.max(60, Number(m.exam && m.exam.secs) || 3600)) };
      rooms.set(pin, r); join(r, ws, nick, m.av);
    } else if (m.t === "join" && !ws.room) {
      const r = rooms.get(String(m.pin || ""));
      if (!r) return send(ws, { t: "err", m: "No existe esa sala." });
      if (r.state !== "lobby") return send(ws, { t: "err", m: "La partida ya empezo." });
      if (r.players.size >= 30) return send(ws, { t: "err", m: "La sala esta llena." });
      if (!nick) return send(ws, { t: "err", m: "Escribe tu apodo." });
      join(r, ws, nick, m.av);
    } else if (ws.room) {
      const r = ws.room;
      if (m.t === "start" && ws === r.host && r.state === "lobby") { if (r.mode === "full") startFull(r); else { r.i = 0; ask(r); } }
      else if (m.t === "fa" && r.mode === "full" && r.state === "full") { const p = r.players.get(ws.id), q = r.qs[m.i]; if (p && !p.sub && q && Number.isInteger(m.a) && m.a >= 0 && m.a < q.o.length) p.fa[m.i] = m.a; }
      else if (m.t === "fsub" && r.mode === "full" && r.state === "full") { const p = r.players.get(ws.id); if (p && !p.sub) { p.sub = true; p.ft = Date.now(); fscore(r, p); send(ws, { t: "fdone", ok: p.s, nq: r.qs.length, rev: frev(r, p) }); chk(r); } }
      else if (m.t === "answer" && r.state === "q" && !r.ans.has(ws.id) && Number.isInteger(m.i)) {
        r.ans.set(ws.id, { i: m.i, ms: Date.now() - r.t0 });
        if (r.ans.size >= r.players.size) reveal(r);
      } else if (m.t === "next" && ws === r.host) next(r);
    }
  });
  ws.on("close", () => {
    const r = ws.room; if (!r) return;
    if (r.mode === "full" && r.state === "full") { const p = r.players.get(ws.id); if (p && !p.sub) { p.sub = true; p.ft = Date.now(); fscore(r, p); } chk(r); return; }
    r.players.delete(ws.id);
    if (ws === r.host || !r.players.size) {
      clearTimeout(r.tm); if (r.state !== "end") bc(r, { t: "err", m: "El anfitrion salio. La partida termino." }); rooms.delete(r.pin);
    } else if (r.state === "lobby") lobby(r);
    else if (r.state === "q" && r.ans.size >= r.players.size) reveal(r);
  });
});
setInterval(() => { for (const [k, r] of rooms) if (Date.now() - r.ts > 4 * 3600 * 1000) { clearTimeout(r.tm); rooms.delete(k); } }, 600000).unref();

// Ping cada 25 s: evita que Render corte las conexiones inactivas y limpia las muertas
setInterval(() => { for (const c of wss.clients) { if (c.alive === false) { c.terminate(); continue; } c.alive = false; try { c.ping(); } catch {} } }, 25000).unref();

export default server;
