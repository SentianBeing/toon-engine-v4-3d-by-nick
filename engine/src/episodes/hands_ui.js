// 2D overlays for "2 AM Hands": a phone (chat feed with reels, memes, cat video, mom text) and a TV profile picker.
// Pure functions of time -> deterministic renders. ui.phone(mode, k, opts) / ui.tv(k) / ui.hide(). k = seconds into the beat.
const PI = Math.PI;
const FONT = "'Fredoka', sans-serif";
const sm = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const pop = (k) => { const x = Math.min(1, Math.max(0, k)); return 1 - Math.pow(1 - x, 3) + Math.sin(x * Math.PI) * 0.12; };

export function makeHandsUI() {
  const root = document.createElement('div'); root.id = 'hui';
  root.style.cssText = 'position:fixed;inset:0;z-index:150;pointer-events:none;font-family:' + FONT;
  document.body.appendChild(root);
  const dim = document.createElement('div'); dim.style.cssText = 'position:absolute;inset:0;background:rgba(14,16,32,0.55);opacity:0'; root.appendChild(dim);
  const phone = document.createElement('div');
  phone.style.cssText = 'position:absolute;left:50%;top:50%;width:40vh;height:80vh;margin:-40vh 0 0 -20vh;border-radius:5.5vh;background:#11131c;box-shadow:0 3vh 6vh rgba(0,0,0,.45),inset 0 0 0 .7vh #2a2e3e;padding:1.5vh;box-sizing:border-box;opacity:0';
  const scr = document.createElement('canvas'); scr.width = 740; scr.height = 1520; scr.style.cssText = 'width:100%;height:100%;border-radius:4vh;display:block;background:#f4f6fb';
  phone.appendChild(scr); root.appendChild(phone);
  const tvc = document.createElement('canvas'); tvc.width = 1920; tvc.height = 1080; tvc.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;opacity:0'; root.appendChild(tvc);
  let g = scr.getContext('2d'); const W = scr.width, H = scr.height;

  const rr = (x, y, w, h, r, fill) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill(); };
  const txt = (s, x, y, size, col = '#1b2142', w = 700, align = 'left') => { g.font = `${w} ${size}px ${FONT}`; g.fillStyle = col; g.textAlign = align; g.fillText(s, x, y); };
  function header(name, sub, avCol, emoji) {
    rr(0, 0, W, 210, 0, '#ffffff'); g.fillStyle = '#dfe3ee'; g.fillRect(0, 208, W, 3);
    txt('2:47', 50, 60, 34, '#1b2142', 700); txt('●●● 5G', W - 50, 60, 28, '#1b2142', 700, 'right');
    g.beginPath(); g.arc(110, 145, 46, 0, 7); g.fillStyle = avCol; g.fill(); txt(emoji, 110, 162, 48, '#fff', 700, 'center');
    txt(name, 180, 138, 44); txt(sub, 180, 182, 28, '#7a8199', 500);
  }
  function bubbleIn(y, w, h, draw, k) { const s = pop(k); g.save(); g.translate(40, y + h); g.scale(s, s); g.translate(-40, -(y + h)); rr(40, y, w, h, 34, '#e6e9f2'); draw && draw(40, y); g.restore(); }
  function bubbleOut(y, w, h, draw, k) { const s = pop(k); g.save(); g.translate(W - 40, y + h); g.scale(s, s); g.translate(-(W - 40), -(y + h)); rr(W - 40 - w, y, w, h, 34, '#2f6fd6'); draw && draw(W - 40 - w, y); g.restore(); }
  function reelCard(x, y, w, h, c1, c2, cap) {
    const gr = g.createLinearGradient(x, y, x + w, y + h); gr.addColorStop(0, c1); gr.addColorStop(1, c2); rr(x + 14, y + 14, w - 28, h - 70, 24, gr);
    g.beginPath(); g.arc(x + w / 2, y + (h - 56) / 2, 30, 0, 7); g.fillStyle = 'rgba(255,255,255,.92)'; g.fill();
    g.beginPath(); g.moveTo(x + w / 2 - 9, y + (h - 56) / 2 - 15); g.lineTo(x + w / 2 + 15, y + (h - 56) / 2); g.lineTo(x + w / 2 - 9, y + (h - 56) / 2 + 15); g.fillStyle = '#e2342a'; g.fill();
    txt(cap, x + 24, y + h - 20, 26, '#1b2142', 600);
  }
  function cat(x, y, s, col, dark, slapK, face = 'n') {   // simple 2D cat: body, head, ears, paw (slapK 0..1 raises the paw)
    g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = 6; g.strokeStyle = '#1b2142';
    g.beginPath(); g.ellipse(0, 40, 70, 55, 0, 0, 7); g.fillStyle = col; g.fill(); g.stroke();
    g.beginPath(); g.arc(0, -40, 52, 0, 7); g.fill(); g.stroke();
    for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(sx * 46, -66); g.lineTo(sx * 36, -110); g.lineTo(sx * 12, -84); g.closePath(); g.fill(); g.stroke(); }
    g.fillStyle = '#1b2142'; if (face === 'x') { for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(sx * 18 - 8, -48); g.lineTo(sx * 18 + 8, -38); g.moveTo(sx * 18 + 8, -48); g.lineTo(sx * 18 - 8, -38); g.stroke(); } }
    else for (const sx of [-1, 1]) { g.beginPath(); g.arc(sx * 18, -44, 7, 0, 7); g.fill(); }
    g.beginPath(); g.moveTo(-8, -26); g.lineTo(0, -20); g.lineTo(8, -26); g.stroke();
    g.save(); g.translate(55, 10); g.rotate(-1.9 * slapK + 0.3); g.beginPath(); g.roundRect(-14, -80, 28, 80, 14); g.fillStyle = dark; g.fill(); g.stroke(); g.restore();
    g.restore();
  }
  function catVideo(x, y, w, h, k) {
    rr(x, y, w, h, 26, '#f6e8d0');
    g.save(); g.beginPath(); g.roundRect(x, y, w, h, 26); g.clip();
    const cyc = ((((k - 1.28) / 1.15) % 1) + 1) % 1,   /* first slap lands on the word 'slapping' */ slap = cyc < 0.25 ? cyc / 0.25 : Math.max(0, 1 - (cyc - 0.25) / 0.2), hit = cyc > 0.2 && cyc < 0.45;
    cat(x + w * 0.3, y + h * 0.62, 0.9, '#f2a03a', '#d8862a', slap);
    g.save(); g.translate(x + w * 0.72, y + h * 0.62); g.rotate(hit ? 0.35 : 0.05); cat(0, 0, 0.9, '#9aa3b2', '#7a8392', 0, hit ? 'x' : 'n'); g.restore();
    if (hit) { txt('SLAP!', x + w * 0.52, y + h * 0.22, 54, '#e2342a', 700, 'center'); }
    g.restore();
    g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(x, y + h - 10, w * ((k / 4) % 1), 10);
  }
  const api = {
    // draw the cat clip into any canvas (the 3D phone screen in Ava's hand)
    catFrame(cv, k) { const old = g; g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); catVideo(0, 0, cv.width, cv.height, k); g = old; },
    // small notification banner (top of frame)
    note(text, k) { if (!api._n) { const n = document.createElement('div'); n.style.cssText = 'position:absolute;left:50%;top:3vh;width:62vh;margin-left:-31vh;padding:2vh 2.4vh;border-radius:2.6vh;background:rgba(250,250,255,.96);box-shadow:0 1.2vh 3vh rgba(0,0,0,.35);font:600 2.9vh ' + FONT + ';color:#1b2142;display:flex;gap:1.6vh;align-items:center;opacity:0'; n.innerHTML = '<div style="width:5.4vh;height:5.4vh;border-radius:50%;background:#7b5cc4;color:#fff;display:flex;align-items:center;justify-content:center;font-size:3vh">A</div><div><div style="font-size:2.1vh;color:#7a8199">ava 🐸 · now</div><div class=nt></div></div>'; root.appendChild(n); api._n = n; }
      const n = api._n; if (text == null) { n.style.opacity = 0; return; } n.querySelector('.nt').textContent = text; const e = sm(k / 0.22); n.style.opacity = e; n.style.transform = `translateY(${(1 - e) * -12}vh)`; },
    hide() { phone.style.opacity = 0; dim.style.opacity = 0; tvc.style.opacity = 0; if (api._n) api._n.style.opacity = 0; if (api._gr) api._gr.style.opacity = 0; if (api._dr) api._dr.style.opacity = 0; if (api._pl) api._pl.forEach((d) => { d.style.opacity = 0; }); if (api._cards) Object.values(api._cards).forEach((d) => { d.style.opacity = 0; }); if (api._mk) api._mk.style.opacity = 0; if (api._ms) api._ms.style.opacity = 0; },
    // mode: 'reels' | 'memes' | 'cat' | 'mom'; k: seconds into the beat; inK: entry anim seconds already elapsed
    phone(mode, k, { enter = 0.25, dimOn = true, x = 0 } = {}) {
      tvc.style.opacity = 0;
      const e = sm(k / enter); phone.style.opacity = 1; phone.style.transform = `translate(${x}vh, ${(1 - e) * 60}vh) rotate(${(1 - e) * 6 + Math.sin(k * 1.3) * 0.6}deg)`;
      dim.style.opacity = (dimOn === true ? 0.55 : (dimOn || 0)) * e;
      g.clearRect(0, 0, W, H); rr(0, 0, W, H, 0, '#f4f6fb');
      if (mode === 'mom') {
        header('Mom', 'online', '#e86aa0', '❤');
        bubbleIn(300, 560, 150, (bx, by) => { txt('Ava says you skipped', bx + 34, by + 62, 36); txt('breakfast AGAIN 😤', bx + 34, by + 112, 36); }, (k - 0.3) / 0.25);
        bubbleIn(480, 450, 100, (bx, by) => { txt('Call me. NOW.', bx + 34, by + 64, 36); }, (k - 1.1) / 0.25);
        if (k > 1.6) bubbleOut(620, 380, 100, (bx, by) => { txt('how do u have', bx + 30, by + 44, 30, '#fff'); txt('her number', bx + 30, by + 82, 30, '#fff'); }, (k - 1.6) / 0.25);
      } else {
        header('ava 🐸', 'online', '#7b5cc4', 'A');
        if (mode === 'reels') {
          const n = Math.min(40, Math.floor(1 + k * 12));
          const col = [['#f2a03a', '#e86aa0'], ['#3f7fd6', '#43c0e8'], ['#7bd86a', '#2fb3a3'], ['#7b5cc4', '#e86aa0']];
          const caps = ['me & u fr', 'us at 3am', 'LMAOOO', 'this is u', 'TAG HIM', 'no bc why', 'literally u', 'dead 💀'];
          const show = Math.min(n, 5);
          for (let i = 0; i < show; i++) { const idx = n - show + i, y = 260 + i * 230, c = col[idx % 4], out = idx % 3 === 2, w = 380;
            const draw = (bx, by) => reelCard(bx, by, w, 210, c[0], c[1], caps[idx % 8]);
            (out ? bubbleOut : bubbleIn)(y, w, 210, draw, i === show - 1 ? ((k * 12) % 1) * 2.5 : 1); }
          rr(W / 2 - 150, H - 120, 300, 72, 36, '#e2342a'); txt(`${n} reels today`, W / 2, H - 72, 34, '#fff', 700, 'center');
        }
        if (mode === 'memes') {
          bubbleIn(260, 600, 470, (bx, by) => { rr(bx + 16, by + 16, 568, 360, 20, '#ffffff'); txt('couples be like:', bx + 40, by + 70, 34);
            g.fillStyle = '#f2a03a'; g.beginPath(); g.arc(bx + 210, by + 230, 60, 0, 7); g.fill(); g.fillStyle = '#7b5cc4'; g.beginPath(); g.arc(bx + 390, by + 230, 60, 0, 7); g.fill();
            txt('❤', bx + 300, by + 220, 60, '#e2342a', 700, 'center'); txt('💀 us fr', bx + 40, by + 440, 32, '#1b2142', 600); }, (k - 0.1) / 0.25);
          if (k > 1.6) bubbleIn(780, 600, 300, (bx, by) => { rr(bx + 16, by + 16, 568, 190, 20, '#1b2142'); txt('TAG YOUR ANNOYING', bx + 300, by + 100, 40, '#f2c94c', 700, 'center'); txt('BEST FRIEND 👇', bx + 300, by + 160, 40, '#f2c94c', 700, 'center'); txt('@nick 🙄', bx + 40, by + 262, 34, '#2f6fd6', 700); }, (k - 1.6) / 0.25);
        }
        if (mode === 'cat') {
          bubbleIn(260, 640, 560, (bx, by) => { catVideo(bx + 16, by + 16, 608, 470, k); txt('▶ 0:0' + Math.floor(k % 10), bx + 30, by + 530, 28, '#4a5068', 600); }, k / 0.2);
          if (k > 2.2) bubbleIn(860, 330, 100, (bx, by) => { txt('literally us 😭', bx + 30, by + 64, 34); }, (k - 2.2) / 0.25);
          if (k > 3.0) bubbleOut(1000, 220, 100, (bx, by) => { txt('...which', bx + 30, by + 46, 30, '#fff'); txt('one am I', bx + 30, by + 84, 30, '#fff'); }, (k - 3.0) / 0.25);
        }
      }
      rr(40, H - 30, W - 80, 0, 0, '#000');
    },

    // Instagram-style story (generic): progress bar, avatar row, a slushie, caption pops in at capAt
    story(k, { x = 0, dimOn = 0.25, capAt = 1.2 } = {}) {
      tvc.style.opacity = 0;
      const e = sm(k / 0.25); phone.style.opacity = 1; phone.style.transform = `translate(${x}vh, ${(1 - e) * 60}vh) rotate(${(1 - e) * -5 + Math.sin(k * 1.1) * 0.5}deg)`;
      dim.style.opacity = dimOn * e;
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#7fd3f7'); gr.addColorStop(1, '#f7a8d8'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      rr(30, 40, W - 60, 8, 4, 'rgba(255,255,255,.45)'); rr(30, 40, (W - 60) * Math.min(1, k / 4.5), 8, 4, '#ffffff');
      g.beginPath(); g.arc(80, 110, 34, 0, 7); g.fillStyle = '#7b5cc4'; g.fill(); txt('A', 80, 124, 36, '#fff', 700, 'center'); txt('ava 🐸', 130, 106, 32, '#fff', 700); txt('10m', 130, 140, 24, 'rgba(255,255,255,.85)', 500);
      // the slushie (cup + dome + straw), slight bob
      const cx = W / 2, cy = H * 0.55 + Math.sin(k * 2) * 6, z = 1 + Math.min(1, k / 3) * 0.06; g.save(); g.translate(cx, cy); g.scale(z, z);
      g.lineWidth = 8; g.strokeStyle = '#1b2142';
      g.beginPath(); g.moveTo(-150, -160); g.lineTo(150, -160); g.lineTo(110, 260); g.lineTo(-110, 260); g.closePath(); g.fillStyle = '#ffffff'; g.fill(); g.stroke();
      g.beginPath(); g.moveTo(-142, -120); g.lineTo(142, -120); g.lineTo(108, 240); g.lineTo(-108, 240); g.closePath(); const sl = g.createLinearGradient(0, -120, 0, 240); sl.addColorStop(0, '#3fb0f2'); sl.addColorStop(1, '#2a5fd6'); g.fillStyle = sl; g.fill();
      g.beginPath(); g.ellipse(0, -165, 158, 70, 0, PI, 0); g.fillStyle = 'rgba(220,240,255,.9)'; g.fill(); g.stroke();
      g.save(); g.rotate(0.25); g.fillStyle = '#e2342a'; g.fillRect(30, -420, 26, 300); g.strokeRect(30, -420, 26, 300); g.restore();
      for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(-80 + (i * 37) % 160, -60 + (i * 53) % 260, 10, 0, 7); g.fill(); }
      g.restore();
      if (k > capAt) { const c = pop((k - capAt) / 0.25); g.save(); g.translate(W / 2, H * 0.2); g.scale(c, c); rr(-250, -50, 500, 90, 20, '#ffffff'); txt('first slushie of the day 🥶', 0, 10, 36, '#1b2142', 700, 'center'); g.restore(); }
    },
    // graded rubric slides up, the red C stamps on at stampAt
    grade(k, { stampAt = 0.9 } = {}) {
      if (!api._gr) { const c = document.createElement('canvas'); c.width = 900; c.height = 1160; c.style.cssText = 'position:absolute;left:50%;top:50%;width:52vh;height:67vh;margin:-33.5vh 0 0 -26vh;opacity:0;box-shadow:0 2vh 5vh rgba(0,0,0,.4)'; root.appendChild(c); api._gr = c; }
      const c = api._gr, x = c.getContext('2d'), e = sm(k / 0.3);
      c.style.opacity = 1; c.style.transform = `translateY(${(1 - e) * 70}vh) rotate(${-4 + (1 - e) * 8}deg)`; dim.style.opacity = 0.45 * e;
      x.fillStyle = '#fbfbf6'; x.fillRect(0, 0, 900, 1160); x.strokeStyle = '#9fb4d8'; x.lineWidth = 2; for (let y = 200; y < 1120; y += 56) { x.beginPath(); x.moveTo(40, y); x.lineTo(860, y); x.stroke(); }
      x.strokeStyle = '#e8a0a0'; x.beginPath(); x.moveTo(110, 0); x.lineTo(110, 1160); x.stroke();
      x.fillStyle = '#1b2142'; x.font = '700 46px Fredoka, Arial'; x.fillText('CHEM 201 - Presentation', 130, 120); x.font = '500 36px Fredoka, Arial'; x.fillText('Group 4: Nick', 130, 175);
      [['Content', '8/10'], ['Delivery', '2/10'], ['Professionalism', '0/10'], ['Volume control', '-5']].forEach(([a, b], i) => { x.fillText(a, 140, 300 + i * 112); x.fillStyle = '#c8302a'; x.fillText(b, 640, 300 + i * 112); x.fillStyle = '#1b2142'; });
      x.fillStyle = '#c8302a'; x.font = 'italic 500 38px Georgia, serif'; x.fillText('"Please see me."', 140, 820);
      if (k > stampAt) { const q = pop((k - stampAt) / 0.18), sc = 1.6 - 0.6 * Math.min(1, (k - stampAt) / 0.18); x.save(); x.translate(660, 900); x.rotate(-0.18); x.scale(sc * q, sc * q); x.strokeStyle = '#d0302a'; x.lineWidth = 14; x.beginPath(); x.arc(0, 0, 150, 0, 7); x.stroke(); x.fillStyle = '#d0302a'; x.font = '900 230px Georgia, serif'; x.textAlign = 'center'; x.fillText('C', 0, 80); x.textAlign = 'left'; x.restore(); }
    },

    // imagination frame: puffy white cloud border + warm haze (Tyler's mental picture of Brad). k = seconds in, out = fade out
    dream(k, out = 1) {
      if (!api._dr) { const c = document.createElement('canvas'); c.width = 1920; c.height = 1080; c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;opacity:0';
        const x = c.getContext('2d'); const rg = x.createRadialGradient(960, 540, 300, 960, 540, 1150); rg.addColorStop(0, 'rgba(255,240,220,0)'); rg.addColorStop(0.6, 'rgba(255,236,214,0.18)'); rg.addColorStop(1, 'rgba(255,250,244,0.95)'); x.fillStyle = rg; x.fillRect(0, 0, 1920, 1080);
        x.fillStyle = '#ffffff'; x.strokeStyle = '#1b2142'; x.lineWidth = 8; const puffs = [];
        for (let i = 0; i < 46; i++) { const a = i / 46 * Math.PI * 2, rx = 1010 + Math.sin(i * 2.7) * 30, ry = 600 + Math.cos(i * 1.9) * 25; puffs.push([960 + Math.cos(a) * rx, 540 + Math.sin(a) * ry, 95 + (i * 37) % 45]); }
        for (const [px, py, r] of puffs) { x.beginPath(); x.arc(px, py, r + 5, 0, 7); x.fillStyle = '#1b2142'; x.fill(); }
        for (const [px, py, r] of puffs) { x.beginPath(); x.arc(px, py, r, 0, 7); x.fillStyle = '#ffffff'; x.fill(); }
        root.appendChild(c); api._dr = c; }
      const e = sm(k / 0.3) * out; api._dr.style.opacity = e; api._dr.style.transform = `scale(${1.08 - 0.08 * e})`;
    },

    // late-night DM with Ava: typing in the input bar (typed 0..1), send pop (sentK s since send), "Read", typing dots, reply pop
    chat(k, { x = 0, dimOn = 0.3, enter = 0.25, zoom = 1, msg = 'who is there with you rn', typed = 0, sentK = -1, dots = false, replyK = -1, reply = '...how do you know someone\u2019s here?' } = {}) {
      tvc.style.opacity = 0;
      const e = sm(k / enter); phone.style.opacity = 1; phone.style.transform = `translate(${x}vh, ${(1 - e) * 60}vh) scale(${zoom}) rotate(${(1 - e) * 5 + Math.sin(k * 1.7) * 0.5 + (sentK >= 0 && sentK < 0.15 ? 1.2 : 0)}deg)`;
      dim.style.opacity = dimOn * e;
      g.fillStyle = '#0f1220'; g.fillRect(0, 0, W, H);   // dark mode at 2 AM
      g.fillStyle = '#171b2e'; g.fillRect(0, 0, W, 210); txt('2:04', 50, 60, 34, '#e8ebf6', 700); txt('●●● 5G', W - 50, 60, 28, '#e8ebf6', 700, 'right');
      g.beginPath(); g.arc(110, 145, 46, 0, 7); g.fillStyle = '#7b5cc4'; g.fill(); txt('A', 110, 162, 48, '#fff', 700, 'center');
      txt('ava 🐸', 180, 138, 44, '#f4f6ff'); txt(dots ? 'typing...' : 'online', 180, 182, 28, dots ? '#8fd3ff' : '#8a90aa', 500);
      const dark = (x0, y0, w, h, col) => rr(x0, y0, w, h, 34, col);
      // history
      txt('11:58 PM', W / 2, 250, 24, '#6a7090', 500, 'center');
      dark(40, 270, 420, 90, '#262b44'); txt('this is u 😭 [reel]', 74, 327, 32, '#e8ebf6', 600);
      dark(W - 40 - 230, 375, 230, 90, '#2f6fd6'); txt('stop', W - 40 - 196, 432, 32, '#ffffff', 600);
      let y = 490;
      if (sentK >= 0) { txt('2:04 AM', W / 2, y, 24, '#6a7090', 500, 'center'); y += 30;
        const s1 = pop(sentK / 0.25), bw = 520; g.save(); g.translate(W - 40, y + 130); g.scale(s1, s1); g.translate(-(W - 40), -(y + 130));
        dark(W - 40 - bw, y, bw, 130, '#2f6fd6'); txt('who is there with', W - 40 - bw + 34, y + 54, 34, '#fff', 600); txt('you rn', W - 40 - bw + 34, y + 102, 34, '#fff', 600); g.restore();
        txt(sentK > 1.2 ? 'Read 2:04 AM' : 'Delivered', W - 50, y + 168, 24, '#8a90aa', 500, 'right'); y += 200; }
      if (dots && replyK < 0) { dark(40, y, 170, 90, '#262b44'); for (let i = 0; i < 3; i++) { const b = Math.max(0, Math.sin(k * 8 - i * 0.9)) * 12; g.beginPath(); g.arc(88 + i * 38, y + 45 - b, 11, 0, 7); g.fillStyle = '#c8cde6'; g.fill(); } }
      if (replyK >= 0) { const s2 = pop(replyK / 0.22); g.save(); g.translate(40, y + 130); g.scale(s2, s2); g.translate(-40, -(y + 130)); dark(40, y, 600, 130, '#262b44'); txt('...how do you know', 74, y + 54, 34, '#e8ebf6', 600); txt('someone\u2019s here?', 74, y + 102, 34, '#e8ebf6', 600); g.restore(); }
      // input bar + keyboard
      rr(30, H - 560, W - 60, 90, 45, '#1d2238'); const shown = sentK >= 0 ? '' : msg.slice(0, Math.round(typed * msg.length));
      txt(shown || (sentK >= 0 ? 'Message...' : ''), 70, H - 503, 32, shown ? '#f4f6ff' : '#6a7090', 500);
      if (sentK < 0 && Math.floor(k * 2.5) % 2 === 0) { g.font = `500 32px ${FONT}`; const cw = g.measureText(shown).width; g.fillStyle = '#8fd3ff'; g.fillRect(72 + cw, H - 535, 4, 40); }
      g.beginPath(); g.arc(W - 85, H - 515, 34, 0, 7); g.fillStyle = shown ? '#2f6fd6' : '#2a3050'; g.fill(); txt('➤', W - 85, H - 503, 30, '#fff', 700, 'center');
      g.fillStyle = '#171b2e'; g.fillRect(0, H - 450, W, 450);
      const rows = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'], lastKey = shown ? shown[shown.length - 1] : '';
      rows.forEach((r, ri) => [...r].forEach((ch, ci) => { const kw = 62, x0 = (W - r.length * (kw + 8)) / 2 + ci * (kw + 8), y0 = H - 420 + ri * 100; rr(x0, y0, kw, 84, 12, ch === lastKey && sentK < 0 ? '#5a6390' : '#2a3050'); txt(ch, x0 + kw / 2, y0 + 56, 34, '#e8ebf6', 500, 'center'); }));
    },

    // war-montage title card: a khaki tape slams in with a stencil title + a red CLASSIFIED-style stamp; k seconds in, out 0..1
    mission(k, title, sub, { out = 1, x = 6, y = 10, rot = -4 } = {}) {
      if (!api._ms) { const d = document.createElement('div'); d.style.cssText = "position:absolute;padding:1.6vh 4vh 2vh;background:#c8b98a;box-shadow:0 1.4vh 3vh rgba(0,0,0,.45);border:0.5vh dashed rgba(60,50,20,.45);opacity:0;z-index:172;font-family:'Courier New',monospace;color:#2a2618;white-space:nowrap";
        d.innerHTML = '<div class=t style="font:900 7.4vh/1 Impact,\'Arial Black\',sans-serif;letter-spacing:.35vh"></div><div class=s style="font:700 3.4vh \'Courier New\',monospace;margin-top:.6vh"></div><div class=st style="position:absolute;right:-3vh;top:-3.2vh;padding:.4vh 1.4vh;border:.6vh solid #c8202a;color:#c8202a;font:900 3.4vh Impact,Arial Black,sans-serif;letter-spacing:.3vh;opacity:0">ENGAGED</div>';
        root.appendChild(d); api._ms = d; }
      const d = api._ms; d.querySelector('.t').textContent = title; d.querySelector('.s').textContent = sub;
      const e = Math.min(1, k / 0.12), st = d.querySelector('.st'), q = Math.min(1, Math.max(0, (k - 0.35) / 0.1));
      d.style.opacity = out; d.style.left = x + 'vh'; d.style.top = y + 'vh'; d.style.transform = `translateX(${(1 - e) * -80}vh) rotate(${rot}deg)`;
      st.style.opacity = q; st.style.transform = `scale(${2.4 - 1.4 * q}) rotate(12deg)`;
    },
    // general DM thread (light mode, daytime). msgs = [{ me, lines: [..], at }] pop in at their 'at' (same clock as k);
    // typing = { text, from, to } types into the input bar between from..to (sent when the matching msg pops); shake = screen jolt
    thread(k, msgs, { x = 0, dimOn = 0.3, enter = 0.25, zoom = 1, name = 'tyler', emoji = '💀', avCol = '#3f7fd6', clock = '2:31', typing = null, shake = 0, dark = false, dots = null, status = 'online' } = {}) {
      tvc.style.opacity = 0;
      const e = sm(k / enter), jx = shake ? Math.sin(k * 60) * shake : 0; phone.style.opacity = 1; phone.style.transform = `translate(${x + jx}vh, ${(1 - e) * 60}vh) scale(${zoom}) rotate(${(1 - e) * 5 + Math.sin(k * 1.7) * 0.5}deg)`;
      dim.style.opacity = dimOn * e;
      const C = dark ? { bg: '#0f1220', head: '#171b2e', line: '#262b44', ink: '#f4f6ff', sub: '#8a90aa', inB: '#262b44', inInk: '#e8ebf6', bar: '#1d2238', kb: '#171b2e', key: '#2a3050', keyHi: '#5a6390', keyInk: '#e8ebf6' } : { bg: '#f4f6fb', head: '#ffffff', line: '#dfe3ee', ink: '#1b2142', sub: '#7a8199', inB: '#e6e9f2', inInk: '#1b2142', bar: '#ffffff', kb: '#d8dce8', key: '#ffffff', keyHi: '#9aa6c8', keyInk: '#1b2142' };
      g.fillStyle = C.bg; g.fillRect(0, 0, W, H);
      rr(0, 0, W, 210, 0, C.head); g.fillStyle = C.line; g.fillRect(0, 208, W, 3); txt(clock, 50, 60, 34, C.ink, 700); txt('●●● 5G', W - 50, 60, 28, C.ink, 700, 'right');
      g.beginPath(); g.arc(110, 145, 46, 0, 7); g.fillStyle = avCol; g.fill(); txt(emoji, 110, 162, 44, '#fff', 700, 'center');
      const typingNow = typing && k >= typing.from && k < typing.to;
      const dotsOn = dots && dots.some(([a0, b0]) => k >= a0 && k < b0);
      txt(name, 180, 138, 44, C.ink); txt(dotsOn ? 'typing...' : status, 180, 182, 28, dotsOn ? '#8fd3ff' : C.sub, 500);
      let y = 260; const shown = msgs.filter((m) => k >= m.at);
      const hs = shown.map((m) => 54 * m.lines.length + 44), total = hs.reduce((a, b) => a + b + 26, 0), avail = H - 560 - 280;
      const extra = dotsOn ? 116 : 0; if (total + extra > avail) y -= total + extra - avail;   // scroll up as the thread grows
      shown.forEach((m, i) => { const h = hs[i], bw = Math.min(620, 60 + Math.max(...m.lines.map((l) => { g.font = `600 34px ${FONT}`; return g.measureText(l).width; })));
        const s = pop((k - m.at) / 0.22), x0 = m.me ? W - 40 - bw : 40; g.save(); g.translate(m.me ? W - 40 : 40, y + h); g.scale(s, s); g.translate(-(m.me ? W - 40 : 40), -(y + h));
        rr(x0, y, bw, h, 34, m.me ? (m.caps ? '#e2342a' : '#2f6fd6') : C.inB); m.lines.forEach((l, j) => txt(l, x0 + 30, y + 58 + j * 54, 34, m.me ? '#fff' : C.inInk, m.caps ? 800 : 600)); g.restore(); y += h + 26; });
      if (dotsOn) { rr(40, y, 170, 90, 34, C.inB); for (let i = 0; i < 3; i++) { const b = Math.max(0, Math.sin(k * 8 - i * 0.9)) * 12; g.beginPath(); g.arc(88 + i * 38, y + 45 - b, 11, 0, 7); g.fillStyle = dark ? '#c8cde6' : '#8a90aa'; g.fill(); } }
      // input bar + keyboard
      rr(30, H - 560, W - 60, 90, 45, C.bar); const tt = typingNow ? typing.text.slice(0, Math.max(1, Math.round(sm((k - typing.from) / Math.max(0.05, typing.to - typing.from - 0.1)) * typing.text.length))) : '';
      txt(tt || 'Message...', 70, H - 503, 32, tt ? C.ink : '#9aa0b8', tt ? 700 : 500);
      g.fillStyle = C.kb; g.fillRect(0, H - 450, W, 450);
      const rows = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'], lastKey = tt ? tt[tt.length - 1].toLowerCase() : '';
      rows.forEach((r, ri) => [...r].forEach((ch, ci) => { const kw = 62, x0 = (W - r.length * (kw + 8)) / 2 + ci * (kw + 8), y0 = H - 420 + ri * 100; rr(x0, y0, kw, 84, 12, ch === lastKey && typingNow ? C.keyHi : C.key); txt(typing && typing.text === typing.text.toUpperCase() && typingNow ? ch.toUpperCase() : ch, x0 + kw / 2, y0 + 56, 34, C.keyInk, 500, 'center'); }));
    },

    // callback polaroids: cards = [{ src, label, t0 }]; each slaps in at its t0 (seconds, same clock as now), slightly rotated, stacking
    polaroids(cards, now, out = 1) {
      if (!api._pl) { api._pl = cards.map((c, i) => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;width:30vh;padding:1.4vh 1.4vh 5.2vh;background:#fbfbf6;box-shadow:0 1.6vh 3.5vh rgba(0,0,0,.45);opacity:0';
        d.innerHTML = `<img src="${c.src}" style="width:100%;display:block"><div style="position:absolute;left:0;right:0;bottom:1.2vh;text-align:center;font:600 3vh 'Comic Sans MS','Fredoka',sans-serif;color:#1b2142">${c.label}</div>`; root.appendChild(d); return d; }); }
      cards.forEach((c, i) => { const d = api._pl[i], q = now - c.t0; if (q < 0 || out <= 0) { d.style.opacity = 0; return; }
        const e = Math.min(1, q / 0.18), x = 14 + i * 30 - (i > 2 ? 62 : 0), y = i > 2 ? 52 : 14, rot = [-7, 5, -3, 6, -5][i % 5];
        d.style.opacity = out; d.style.left = x + 'vh'; d.style.top = y + 'vh'; d.style.transform = `scale(${1.6 - 0.6 * e}) rotate(${rot * (2 - e)}deg)`; d.style.zIndex = 160 + i; });
    },

    // one big card (image) slapped onto the screen: rotates in, holds; optional red X stamp at stampK seconds
    card(id, src, k, { stampK = -1, rot = -4, w = 62, out = 1, label = '' } = {}) {
      api._cards = api._cards || {};
      if (!api._cards[id]) { const d = document.createElement('div'); d.style.cssText = `position:absolute;left:50%;top:48%;width:${w}vh;transform:translate(-50%,-50%);padding:1.6vh 1.6vh ${label ? 6 : 1.6}vh;background:#fbfbf6;box-shadow:0 2vh 5vh rgba(0,0,0,.5);opacity:0;z-index:170`;
        d.innerHTML = `<img src="${src}" style="width:100%;display:block">` + (label ? `<div style="position:absolute;left:0;right:0;bottom:1.4vh;text-align:center;font:700 3.4vh 'Comic Sans MS','Fredoka',sans-serif;color:#1b2142">${label}</div>` : '') +
          `<div class=x style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:900 ${w * 0.9}vh/1 Arial Black,Arial;color:#e2342a;opacity:0;text-shadow:0 0 1vh rgba(0,0,0,.3)">✕</div>`;
        root.appendChild(d); api._cards[id] = d; }
      const d = api._cards[id], e = sm(k / 0.16);
      d.style.opacity = out; d.style.transform = `translate(-50%,-50%) scale(${1.5 - 0.5 * e}) rotate(${rot * (2 - e)}deg)`;
      const x = d.querySelector('.x'); if (stampK >= 0 && k >= stampK) { const q = Math.min(1, (k - stampK) / 0.12); x.style.opacity = 1; x.style.transform = `scale(${2.2 - 1.2 * q}) rotate(-8deg)`; } else x.style.opacity = 0;
    },
    // manga reaction mark ('?', '!', '...') popping next to a screen point (vh units from the top-left)
    mark(txt, k, x, y) {
      if (!api._mk) { const d = document.createElement('div'); d.style.cssText = "position:absolute;font:900 13vh 'Comic Sans MS','Fredoka',sans-serif;color:#fff;-webkit-text-stroke:1.1vh #1b2142;paint-order:stroke fill;opacity:0;z-index:175"; root.appendChild(d); api._mk = d; }
      const d = api._mk; d.textContent = txt; const e = Math.min(1, k / 0.15); d.style.opacity = 1; d.style.left = x + 'vh'; d.style.top = y + 'vh'; d.style.transform = `scale(${0.4 + 0.6 * e + Math.sin(k * 9) * 0.04}) rotate(${10 - 10 * e}deg)`;
    },
    // TV profile picker: "Who's watching?" (generic, no brand)
    tv(k, zoom = 1) {
      phone.style.opacity = 0; dim.style.opacity = 0; tvc.style.opacity = 1; tvc.style.transform = `scale(${zoom})`;
      const t = tvc.getContext('2d'), w = 1920, h = 1080; t.fillStyle = '#141414'; t.fillRect(0, 0, w, h);
      t.fillStyle = '#ffffff'; t.font = `600 84px ${FONT}`; t.textAlign = 'center'; t.fillText("Who's watching?", w / 2, 300);
      const P = [['NICK', '#f28a2e', '🙂'], ['AVA', '#7b5cc4', '🐸'], ['AVA 2', '#e86aa0', '😇'], ['DO NOT TOUCH', '#3f7fd6', '😤']];
      const sel = k < 0.6 ? 0 : k < 1.0 ? 1 : k < 1.4 ? 2 : 1;
      P.forEach(([n, c, e], i) => { const x = w / 2 + (i - 1.5) * 330, y = 520; const s = i === sel ? 1.08 : 1;
        t.save(); t.translate(x, y); t.scale(s, s); t.fillStyle = c; t.beginPath(); t.roundRect(-120, -120, 240, 240, 26); t.fill();
        if (i === sel) { t.strokeStyle = '#ffffff'; t.lineWidth = 10; t.stroke(); }
        t.font = '110px serif'; t.fillText(e, 0, 40); t.restore();
        t.fillStyle = i === sel ? '#ffffff' : '#8a8a8a'; t.font = `600 40px ${FONT}`; t.fillText(n, x, y + 200); });
      t.fillStyle = '#8a8a8a'; t.font = `500 34px ${FONT}`; t.fillText('Manage Profiles', w / 2, 900);
    },
  };
  return api;
}
