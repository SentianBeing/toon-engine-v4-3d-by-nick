// 2D UI layer for the bully episode (DOM, drawn over the 3D): the phone (notification / chat / selfie frame / contact),
// marker explainer cards (The Deal, Cover Story, Rule One), the side counter card (HUD) and the chapter card.
// Everything is driven per frame from shot.update via set*(..., t) so renders are deterministic.
import { makeExplain } from './explain.js';
import { ease, clamp01 } from '../../director.js';
const sm = x => x * x * (3 - 2 * x);
const pop = (k) => ease.out(clamp01(k)) + 0.1 * Math.sin(clamp01(k) * Math.PI);

export function makeUI() {
  const css = document.createElement('style'); css.textContent = `
  #bPhone { position:absolute; top:50%; width: 36vh; height: 72vh; transform-origin: 50% 50%; pointer-events:none; opacity:0;
    border-radius: 5vh; background:#11131c; box-shadow: 0 2vh 0 rgba(0,0,0,.35), inset 0 0 0 .6vh #2a2e3e; padding: 1.4vh; box-sizing: border-box; }
  #bPhone .scr { position:relative; width:100%; height:100%; border-radius: 3.8vh; overflow:hidden; background:#f4f6fb; font-family:'Fredoka',sans-serif; }
  #bPhone .notch { position:absolute; top:1.1vh; left:50%; transform:translateX(-50%); width:11vh; height:2.6vh; border-radius:2vh; background:#11131c; z-index:5; }
  #bPhone .bar { height: 5vh; display:flex; align-items:flex-end; justify-content:space-between; padding: 0 2.6vh .6vh; font-weight:700; font-size: 1.9vh; color:#1b2142; }
  #bPhone .head { display:flex; align-items:center; gap:1.2vh; padding: 1vh 2vh; border-bottom: .25vh solid #dfe3ee; background:#fff; }
  #bPhone .av { width:5vh; height:5vh; border-radius:50%; background:#e2342a; color:#fff; display:flex; align-items:center; justify-content:center; font-weight:700; font-size:2.4vh; }
  #bPhone .nm { font-weight:700; font-size:2.6vh; color:#1b2142; line-height:1; } #bPhone .nm small { display:block; font-weight:500; font-size:1.6vh; color:#7a8199; }
  #bPhone .msgs { position:absolute; left:0; right:0; top: 13.5vh; bottom: 7vh; padding: 1.2vh 1.6vh; display:flex; flex-direction:column; gap:1vh; justify-content:flex-end; overflow:hidden; }
  #bPhone .b { max-width: 80%; padding: 1.1vh 1.6vh; border-radius: 2.2vh; font-size: 2.2vh; font-weight:600; line-height:1.15; transform-origin: 0 100%; }
  #bPhone .b.in { align-self:flex-start; background:#e6e9f2; color:#1b2142; border-bottom-left-radius:.6vh; }
  #bPhone .b.out { align-self:flex-end; background:#2f6fd6; color:#fff; border-bottom-right-radius:.6vh; transform-origin: 100% 100%; }
  #bPhone .typing { align-self:flex-start; background:#e6e9f2; border-radius:2.2vh; padding: 1.3vh 1.8vh; display:flex; gap:.7vh; }
  #bPhone .typing i { width:1.2vh; height:1.2vh; border-radius:50%; background:#8a90a8; display:block; }
  #bPhone .input { position:absolute; left:1.6vh; right:1.6vh; bottom:1.6vh; height:4.4vh; border-radius:2.4vh; background:#fff; border:.25vh solid #dfe3ee; }
  #bPhone .notif { position:absolute; left:1.4vh; right:1.4vh; top:6vh; background:rgba(255,255,255,.96); border-radius:2.4vh; padding:1.4vh 1.6vh; box-shadow:0 1vh 2vh rgba(0,0,0,.18); display:flex; gap:1.2vh; align-items:center; }
  #bPhone .notif b { display:block; font-size:2.1vh; color:#1b2142; } #bPhone .notif span { font-size:1.9vh; color:#4a5068; font-weight:500; }
  #bPhone .lock { position:absolute; inset:0; background: linear-gradient(#24305e, #e88f6a); display:flex; flex-direction:column; align-items:center; padding-top: 12vh; color:#fff; }
  #bPhone .lock .tm { font-size: 9vh; font-weight:600; line-height:1; } #bPhone .lock .dt { font-size: 2.2vh; font-weight:500; opacity:.9; }
  #bPhone .contact { position:absolute; inset:0; background:#fff; display:flex; flex-direction:column; align-items:center; padding-top: 9vh; }
  #bPhone .contact .bigav { width:14vh; height:14vh; border-radius:50%; background:#f2c94c; display:flex; align-items:center; justify-content:center; font-size:7vh; }
  #bPhone .contact .cn { margin-top:2vh; font-size:4.2vh; font-weight:700; color:#1b2142; } #bPhone .contact .cs { font-size:2vh; color:#7a8199; font-weight:500; }
  #bPhone .contact .row { margin-top: 3vh; display:flex; gap: 2.4vh; } #bPhone .contact .row div { width:6.5vh; height:6.5vh; border-radius:50%; background:#2f6fd6; }
  #bPhone.selfie .scr { background: transparent; }
  #bPhone.selfie { background: transparent; box-shadow: inset 0 0 0 1.4vh #11131c, 0 0 0 300vh rgba(14,16,28,.86); }
  #bPhone .selfieUI { position:absolute; inset:0; }
  #bPhone .selfieUI .top { position:absolute; left:0; right:0; top:0; height:12vh; background:linear-gradient(rgba(0,0,0,.55),rgba(0,0,0,0)); color:#fff; padding: 5vh 2vh 0; font-weight:700; font-size:2.2vh; }
  #bPhone .selfieUI .cap { position:absolute; left:1.6vh; right:1.6vh; bottom:1.6vh; padding:1vh 1.4vh; border-radius:2vh; background:rgba(255,255,255,.92); font-weight:600; font-size:2vh; color:#1b2142; }
  #bPhone .vid { position:absolute; left:0; right:0; top:5vh; height:22vh; background: linear-gradient(135deg,#2f6fd6,#7b5cc4); display:flex; align-items:center; justify-content:center; }
  #bPhone .vid .play { width:7vh; height:7vh; border-radius:50%; background:rgba(255,255,255,.9); display:flex; align-items:center; justify-content:center; font-size:3.4vh; color:#e2342a; }
  #bPhone .vid .dur { position:absolute; right:1vh; bottom:1vh; background:rgba(0,0,0,.7); color:#fff; font-size:1.6vh; padding:.2vh .8vh; border-radius:.6vh; }
  #bPhone .vt { margin-top: 28vh; padding: 1.4vh 1.8vh 0; font-size: 2.8vh; font-weight:700; color:#10142a; line-height:1.1; }
  #bPhone .vv { padding: .6vh 1.8vh; font-size: 3.6vh; font-weight:700; color:#e2342a; }
  #bPhone .vs { padding: 0 1.8vh; font-size: 1.8vh; color:#7a8199; font-weight:600; }
  #bPhone .post { position:absolute; left:1.4vh; right:1.4vh; top:13vh; background:#fff; border-radius:2vh; border:.25vh solid #dfe3ee; padding:1.6vh; }
  #bPhone .post .pt { font-size:2.8vh; font-weight:700; color:#10142a; line-height:1.15; margin: 1vh 0; } #bPhone .post .pl { font-size:2vh; color:#e2342a; font-weight:700; }
  #bPhone .post .ph { width:100%; height: 16vh; border-radius:1.4vh; background: repeating-linear-gradient(45deg,#cfd8ea 0 1.2vh,#e4eaf6 1.2vh 2.4vh); display:flex; align-items:center; justify-content:center; font-size:7vh; }
  #bCard { position:absolute; left:50%; top:47%; width: 98vh; min-height: 52vh; transform-origin:50% 50%; pointer-events:none; opacity:0; box-sizing:border-box;
    background:#fffaf0; border: .7vh solid #10142a; border-radius: 2.4vh; box-shadow: 0 1.6vh 0 rgba(0,0,0,.35); padding: 4vh 5vh; font-family:'Fredoka',sans-serif; color:#10142a;
    background-image: repeating-linear-gradient(#fffaf0 0 5.6vh, #dfe8f6 5.6vh 5.85vh); }
  #bCard.sticky { background:#f6e48a; background-image:none; width: 70vh; min-height: 46vh; border-color:#c9a53a; box-shadow: 0 1.6vh 0 rgba(0,0,0,.3); }
  #bCard.sticky .ln { font-family:'Permanent Marker',cursive; font-weight:400; font-size:5vh; color:#2a2f6a; }
  #bCard h1 { margin:0 0 2vh; font-family:'Permanent Marker',cursive; font-weight:400; font-size: 7vh; line-height:1; color:#2f6fd6; }
  #bCard .ln { font-size: 3.6vh; font-weight:600; line-height: 1.55; display:flex; gap:1.4vh; align-items:baseline; }
  #bCard .ln .k { font-family:'Permanent Marker',cursive; color:#e2342a; min-width: 12vh; }
  #bCard .hand { font-family:'Permanent Marker',cursive; color:#e2342a; font-size:4.6vh; }
  #bCard .chk { color:#2a9d5c; font-weight:700; }
  #bCard .stamp { position:absolute; right:4vh; bottom:3vh; font-family:'Permanent Marker',cursive; font-size: 9vh; color:#e2342a; border: .8vh solid #e2342a; border-radius:1.6vh; padding: 0 2vh; transform: rotate(-12deg); background: rgba(255,250,240,.85); }
  #bCard .photo { position:absolute; right:5vh; top:4vh; width:18vh; height:22vh; background:#cfe2f6; border:.5vh solid #10142a; transform:rotate(4deg); display:flex; align-items:center; justify-content:center; font-size:10vh; }
  #bCard .sig { position:absolute; bottom: 4vh; font-family:'Permanent Marker',cursive; font-size: 4vh; color:#1b2142; }
  #bHud { position:absolute; right: 3vh; top: 4vh; pointer-events:none; opacity:0; font-family:'Fredoka',sans-serif; background:rgba(28,18,44,.82); border:.22vh solid rgba(246,230,200,.32); border-radius: 2.4vh;
    box-shadow: 0 .8vh 3vh rgba(10,6,20,.4); padding: 1.6vh 2.6vh; min-width: 24vh; transform-origin: 100% 0; }
  #bHud .lb { font-weight:500; font-size: 2.4vh; color:rgba(246,230,200,.7); } #bHud .vl { font-weight:700; font-size: 5.6vh; line-height:1.05; color:#f7c34e; text-shadow:0 0 2vh rgba(247,195,78,.5); } #bHud .sb { font-weight:600; font-size:2.1vh; color:#f2756a; }`;
  document.head.appendChild(css);
  const mk = (id) => { let e = document.getElementById(id); if (!e) { e = document.createElement('div'); e.id = id; document.body.insertBefore(e, document.getElementById('sub')); } return e; };
  const phone = mk('bPhone'), card = mk('bCard'), hud = mk('bHud');
  let phoneKey = '', cardKey = '';
  const U = {
    X: makeExplain(),
    hideAll() { phone.style.opacity = 0; card.style.opacity = 0; hud.style.opacity = 0; phoneKey = ''; cardKey = ''; this.X.hide(); },
    // ---- phone. spec: { mode: 'lock'|'notif'|'chat'|'selfie'|'contact', x: 0..1 (centre, of screen width), name, sub, av, msgs:[{from:'in'|'out', text, t}], typing:[t0,t1], time, caption }
    phone(spec, t, t0, { inK = 0.35, tilt = -4, scale = 1 } = {}) {
      const k = clamp01((t - t0) / inK);
      phone.style.left = `calc(${(spec.x ?? 0.72) * 100}% - 18vh)`; phone.style.opacity = k;
      phone.style.transform = `translateY(-50%) translateY(${(1 - ease.out(k)) * 30}vh) rotate(${tilt + Math.sin(t * 0.8) * 0.6}deg) scale(${scale})`;
      phone.className = spec.mode === 'selfie' ? 'selfie' : '';
      const msgs = (spec.msgs || []).filter(m => t >= m.t);
      const typing = spec.typing && t >= spec.typing[0] && t < spec.typing[1];
      const key = JSON.stringify([spec.mode, spec.name, msgs.length, typing, spec.time, spec.caption, spec.title, spec.text]);
      if (key !== phoneKey) {
        phoneKey = key;
        const head = `<div class="head"><div class="av" style="background:${spec.avc || '#e2342a'}">${spec.av || '?'}</div><div class="nm">${spec.name || ''}<small>${spec.sub || 'iMessage'}</small></div></div>`;
        let body = '';
        if (spec.mode === 'lock' || spec.mode === 'notif') body = `<div class="lock"><div class="tm">${spec.time || '6:04'}</div><div class="dt">${spec.date || 'Saturday'}</div></div>` + (spec.mode === 'notif' ? `<div class="notif"><div class="av" style="background:${spec.avc || '#e2342a'}">${spec.av || '?'}</div><div><b>${spec.name}</b><span>${spec.preview || ''}</span></div></div>` : '');
        else if (spec.mode === 'chat') body = `<div class="bar"><span>${spec.time || '6:04'}</span><span>●●● 🔋</span></div>${head}<div class="msgs">${msgs.map((m, i) => `<div class="b ${m.from}" data-i="${i}">${m.text}</div>`).join('')}${typing ? '<div class="typing"><i></i><i></i><i></i></div>' : ''}</div><div class="input"></div>`;
        else if (spec.mode === 'selfie') body = `<div class="selfieUI"><div class="top">${spec.name || ''}</div>${spec.caption ? `<div class="cap">${spec.caption}</div>` : ''}</div>`;
        else if (spec.mode === 'video') body = `<div class="bar"><span>12:41</span><span>●●● 🔋</span></div><div class="vid"><div class="play">▶</div><div class="dur">0:14</div></div><div class="vt">${spec.title}</div><div class="vv" data-views="1">${spec.views || ''}</div><div class="vs">${spec.sub || ''}</div>`;
        else if (spec.mode === 'post') body = `<div class="bar"><span>${spec.time || '2:15'}</span><span>●●● 🔋</span></div>${head}<div class="post"><div class="ph">${spec.pic || '❓'}</div><div class="pt">${spec.text}</div><div class="pl" data-likes="1">${spec.likes || ''}</div></div>`;
        else if (spec.mode === 'contact') body = `<div class="contact"><div class="bigav">${spec.av || '💰'}</div><div class="cn">${spec.name}</div><div class="cs">${spec.sub || 'mobile'}</div><div class="row"><div></div><div></div><div></div></div></div>`;
        phone.innerHTML = `<div class="scr"><div class="notch"></div>${body}</div>`;
      }
      const vv = phone.querySelector('[data-views]'); if (vv && spec.views != null) vv.textContent = spec.views; const lk = phone.querySelector('[data-likes]'); if (lk && spec.likes != null) lk.textContent = spec.likes;
      // bubble pop-in animation
      phone.querySelectorAll('.b').forEach((el, i) => { const m = msgs[i]; const kk = clamp01((t - m.t) / 0.25); el.style.transform = `scale(${0.6 + 0.4 * pop(kk)})`; el.style.opacity = kk; });
      phone.querySelectorAll('.typing i').forEach((el, i) => { el.style.transform = `translateY(${-Math.max(0, Math.sin(t * 9 - i * 0.9)) * 0.6}vh)`; });
      const nf = phone.querySelector('.notif'); if (nf) { const kk = clamp01((t - (spec.notifT ?? t0)) / 0.3); nf.style.transform = `translateY(${(1 - ease.out(kk)) * -12}vh)`; nf.style.opacity = kk; }
      if (spec.mode === 'contact') { const av = phone.querySelector('.bigav'); const kk = clamp01((t - t0 - 0.2) / 0.4); av.style.transform = `scale(${0.4 + 0.6 * pop(kk)})`; }
    },
    // ---- explainer card. spec: { title, color, lines:[{k, text, t, cls}], stamp:{text,t}, photo, sig:[[text, t, left%]] }
    card(spec, t, t0, out = 1e9) {
      const kin = clamp01((t - t0) / 0.35), kout = clamp01((t - out) / 0.3), k = kin * (1 - kout);
      card.className = spec.sticky ? 'sticky' : ''; card.style.opacity = k; card.style.transform = `translate(-50%,-50%) rotate(${-2 + (1 - kin) * -6}deg) scale(${0.8 + 0.2 * pop(kin)}) translateY(${kout * 12}vh)`;
      const lines = (spec.lines || []).filter(l => t >= l.t), st = spec.stamp && t >= spec.stamp.t, sigs = (spec.sig || []).filter(s => t >= s[1]);
      const key = JSON.stringify([spec.title, lines.length, st, sigs.length]);
      if (key !== cardKey) {
        cardKey = key;
        card.innerHTML = `<h1 style="color:${spec.color || '#2f6fd6'}">${spec.title}</h1>` + (spec.photo ? `<div class="photo">${spec.photo}</div>` : '') +
          lines.map(l => `<div class="ln ${l.cls || ''}">${l.k ? `<span class="k">${l.k}</span>` : ''}<span>${l.text}</span></div>`).join('') +
          sigs.map(s => `<div class="sig" style="left:${s[2]}%">${s[0]}</div>`).join('') + (st ? `<div class="stamp">${spec.stamp.text}</div>` : '');
      }
      card.querySelectorAll('.ln').forEach((el, i) => { const kk = clamp01((t - lines[i].t) / 0.3); el.style.opacity = kk; el.style.transform = `translateX(${(1 - ease.out(kk)) * -4}vh)`; });
      const s = card.querySelector('.stamp'); if (s) { const kk = clamp01((t - spec.stamp.t) / 0.22); s.style.transform = `rotate(-12deg) scale(${2.2 - 1.2 * ease.out(kk)})`; s.style.opacity = kk; }
      card.querySelectorAll('.sig').forEach((el, i) => { const kk = clamp01((t - sigs[i][1]) / 0.5); el.style.clipPath = `inset(0 ${100 - kk * 100}% 0 0)`; });
    },
    // ---- side counter card (top right). spec: { label, value, sub }
    hud(spec, t, t0, out = 1e9) {
      const kin = clamp01((t - t0) / 0.3), kout = clamp01((t - out) / 0.3), k = kin * (1 - kout);
      hud.style.opacity = k; hud.style.transform = `translateX(${(1 - ease.out(kin)) * 30 + kout * 30}vh) rotate(2deg)`;
      hud.innerHTML = `<div class="lb">${spec.label}</div><div class="vl">${spec.value}</div>${spec.sub ? `<div class="sb">${spec.sub}</div>` : ''}`;
    },
  };
  return U;
}
