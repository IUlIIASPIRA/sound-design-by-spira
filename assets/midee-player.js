/* midee sound player for the Sound Design by Spira site.
   Built by tools/build_sound_player.py into assets/midee-player.js.
   Usage on a page:
     <div id="midee-plug-host"></div>          (the knob + drag-video block)
     <script src="assets/midee-player.js" defer></script>
     window.mideeOpen('Donk')                  (opens the window for a sound)
   The window sends document event 'midee-lesson' {detail: lessonNumber} for "Open the lesson". */
(function(){
const CSS=`/* window */
.scrim{position:fixed;inset:0;background:rgba(17,16,18,.45);opacity:0;pointer-events:none;transition:opacity .2s;z-index:20}
.w.open .scrim{opacity:1;pointer-events:auto}
.win{position:fixed;z-index:21;left:50%;top:50%;width:min(1060px,calc(100vw - 32px));max-height:calc(100vh - 40px);display:flex;flex-direction:column;background:var(--paper);box-shadow:0 30px 70px -20px rgba(0,0,0,.65),0 2px 0 rgba(0,0,0,.2);transform:translate(-50%,-46%) rotate(-.5deg) scale(.97);opacity:0;pointer-events:none;transition:transform .25s cubic-bezier(.2,.8,.2,1),opacity .2s}
.w.open .win{transform:translate(-50%,-50%) rotate(-.5deg);opacity:1;pointer-events:auto}
.win .tape{position:absolute;top:-9px;width:110px;height:20px;background:var(--lime);opacity:.85;mix-blend-mode:multiply;z-index:3}
.win .tape.l{left:24px;transform:rotate(-4deg)}.win .tape.r{right:40px;transform:rotate(3deg);background:var(--blue)}
.tbar{display:flex;align-items:center;gap:12px;background:var(--ink);color:var(--paper);padding:9px 14px;flex:none}
.dots{display:flex;gap:7px}.dots span{width:12px;height:12px;border-radius:50%;background:var(--red)}.dots span:nth-child(2){background:var(--lime)}.dots span:nth-child(3){background:var(--blue)}
.tbar .t{font-family:var(--mono);font-size:12px;text-transform:uppercase;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tbar .t b{color:var(--lime)}
.tbar .x{width:28px;height:28px;border-radius:50%;background:var(--paper);color:var(--ink);font-size:18px;font-weight:700;line-height:1}
.wbody{display:grid;grid-template-columns:250px 1fr;min-height:0;overflow:auto}

/* library list (like the midee plugin) */
.lib{border-right:1.5px solid var(--ink);padding:14px 12px;display:flex;flex-direction:column;gap:8px}
.lib h4{font-family:var(--mono);font-size:11px;text-transform:uppercase;display:flex;justify-content:space-between;margin-bottom:2px}
.lib h4 span{color:var(--grey)}
.item{display:grid;grid-template-columns:52px 1fr;gap:9px;align-items:center;text-align:left;padding:7px;border:1.5px solid transparent;background:#fff;box-shadow:0 1px 0 rgba(0,0,0,.08)}
.item.on{border-color:var(--ink);background:var(--lime)}
.item svg{width:52px;height:38px;background:var(--cream);border:1px solid rgba(0,0,0,.15);display:block}
.item b{display:block;font-weight:800;font-size:13.5px;line-height:1.1}
.item small{display:block;font-family:var(--mono);font-size:9.5px;text-transform:uppercase;color:var(--grey);margin-top:3px}
.lib .more{margin-top:auto;font-family:var(--mono);font-size:11px;text-transform:uppercase;text-decoration:underline;text-underline-offset:3px;padding-top:10px}

/* main */
.main{padding:16px 20px 20px;min-width:0}
.head{display:flex;align-items:center;gap:14px;flex-wrap:wrap}
.play{width:54px;height:54px;border-radius:50%;background:var(--red);color:var(--paper);font-size:20px;display:grid;place-items:center;box-shadow:0 3px 0 var(--ink);flex:none}
.play.on{background:var(--ink)}
.head h3{font-weight:900;font-size:clamp(24px,3vw,34px);letter-spacing:-.04em;line-height:.95}
.head .tags{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}
.tag{font-family:var(--mono);font-size:10.5px;text-transform:uppercase;border:1.2px solid var(--ink);padding:2px 6px}
.tag.inst{background:var(--red);color:var(--paper);border-color:var(--red)}
.tag.free{background:var(--lime)}
.head .lsn{margin-left:auto;font-family:var(--mono);font-size:11px;text-transform:uppercase;text-align:right;line-height:1.45}
.head .lsn b{display:inline-block;background:var(--blue);color:var(--paper);padding:2px 6px}

/* MIDI clip */
.clip{margin-top:14px;border:1.5px solid var(--ink);background:#fff}
.clip .ch{display:flex;justify-content:space-between;align-items:center;background:var(--blue);color:var(--paper);font-family:var(--mono);font-size:11px;text-transform:uppercase;padding:4px 8px;gap:14px}
.clip .ch span:first-child{flex:none}
.clip .ch span:last-child{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;opacity:.8}
.roll{position:relative;height:210px;display:grid;grid-template-columns:34px 1fr}
.keys{position:relative;border-right:1.5px solid var(--ink);background:var(--cream)}
.keys span{position:absolute;right:3px;font-family:var(--mono);font-size:8.5px;transform:translateY(-50%)}
.grid{position:relative;overflow:hidden}
.grid .row{position:absolute;left:0;right:0}
.grid .row.blk{background:rgba(17,16,18,.055)}
.grid .bar{position:absolute;top:0;bottom:0;width:1px;background:rgba(17,16,18,.12)}
.grid .bar.b{background:rgba(17,16,18,.45)}
.grid .n{position:absolute;background:var(--red);border:1px solid rgba(17,16,18,.55);border-radius:1.5px;transition:background .05s}
.grid .n.hit{background:var(--lime)}
.grid .ph{position:absolute;top:0;bottom:0;width:2px;background:var(--ink);left:0;opacity:0}
.grid .ph.on{opacity:1}
.ruler{display:grid;grid-template-columns:34px 1fr;border-top:1.5px solid var(--ink);font-family:var(--mono);font-size:9.5px}
.ruler div{position:relative;height:16px}
.ruler span{position:absolute;top:2px;transform:translateX(3px)}

/* device chain */
.inside{margin-top:16px}
.inside h4{font-weight:900;text-transform:uppercase;font-size:15px;letter-spacing:-.01em;display:flex;gap:10px;align-items:baseline;flex-wrap:wrap}
.inside h4 small{font-family:var(--mono);font-size:10.5px;font-weight:400;text-transform:uppercase;color:var(--grey)}
.chain{display:flex;gap:0;align-items:center;overflow-x:auto;padding:12px 2px 6px}
.dv{flex:none;width:128px;align-self:center;background:#fff;box-shadow:0 1px 0 rgba(0,0,0,.12),0 8px 14px -10px rgba(0,0,0,.45);position:relative;display:flex;flex-direction:column}
.dv .lab{position:absolute;top:-9px;left:8px;font-family:var(--mono);font-size:9.5px;font-weight:700;text-transform:uppercase;padding:1px 6px;color:var(--paper)}
.dv.inst{width:178px;outline:2.5px solid var(--red)}
.dv.inst .lab{background:var(--red)}.dv.fx .lab{background:var(--blue)}.dv.midi .lab{background:var(--orange)}
.dv .pic{height:64px;background:#9b9b9b center/cover no-repeat;border-bottom:1px solid rgba(0,0,0,.2)}
.dv .pic.none{background:repeating-linear-gradient(135deg,#bdb8ae 0 6px,#c9c4ba 6px 12px);display:grid;place-items:center;font-family:var(--mono);font-size:9px;text-transform:uppercase;color:#5b564e}
.dv b{display:block;font-weight:800;font-size:13px;padding:6px 8px 7px;line-height:1.1}
.rack{flex:none;border:1.5px dashed var(--ink);padding:16px 8px 8px;position:relative;display:flex;flex-direction:column;gap:14px;align-self:center}
.rack .rl{position:absolute;top:-9px;left:8px;background:var(--paper);font-family:var(--mono);font-size:9.5px;font-weight:700;text-transform:uppercase;padding:0 5px}
.layer{display:flex;align-items:stretch}
.arrow{flex:none;align-self:center;width:26px;text-align:center;font-weight:900;font-size:18px;color:var(--ink)}
.legend{display:flex;gap:14px;flex-wrap:wrap;font-family:var(--mono);font-size:10.5px;text-transform:uppercase;margin-top:8px}
.legend span::before{content:"";display:inline-block;width:10px;height:10px;margin-right:5px;vertical-align:-1px;background:var(--c)}
.wfoot{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;border-top:1.5px solid var(--ink);padding:9px 16px;font-family:var(--mono);font-size:11px;text-transform:uppercase;flex:none}
.wfoot a{color:inherit}

@media (max-width:760px){
  body{padding:20px 12px 60px}
  .board{padding:22px 16px}
  .wbody{grid-template-columns:1fr;grid-auto-rows:max-content}
  .lib{border-right:0;border-bottom:1.5px solid var(--ink);flex-direction:row;overflow-x:auto}
  .lib h4,.lib .more{display:none}
  .item{min-width:220px}
  .head .lsn{margin-left:0;text-align:left}
  .roll{height:170px}
  .win{top:auto;bottom:0;left:0;width:100%;max-height:92vh;transform:translateY(100%)}
  .w.open .win{transform:none}
}

/* midee plugin block */
.plug{margin-top:34px;background:var(--ink);color:var(--paper);padding:34px;display:grid;grid-template-columns:340px 1fr;gap:34px;align-items:center;box-shadow:0 14px 30px -14px rgba(0,0,0,.5)}
.plug h2{grid-column:1/-1;font-weight:900;text-transform:uppercase;font-size:clamp(34px,5vw,64px);letter-spacing:-.05em;line-height:.86;color:var(--lime)}
.plug h2 em{font-style:normal;text-transform:lowercase;color:var(--blue)}
.knobw{display:flex;flex-direction:column;align-items:center;gap:10px}
.knob{width:300px;height:300px;touch-action:none;cursor:grab;user-select:none;outline:none}
.knob:focus-visible{outline:2px dashed var(--lime);outline-offset:6px;border-radius:50%}
.knob:active{cursor:grabbing}
.knob .body{transition:transform .12s}
.kname{font-weight:900;font-size:44px;letter-spacing:-.04em;line-height:1;text-align:center}
.kcount{font-family:var(--mono);font-size:12px;text-transform:uppercase;color:var(--lime);text-align:center}
.khint{font-family:var(--mono);font-size:10.5px;text-transform:uppercase;color:#9a958c}
.vid{background:var(--paper);color:var(--ink);transform:rotate(.6deg);box-shadow:0 20px 40px -18px rgba(0,0,0,.8);position:relative}
.vid .tape{position:absolute;top:-9px;left:40%;width:100px;height:20px;background:var(--lime);opacity:.85;mix-blend-mode:multiply;z-index:2}
.vid video{display:block;width:100%;aspect-ratio:560/316;background:#000}
.steps3{display:grid;grid-template-columns:repeat(3,1fr);border-top:1.5px solid var(--ink)}
.steps3 div{padding:9px 12px;font-weight:800;font-size:14px;line-height:1.15}
.steps3 div+div{border-left:1.5px solid var(--ink)}
.steps3 i{display:block;font-style:normal;font-family:var(--mono);font-size:10px;font-weight:400;text-transform:uppercase;color:var(--red);margin-bottom:3px}
.plug .say{font-size:17px;line-height:1.4;margin:18px 0 16px;max-width:560px;color:#e9e5dc}
.plug .pk{grid-column:1/-1;justify-self:start;font-family:var(--mono);font-weight:700;font-size:13px;text-transform:uppercase;letter-spacing:.04em;background:var(--lime);color:var(--ink);padding:4px 9px;transform:rotate(-1.5deg);margin-bottom:-20px}
.plug .btns{display:flex;gap:10px;flex-wrap:wrap}
.btn{display:inline-flex;align-items:center;gap:8px;font-weight:900;text-transform:uppercase;font-size:16px;padding:14px 18px;background:var(--lime);color:var(--ink);text-decoration:none;box-shadow:0 3px 0 var(--red)}
.btn.sec{background:transparent;color:var(--paper);box-shadow:inset 0 0 0 1.5px var(--paper)}
@media (max-width:900px){.plug{grid-template-columns:1fr;padding:24px 18px}.knob{width:250px;height:250px}.steps3 div{font-size:12.5px}}
`;
const BASE=`*{box-sizing:border-box;margin:0;padding:0}button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}
.grainy{position:relative}.grainy::after{content:"";position:absolute;inset:0;background:var(--grain);opacity:.28;mix-blend-mode:multiply;pointer-events:none;border-radius:inherit}
:host{font-family:var(--display);color:var(--ink)}
.lsn button{font-family:var(--mono);font-size:11px;text-transform:uppercase;text-decoration:underline;text-underline-offset:3px;margin-top:4px}`;
const WIN=`<div class="scrim" id="scrim"></div>
<div class="win grainy" id="win" role="dialog" aria-modal="true" aria-labelledby="wt">
  <span class="tape l"></span><span class="tape r"></span>
  <div class="tbar"><div class="dots"><span></span><span></span><span></span></div><div class="t" id="wt"></div><button class="x" id="wx" aria-label="Close">×</button></div>
  <div class="wbody">
    <aside class="lib" id="lib"></aside>
    <div class="main" id="main"></div>
  </div>
  <div class="wfoot"><span>Examples from the midee library · 7,000 Ableton sounds</span><a href="#midee-plugin" id="toplug">Drag it into Ableton with midee →</a></div>
</div>
<audio id="au" loop preload="none"></audio>`;
const PLUG=`<section class="plug grainy" id="midee-plugin">
    <span class="pk">Part of the course</span>
    <h2>All these sounds. <em>in Ableton,</em> right now.</h2>
    <div class="knobw">
      <svg class="knob" id="knob" viewBox="0 0 300 300" role="slider" tabindex="0" aria-label="Sound type" aria-valuemin="0" aria-valuemax="16" aria-valuenow="0">
        <g id="ticks"></g>
        <path id="arcBg" fill="none" stroke="#3a373b" stroke-width="12" stroke-linecap="round"/>
        <path id="arc" fill="none" stroke="var(--red)" stroke-width="12" stroke-linecap="round"/>
        <g class="body" id="kbody">
          <circle cx="150" cy="150" r="92" fill="var(--lime)" stroke="var(--ink)" stroke-width="4"/>
          <circle cx="150" cy="150" r="70" fill="none" stroke="rgba(17,16,18,.18)" stroke-width="2"/>
          <rect x="146" y="64" width="8" height="46" rx="4" fill="var(--ink)"/>
        </g>
      </svg>
      <div class="kname" id="kname">Sub</div>
      <div class="kcount" id="kcount"></div>
      <div class="khint">Turn the knob: drag, scroll or arrow keys</div>
    </div>
    <div>
      <div class="vid"><span class="tape"></span>
        <video src="assets/midee-drag.mp4" poster="assets/midee-drag-poster.jpg" autoplay muted loop playsinline preload="metadata"></video>
        <div class="steps3"><div><i>1 · find</i>Search a sound in the midee plugin</div><div><i>2 · drag</i>Drop it on an empty MIDI track</div><div><i>3 · look inside</i>Notes, instrument, FX: all open</div></div>
      </div>
      <p class="say">midee is a plugin that lives inside Ableton, with 7,000 sounds made from Ableton's own devices. Most sounds from this course have dozens or hundreds of examples there. Drag one in, open it, and see how it's made.</p>
      <div class="btns"><a class="btn" href="#price">Learn to make them: grab a seat →</a><a class="btn sec" href="https://midee.me/" target="_blank" rel="noopener">What is midee →</a></div>
    </div>
  </section>`;

let D=null, loading=null, pr=null;
const load=()=>loading||(loading=fetch('assets/midee-sounds.json?v=20261128c').then(r=>r.json()).then(j=>D=j));

// ---------- window ----------
const wh=document.createElement('div'); wh.id='midee-win-host';
const wr=wh.attachShadow({mode:'open'});
wr.innerHTML=`<style>${BASE}${CSS}</style><div class="w" id="w">${WIN}</div>`;
const add=()=>document.body.appendChild(wh);
document.body?add():addEventListener('DOMContentLoaded',add);
const $=id=>wr.getElementById(id)||(pr&&pr.getElementById(id));
const pad=n=>String(n).padStart(2,'0');
const isBlack=k=>[1,3,6,8,10].includes(k%12);
const url=e=>`https://midee.fra1.digitaloceanspaces.com/midee/tracks/${e.id}/render/${e.bpm}.mp4`;
const isBuilt=n=>D.built.includes(n);
let cur=null, ex=null, raf=0;
const au=$('au');

function thumb(e){
  const ks=e.notes.map(n=>n[2]), lo=Math.min(...ks), hi=Math.max(...ks), span=Math.max(hi-lo,1);
  return `<svg viewBox="0 0 52 38" preserveAspectRatio="none">${e.notes.map(n=>`<rect x="${n[0]/e.len*52}" y="${3+(hi-n[2])/span*30}" width="${Math.max(n[1]/e.len*52,.8)}" height="3" fill="#e3121b"/>`).join('')}</svg>`;
}
async function open(name){
  await load();
  cur=D.sounds.find(s=>s.sound===name); if(!cur||!cur.ex.length) return false;
  $('wt').innerHTML=`midee · <b>${cur.sound}</b> · ${isBuilt(cur.lesson)?'you build it in':'unlocks after'} lesson ${cur.lesson}`;
  $('lib').innerHTML=`<h4>Examples <span>${cur.ex.length} from midee</span></h4>`+cur.ex.map((e,j)=>`<button class="item" data-j="${j}">${thumb(e)}<span><b>${e.title}</b><small>${e.plugin} · ${e.key||'—'} · ${e.bpm} BPM</small></span></button>`).join('')+`<a class="more" href="https://midee.me/p/default" target="_blank" rel="noopener">Browse the library →</a>`;
  $('w').classList.add('open'); document.documentElement.style.overflow='hidden';
  pick(0); $('wx').focus();
  return true;
}
function pick(j){
  ex=cur.ex[j];
  wr.querySelectorAll('.item').forEach(b=>b.classList.toggle('on',+b.dataset.j===j));
  stop();
  const ks=ex.notes.map(n=>n[2]); let lo=Math.min(...ks)-2, hi=Math.max(...ks)+2;
  if(hi-lo<12){const m=(hi+lo)/2;lo=Math.round(m-6);hi=lo+12}
  const rows=hi-lo+1, rh=100/rows, L=ex.len;
  let g='';
  for(let k=hi;k>=lo;k--) if(isBlack(k)) g+=`<div class="row blk" style="top:${(hi-k)*rh}%;height:${rh}%"></div>`;
  for(let b=0;b<=L;b++) g+=`<div class="bar ${b%4==0?'b':''}" style="left:${b/L*100}%"></div>`;
  g+=ex.notes.map((n,q)=>`<div class="n" data-q="${q}" style="left:${n[0]/L*100}%;width:${Math.max(n[1]/L*100,.35)}%;top:${(hi-n[2])*rh}%;height:${rh}%;opacity:${.45+.55*n[3]/127}"></div>`).join('');
  g+='<div class="ph" id="ph"></div>';
  let keys='';for(let k=hi;k>=lo;k--) if(k%12==0) keys+=`<span style="top:${(hi-k+.5)*rh}%">C${Math.floor(k/12)-2}</span>`;
  let ruler='';for(let b=0;b<L;b+=4) ruler+=`<span style="left:${b/L*100}%">${b/4+1}</span>`;
  const flat=[];(function walk(a){a.forEach(c=>Array.isArray(c)?flat.push(c):c.layers.forEach(walk))})(ex.chain);
  const insts=flat.filter(c=>c[1]=='inst'), nfx=flat.filter(c=>c[1]=='fx').length, nmidi=flat.filter(c=>c[1]=='midi').length;
  const inst=insts[0];
  const dev=c=>`<div class="dv ${c[1]}"><span class="lab">${c[1]=='inst'?'Instrument':c[1]=='midi'?'MIDI FX':'FX'}</span>${c[2]?`<div class="pic" style="background-image:url(assets/devices/shots/${c[2]}.webp)"></div>`:`<div class="pic none">${c[1]=='inst'?'instrument':'effect'}</div>`}<b>${c[0]}</b></div>`;
  const row=a=>a.map((c,q)=>(q?'<div class="arrow">→</div>':'')+(Array.isArray(c)?dev(c):`<div class="rack"><span class="rl">${c.rack} · ${c.layers.length} layers</span>${c.layers.map(l=>`<div class="layer">${row(l)}</div>`).join('')}</div>`)).join('');
  const sum=[insts.length==1?'1 instrument':`${insts.length} instruments layered`, nmidi?`${nmidi} MIDI FX`:'', nfx?`${nfx} FX`:''].filter(Boolean).join(' + ');
  $('main').innerHTML=`
    <div class="head">
      <button class="play" id="pl" aria-label="Play"><svg width="1em" height="1em" viewBox="0 0 10 10" aria-hidden="true" style="display:block"><path d="M2.2 1.2v7.6L9 5z" fill="currentColor"/></svg></button>
      <div><h3>${ex.title}</h3><div class="tags">${inst?`<span class="tag inst">${inst[0]}</span>`:''}<span class="tag">${ex.key||'no key'}</span><span class="tag">${ex.bpm} BPM</span><span class="tag">${L/4} bars</span>${ex.free?'<span class="tag free">Free on midee</span>':''}</div></div>
      <div class="lsn">${isBuilt(cur.lesson)?'You build a '+cur.sound.toLowerCase()+' in':'Unlocks after'}<br><b>Lesson ${pad(cur.lesson)}</b><br><button id="tolsn">Open the lesson →</button></div>
    </div>
    <div class="clip"><div class="ch"><span>MIDI clip · ${ex.notes.length} notes</span><span>${ex.name}</span></div>
      <div class="roll"><div class="keys">${keys}</div><div class="grid" id="grid">${g}</div></div>
      <div class="ruler"><div></div><div>${ruler}</div></div></div>
    <div class="inside"><h4>What's inside <small>${sum}</small></h4>
      <div class="chain">${row(ex.chain)}</div>
      <div class="legend"><span style="--c:var(--orange)">MIDI FX change the notes</span><span style="--c:var(--red)">Instrument makes the sound</span><span style="--c:var(--blue)">FX shape it after</span></div></div>`;
  $('pl').onclick=toggle;
  $('tolsn').onclick=()=>{const n=cur.lesson;close();document.dispatchEvent(new CustomEvent('midee-lesson',{detail:n}))};
}
function toggle(){ if(au.paused){ if(au.dataset.src!==ex.id){au.src=url(ex);au.dataset.src=ex.id} au.play(); } else stop(); }
function stop(){ au.pause(); cancelAnimationFrame(raf); const p=$('pl'); if(p){p.innerHTML='<svg width="1em" height="1em" viewBox="0 0 10 10" aria-hidden="true" style="display:block"><path d="M2.2 1.2v7.6L9 5z" fill="currentColor"/></svg>';p.classList.remove('on')} const ph=$('ph'); if(ph) ph.classList.remove('on'); wr.querySelectorAll('.n.hit').forEach(n=>n.classList.remove('hit')); }
au.onplay=()=>{ $('pl').innerHTML='<svg width="1em" height="1em" viewBox="0 0 10 10" aria-hidden="true" style="display:block"><rect x="1.8" y="1.8" width="6.4" height="6.4" fill="currentColor"/></svg>'; $('pl').classList.add('on'); $('ph').classList.add('on'); tick(); };
function tick(){
  if(!au.duration){raf=requestAnimationFrame(tick);return}
  const L=ex.len, beat=(au.currentTime/au.duration*L)%L;
  $('ph').style.left=beat/L*100+'%';
  wr.querySelectorAll('#grid .n').forEach(el=>{const n=ex.notes[el.dataset.q];el.classList.toggle('hit',beat>=n[0]&&beat<n[0]+n[1])});
  raf=requestAnimationFrame(tick);
}
function close(){ stop(); $('w').classList.remove('open'); document.documentElement.style.overflow=''; }
$('lib').onclick=e=>{const b=e.target.closest('.item'); if(b) pick(+b.dataset.j)};
$('wx').onclick=close; $('scrim').onclick=close;
addEventListener('keydown',e=>{if(e.key==='Escape'&&$('w').classList.contains('open'))close()});
$('toplug').onclick=e=>{e.preventDefault();close();const h=document.getElementById('midee-plug-host');if(h)h.scrollIntoView({behavior:'smooth'});else window.open('https://midee.me/','_blank','noopener')};

// ---------- quick play from the board ----------
const qa=new Audio(); let qbtn=null;
function qreset(){ if(qbtn){qbtn.innerHTML='<svg width="1em" height="1em" viewBox="0 0 10 10" aria-hidden="true" style="display:block"><path d="M2.2 1.2v7.6L9 5z" fill="currentColor"/></svg>';qbtn.classList.remove('on');qbtn.parentElement&&qbtn.parentElement.classList.remove('playing')} qbtn=null; }
qa.onended=qreset; qa.onpause=()=>{ if(qa.currentTime<qa.duration) qreset() };
window.mideePlay=async(name,btn)=>{
  await load();
  if(qbtn===btn){ qa.pause(); qreset(); return; }
  const s=D.sounds.find(x=>x.sound===name); if(!s||!s.ex.length) return;
  qa.pause(); qreset(); stop();
  qbtn=btn; btn.innerHTML='<svg width="1em" height="1em" viewBox="0 0 10 10" aria-hidden="true" style="display:block"><rect x="1.8" y="1.8" width="6.4" height="6.4" fill="currentColor"/></svg>'; btn.classList.add('on'); btn.parentElement.classList.add('playing');
  qa.src=url(s.ex[0]); qa.play().catch(qreset);
};
window.mideeOpen=async n=>{qa.pause();qreset();return open(n)};
window.mideeHas=async name=>{await load();const s=D.sounds.find(x=>x.sound===name);return !!(s&&s.ex.length)};

// ---------- knob + drag video block ----------
function plug(){
  const h=document.getElementById('midee-plug-host'); if(!h) return;
  pr=h.attachShadow({mode:'open'});
  pr.innerHTML=`<style>${BASE}${CSS}</style>${PLUG}`;
  const P=id=>pr.getElementById(id);
  load().then(()=>{
    const KT=D.knob, k=P('knob'), A0=-135, A1=135, R=124, cx=150, cy=150, n=KT.length;
    const pt=a=>{const r=(a-90)*Math.PI/180;return [cx+R*Math.cos(r),cy+R*Math.sin(r)]};
    const arc=(a,b)=>{const p=pt(a),q=pt(b);return `M${p[0]} ${p[1]} A${R} ${R} 0 ${b-a>180?1:0} 1 ${q[0]} ${q[1]}`};
    P('arcBg').setAttribute('d',arc(A0,A1));
    let t='';for(let i=0;i<n;i++){const a=A0+(A1-A0)*i/(n-1),r=(a-90)*Math.PI/180;t+=`<line x1="${cx+140*Math.cos(r)}" y1="${cy+140*Math.sin(r)}" x2="${cx+148*Math.cos(r)}" y2="${cy+148*Math.sin(r)}" stroke="${i%3?'#6d675e':'#f3efe6'}" stroke-width="3"/>`}
    P('ticks').innerHTML=t;
    let v=0;
    function set(i){v=Math.max(0,Math.min(n-1,i));const a=A0+(A1-A0)*v/(n-1);P('kbody').style.transform=`rotate(${a}deg)`;P('kbody').style.transformOrigin='150px 150px';P('arc').setAttribute('d',v?arc(A0,a):'');P('kname').textContent=KT[v][0];P('kcount').textContent=`${KT[v][1].toLocaleString('en')} ${KT[v][0].toLowerCase().replace(/^drums$/,"drum")} sounds in midee`;k.setAttribute('aria-valuenow',v);k.setAttribute('aria-valuetext',KT[v][0])}
    set(0);
    let y0=null,v0=0;
    k.addEventListener('pointerdown',e=>{y0=e.clientY;v0=v;k.setPointerCapture(e.pointerId)});
    k.addEventListener('pointermove',e=>{if(y0===null)return;set(v0+Math.round((y0-e.clientY)/14))});
    k.addEventListener('pointerup',()=>{y0=null});
    k.addEventListener('wheel',e=>{e.preventDefault();set(v+(e.deltaY<0?1:-1))},{passive:false});
    k.addEventListener('keydown',e=>{if(['ArrowUp','ArrowRight'].includes(e.key)){set(v+1);e.preventDefault()}if(['ArrowDown','ArrowLeft'].includes(e.key)){set(v-1);e.preventDefault()}});
  });
}
document.readyState==='loading'?addEventListener('DOMContentLoaded',plug):plug();
})();
