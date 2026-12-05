(function(){
var $=function(i){return document.getElementById(i)},T=[],cur=-1,au=$('au'),shuf=false,lp=false,meta={},names={},query='',wantPlay=false,autoStarted=false;
function fmt(s){if(!isFinite(s))return'0:00';return Math.floor(s/60)+':'+('0'+Math.floor(s%60)).slice(-2)}
function num(i){return String(i+1).padStart(2,'0')}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')}
function base(u){var n=u.split('/').pop();try{return decodeURIComponent(n)}catch(e){return n}}
function clean(u){var n=base(u).replace(/\.[a-z0-9]+$/i,'').replace(/[-_]+/g,' ').replace(/\s+/g,' ').trim();return n||base(u)}
function hay(t){return (t.name+' '+t.keys+' '+t.raw).toLowerCase()}
function match(t){if(!query.trim())return true;var h=hay(t),ts=query.toLowerCase().split(/\s+/);for(var i=0;i<ts.length;i++)if(h.indexOf(ts[i])<0)return false;return true}
var vis=[];
function render(){vis=[];var h='',c=0;for(var i=0;i<T.length;i++){var t=T[i];if(!t)continue;if(match(t)){vis.push(i);c++;h+='<div class="row'+(i===cur?' cur':'')+'" data-i="'+i+'"><span class="n">'+num(i)+'</span><span class="nm">'+esc(t.name)+'</span></div>'}}$('list').innerHTML=h;var q=query.trim();$('cnt').textContent=q?'Найдено: '+c+' из '+T.length:'Треки: '+c+' / '+T.length}
function info(){var t=T[cur];$('num').textContent=t?num(cur):'--';$('ttl').textContent=t?t.name:'Нет трека';$('npA').textContent=t?num(cur)+' · '+t.name:'— выбери трек —';$('npB').textContent=t?'MARM RADIO':'\u00a0'}
function play(i){if(!T[i])return;cur=i;au.src=T[i].url;au.play().catch(function(){});info();render();var r=document.querySelector('.row.cur');if(r&&r.scrollIntoView)r.scrollIntoView({block:'nearest'})}
function step(d){var f=vis.length?vis.slice():T.map(function(_,i){return i});if(!f.length)return;if(shuf&&f.length>1){var n;do{n=f[Math.floor(Math.random()*f.length)]}while(n===cur);return play(n)}var p=f.indexOf(cur);if(p<0)p=d>0?-1:f.length;play(f[(p+d+f.length)%f.length])}
function toggle(){if(cur<0){step(1);return}au.paused?au.play().catch(function(){}):au.pause()}
function ui(){var p=au.paused;$('pl').textContent=p?'▶':'❚❚';$('npI').textContent=p?'▶':'❚❚';$('fab').classList.toggle('playing',!p)}
au.onplay=au.onpause=ui;au.volume=.6;
au.ontimeupdate=function(){var r=au.duration?au.currentTime/au.duration:0;$('seek').firstChild.style.width=r*100+'%';$('npP').style.width=r*100+'%';$('tm').textContent=fmt(au.currentTime)+' / '+fmt(au.duration)};
au.onended=function(){lp?play(cur):step(1)};
$('seek').onclick=function(e){var b=this.getBoundingClientRect();if(au.duration)au.currentTime=(e.clientX-b.left)/b.width*au.duration};
$('pl').onclick=toggle;$('pv').onclick=function(){step(-1)};$('nx').onclick=function(){step(1)};
$('sh').onclick=function(){shuf=!shuf;this.classList.toggle('on',shuf)};$('lp').onclick=function(){lp=!lp;this.classList.toggle('on',lp)};
$('vol').oninput=function(){au.volume=this.value};
var q=$('q');if(q)q.oninput=function(){query=this.value;render()};
$('list').onclick=function(e){var r=e.target.closest('.row');if(r&&T[+r.dataset.i])play(+r.dataset.i)};
function open(){$('win').classList.add('show')}
$('fab').onclick=function(){$('win').classList.toggle('show')};$('x').onclick=function(){$('win').classList.remove('show')};
$('miniBtn').onclick=open;
[].forEach.call(document.querySelectorAll('[data-go]'),function(l){l.onclick=function(){if(l.dataset.go==='Music')open()}});
var bar=$('bar'),dx=0,dy=0,drag=false;
bar.onpointerdown=function(e){if(e.target.tagName==='BUTTON')return;var w=$('win'),b=w.getBoundingClientRect();w.style.transform='none';w.style.left=b.left+'px';w.style.top=b.top+'px';dx=e.clientX-b.left;dy=e.clientY-b.top;drag=true;bar.setPointerCapture(e.pointerId)};
bar.onpointermove=function(e){if(!drag)return;var w=$('win');w.style.left=Math.max(0,Math.min(innerWidth-80,e.clientX-dx))+'px';w.style.top=Math.max(0,Math.min(innerHeight-40,e.clientY-dy))+'px'};
bar.onpointerup=function(){drag=false};
function metaFor(u){var bn=base(u),b=bn.replace(/\.[a-z0-9]+$/i,''),n=clean(u);return meta[b]||meta[n]||meta[bn]||meta['music/'+bn]||meta[u]||{}}
function track(u){var m=metaFor(u),nm=clean(u);var b=base(u).replace(/\.[a-z0-9]+$/i,'');return {url:u,raw:u,name:m.name||names[b]||names[nm]||nm,keys:(m.keywords||'')+' '+nm}}
function build(files){files.sort(function(a,b){return a.localeCompare(b,undefined,{numeric:true})});T=files.map(track);cur=-1;render();info();ui();var f=[];for(var i=0;i<T.length;i++)f.push(i);if(wantPlay&&!autoStarted&&f.length){autoStarted=true;play(f[0])}}
function manifest(){var files=window.MUSIC_FILES||window.TRACK_FILES||[];if(files.length)return build(files);probe()}
function probe(){var bases=['','music/'],N=30,found=new Array(N),left=N;
function done(){if(--left>0)return;build(found.filter(Boolean))}
function one(i){var nm=('0'+(i+1)).slice(-2)+'.mp3',k=0;
function next(){if(k>=bases.length){found[i]=null;return done()}var u=bases[k++]+nm,a=new Audio(),fin=false;
function ok(){if(fin)return;fin=true;clearTimeout(tm);a.src='';found[i]=u;done()}
function no(){if(fin)return;fin=true;clearTimeout(tm);a.src='';next()}
var tm=setTimeout(no,5000);a.preload='metadata';a.onloadedmetadata=ok;a.oncanplay=ok;a.onerror=no;a.src=u}
next()}
for(var i=0;i<N;i++)one(i)}
function scan(){if(!window.fetch)return manifest();fetch('music/').then(function(r){if(!r.ok)throw new Error('no dir');return r.text()}).then(function(html){var files=[],re=/href="([^"]+)"/g,m;while((m=re.exec(html))){var h=m[1];if(h.indexOf('?')>=0)continue;var name;try{name=decodeURIComponent(h)}catch(e){name=h}if(!name||name.charAt(name.length-1)==='/'||name==='..'||name==='.'||name.indexOf('../')===0)continue;var rel=name.replace(/^\/+/, '');if(rel.indexOf('music/')===0)rel=rel.slice(6);if(!/\.(mp3|wav|ogg|m4a|flac|aac|opus)$/i.test(rel))continue;files.push('music/'+encodeURIComponent(rel))}if(!files.length)throw new Error('empty');build(files)}).catch(manifest)}
function applyMeta(){meta=window.TRACK_META||window.TRACK_KEYWORDS||{};names=window.TRACKS||{}}
var eb=$('enterBtn');if(eb)eb.onclick=function(){var ov=$('enter');if(ov&&ov.parentNode)ov.parentNode.removeChild(ov);document.body.classList.remove('enter-locked');wantPlay=true;var f=T.map(function(_,i){return i});if(f.length)play(f[0])};
applyMeta();render();info();ui();
var s=document.createElement('script');s.src='tracks.js';s.onload=s.onerror=function(){applyMeta();scan()};document.head.appendChild(s);
setTimeout(function(){$('ad').classList.add('show')},2500);$('adx').onclick=function(){$('ad').classList.remove('show')};
})();
