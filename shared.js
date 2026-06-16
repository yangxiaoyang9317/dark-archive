// ===== 深夜档案室 · 共享逻辑 v3.0 =====
// 包含：理智值系统 / 恐怖互动 / 克苏鲁元素

const MAX_SAN = 100;

const ALL_CLUES = {
  c01: { name: '线索01：老方的真实身份', hint: '访谈记录中一行被隐去的文字', sanCost: 2 },
  c02: { name: '线索02：旧域名残留', hint: '1999年网站联系页里的邮件地址', sanCost: 2 },
  c03: { name: '线索03：案件档案编号', hint: '档案馆缩微胶片上的警方存档', sanCost: 3 },
  c04: { name: '线索04：枯树上的字', hint: '贴吧帖子里的现场描述细节', sanCost: 3 },
  c05: { name: '线索05：清源内部备注', hint: '网站源码注释里的那行字', sanCost: 5 },
  c06: { name: '线索06：十二月的新成员', hint: '某个合作社成员的社交媒体', sanCost: 3 },
  c07: { name: '线索07：方正涛逃脱记录', hint: '用档案编号解锁后的警方陈述', sanCost: 4 },
  c08: { name: '线索08：时间线异常', hint: '邮件与博文发布时间的对比', sanCost: 5 },
  c09: { name: '线索09：梁永光的警告', hint: '老方微信里的最后一句话', sanCost: 5 },
  c10: { name: '线索10：手腕上的疤', hint: '知乎一个只有89赞的回答', sanCost: 4 },
  c11: { name: '线索11：工商注册地址', hint: '梁永光的合作社登记信息', sanCost: 3 },
  c12: { name: '线索12：陈苒的最终整理', hint: '收集8条以上线索后可解锁', sanCost: 8 },
  c13: { name: '线索13：徐教授留下的两个字', hint: '校园BBS深处，某人的最后一帖', sanCost: 10 },
  c14: { name: '线索14：太初之光的本质', hint: '一个已被删除的页面残留缓存', sanCost: 15 },
  c15: { name: '线索15：他们现在是什么', hint: '精神病院的封存病历（第4号床）', sanCost: 20 },
};

// ─────── 状态管理 ───────
function defaultState() {
  return { clues: [], visited: [], pw: {}, san: MAX_SAN, sanEvents: [] };
}

function getState() {
  try {
    const raw = localStorage.getItem('dark_archive_v2');
    if (!raw) return defaultState();
    const s = JSON.parse(raw);
    return {
      clues: s.clues || [],
      visited: s.visited || [],
      pw: s.pw || {},
      san: (s.san !== undefined) ? s.san : MAX_SAN,
      sanEvents: s.sanEvents || [],
    };
  } catch(e) { return defaultState(); }
}

function saveState(s) { localStorage.setItem('dark_archive_v2', JSON.stringify(s)); }

function markVisited(page) {
  const s = getState();
  if (!s.visited.includes(page)) { s.visited.push(page); saveState(s); }
}

function hasClue(id) { return getState().clues.includes(id); }
function clueCount() { return getState().clues.length; }
function getSan() { return getState().san; }

// ─────── 理智系统 ───────
function loseSan(amount, label) {
  if (!amount || amount <= 0) return;
  const s = getState();
  const prev = s.san;
  s.san = Math.max(0, s.san - amount);
  saveState(s);

  sanToast('理智 −' + amount + (label ? ' · ' + label : ''));
  updateNb();
  triggerGlitch(amount);

  // 阈值事件（只触发一次）
  if (prev > 70 && s.san <= 70) _scheduleScare('watched');
  if (prev > 50 && s.san <= 50) _startCursorTrail();
  if (prev > 30 && s.san <= 30) _startScanlines();
  if (prev > 15 && s.san <= 15) _startTitleFlicker();

  // 噩梦闪烁（阈值触发，只闪一次）
  if (prev > 60 && s.san <= 60) setTimeout(() => nightmareFlash(3), 700);
  if (prev > 40 && s.san <= 40) { setTimeout(() => nightmareFlash(6), 700); _startHallucinations(); }
  if (prev > 20 && s.san <= 20) setTimeout(() => nightmareFlash(10), 700);

  // 归零 → 疯狂结局
  if (s.san <= 0) {
    setTimeout(() => { window.location.href = getRoot() + 'end/insane.html'; }, 1800);
  }
}

function findClue(id) {
  const s = getState();
  if (s.clues.includes(id)) { toast('（已记录）'); return false; }
  s.clues.push(id);
  saveState(s);
  const def = ALL_CLUES[id];
  toast('📌 ' + def.name);
  if (def.sanCost) setTimeout(() => loseSan(def.sanCost), 900);
  updateNb();
  // 笔记本解锁提示
  if (s.clues.length + 1 >= 8 && !s.clues.includes('c12')) {
    setTimeout(() => toast('🔓 解锁条件达成：陈苒的证据包'), 1800);
  }
  return true;
}

// ─────── 视觉特效 ───────
function triggerGlitch(intensity) {
  intensity = Math.min(intensity, 25);
  document.body.classList.add('glitch-active');
  setTimeout(() => document.body.classList.remove('glitch-active'), intensity * 70);

  if (intensity >= 10) {
    setTimeout(() => {
      document.body.style.filter = 'invert(1) hue-rotate(160deg)';
      setTimeout(() => document.body.style.filter = '', 110);
    }, 200);
  }
  if (intensity >= 15) _corruptTextBriefly();
}

function _corruptTextBriefly() {
  const chars = '█▓▒░╳◈⊗◉∅▪╬╫╪│─┼你在看我光';
  const candidates = Array.from(document.querySelectorAll('p, h2, h3, li, td')).filter(el => el.textContent.length > 10);
  if (!candidates.length) return;
  const el = candidates[Math.floor(Math.random() * candidates.length)];
  const orig = el.innerHTML;
  el.innerHTML = orig.replace(/[一-龥A-Za-z]/g, c =>
    Math.random() > 0.75 ? chars[Math.floor(Math.random() * chars.length)] : c
  );
  setTimeout(() => { el.innerHTML = orig; }, 380);
}

let _cursorTrailActive = false;
function _startCursorTrail() {
  if (_cursorTrailActive) return;
  _cursorTrailActive = true;
  document.addEventListener('mousemove', e => {
    if (Math.random() > 0.25) return;
    const d = document.createElement('div');
    d.className = 'cursor-trail-dot';
    d.style.left = e.clientX + 'px';
    d.style.top = e.clientY + 'px';
    document.body.appendChild(d);
    setTimeout(() => { d.style.opacity = '0'; setTimeout(() => d.remove && d.remove(), 500); }, 150);
  });
}

let _scanlinesActive = false;
function _startScanlines() {
  if (_scanlinesActive) return;
  _scanlinesActive = true;
  const ov = document.getElementById('san-overlay');
  if (ov) ov.classList.add('scanlines-active');
}

let _titleFlickerActive = false;
function _startTitleFlicker() {
  if (_titleFlickerActive) return;
  _titleFlickerActive = true;
  const orig = document.title;
  setInterval(() => {
    if (getSan() > 20) return;
    if (Math.random() > 0.94) {
      const msgs = ['它知道你在这里', '你在看我', '回来了', '光'];
      document.title = msgs[Math.floor(Math.random() * msgs.length)];
      setTimeout(() => { document.title = orig; }, 1400);
    }
  }, 2800);
}

function _scheduleScare(type) {
  const s = getState();
  const key = 'scare_' + type;
  if ((s.sanEvents || []).includes(key)) return;
  s.sanEvents = (s.sanEvents || []);
  s.sanEvents.push(key);
  saveState(s);
  const delay = 18000 + Math.random() * 18000;
  setTimeout(() => {
    if (type === 'watched') _showWatchingNote();
  }, delay);
}

// ─────── 噩梦视觉特效 ───────
function nightmareFlash(numEyes) {
  numEyes = numEyes || Math.floor(4 + Math.random() * 6);
  const overlay = document.createElement('div');
  overlay.style.cssText = 'position:fixed;inset:0;z-index:99997;pointer-events:none;background:#0D0000;opacity:0;transition:opacity 0.07s;';
  const W = window.innerWidth, H = window.innerHeight;
  let html = '<svg xmlns="http://www.w3.org/2000/svg" style="position:absolute;inset:0;width:100%;height:100%;">';
  for (let i = 0; i < numEyes; i++) {
    const x = 90 + Math.random() * (W - 180);
    const y = 60 + Math.random() * (H - 120);
    html += _mkEyeSVG(x, y, 35 + Math.random() * 55);
  }
  html += '</svg>';
  overlay.innerHTML = html;
  document.body.appendChild(overlay);
  requestAnimationFrame(() => {
    overlay.style.opacity = '0.94';
    setTimeout(() => {
      overlay.style.opacity = '0';
      setTimeout(() => overlay.remove && overlay.remove(), 120);
    }, 170);
  });
}

function _mkEyeSVG(x, y, s) {
  const rx = s, ry = s * 0.56, ir = ry * 0.63, pr = ry * 0.37;
  const ox = ((Math.random() - 0.5) * ir * 0.5).toFixed(2);
  const oy = ((Math.random() - 0.5) * ir * 0.3).toFixed(2);
  let bvs = '';
  for (let i = 0; i < 3; i++) {
    const x1 = (-(rx * (0.4 + Math.random() * 0.4))).toFixed(1);
    const x2 = (rx * (0.3 + Math.random() * 0.4)).toFixed(1);
    const yy = ((Math.random() - 0.5) * ry * 0.85).toFixed(1);
    const yc = ((Math.random() - 0.5) * ry * 0.5).toFixed(1);
    bvs += `<path d="M${x1},${yy} Q0,${yc} ${x2},0" stroke="#900818" stroke-width="0.8" fill="none" opacity="${(0.3+Math.random()*0.4).toFixed(2)}"/>`;
  }
  return `<g transform="translate(${x.toFixed(0)},${y.toFixed(0)})">` +
    `<path d="M${-rx},0 Q0,${-ry*1.5} ${rx},0 Q0,${ry*1.4} ${-rx},0" fill="#EDE8E0"/>` +
    bvs +
    `<circle cx="${ox}" cy="${oy}" r="${ir.toFixed(2)}" fill="#1C1400"/>` +
    `<circle cx="${ox}" cy="${oy}" r="${pr.toFixed(2)}" fill="#040000"/>` +
    `<circle cx="${(+ox+pr*0.35).toFixed(2)}" cy="${(+oy-pr*0.3).toFixed(2)}" r="${(pr*0.22).toFixed(2)}" fill="#FFFFF0" opacity="0.3"/>` +
    `<path d="M${-rx},0 Q0,${-ry*1.5} ${rx},0" fill="#060000" opacity="0.88"/>` +
    `<path d="M${-rx},0 Q0,${ry*1.4} ${rx},0" fill="#060000" opacity="0.88"/>` +
    '</g>';
}

function _initWatchingEye() {
  if (document.getElementById('watching-eye')) return;
  const san = getSan();
  if (san > 55) return;
  const sz = san < 30 ? 80 : 55;
  const ry = sz * 0.56, ir = ry * 0.63, pr = ry * 0.37;
  const wrap = document.createElement('div');
  wrap.id = 'watching-eye';
  wrap.style.cssText = `position:fixed;bottom:${16+Math.floor(Math.random()*18)}px;left:${10+Math.floor(Math.random()*14)}px;width:${sz*2}px;z-index:9991;opacity:0;transition:opacity 3s;pointer-events:none;filter:drop-shadow(0 0 8px #300);`;
  wrap.innerHTML = `<svg viewBox="0 0 ${sz*2} ${ry*3}" xmlns="http://www.w3.org/2000/svg" style="width:100%;overflow:visible;">` +
    `<g transform="translate(${sz},${ry*1.5})">` +
    `<path d="M${-sz},0 Q0,${-ry*1.5} ${sz},0 Q0,${ry*1.4} ${-sz},0" fill="#EDE8DF"/>` +
    `<path d="M${-sz*0.45},${ry*0.25} Q0,${ry*0.5} ${sz*0.45},${ry*0.15}" stroke="#A01020" stroke-width="1" fill="none" opacity="0.35"/>` +
    `<path d="M${-sz*0.55},${-ry*0.3} Q${-sz*0.2},${-ry*0.5} 0,${-ry*0.35}" stroke="#A01020" stroke-width="0.8" fill="none" opacity="0.28"/>` +
    `<circle id="we-iris" cx="0" cy="0" r="${ir.toFixed(1)}" fill="#1C1400"/>` +
    `<circle id="we-pupil" cx="0" cy="0" r="${pr.toFixed(1)}" fill="#030000"/>` +
    `<circle cx="${(pr*0.35).toFixed(1)}" cy="${(-pr*0.3).toFixed(1)}" r="${(pr*0.2).toFixed(1)}" fill="#FFFFF5" opacity="0.28"/>` +
    `<path d="M${-sz},0 Q0,${-ry*1.5} ${sz},0" fill="#060000" opacity="0.88"/>` +
    `<path d="M${-sz},0 Q0,${ry*1.4} ${sz},0" fill="#060000" opacity="0.88"/>` +
    '</g></svg>';
  document.body.appendChild(wrap);
  setTimeout(() => { wrap.style.opacity = san < 30 ? '0.88' : '0.52'; }, 2500);
  document.addEventListener('mousemove', (e) => {
    const iris = document.getElementById('we-iris');
    const pupil = document.getElementById('we-pupil');
    if (!iris || !pupil) return;
    const rect = wrap.getBoundingClientRect();
    const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx, dy = e.clientY - cy;
    const angle = Math.atan2(dy, dx);
    const dist = Math.min(Math.hypot(dx, dy) / 100, 1) * (ir * 0.5);
    const ox = +(Math.cos(angle) * dist).toFixed(2);
    const oy = +(Math.sin(angle) * dist * 0.7).toFixed(2);
    iris.setAttribute('cx', ox); iris.setAttribute('cy', oy);
    pupil.setAttribute('cx', (ox*1.3).toFixed(2)); pupil.setAttribute('cy', (oy*1.3).toFixed(2));
  });
  const blinkT = setInterval(() => {
    if (!document.getElementById('watching-eye')) { clearInterval(blinkT); return; }
    if (Math.random() > 0.62) {
      wrap.style.opacity = '0';
      setTimeout(() => { if (document.getElementById('watching-eye')) wrap.style.opacity = getSan() < 30 ? '0.88' : '0.52'; }, 130+Math.random()*80);
    }
  }, 3500 + Math.random()*3000);
}

function _showWatchingNote() {
  // 只有当用户仍在页面上时显示
  const n = document.createElement('div');
  n.id = '_watch_notif';
  n.style.cssText = 'position:fixed;bottom:90px;right:20px;background:#140000;border:1px solid #700;color:#F44;font-size:12px;padding:13px 18px;z-index:99999;font-family:monospace;opacity:0;transition:opacity .5s;max-width:260px;line-height:1.9;border-radius:2px;';
  n.innerHTML = '<div style="font-size:10px;color:#A33;margin-bottom:6px;letter-spacing:1px;">系统通知 · 清源</div>检测到阅读行为。<br>设备已标记。<button onclick="this.parentElement.remove()" style="display:block;margin-top:8px;background:none;border:1px solid #500;color:#A33;padding:2px 10px;cursor:pointer;font-size:11px;">忽略</button>';
  document.body.appendChild(n);
  setTimeout(() => n.style.opacity = '1', 100);
  setTimeout(() => { if (n.parentElement) { n.style.opacity = '0'; setTimeout(() => n.remove && n.remove(), 500); } }, 9000);
}

// ─────── 页面幻觉与扭曲（低SAN专属） ───────
let _hallActive = false;
function _startHallucinations() {
  if (_hallActive) return;
  _hallActive = true;
  const _tick = () => {
    const san = getSan();
    if (san > 40) { setTimeout(_tick, 10000); return; }
    const roll = Math.random();
    if (roll < 0.25) {
      document.body.style.transform = `perspective(900px) rotateX(${(Math.random()-0.5)*3.5}deg) rotateY(${(Math.random()-0.5)*4}deg)`;
      document.body.style.transition = 'transform 0.4s';
      setTimeout(() => { document.body.style.transform = ''; }, 700);
    } else if (roll < 0.5) {
      _injectEyeInText();
    } else if (roll < 0.7) {
      _bloodDrip();
    } else if (san < 25) {
      _corruptTextBriefly();
    }
    setTimeout(_tick, 7000 + Math.random() * 11000);
  };
  setTimeout(_tick, 6000 + Math.random() * 8000);
}

function _injectEyeInText() {
  const paras = Array.from(document.querySelectorAll('p, li, h2, h3, td, .bbs-post-body p')).filter(el => el.textContent.trim().length > 20 && !el.querySelector('svg'));
  if (!paras.length) return;
  const el = paras[Math.floor(Math.random() * paras.length)];
  const span = document.createElement('span');
  span.style.cssText = 'display:inline-block;vertical-align:middle;margin:0 2px;opacity:0;transition:opacity 0.4s;';
  span.innerHTML = '<svg viewBox="0 0 42 26" width="42" height="26"><path d="M2,13 Q21,2 40,13 Q21,24 2,13" fill="#EDE8E0"/><circle cx="21" cy="13" r="7" fill="#1C1400"/><circle cx="21" cy="13" r="4" fill="#030000"/><circle cx="24" cy="10" r="2" fill="#FFFFF0" opacity="0.3"/><path d="M2,13 Q21,2 40,13" fill="#050000" opacity="0.85"/><path d="M2,13 Q21,24 40,13" fill="#050000" opacity="0.85"/></svg>';
  el.appendChild(span);
  requestAnimationFrame(() => { span.style.opacity = '0.75'; });
  setTimeout(() => { span.style.opacity = '0'; setTimeout(() => span.remove && span.remove(), 450); }, 2800);
}

function _bloodDrip() {
  const x = 20 + Math.random() * (window.innerWidth - 40);
  const d = document.createElement('div');
  const w = 3 + Math.random() * 5;
  d.style.cssText = `position:fixed;top:0;left:${x}px;width:${w}px;background:linear-gradient(#6A0000 0%,#9A0808 60%,#5A0000 100%);border-radius:0 0 ${w*2}px ${w*2}px;z-index:9992;pointer-events:none;height:0;transition:height ${1.5+Math.random()*1.5}s ease-in;`;
  document.body.appendChild(d);
  const drop = document.createElement('div');
  drop.style.cssText = `position:absolute;bottom:-${w*1.5}px;left:50%;transform:translateX(-50%);width:${w*2}px;height:${w*2}px;background:#7A0606;border-radius:50%;`;
  d.appendChild(drop);
  setTimeout(() => { d.style.height = (70 + Math.random() * 130) + 'px'; }, 60);
  setTimeout(() => { d.style.opacity = '0'; d.style.transition = 'opacity 0.6s, height 1s'; setTimeout(() => d.remove && d.remove(), 700); }, 3500);
}

// ─────── 摄像头恐吓（鼠标被夺控版） ───────
function showCameraAlertScare(siteName) {
  if (document.getElementById('cam-perm')) return;

  // 弹窗本体（pointer-events:none — 玩家无法点击任何按钮）
  const perm = document.createElement('div');
  perm.id = 'cam-perm';
  perm.style.cssText = [
    'position:fixed;top:22%;left:50%;transform:translateX(-50%);',
    'background:#fff;border-radius:12px;box-shadow:0 8px 40px #0008;',
    'width:340px;padding:22px 20px;z-index:99998;',
    'font-family:-apple-system,system-ui,sans-serif;border:1px solid #DDD;',
    'pointer-events:none;user-select:none;'
  ].join('');
  perm.innerHTML = `
    <div style="display:flex;align-items:flex-start;gap:12px;margin-bottom:4px;">
      <div style="font-size:26px;flex-shrink:0;margin-top:1px;">📷</div>
      <div>
        <div style="font-size:14px;font-weight:600;color:#111;line-height:1.4;">${siteName||'此网站'} 想要访问您的摄像头</div>
        <div style="font-size:12px;color:#777;margin-top:5px;line-height:1.7;">允许后，该网站可以看到您的摄像头视频画面。</div>
      </div>
    </div>
    <div id="cam-status" style="font-size:11px;color:#CCC;text-align:right;margin:8px 0 12px;min-height:14px;font-family:monospace;letter-spacing:0.5px;transition:color .4s;"></div>
    <div style="display:flex;gap:10px;justify-content:flex-end;">
      <button id="cam-deny" style="padding:8px 18px;border:none;border-radius:6px;background:#F2F2F2;color:#BBB;font-size:13px;font-family:inherit;transition:all .3s;">阻止</button>
      <button id="cam-ok"   style="padding:8px 18px;border:none;border-radius:6px;background:#1A73E8;color:#fff;font-size:13px;font-family:inherit;transition:all .3s;">允许</button>
    </div>`;
  document.body.appendChild(perm);

  // 全页面点击拦截（防止玩家实际点到东西）
  const blocker = document.createElement('div');
  blocker.id = 'cam-blocker';
  blocker.style.cssText = 'position:fixed;inset:0;z-index:99997;cursor:none;';
  document.body.appendChild(blocker);

  // 隐藏真实鼠标
  document.body.style.cursor = 'none';

  // 假鼠标指针 SVG（与系统默认指针一致）
  const fc = document.createElement('div');
  fc.id = 'fake-cursor';
  fc.style.cssText = 'position:fixed;top:0;left:0;z-index:999999;pointer-events:none;will-change:transform;';
  fc.innerHTML = `<svg width="20" height="26" viewBox="0 0 20 26" xmlns="http://www.w3.org/2000/svg" style="display:block;">
    <path d="M2,1 L2,21 L6.5,16.5 L10,24 L12.5,23 L9,15.5 L16,15.5 Z"
      fill="white" stroke="#1A1A1A" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/>
  </svg>`;
  document.body.appendChild(fc);

  // 状态
  let realX = window.innerWidth / 2, realY = window.innerHeight / 2;
  let fakeX = realX, fakeY = realY;
  let clicking = false;
  let rafId;
  const startTime = performance.now();

  fc.style.transform = `translate(${fakeX}px,${fakeY}px)`;

  const onMouseMove = (e) => { realX = e.clientX; realY = e.clientY; };
  document.addEventListener('mousemove', onMouseMove);

  function cleanup() {
    cancelAnimationFrame(rafId);
    document.removeEventListener('mousemove', onMouseMove);
    document.body.style.cursor = '';
    fc.remove();
    blocker.remove();
  }

  function loop() {
    if (clicking) return;

    const elapsed = performance.now() - startTime;
    const okBtn  = document.getElementById('cam-ok');
    const status = document.getElementById('cam-status');
    if (!okBtn) { cleanup(); return; }

    const r = okBtn.getBoundingClientRect();
    const targetX = r.left + r.width * 0.5 - 3;
    const targetY = r.top  + r.height * 0.5 - 3;

    // 前 1.4s 完全跟随真实鼠标；之后逐渐被控制（2.8s 内达到全控）
    const ctrl = elapsed < 1400 ? 0 : Math.min(1, (elapsed - 1400) / 2800);

    // 插值目标 = 真实鼠标位置 → 允许按钮位置
    const pullX = realX + (targetX - realX) * ctrl;
    const pullY = realY + (targetY - realY) * ctrl;

    // 跟手系数：被控前很灵敏（0.3），被控后变迟钝（像在挣扎，0.07）
    const lag = ctrl < 0.05 ? 0.3 : 0.07 + 0.23 * (1 - ctrl);
    fakeX += (pullX - fakeX) * lag;
    fakeY += (pullY - fakeY) * lag;
    fc.style.transform = `translate(${fakeX}px,${fakeY}px)`;

    // 视觉反馈：控制程度越高，"阻止"越灰，"允许"越亮
    if (ctrl > 0.15) {
      okBtn.style.background = `hsl(${Math.round(220 - ctrl * 20)},${Math.round(80 + ctrl * 10)}%,${Math.round(45 + ctrl * 5)}%)`;
      if (status) {
        if      (ctrl < 0.4) status.style.color = '#DDD';
        else if (ctrl < 0.7) { status.textContent = '正在请求权限...'; status.style.color = '#F0A020'; }
        else                 { status.textContent = '⚠ 正在自动操作'; status.style.color = '#D03030'; }
      }
    }

    // 到达按钮 → 模拟按下
    const dist = Math.hypot(fakeX - targetX, fakeY - targetY);
    if (dist < 5 && ctrl > 0.96) {
      clicking = true;
      okBtn.style.background = '#0D47A1';
      okBtn.style.transform  = 'scale(0.94)';
      if (status) { status.textContent = '已允许'; status.style.color = '#D03030'; }
      setTimeout(() => {
        cleanup();
        perm.remove();
        _showRealCameraFeed();
      }, 280);
      return;
    }

    rafId = requestAnimationFrame(loop);
  }

  rafId = requestAnimationFrame(loop);
}

function _showFakeCameraFeed() {
  const feed = document.createElement('div');
  feed.id = 'cam-feed';
  feed.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#000;display:flex;align-items:center;justify-content:center;flex-direction:column;';
  feed.innerHTML = `<div style="position:relative;width:480px;height:360px;max-width:95vw;background:#0A0A0A;border:2px solid #222;overflow:hidden;"><canvas id="cam-noise" width="480" height="360" style="position:absolute;inset:0;"></canvas><div id="cam-eye" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity 0.6s;"><svg viewBox="0 0 220 130" width="300" height="180"><path d="M10,65 Q110,5 210,65 Q110,125 10,65" fill="#EDE8E0"/><path d="M25,65 Q110,30 195,65" stroke="#A01020" stroke-width="0.8" fill="none" opacity="0.4"/><path d="M25,65 Q110,95 195,65" stroke="#A01020" stroke-width="0.7" fill="none" opacity="0.35"/><circle cx="110" cy="65" r="35" fill="#1C1400"/><circle cx="110" cy="65" r="21" fill="#030000"/><circle cx="120" cy="56" r="7" fill="#FFFFF0" opacity="0.28"/><path d="M10,65 Q110,5 210,65" fill="#060000" opacity="0.88"/><path d="M10,65 Q110,125 210,65" fill="#060000" opacity="0.88"/></svg></div><div id="cam-msg" style="position:absolute;inset:0;background:#0008;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;opacity:0;transition:opacity 0.6s;"><div style="color:#FF2020;font-size:22px;font-family:monospace;font-weight:700;letter-spacing:3px;">你是谁</div><div style="color:#FF2020;font-size:22px;font-family:monospace;font-weight:700;letter-spacing:2px;">我看到你了</div></div><div style="position:absolute;top:8px;right:10px;color:#F00;font-size:11px;font-family:monospace;">● REC</div></div><button id="cam-x" style="margin-top:14px;background:none;border:1px solid #444;color:#666;padding:7px 24px;cursor:pointer;font-size:12px;border-radius:4px;">关闭</button>`;
  document.body.appendChild(feed);
  const canvas = document.getElementById('cam-noise');
  const ctx = canvas.getContext('2d');
  let frame = 0;
  const anim = setInterval(() => {
    const d = ctx.createImageData(480, 360);
    for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 90 + 10; d.data[i]=v; d.data[i+1]=v; d.data[i+2]=v; d.data[i+3]=220; }
    ctx.putImageData(d, 0, 0);
    frame++;
    if (frame === 35) {
      clearInterval(anim);
      canvas.style.opacity = '0.3';
      document.getElementById('cam-eye').style.opacity = '1';
      loseSan(10, '摄像头事件');
      setTimeout(() => {
        document.getElementById('cam-msg').style.opacity = '1';
        setTimeout(() => {
          feed.style.transition = 'opacity 0.5s'; feed.style.opacity = '0';
          setTimeout(() => feed.remove && feed.remove(), 600);
        }, 3200);
      }, 2000);
    }
  }, 55);
  document.getElementById('cam-x').onclick = () => { clearInterval(anim); feed.remove(); };
}

// ─────── 真实摄像头恐怖版（getUserMedia + Canvas 像素处理） ───────
function _showRealCameraFeed() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    _showFakeCameraFeed(); return;
  }
  navigator.mediaDevices
    .getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } } })
    .then(_startHorrorCam)
    .catch(() => _showFakeCameraFeed());
}

// ── 宗教界面 SVG 内容 ──────────────────────────────────────────
function _relayHtml(phase) {
  const ts = new Date().toLocaleTimeString('zh-CN', { hour12: false });
  const statusMap = {
    2: ['正在感应来访灵识...', '状态：感应中', '#AA5500'],
    3: ['已感应到人形灵体 ▎锁定中', '状态：锁定中 ⬡', '#BB3300'],
    4: ['来访者已被记录  ▌引魂入境', '状态：锁定完成 ✦ 肉身已感知', '#CC0000'],
  };
  const [top, bot, col] = statusMap[phase] || statusMap[2];
  const sideGlyphs = ['艮','坎','巽','震','离','坤','兑','乾'];
  const lSide = sideGlyphs.map((g,i) =>
    `<text x="15" y="${96+i*22}" font-size="9.5" fill="${phase>=3?'#7A1000':'#500000'}" text-anchor="middle" font-family="serif">${g}</text>`).join('');
  const rSide = sideGlyphs.map((g,i) =>
    `<text x="465" y="${96+i*22}" font-size="9.5" fill="${phase>=3?'#7A1000':'#500000'}" text-anchor="middle" font-family="serif">${g}</text>`).join('');
  const talismanL = phase >= 3
    ? `<text x="9" y="175" font-size="8" fill="#8A0000" text-anchor="middle" writing-mode="tb" font-family="serif" letter-spacing="3">引魂觀見</text>`
    : `<text x="9" y="175" font-size="8" fill="#3A0000" text-anchor="middle" writing-mode="tb" font-family="serif" letter-spacing="3">觀見之法</text>`;
  const talismanR = phase >= 3
    ? `<text x="471" y="175" font-size="8" fill="#8A0000" text-anchor="middle" writing-mode="tb" font-family="serif" letter-spacing="3">肉身感知</text>`
    : `<text x="471" y="175" font-size="8" fill="#3A0000" text-anchor="middle" writing-mode="tb" font-family="serif" letter-spacing="3">主壇授權</text>`;
  // Phase 4: 牌位出现在右下角
  const paiwei = phase >= 4
    ? `<rect x="360" y="250" width="80" height="56" rx="2" fill="#100000" stroke="#6A0000" stroke-width="1"/>
       <text x="400" y="268" font-size="8" fill="#AA2000" text-anchor="middle" font-family="serif">清源坛</text>
       <text x="400" y="280" font-size="7" fill="#882000" text-anchor="middle" font-family="serif">第十七号来访</text>
       <text x="400" y="293" font-size="7.5" fill="#CC0000" text-anchor="middle" font-family="serif">靈 識 已 錄</text>
       <text x="400" y="305" font-size="6.5" fill="#661000" text-anchor="middle" font-family="serif">${ts}</text>` : '';
  // Phase 3+: 左下角出现香炉轮廓
  const incense = phase >= 3
    ? `<ellipse cx="62" cy="298" rx="22" ry="8" fill="none" stroke="#4A0000" stroke-width="1"/>
       <rect x="50" y="276" width="24" height="22" rx="2" fill="none" stroke="#4A0000" stroke-width="1"/>
       <line x1="62" y1="276" x2="62" y2="260" stroke="#3A0000" stroke-width="0.8" stroke-dasharray="2,2"/>
       <line x1="56" y1="268" x2="54" y2="252" stroke="#3A0000" stroke-width="0.6" stroke-dasharray="2,3"/>
       <line x1="68" y1="268" x2="70" y2="253" stroke="#3A0000" stroke-width="0.6" stroke-dasharray="2,3"/>` : '';
  return `<svg viewBox="0 0 480 360" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
  <!-- 顶部栏 -->
  <rect x="0" y="0" width="480" height="46" fill="#0D0000" fill-opacity="0.92"/>
  <!-- 底部栏 -->
  <rect x="0" y="312" width="480" height="48" fill="#0D0000" fill-opacity="0.92"/>
  <!-- 左侧条 -->
  <rect x="0" y="46" width="28" height="266" fill="#0A0000" fill-opacity="0.80"/>
  <!-- 右侧条 -->
  <rect x="452" y="46" width="28" height="266" fill="#0A0000" fill-opacity="0.80"/>
  <!-- 相机区域红色边框 -->
  <rect x="28" y="46" width="424" height="266" fill="none" stroke="${phase>=3?'#880000':'#550000'}" stroke-width="${phase>=3?2:1.2}"/>
  <!-- 四角粗框线 -->
  <path d="M28,46 L28,76 M28,46 L58,46" stroke="${phase>=3?'#CC1010':'#882010'}" stroke-width="2.5" fill="none"/>
  <path d="M452,46 L452,76 M452,46 L422,46" stroke="${phase>=3?'#CC1010':'#882010'}" stroke-width="2.5" fill="none"/>
  <path d="M28,312 L28,282 M28,312 L58,312" stroke="${phase>=3?'#CC1010':'#882010'}" stroke-width="2.5" fill="none"/>
  <path d="M452,312 L452,282 M452,312 L422,312" stroke="${phase>=3?'#CC1010':'#882010'}" stroke-width="2.5" fill="none"/>
  <!-- 顶栏左右八卦符 -->
  <text x="17" y="22" font-size="18" fill="#995500" text-anchor="middle" font-family="serif">☯</text>
  <text x="463" y="22" font-size="18" fill="#995500" text-anchor="middle" font-family="serif">☯</text>
  <!-- 标题 -->
  <text x="240" y="17" font-size="12" fill="#CC8800" text-anchor="middle" font-family="'Microsoft YaHei',serif" letter-spacing="4">清 源 壇</text>
  <text x="240" y="31" font-size="9.5" fill="#995500" text-anchor="middle" font-family="monospace" letter-spacing="1.5">靈眼感應系統  v3.2</text>
  <line x1="34" y1="40" x2="190" y2="40" stroke="#440000" stroke-width="0.7"/>
  <line x1="290" y1="40" x2="446" y2="40" stroke="#440000" stroke-width="0.7"/>
  <text x="240" y="42" font-size="7.5" fill="#440000" text-anchor="middle" font-family="monospace">◆ 主壇授權啟用 ◆</text>
  <!-- 顶栏状态文字 -->
  <text x="240" y="57" font-size="9" fill="${col}" text-anchor="middle" font-family="monospace">${top}</text>
  <!-- 左侧八卦字符 -->
  ${lSide}
  <line x1="22" y1="80" x2="22" y2="268" stroke="#280000" stroke-width="0.7"/>
  <!-- 右侧八卦字符 -->
  ${rSide}
  <line x1="458" y1="80" x2="458" y2="268" stroke="#280000" stroke-width="0.7"/>
  <!-- 竖排符文 -->
  ${talismanL}
  ${talismanR}
  <!-- 香炉 -->
  ${incense}
  <!-- 牌位 -->
  ${paiwei}
  <!-- 底栏 -->
  <text x="240" y="329" font-size="9" fill="${col}" text-anchor="middle" font-family="monospace">${bot}</text>
  <text x="34" y="347" font-size="8" fill="#3A0000" font-family="monospace">引魂觀見之法</text>
  <text x="446" y="347" font-size="8" fill="#3A0000" text-anchor="end" font-family="monospace">主壇授權</text>
  <text x="240" y="356" font-size="7.5" fill="#330000" text-anchor="middle" font-family="monospace">${ts}</text>
</svg>`;
}

// ── Jump Scare ──────────────────────────────────────────────────
function _jumpScare(which, ms) {
  const js = document.createElement('div');
  js.style.cssText = 'position:fixed;inset:0;z-index:199999;background:#000;overflow:hidden;';

  if (which === 1) {
    // 无眼人 — 眼窝是黑洞，嘴巴扯到耳朵
    js.innerHTML = `<svg viewBox="0 0 480 360" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <rect width="480" height="360" fill="#0C0000"/>
      <!-- 脸 -->
      <ellipse cx="240" cy="165" rx="148" ry="170" fill="#C4A878"/>
      <!-- 左眼窝（空洞） -->
      <ellipse cx="178" cy="128" rx="42" ry="34" fill="#050000"/>
      <ellipse cx="178" cy="131" rx="30" ry="24" fill="#000"/>
      <!-- 右眼窝 -->
      <ellipse cx="302" cy="128" rx="42" ry="34" fill="#050000"/>
      <ellipse cx="302" cy="131" rx="30" ry="24" fill="#000"/>
      <!-- 鼻孔 -->
      <ellipse cx="226" cy="182" rx="11" ry="15" fill="#080000"/>
      <ellipse cx="254" cy="182" rx="11" ry="15" fill="#080000"/>
      <!-- 嘴巴：从耳朵扯到耳朵，露出三排牙 -->
      <path d="M96,252 Q240,330 384,252 Q360,270 240,285 Q120,270 96,252 Z" fill="#050000"/>
      <path d="M96,252 Q240,220 384,252" fill="none" stroke="#1A0000" stroke-width="1.5"/>
      <!-- 上排牙 -->
      ${[0,1,2,3,4,5,6,7,8].map(i=>`<rect x="${112+i*30}" y="253" width="22" height="${22+Math.abs(i-4)*2}" fill="#DDD8C0" rx="2" opacity="0.95"/>`).join('')}
      <!-- 下排牙（稍小，不整齐） -->
      ${[0,1,2,3,4,5,6,7].map(i=>`<rect x="${118+i*30}" y="276" width="18" height="${16+Math.abs(i-3.5)*1.5}" fill="#CCCAB0" rx="2" opacity="0.85"/>`).join('')}
      <!-- 嘴角血迹 -->
      <circle cx="96"  cy="252" r="9" fill="#6A0010" opacity="0.7"/>
      <circle cx="384" cy="252" r="9" fill="#6A0010" opacity="0.7"/>
      <path d="M96,252 Q88,265 92,278" stroke="#6A0010" stroke-width="3" fill="none" opacity="0.6"/>
      <!-- 脸上几道深色裂纹 -->
      <path d="M180,60 Q200,100 185,140" stroke="#8C7050" stroke-width="1" fill="none" opacity="0.5"/>
      <path d="M295,55 Q278,95 290,138" stroke="#8C7050" stroke-width="1" fill="none" opacity="0.5"/>
    </svg>`;
  } else {
    // 千眼 — 黑暗中散布着大小不一的眼睛，全在盯着你
    const eyes = [
      [240,155,38],[110,120,24],[370,118,26],[155,255,20],[325,258,21],
      [60,195,16],[418,200,15],[215,70,14],[268,290,13],[88,280,12],[392,275,12],
      [170,175,10],[310,170,10],[45,100,9],[435,95,9]
    ].map(([x,y,r])=>`
      <g transform="translate(${x},${y})">
        <ellipse rx="${r*2.4}" ry="${r}" fill="#DDD5A8"/>
        <ellipse rx="${r*1.7}" ry="${r*0.75}" fill="#2C1200"/>
        <circle r="${r*0.6}" fill="#000"/>
        <circle cx="${r*0.22}" cy="${-r*0.25}" r="${r*0.16}" fill="white" opacity="0.18"/>
        <path d="M${-r*2.4},0 Q0,${-r} ${r*2.4},0" fill="#050000" opacity="0.65"/>
        <path d="M${-r*2.4},0 Q0,${r} ${r*2.4},0" fill="#050000" opacity="0.55"/>
        <!-- 血丝 -->
        <path d="M${-r*2.2},0 Q${-r*1.5},-${r*0.3} ${-r*0.9},0" stroke="#880010" stroke-width="0.7" fill="none" opacity="0.8"/>
        <path d="M${r*2.2},0 Q${r*1.5},${r*0.3} ${r*0.9},0" stroke="#880010" stroke-width="0.6" fill="none" opacity="0.75"/>
      </g>`).join('');
    js.innerHTML = `<svg viewBox="0 0 480 360" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <rect width="480" height="360" fill="#040000"/>
      ${eyes}
      <text x="240" y="350" font-size="10" fill="#330000" text-anchor="middle" font-family="monospace" letter-spacing="3">我 们 一 直 都 在</text>
    </svg>`;
  }

  document.body.appendChild(js);
  setTimeout(() => { js.style.transition = 'opacity 0.08s'; js.style.opacity = '0'; setTimeout(() => js.remove(), 120); }, ms);
}

// ── 主函数 ─────────────────────────────────────────────────────
function _startHorrorCam(stream) {
  const vid = document.createElement('video');
  vid.srcObject = stream; vid.autoplay = true; vid.muted = true; vid.playsInline = true;
  vid.style.display = 'none';
  document.body.appendChild(vid);

  // 外层容器
  const feed = document.createElement('div');
  feed.id = 'cam-feed';
  feed.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#000;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:0;';

  // 画面区域
  const wrap = document.createElement('div');
  wrap.style.cssText = 'position:relative;line-height:0;';

  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'display:block;max-width:min(640px,95vw);max-height:55vh;border:2px solid #1A0000;image-rendering:pixelated;transform:scaleX(-1);'; // 镜像
  wrap.appendChild(canvas);

  // REC 指示器
  const rec = document.createElement('div');
  rec.style.cssText = 'position:absolute;top:10px;right:12px;color:#F00;font-size:12px;font-family:monospace;letter-spacing:1px;pointer-events:none;';
  rec.textContent = '● REC';
  wrap.appendChild(rec);

  // 扫描线 overlay canvas
  const scan = document.createElement('canvas');
  scan.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:0.55;transform:scaleX(-1);';
  wrap.appendChild(scan);

  // 眼睛 SVG overlay（绝对覆盖在视频上，初始透明）
  const eyeLayer = document.createElement('div');
  eyeLayer.style.cssText = 'position:absolute;inset:0;opacity:0;transition:opacity 1.2s;pointer-events:none;';
  eyeLayer.innerHTML = `<svg viewBox="0 0 480 360" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
<defs>
  <!-- 虹膜纤维纹理（feTurbulence 有机纹） -->
  <filter id="ey-it" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.055 0.58" numOctaves="5" seed="7" result="n"/>
    <feColorMatrix in="n" type="matrix"
      values="0 0 0 0 0.10  0 0 0 0 0.03  0 0 0 0 0  0 0 0 11 -4.2" result="f"/>
    <feComposite in="f" in2="SourceGraphic" operator="in"/>
  </filter>
  <!-- 血管羽化 -->
  <filter id="ey-vf" x="-10%" y="-10%" width="120%" height="120%">
    <feGaussianBlur stdDeviation="0.7"/>
  </filter>
  <!-- 眼眶红色光晕 -->
  <filter id="ey-gl" x="-45%" y="-45%" width="190%" height="190%">
    <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b"/>
    <feColorMatrix in="b" type="matrix" values="4 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1.5 0" result="rg"/>
    <feMerge><feMergeNode in="rg"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
  <!-- 眼形裁剪路径 -->
  <clipPath id="ey-cL">
    <path d="M-91,11 C-64,-72 64,-72 91,11 C64,78 -64,78 -91,11Z"/>
  </clipPath>
  <clipPath id="ey-cR">
    <path d="M-91,8 C-61,-76 61,-76 91,8 C61,78 -61,78 -91,8Z"/>
  </clipPath>
  <!-- 渐变 -->
  <radialGradient id="ey-sc" cx="48%" cy="46%" r="60%">
    <stop offset="0%"   stop-color="#CEC070"/>
    <stop offset="40%"  stop-color="#A89840"/>
    <stop offset="78%"  stop-color="#7C6818"/>
    <stop offset="100%" stop-color="#4E3E00"/>
  </radialGradient>
  <radialGradient id="ey-ir" cx="38%" cy="32%" r="62%">
    <stop offset="0%"   stop-color="#281000"/>
    <stop offset="30%"  stop-color="#120500"/>
    <stop offset="68%"  stop-color="#080200"/>
    <stop offset="100%" stop-color="#020000"/>
  </radialGradient>
  <radialGradient id="ey-pu" cx="42%" cy="38%" r="55%">
    <stop offset="0%"   stop-color="#0E0200"/>
    <stop offset="50%"  stop-color="#040000"/>
    <stop offset="100%" stop-color="#000"/>
  </radialGradient>
  <radialGradient id="ey-sk" cx="50%" cy="48%" r="50%">
    <stop offset="28%" stop-color="transparent"/>
    <stop offset="100%" stop-color="#000" stop-opacity="0.96"/>
  </radialGradient>
</defs>

<!-- ══ 左眼 ══ -->
<g transform="translate(148,177)" filter="url(#ey-gl)">
  <ellipse rx="112" ry="84" fill="url(#ey-sk)"/>
  <g clip-path="url(#ey-cL)">
    <!-- 巩膜底色（病态黄） -->
    <ellipse rx="94" ry="72" fill="url(#ey-sc)"/>
    <!-- 血管网：从内外眦发出的主干+分支+毛细 -->
    <g filter="url(#ey-vf)">
      <!-- 内眦主干 -->
      <path d="M-90,11 C-76,5 -60,6 -44,10"  stroke="#960014" stroke-width="2.1" fill="none" opacity="0.96"/>
      <path d="M-90,11 C-74,18 -58,20 -42,15" stroke="#8C0010" stroke-width="1.5" fill="none" opacity="0.87"/>
      <path d="M-86,4  C-70,-1 -54,1 -40,7"   stroke="#800008" stroke-width="1.0" fill="none" opacity="0.82"/>
      <!-- 内眦一级分支 -->
      <path d="M-72,5  C-64,1 -56,0 -48,4"    stroke="#7C0008" stroke-width="0.7" fill="none" opacity="0.76"/>
      <path d="M-68,13 C-60,10 -52,9 -44,12"  stroke="#7A0008" stroke-width="0.65" fill="none" opacity="0.72"/>
      <path d="M-78,-3 C-64,-7 -50,-4 -38,3"  stroke="#760006" stroke-width="0.6" fill="none" opacity="0.68"/>
      <!-- 内眦二级（毛细） -->
      <path d="M-62,1  C-56,-3 -50,-2 -45,2"  stroke="#6C0006" stroke-width="0.45" fill="none" opacity="0.58"/>
      <path d="M-58,16 C-52,13 -46,12 -40,14" stroke="#6C0006" stroke-width="0.45" fill="none" opacity="0.55"/>
      <path d="M-70,-8 C-60,-12 -50,-9 -40,0" stroke="#680006" stroke-width="0.4" fill="none" opacity="0.5"/>
      <!-- 向上穿过角膜缘的极细血管 -->
      <path d="M-44,-20 C-36,-32 -24,-36 -14,-30" stroke="#640006" stroke-width="0.4" fill="none" opacity="0.44"/>
      <path d="M-30,-28 C-20,-38 -8,-40 2,-34"    stroke="#600004" stroke-width="0.35" fill="none" opacity="0.38"/>
      <!-- 外眦主干 -->
      <path d="M90,11  C76,5 60,6 44,10"   stroke="#960014" stroke-width="2.0" fill="none" opacity="0.94"/>
      <path d="M90,11  C74,18 58,20 42,15"  stroke="#8C0010" stroke-width="1.4" fill="none" opacity="0.85"/>
      <path d="M86,3   C70,-2 54,0 40,7"   stroke="#800008" stroke-width="0.9" fill="none" opacity="0.80"/>
      <!-- 外眦分支 -->
      <path d="M74,4   C66,0 58,-1 50,3"   stroke="#7C0008" stroke-width="0.65" fill="none" opacity="0.74"/>
      <path d="M70,14  C62,11 54,10 46,13" stroke="#7A0008" stroke-width="0.6" fill="none" opacity="0.70"/>
      <path d="M80,-4  C68,-8 56,-5 44,2"  stroke="#720006" stroke-width="0.5" fill="none" opacity="0.62"/>
      <!-- 外眦毛细 -->
      <path d="M60,0   C54,-4 48,-3 43,1"  stroke="#6C0006" stroke-width="0.4" fill="none" opacity="0.55"/>
      <path d="M56,16  C50,14 44,13 40,15" stroke="#6C0006" stroke-width="0.4" fill="none" opacity="0.52"/>
      <path d="M22,-26 C12,-34 2,-36 -6,-30" stroke="#640006" stroke-width="0.4" fill="none" opacity="0.42"/>
    </g>
    <!-- 虹膜底色 -->
    <circle cx="0" cy="4" r="35" fill="url(#ey-ir)"/>
    <!-- 虹膜纤维纹理叠层（turbulence） -->
    <circle cx="0" cy="4" r="35" fill="#2C1400" filter="url(#ey-it)" opacity="0.72"/>
    <!-- 角巩膜缘暗环（limbal ring，最有质感的细节） -->
    <circle cx="0" cy="4" r="35" fill="none" stroke="#040000" stroke-width="4.5" opacity="0.95"/>
    <!-- 睫状体环（collarette，虹膜内的明暗分界圈） -->
    <circle cx="0" cy="4" r="23" fill="none" stroke="#1C0A00" stroke-width="2.0" opacity="0.6"/>
    <circle cx="0" cy="4" r="23" fill="none" stroke="#280C00" stroke-width="0.8" opacity="0.45"/>
    <!-- 瞳孔（高度散大） -->
    <circle class="ey-pupil" cx="0" cy="4" r="20" fill="url(#ey-pu)"/>
    <!-- 角膜镜面反光（极暗，像死眼） -->
    <rect x="-2" y="-10" width="3.5" height="5.5" fill="white" opacity="0.045" rx="0.8"/>
    <rect x="-0.8" y="-12" width="1.2" height="9" fill="white" opacity="0.04"/>
    <!-- 下泪线（湿润感） -->
    <path d="M-88,40 C-55,48 55,48 88,40" stroke="white" stroke-width="0.6" fill="none" opacity="0.07"/>
  </g>
  <!-- 上眼睑遮罩（略下垂） -->
  <path d="M-91,11 C-64,-72 64,-72 91,11 C55,-20 -55,-20 -91,11Z" fill="#020000" opacity="0.76"/>
  <!-- 下眼睑遮罩 -->
  <path d="M-91,11 C-64,78 64,78 91,11 C55,42 -55,42 -91,11Z"  fill="#020000" opacity="0.50"/>
  <!-- 上睫毛轮廓线 -->
  <path d="M-88,11 C-62,-70 62,-70 88,11" stroke="#000" stroke-width="2.8" fill="none" opacity="0.98"/>
  <!-- 下睫毛线 -->
  <path d="M-88,11 C-62,76 62,76 88,11"  stroke="#040000" stroke-width="1.4" fill="none" opacity="0.75"/>
  <!-- 睫毛笔触（上眼睑沿睑缘放射短线） -->
  <g stroke="#050000" stroke-linecap="round" opacity="0.85">
    <line x1="-75" y1="-42" x2="-82" y2="-52" stroke-width="1.4"/>
    <line x1="-60" y1="-58" x2="-65" y2="-70" stroke-width="1.3"/>
    <line x1="-42" y1="-68" x2="-44" y2="-80" stroke-width="1.3"/>
    <line x1="-22" y1="-71" x2="-22" y2="-84" stroke-width="1.2"/>
    <line x1="0"   y1="-72" x2="0"   y2="-85" stroke-width="1.2"/>
    <line x1="22"  y1="-71" x2="23"  y2="-84" stroke-width="1.2"/>
    <line x1="42"  y1="-68" x2="45"  y2="-80" stroke-width="1.3"/>
    <line x1="60"  y1="-58" x2="66"  y2="-70" stroke-width="1.3"/>
    <line x1="75"  y1="-42" x2="83"  y2="-52" stroke-width="1.4"/>
  </g>
  <!-- 泪阜（内眦小红肉丘） -->
  <ellipse cx="-87" cy="11" rx="7" ry="5.5" fill="#7A1018" opacity="0.72"/>
  <ellipse cx="-87" cy="11" rx="4" ry="3"   fill="#5C0810" opacity="0.55"/>
</g>

<!-- ══ 右眼 ══ （更睁大，瞳孔略偏—轻度外斜） -->
<g transform="translate(332,174)" filter="url(#ey-gl)">
  <ellipse rx="112" ry="84" fill="url(#ey-sk)"/>
  <g clip-path="url(#ey-cR)">
    <ellipse rx="94" ry="74" fill="url(#ey-sc)"/>
    <g filter="url(#ey-vf)">
      <path d="M-90,8  C-75,2 -59,3 -42,8"   stroke="#960014" stroke-width="2.2" fill="none" opacity="0.97"/>
      <path d="M-90,8  C-74,16 -58,18 -42,14" stroke="#8C0010" stroke-width="1.6" fill="none" opacity="0.88"/>
      <path d="M-86,1  C-70,-3 -54,-1 -38,5"  stroke="#820008" stroke-width="1.05" fill="none" opacity="0.84"/>
      <path d="M-74,2  C-65,-2 -56,-1 -46,3"  stroke="#7E0008" stroke-width="0.72" fill="none" opacity="0.78"/>
      <path d="M-70,12 C-61,9 -52,8 -44,11"  stroke="#7A0008" stroke-width="0.68" fill="none" opacity="0.74"/>
      <path d="M-80,-5 C-66,-9 -52,-6 -38,2"  stroke="#740006" stroke-width="0.55" fill="none" opacity="0.66"/>
      <path d="M-64,-1 C-57,-5 -50,-4 -44,0"  stroke="#6E0006" stroke-width="0.44" fill="none" opacity="0.58"/>
      <path d="M-60,15 C-53,13 -46,12 -40,14" stroke="#6E0006" stroke-width="0.44" fill="none" opacity="0.55"/>
      <!-- 右眼上方血管（更多，更憔悴） -->
      <path d="M-46,-22 C-36,-32 -22,-36 -10,-28" stroke="#660006" stroke-width="0.45" fill="none" opacity="0.5"/>
      <path d="M-30,-30 C-16,-40 -2,-42 10,-34"   stroke="#620004" stroke-width="0.4" fill="none" opacity="0.44"/>
      <path d="M-14,-34 C-2,-42 12,-42 22,-34"    stroke="#5C0004" stroke-width="0.35" fill="none" opacity="0.38"/>
      <!-- 外眦 -->
      <path d="M90,8   C75,2 59,3 42,8"    stroke="#960014" stroke-width="2.1" fill="none" opacity="0.95"/>
      <path d="M90,8   C74,16 58,18 42,14"  stroke="#8C0010" stroke-width="1.5" fill="none" opacity="0.86"/>
      <path d="M86,0   C70,-4 54,-2 38,5"  stroke="#820008" stroke-width="1.0" fill="none" opacity="0.82"/>
      <path d="M74,1   C65,-3 56,-2 46,2"  stroke="#7C0008" stroke-width="0.7" fill="none" opacity="0.76"/>
      <path d="M70,13  C61,10 52,9 44,12"  stroke="#7A0008" stroke-width="0.64" fill="none" opacity="0.72"/>
      <path d="M80,-7  C66,-11 52,-8 40,0" stroke="#720006" stroke-width="0.52" fill="none" opacity="0.62"/>
      <path d="M62,0   C55,-4 48,-3 42,1"  stroke="#6C0006" stroke-width="0.42" fill="none" opacity="0.54"/>
    </g>
    <!-- 虹膜（圆心偏左 —— 轻度外斜视感） -->
    <circle cx="-6" cy="3" r="35" fill="url(#ey-ir)"/>
    <circle cx="-6" cy="3" r="35" fill="#2C1400" filter="url(#ey-it)" opacity="0.72"/>
    <circle cx="-6" cy="3" r="35" fill="none" stroke="#040000" stroke-width="4.5" opacity="0.95"/>
    <circle cx="-6" cy="3" r="23" fill="none" stroke="#1C0A00" stroke-width="2.0" opacity="0.6"/>
    <circle cx="-6" cy="3" r="23" fill="none" stroke="#280C00" stroke-width="0.8" opacity="0.45"/>
    <circle class="ey-pupil" cx="-6" cy="3" r="20" fill="url(#ey-pu)"/>
    <!-- 角膜反光（位置与左眼微偏，感觉视线方向不一致） -->
    <rect x="-10" y="-12" width="4.5" height="6" fill="white" opacity="0.04" rx="0.8"/>
    <rect x="-8"  y="-14" width="1.5" height="10" fill="white" opacity="0.04"/>
    <path d="M-88,38 C-55,46 55,46 88,38" stroke="white" stroke-width="0.6" fill="none" opacity="0.07"/>
  </g>
  <path d="M-91,8 C-61,-76 61,-76 91,8 C55,-16 -55,-16 -91,8Z" fill="#020000" opacity="0.74"/>
  <path d="M-91,8 C-61,78 61,78 91,8 C55,44 -55,44 -91,8Z"  fill="#020000" opacity="0.48"/>
  <path d="M-88,8 C-60,-74 60,-74 88,8"  stroke="#000"    stroke-width="2.8" fill="none" opacity="0.98"/>
  <path d="M-88,8 C-60,76 60,76 88,8"   stroke="#040000" stroke-width="1.4" fill="none" opacity="0.75"/>
  <g stroke="#050000" stroke-linecap="round" opacity="0.85">
    <line x1="-75" y1="-46" x2="-82" y2="-57" stroke-width="1.4"/>
    <line x1="-60" y1="-63" x2="-65" y2="-75" stroke-width="1.3"/>
    <line x1="-42" y1="-73" x2="-44" y2="-85" stroke-width="1.3"/>
    <line x1="-22" y1="-76" x2="-22" y2="-89" stroke-width="1.2"/>
    <line x1="0"   y1="-76" x2="0"   y2="-89" stroke-width="1.2"/>
    <line x1="22"  y1="-76" x2="23"  y2="-89" stroke-width="1.2"/>
    <line x1="42"  y1="-73" x2="45"  y2="-85" stroke-width="1.3"/>
    <line x1="60"  y1="-63" x2="66"  y2="-75" stroke-width="1.3"/>
    <line x1="75"  y1="-46" x2="83"  y2="-57" stroke-width="1.4"/>
  </g>
  <ellipse cx="87" cy="8" rx="7" ry="5.5" fill="#7A1018" opacity="0.72"/>
  <ellipse cx="87" cy="8" rx="4" ry="3"   fill="#5C0810" opacity="0.55"/>
</g>
</svg>`;
  wrap.appendChild(eyeLayer);

  feed.appendChild(wrap);

  // 底部文字（初始隐藏）
  const msg = document.createElement('div');
  msg.style.cssText = 'margin-top:18px;text-align:center;opacity:0;transition:opacity 1s;';
  msg.innerHTML = `
    <div style="color:#FF1212;font-size:26px;font-family:'Courier New',monospace;font-weight:700;letter-spacing:5px;margin-bottom:10px;">你是谁</div>
    <div style="color:#CC0000;font-size:20px;font-family:'Courier New',monospace;letter-spacing:4px;">我看到你了</div>`;
  feed.appendChild(msg);

  const closeBtn = document.createElement('button');
  closeBtn.textContent = '关闭';
  closeBtn.style.cssText = 'margin-top:16px;background:none;border:1px solid #333;color:#555;padding:7px 28px;cursor:pointer;font-size:12px;border-radius:4px;display:none;';
  feed.appendChild(closeBtn);

  document.body.appendChild(feed);

  const ctx  = canvas.getContext('2d', { willReadFrequently: true });
  const sctx = scan.getContext('2d');
  // 扭曲缓冲 canvas（GPU drawImage strip warp）
  const tmp  = document.createElement('canvas');
  const tctx = tmp.getContext('2d');

  let frame = 0, rafId, stopped = false;

  function stop() {
    if (stopped) return; stopped = true;
    cancelAnimationFrame(rafId);
    stream.getTracks().forEach(t => t.stop());
    vid.remove();
    feed.style.transition = 'opacity 0.5s';
    feed.style.opacity = '0';
    setTimeout(() => feed.remove(), 600);
  }
  closeBtn.onclick = stop;

  // 绘制扫描线到 scan canvas（只需画一次）
  function drawScanlines(w, h) {
    scan.width = w; scan.height = h;
    sctx.clearRect(0, 0, w, h);
    sctx.fillStyle = 'rgba(0,0,0,0.28)';
    for (let y = 0; y < h; y += 3) sctx.fillRect(0, y, w, 1);
  }

  function tick() {
    if (stopped || !vid.videoWidth) { rafId = requestAnimationFrame(tick); return; }

    const vw = vid.videoWidth, vh = vid.videoHeight;
    if (canvas.width !== vw) {
      canvas.width = vw; canvas.height = vh;
      tmp.width = vw; tmp.height = vh;
      drawScanlines(vw, vh);
    }

    const t = frame;
    const elapsed = performance.now() * 0.003;

    // ── 颜色分级 ──
    let colorF = 'brightness(0.84) contrast(1.04)';
    if (t >= 90 && t < 150) colorF = `grayscale(${Math.min(100,(t-90)*1.67)}%) brightness(0.76) contrast(1.1)`;
    else if (t >= 150)      colorF = `grayscale(100%) sepia(${Math.min(90,(t-150)*1.5)}%) hue-rotate(300deg) contrast(1.22) brightness(${Math.max(0.38, 0.72-(t-150)*0.0022)})`;

    // ── 扭曲强度（分条 sin 波形） ──
    let warpAmt = 0;
    if (t >= 55 && t < 150)  warpAmt = (t-55) / 95 * 6;
    else if (t >= 150 && t < 210) warpAmt = 6 + (t-150) / 60 * 14;
    else if (t >= 210)        warpAmt = Math.min(26, 20 + (t-210) * 0.1);

    // Step 1：把颜色处理好的帧画到 tmp canvas
    tctx.filter = colorF;
    tctx.drawImage(vid, 0, 0, vw, vh);
    tctx.filter = 'none';

    // Step 2：从 tmp 以分条偏移方式画到 main canvas（产生脸部扭曲）
    ctx.clearRect(0, 0, vw, vh);
    const SH = 3;
    for (let y = 0; y < vh; y += SH) {
      const row = Math.floor(y / SH);
      // 主波 + 谐波，让扭曲更有机
      const offset = Math.round(
        Math.sin(row * 0.42 + elapsed * 2.3) * warpAmt +
        Math.sin(row * 0.11 + elapsed * 4.1) * warpAmt * 0.32
      );
      ctx.drawImage(tmp, 0, y, vw, Math.min(SH, vh - y), offset, y, vw, Math.min(SH, vh - y));
    }

    // ── CSS 模糊（对整个 canvas 元素，越来越严重）──
    const blurPx = t < 150 ? 0 : Math.min(10, (t - 150) * 0.16);
    canvas.style.filter = blurPx > 0.3 ? `blur(${blurPx.toFixed(1)}px)` : '';

    // ── 噪点叠加（每3帧一次，节省性能）──
    if (t >= 150 && t % 3 === 0) {
      const noiseStr = Math.min(48, (t - 150) * 0.48);
      const imgd = ctx.getImageData(0, 0, vw, vh);
      const d = imgd.data;
      for (let i = 0; i < d.length; i += 4) {
        const n = (Math.random() - 0.5) * noiseStr;
        d[i]   = Math.max(0, Math.min(255, d[i]   + n));
        d[i+1] = Math.max(0, Math.min(255, d[i+1] + n * 0.28));
        d[i+2] = Math.max(0, Math.min(255, d[i+2] + n * 0.28));
      }
      ctx.putImageData(imgd, 0, 0);
    }

    // ── 偶发大范围水平撕裂 ──
    if (t > 160 && Math.random() < 0.055) {
      const sy = Math.floor(Math.random() * vh);
      const sh2 = Math.floor(Math.random() * 22) + 4;
      const dx = (Math.random() - 0.5) * 40;
      const strip = ctx.getImageData(0, sy, vw, sh2);
      ctx.putImageData(strip, Math.round(dx), sy);
    }

    // ━━ JUMP SCARE #1（~5s）━━
    if (t === 152) { _jumpScare(1, 210); }

    // ── 眼睛出现（~7s）──
    if (t === 210) {
      if (!document.getElementById('ey-flicker-style')) {
        const st = document.createElement('style');
        st.id = 'ey-flicker-style';
        st.textContent = `@keyframes ey-flicker{
          0%,100%{opacity:.90} 3%{opacity:.84} 4%{opacity:.04} 5%{opacity:.88}
          19%{opacity:.86} 20%{opacity:.16} 21%{opacity:.90}
          38%{opacity:.92} 39%{opacity:.03} 40%{opacity:.70} 41%{opacity:.90}
          57%{opacity:.88} 58%{opacity:.28} 59%{opacity:.90}
          74%{opacity:.85} 75%{opacity:.06} 76%{opacity:.90}
          90%{opacity:.88} 91%{opacity:.32} 92%{opacity:.90}}`;
        document.head.appendChild(st);
      }
      eyeLayer.style.opacity = '0.90';
      setTimeout(() => {
        eyeLayer.style.transition = 'none';
        eyeLayer.style.animation  = 'ey-flicker 4.2s steps(1,end) infinite';
      }, 1300);
      const dilId = setInterval(() => {
        if (!eyeLayer.isConnected) { clearInterval(dilId); return; }
        let done = true;
        eyeLayer.querySelectorAll('.ey-pupil').forEach(p => {
          const r = parseFloat(p.getAttribute('r')) || 20;
          if (r < 29) { p.setAttribute('r', Math.min(29, r + 0.18)); done = false; }
        });
        if (done) clearInterval(dilId);
      }, 70);
      function extraFlicker() {
        if (!eyeLayer.isConnected) return;
        if (Math.random() < 0.18) {
          const prev = eyeLayer.style.animation;
          eyeLayer.style.animation = 'none';
          eyeLayer.style.opacity   = String(Math.random() * 0.06);
          setTimeout(() => {
            eyeLayer.style.opacity = '0.90';
            setTimeout(() => { eyeLayer.style.animation = prev; }, 55);
          }, 35 + Math.random() * 70);
        }
        setTimeout(extraFlicker, 900 + Math.random() * 2200);
      }
      setTimeout(extraFlicker, 1800);
      loseSan(10, '摄像头事件');
    }

    // ━━ JUMP SCARE #2（~8.5s）━━
    if (t === 257) { _jumpScare(2, 280); }

    if (t === 290) msg.style.opacity = '1';
    if (t === 360) closeBtn.style.display = 'block';
    if (t >= 440)  { stop(); return; }

    frame++;
    rafId = requestAnimationFrame(tick);
  }

  vid.addEventListener('loadedmetadata', () => { vid.play().catch(()=>{}); rafId = requestAnimationFrame(tick); });
  // 3秒超时回退到假摄像头
  setTimeout(() => { if (frame === 0 && !stopped) { stop(); _showFakeCameraFeed(); } }, 3000);
}

// 伪浏览器通知（用于特定页面手动调用）
function showFakeAlert(title, body) {
  const n = document.createElement('div');
  n.style.cssText = 'position:fixed;top:16px;right:16px;background:#fff;border:1px solid #DDD;box-shadow:0 4px 16px #0003;width:300px;padding:14px 16px;z-index:99999;border-radius:8px;font-family:system-ui,sans-serif;opacity:0;transition:opacity .4s;';
  n.innerHTML = `<div style="font-size:12px;color:#888;margin-bottom:6px;">● chrome · qingyuan-sc.org</div><div style="font-size:14px;font-weight:600;color:#111;margin-bottom:4px;">${title}</div><div style="font-size:13px;color:#555;">${body}</div><button onclick="this.parentElement.remove()" style="position:absolute;top:10px;right:12px;background:none;border:none;font-size:18px;cursor:pointer;color:#BBB;">×</button>`;
  document.body.appendChild(n);
  setTimeout(() => n.style.opacity = '1', 100);
  setTimeout(() => { if (n.parentElement) { n.style.opacity = '0'; setTimeout(() => n.remove && n.remove(), 500); } }, 7000);
}

// ─────── Toast ───────
function toast(msg, duration) {
  let t = document.getElementById('_toast');
  if (!t) {
    t = document.createElement('div');
    t.id = '_toast';
    t.style.cssText = 'position:fixed;bottom:80px;left:50%;transform:translateX(-50%) translateY(10px);background:#111;color:#fff;font-size:13px;padding:10px 22px;border-radius:20px;z-index:9999;opacity:0;transition:all .35s;pointer-events:none;white-space:nowrap;max-width:85vw;box-shadow:0 4px 20px #0006;';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.style.opacity = '1';
  t.style.transform = 'translateX(-50%) translateY(0)';
  clearTimeout(window._tt);
  window._tt = setTimeout(() => { t.style.opacity = '0'; t.style.transform = 'translateX(-50%) translateY(10px)'; }, duration || 3200);
}

function sanToast(msg) {
  let t = document.getElementById('_san_toast');
  if (!t) {
    t = document.createElement('div');
    t.id = '_san_toast';
    t.style.cssText = 'position:fixed;top:16px;left:50%;transform:translateX(-50%) translateY(-10px);background:#1A0000;color:#F77;font-size:12px;padding:7px 18px;border-radius:3px;z-index:9999;opacity:0;transition:all .3s;pointer-events:none;white-space:nowrap;font-family:monospace;border:1px solid #600;letter-spacing:1px;';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.style.opacity = '1';
  t.style.transform = 'translateX(-50%) translateY(0)';
  clearTimeout(window._stt);
  window._stt = setTimeout(() => { t.style.opacity = '0'; t.style.transform = 'translateX(-50%) translateY(-10px)'; }, 2500);
}

// ─────── 笔记本 ───────
function _sanLabel(san) {
  if (san >= 80) return { text: '清醒', color: '#3A8A3A' };
  if (san >= 60) return { text: '不安', color: '#8A8A20' };
  if (san >= 40) return { text: '动摇', color: '#B06020' };
  if (san >= 20) return { text: '崩溃', color: '#B02020' };
  return { text: '游离…', color: '#700' };
}

function buildNotebook() {
  const s = getState();
  const panel = document.getElementById('nb-panel');
  if (!panel) return;
  const sanInfo = _sanLabel(s.san);
  const root = getRoot();
  const pct = Math.round(s.clues.length / 15 * 100);
  panel.innerHTML = `
    <div class="nb-header">
      <span>📒 调查笔记</span>
      <button onclick="toggleNb()" style="background:none;border:none;color:#888;font-size:18px;cursor:pointer;padding:0 4px;">×</button>
    </div>
    <div style="padding:12px 16px;border-bottom:1px solid #EEE;">
      <div style="display:flex;justify-content:space-between;font-size:12px;color:#888;margin-bottom:5px;">
        <span>调查进度</span><span>${s.clues.length} / 15</span>
      </div>
      <div style="background:#EEE;height:4px;border-radius:2px;overflow:hidden;margin-bottom:10px;">
        <div style="width:${pct}%;height:100%;background:#666;border-radius:2px;transition:width .5s;"></div>
      </div>
      <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:5px;">
        <span style="color:#888;">清醒度</span>
        <span style="color:${sanInfo.color};font-family:monospace;font-weight:600;">${s.san} · ${sanInfo.text}</span>
      </div>
      <div style="background:#EEE;height:4px;border-radius:2px;overflow:hidden;">
        <div id="nb-san-bar" style="width:${s.san}%;height:100%;background:${sanInfo.color};border-radius:2px;transition:width .5s;"></div>
      </div>
    </div>
    <div class="nb-list" style="max-height:320px;overflow-y:auto;">
      ${Object.entries(ALL_CLUES).map(([id, def]) =>
        s.clues.includes(id)
          ? `<div class="nb-item found"><span class="nb-dot found-dot">●</span><div class="nb-name">${def.name}</div></div>`
          : `<div class="nb-item"><span class="nb-dot">○</span><div class="nb-name-hint">${def.hint}</div></div>`
      ).join('')}
    </div>
    ${s.clues.length >= 8 ? `<div class="nb-unlock"><a href="${root}d/hidden.html">🔓 解锁：陈苒的证据包</a></div>` : `<div class="nb-lock-hint">收集 8 条线索后可解锁隐藏文件</div>`}
    ${s.clues.length >= 13 ? `<div class="nb-unlock" style="border-color:#C04040;background:#FFF5F5;margin-top:4px;"><a href="${root}end/true.html" style="color:#C04040;">🔴 解锁：真相在更深的地方</a></div>` : ''}
    <div class="nb-footer"><button onclick="if(confirm('确定重置所有进度？'))resetGame()" style="background:none;border:1px solid #DDD;color:#AAA;font-size:11px;padding:4px 10px;cursor:pointer;border-radius:3px;">重置进度</button></div>
  `;
}

function toggleNb() {
  const panel = document.getElementById('nb-panel');
  if (!panel) return;
  const open = panel.style.display !== 'none';
  panel.style.display = open ? 'none' : 'block';
  if (!open) buildNotebook();
}

function updateNb() {
  const s = getState();
  const cnt = document.getElementById('nb-cnt');
  if (cnt) cnt.textContent = s.clues.length;
  const sanEl = document.getElementById('nb-san-mini');
  if (sanEl) {
    const info = _sanLabel(s.san);
    sanEl.textContent = s.san;
    sanEl.style.color = info.color;
  }
  const sanBar = document.getElementById('nb-san-bar');
  if (sanBar) {
    sanBar.style.width = s.san + '%';
    sanBar.style.background = _sanLabel(s.san).color;
  }
}

// ─────── 工具 ───────
function getRoot() {
  const path = window.location.pathname;
  const marker = '深夜档案室';
  const idx = path.indexOf(marker);
  if (idx === -1) return '';
  const rel = path.slice(idx + marker.length);
  const depth = rel.split('/').length - 2;
  return depth > 0 ? '../'.repeat(depth) : '';
}

function resetGame() {
  localStorage.removeItem('dark_archive_v2');
  window.location.href = getRoot() + 'index.html';
}

function injectNb() {
  if (document.getElementById('nb-btn')) return;
  const s = getState();
  const sanInfo = _sanLabel(s.san);

  // 笔记本按钮
  const btn = document.createElement('div');
  btn.id = 'nb-btn';
  btn.onclick = toggleNb;
  btn.innerHTML = `📒 <span id="nb-cnt">${s.clues.length}</span> · <span id="nb-san-mini" style="color:${sanInfo.color};font-family:monospace;">${s.san}</span>`;
  document.body.appendChild(btn);

  // 面板
  const panel = document.createElement('div');
  panel.id = 'nb-panel';
  panel.style.display = 'none';
  document.body.appendChild(panel);

  // 全局叠加层（扫描线 / 恐怖效果）
  const overlay = document.createElement('div');
  overlay.id = 'san-overlay';
  overlay.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:9990;';
  document.body.appendChild(overlay);

  // 恢复低SAN效果
  if (s.san <= 50) _startCursorTrail();
  if (s.san <= 40) _startHallucinations();
  if (s.san <= 30) _startScanlines();
  if (s.san <= 15) _startTitleFlicker();
  if (s.san <= 55) setTimeout(_initWatchingEye, 3500);
}

window.addEventListener('DOMContentLoaded', () => {
  injectNb();
  updateNb();

  // 控制台彩蛋
  try {
    console.log('%c你在找什么？', 'color:#8B0000;font-size:20px;font-weight:bold;');
    console.log('%c有些东西，不应该被找到。', 'color:#5A0000;font-size:13px;');
    console.log('%c白光已经知道你在这里了。', 'color:#2A0000;font-size:11px;');
    console.log('%c——太初之光', 'color:#111;font-size:10px;');
  } catch(e) {}
});
