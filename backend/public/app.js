const API = '';
let state = {
  user: null, tasks: [], dailyChallenge: null, dailyDone: false,
  currentPage: 'dashboard', recInputs: { mood: 'great', energy: 'medium', time: '60' },
  hackerMode: false, audioCtx: null,
};

const ACHIEVEMENTS_LIST = [
  { id:'first_blood',     title:'First Blood',      icon:'🩸', description:'Complete your very first task' },
  { id:'getting_started', title:'Getting Started',  icon:'🚀', description:'Complete 3 tasks' },
  { id:'on_a_roll',       title:'On a Roll',        icon:'🎲', description:'Complete 5 tasks' },
  { id:'halfway_there',   title:'Halfway There',    icon:'⚡', description:'Complete 6 tasks' },
  { id:'completionist',   title:'Completionist',    icon:'🏆', description:'Complete all 12 tasks' },
  { id:'high_roller',     title:'High Roller',      icon:'💰', description:'Earn 500+ XP from one task' },
  { id:'backend_master',  title:'Backend Master',   icon:'⚙️', description:'Complete 3 Backend tasks' },
  { id:'frontend_wizard', title:'Frontend Wizard',  icon:'🎨', description:'Complete 3 Frontend tasks' },
  { id:'devops_guru',     title:'DevOps Guru',      icon:'🔧', description:'Complete 2 DevOps tasks' },
  { id:'security_expert', title:'Security Expert',  icon:'🔒', description:'Complete a Security task' },
  { id:'tester',          title:'Bug Slayer',        icon:'🐛', description:'Complete a Testing task' },
  { id:'data_whisperer',  title:'Data Whisperer',   icon:'🗄️', description:'Complete a Database task' },
  { id:'silver_shield',   title:'Silver Shield',    icon:'🥈', description:'Reach Silver tier (1,000 XP)' },
  { id:'gold_shield',     title:'Gold Shield',      icon:'🥇', description:'Reach Gold tier (5,000 XP)' },
  { id:'streak_3',        title:'Hat Trick',        icon:'🔥', description:'3-day coding streak' },
  { id:'streak_7',        title:'Week Warrior',     icon:'💪', description:'7-day coding streak' },
  { id:'daily_hero',      title:'Daily Hero',       icon:'⭐', description:'Complete a Daily Challenge' },
];

const TIPS = [
  { text:'Use `console.time()` and `console.timeEnd()` to measure how long a block of code takes — super handy for quick profiling.', tag:'JavaScript' },
  { text:'In Git, `git stash` temporarily shelves changes so you can switch branches without committing messy work-in-progress code.', tag:'Git' },
  { text:'CSS Grid\'s `minmax(0, 1fr)` prevents overflow in grid children better than a plain `1fr` in many layouts.', tag:'CSS' },
  { text:'MongoDB indexes should match your most frequent query patterns. An un-indexed field on a large collection is a performance killer.', tag:'Database' },
  { text:'Arrow functions do NOT have their own `this`. Use them when you want to inherit `this` from the enclosing scope.', tag:'JavaScript' },
  { text:'`docker compose watch` (v2.22+) hot-reloads your containers on file changes — no more manual restarts during dev.', tag:'DevOps' },
  { text:'In REST APIs, use `PATCH` for partial updates and `PUT` for full replacements. Most devs use `PUT` for everything — don\'t be that dev.', tag:'Backend' },
  { text:'Lighthouse in Chrome DevTools gives you a full performance, accessibility, and SEO audit in seconds.', tag:'Frontend' },
  { text:'JWT tokens should be short-lived (15–60 min). Use refresh tokens for persistent sessions, never store JWTs in localStorage for sensitive apps.', tag:'Security' },
  { text:'`Promise.all()` runs promises in parallel. `Promise.allSettled()` waits for all to finish even if some reject — choose wisely.', tag:'JavaScript' },
  { text:'Write tests for behavior, not implementation. If your test breaks when you refactor internals, the test is testing the wrong thing.', tag:'Testing' },
  { text:'Semantic HTML (using `<article>`, `<nav>`, `<section>`) improves accessibility and SEO without any extra effort.', tag:'Frontend' },
  { text:'Environment variables should never be hardcoded. Use `.env` files locally and secrets managers in production.', tag:'Security' },
  { text:'TypeScript\'s `as const` makes an object/array fully readonly and narrows its types to literals — great for config objects.', tag:'TypeScript' },
  { text:'Use `EXPLAIN ANALYZE` in PostgreSQL to see exactly how your query is executed and where the bottlenecks are.', tag:'Database' },
  { text:'Debouncing delays execution until the user stops typing. Throttling limits calls to once per interval. Both matter a lot in UI.', tag:'JavaScript' },
  { text:'In React, keys in lists should be stable, unique IDs — never array indexes for dynamic lists. Unstable keys cause subtle bugs.', tag:'Frontend' },
  { text:'CI/CD pipelines should fail fast. Put the quickest checks (lint, unit tests) first so devs get feedback before the slow stuff runs.', tag:'DevOps' },
  { text:'Use `npm audit` regularly to check for known vulnerabilities in your dependencies. It\'s free and takes 3 seconds.', tag:'Security' },
  { text:'Named exports are better than default exports in large codebases — refactor-friendly and auto-complete works better.', tag:'JavaScript' },
  { text:'`async/await` is syntactic sugar over Promises. Under the hood it\'s the same — understanding both makes debugging easier.', tag:'JavaScript' },
  { text:'WebSockets are great for real-time, but for one-off server-push events, Server-Sent Events (SSE) are simpler and HTTP-friendly.', tag:'Backend' },
  { text:'CSS `clamp(min, preferred, max)` replaces most media queries for fluid typography — fewer breakpoints, cleaner code.', tag:'CSS' },
  { text:'In Mongoose, use `.lean()` on queries when you don\'t need document methods — returns plain JS objects and is significantly faster.', tag:'Database' },
  { text:'`structuredClone()` deep-clones any serializable JS value natively in modern environments — no more `JSON.parse(JSON.stringify(x))`.', tag:'JavaScript' },
  { text:'`git bisect` uses binary search to find the commit that introduced a bug. One of the most underused Git superpowers.', tag:'Git' },
  { text:'Rate limiting your API prevents abuse. `express-rate-limit` takes 5 minutes to set up and can save your server from being hammered.', tag:'Backend' },
  { text:'Build container images with the least-changing content first so Docker cache is leveraged as much as possible.', tag:'DevOps' },
  { text:'The `Intl` API handles dates, numbers, and currencies in any locale natively — no moment.js needed for most tasks.', tag:'JavaScript' },
  { text:'Accessibility starts with keyboard navigation. Tab through your UI — if you can\'t use it without a mouse, screen reader users can\'t either.', tag:'Frontend' },
];

const CAT_COLORS = { Backend:'#a855f7', Frontend:'#6366f1', DevOps:'#10b981', Database:'#f59e0b', Security:'#ef4444', Testing:'#38bdf8' };
const TIER_CFG = {
  bronze:{ label:'Bronze', icon:'🥉', emoji:{ male:'🧑‍💻', female:'👩‍💻', other:'🧑‍💻', prefer_not:'🧑‍💻' } },
  silver:{ label:'Silver', icon:'🥈', emoji:{ male:'👨‍🚀', female:'👩‍🚀', other:'🧑‍🚀', prefer_not:'🧑‍🚀' } },
  gold:  { label:'Gold',   icon:'🥇', emoji:{ male:'🦸‍♂️', female:'🦸‍♀️', other:'🦸', prefer_not:'🦸' } },
};

/* ═══════════════════════════ CUSTOM CURSOR ═══════════════════════════ */
const cursorDot = document.getElementById('cursor-dot');
const cursorRing = document.getElementById('cursor-ring');
let mouseX = 0, mouseY = 0, ringX = 0, ringY = 0;
document.addEventListener('mousemove', e => {
  mouseX = e.clientX; mouseY = e.clientY;
  cursorDot.style.left = mouseX + 'px';
  cursorDot.style.top = mouseY + 'px';
});
(function animateRing() {
  ringX += (mouseX - ringX) * 0.12;
  ringY += (mouseY - ringY) * 0.12;
  cursorRing.style.left = ringX + 'px';
  cursorRing.style.top = ringY + 'px';
  requestAnimationFrame(animateRing);
})();

/* ═══════════════════════════ RIPPLE EFFECT ═══════════════════════════ */
document.addEventListener('click', e => {
  const btn = e.target.closest('.ripple');
  if (!btn) return;
  const rect = btn.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height) * 2;
  const wave = document.createElement('div');
  wave.className = 'ripple-wave';
  wave.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX-rect.left-size/2}px;top:${e.clientY-rect.top-size/2}px`;
  btn.appendChild(wave);
  setTimeout(() => wave.remove(), 700);
});

/* ═══════════════════════════ SOUND SYSTEM ═══════════════════════════ */
function getAudioCtx() {
  if (!state.audioCtx) state.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return state.audioCtx;
}
function playTone(freq, duration, type='sine', vol=0.18, delay=0) {
  try {
    const ctx = getAudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    osc.type = type; osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, ctx.currentTime + delay);
    gain.gain.linearRampToValueAtTime(vol, ctx.currentTime + delay + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);
    osc.start(ctx.currentTime + delay);
    osc.stop(ctx.currentTime + delay + duration);
  } catch(e) {}
}
function playClick()   { playTone(440, 0.08, 'square', 0.08); }
function playHover()   { playTone(520, 0.05, 'sine', 0.04); }
function playSuccess() { [523, 659, 784, 1047].forEach((f,i) => playTone(f, 0.15, 'sine', 0.18, i*0.1)); }
function playLevelUp() {
  [[261,0],[329,0.1],[392,0.2],[523,0.3],[659,0.5],[784,0.6],[1047,0.75]]
    .forEach(([f,d]) => playTone(f, 0.3, 'triangle', 0.15, d));
}
document.addEventListener('click', e => { if (e.target.closest('button, .nav-item, .chip, .filter-btn')) playClick(); });
document.addEventListener('mouseover', e => { if (e.target.closest('button, .task-card, .ach-card, .rec-card')) playHover(); });

/* ═══════════════════════════ API ═══════════════════════════ */
async function api(method, path, body) {
  const opts = { method, headers: {'Content-Type':'application/json'} };
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(API + path, opts);
  if (!res.ok) throw new Error((await res.json()).message || 'Request failed');
  return res.json();
}

/* ═══════════════════════════ INIT ═══════════════════════════ */
async function init() {
  let userId = localStorage.getItem('xpcode_uid');
  if (!userId) {
    const user = await api('POST', '/api/users');
    userId = user._id; localStorage.setItem('xpcode_uid', userId); state.user = user;
  } else {
    try { state.user = await api('GET', `/api/users/${userId}`); }
    catch { localStorage.removeItem('xpcode_uid'); return init(); }
  }
  if (localStorage.getItem('xpcode_hacker') === '1') { state.hackerMode = true; document.body.classList.add('hacker'); document.getElementById('hackerBtn').textContent = '🟢'; }
  await Promise.all([loadTasks(), loadDailyChallenge()]);
  renderAll(); renderTip();
  navigate(state.currentPage);
}

async function loadTasks() { const d = await api('GET', '/api/tasks'); state.tasks = d.tasks; }

async function loadDailyChallenge() {
  const d = await api('GET', '/api/tasks/daily');
  state.dailyChallenge = d.task;
  const today = new Date().toISOString().slice(0, 10);
  state.dailyDone = state.user.dailyChallengeDate === today && state.user.dailyChallengeCompleted;
  renderDailyBanner();
}

/* ═══════════════════════════ RENDER HUD ═══════════════════════════ */
function renderHUD() {
  if (!state.user) return;
  const { xp, level, avatarTier, name, streak } = state.user;
  const tier = TIER_CFG[avatarTier] || TIER_CFG.bronze;
  const prog = getTierXpProgress();
  document.getElementById('hudLevel').textContent = `LV.${level}`;
  document.getElementById('hudXpBar').style.width = `${Math.min(prog.pct, 100)}%`;
  document.getElementById('hudXpGlow').style.left = `${Math.min(prog.pct, 100)}%`;
  document.getElementById('hudXpText').textContent = `${xp.toLocaleString()} XP`;
  document.getElementById('hudAvatarEmoji').textContent = getAvatar();
  document.getElementById('hudUsername').textContent = name || 'Coder';
  document.getElementById('hudTierLabel').textContent = `${tier.icon} ${tier.label}`;
  document.getElementById('hudStreak').textContent = streak || 0;
}

function getTierXpProgress() {
  const xp = state.user?.xp || 0;
  if (xp >= 5000) return { pct:100, label:'Max Tier Reached! 🏆' };
  if (xp >= 1000) return { pct:((xp-1000)/4000)*100, label:`${(5000-xp).toLocaleString()} XP to Gold` };
  return { pct:(xp/1000)*100, label:`${(1000-xp).toLocaleString()} XP to Silver` };
}
function getAvatar() {
  if (!state.user) return '🧑‍💻';
  return TIER_CFG[state.user.avatarTier]?.emoji[state.user.gender] || '🧑‍💻';
}

function renderAll() { renderHUD(); renderDashboard(); renderProfile(); renderAchievementsCount(); }

function renderAchievementsCount() {
  if (!state.user) return;
  document.getElementById('achCount').textContent = state.user.achievements?.length || 0;
}

function renderDashboard() {
  if (!state.user) return;
  const { xp, level, completedTasks, avatarTier } = state.user;
  const tier = TIER_CFG[avatarTier] || TIER_CFG.bronze;
  document.getElementById('dashXP').textContent = xp.toLocaleString();
  document.getElementById('dashLevel').textContent = level;
  document.getElementById('dashCompleted').textContent = completedTasks.length;
  document.getElementById('dashTier').textContent = tier.label;
  document.getElementById('dashTierIcon').textContent = tier.icon;
  const prog = getTierXpProgress();
  document.getElementById('tierXpDetail').textContent = prog.label;
  document.getElementById('mBronze').className = 'milestone done';
  document.getElementById('mSilver').className = 'milestone' + (xp >= 1000 ? ' done' : ' active');
  document.getElementById('mGold').className = 'milestone' + (xp >= 5000 ? ' done' : xp >= 1000 ? ' active' : '');
  document.getElementById('line1').style.width = xp >= 1000 ? '100%' : `${(xp/1000)*100}%`;
  document.getElementById('line2').style.width = xp >= 5000 ? '100%' : xp >= 1000 ? `${((xp-1000)/4000)*100}%` : '0%';
  const sorted = [...completedTasks].sort((a,b) => new Date(b.completedAt)-new Date(a.completedAt)).slice(0,4);
  document.getElementById('recentActivity').innerHTML = sorted.length === 0
    ? '<div class="empty-state">No ops logged. Deploy to the field!</div>'
    : sorted.map(t => `<div class="activity-item"><span class="activity-icon">${t.isDaily?'👑':'⚡'}</span><div class="activity-info"><div class="activity-title">${esc(t.title)}</div><div class="activity-meta">${esc(t.category)} · ${timeAgo(t.completedAt)}</div></div><span class="activity-xp">+${t.xpEarned}</span></div>`).join('');
  renderCategoryBars();
}

function renderCategoryBars() {
  const cats = {}, maxC = {};
  state.tasks.forEach(t => { maxC[t.category] = (maxC[t.category]||0)+1; });
  state.user.completedTasks.forEach(t => { cats[t.category] = (cats[t.category]||0)+1; });
  const allCats = Object.keys(maxC).sort();
  const container = document.getElementById('categoryBars');
  if (Object.keys(cats).length === 0) { container.innerHTML = '<div class="empty-state" style="padding:10px 0">Complete missions to reveal your skill matrix!</div>'; return; }
  container.innerHTML = allCats.map(cat => {
    const done = cats[cat]||0, max = maxC[cat]||1, pct = (done/max)*100;
    const color = CAT_COLORS[cat]||'#a855f7';
    return `<div class="cat-bar-row"><div class="cat-bar-header"><span class="cat-bar-name">${cat}</span><span class="cat-bar-val">${done}/${max}</span></div><div class="cat-bar-track"><div class="cat-bar-fill" style="width:${pct}%;background:${color}"></div></div></div>`;
  }).join('');
}

function renderTip() {
  const tip = TIPS[new Date().getDate() % TIPS.length];
  document.getElementById('tipText').textContent = tip.text;
  document.getElementById('tipTag').textContent = tip.tag;
}

/* ═══════════════════════════ DAILY BANNER ═══════════════════════════ */
function renderDailyBanner() {
  const task = state.dailyChallenge;
  if (!task) return;
  document.getElementById('dcTitle').textContent = task.title;
  document.getElementById('dcXp').textContent = `+${task.xpReward} XP`;
  const btn = document.getElementById('dcBtn');
  if (state.dailyDone) { btn.textContent = '✅ Done'; btn.disabled = true; btn.className = 'dc-btn done'; }
  else { btn.textContent = 'Accept'; btn.disabled = false; btn.className = 'dc-btn ripple'; }
}

async function completeDailyChallenge() {
  const task = state.dailyChallenge;
  const btn = document.getElementById('dcBtn');
  btn.disabled = true; btn.textContent = 'Saving…';
  try {
    const res = await api('POST', `/api/users/${state.user._id}/complete-task`, { taskId:task._id, title:task.title, category:task.category, xpEarned:task.xpReward, isDaily:true });
    state.user = res.user; state.dailyDone = true;
    renderAll(); renderDailyBanner();
    showConfetti(); playSuccess();
    showXpBurst(task.xpReward);
    showToast(`👑 Daily Mission complete! +${task.xpReward} XP`, 'success');
    if (res.leveledUp) setTimeout(() => { showLevelUp(res.newLevel); playLevelUp(); }, 900);
    if (res.newAchievements?.length) setTimeout(() => showAchievementQueue(res.newAchievements), 1400);
  } catch(err) {
    showToast(err.message === 'Task already completed' ? 'Already completed today!' : err.message, 'error');
    btn.disabled = false; btn.textContent = 'Accept';
  }
}

/* ═══════════════════════════ TIMER SYSTEM ═══════════════════════════ */
let timerState = {
  taskId: null, title: '', category: '', desc: '', xpEarned: 0,
  isDaily: false, isDone: false, totalSecs: 0, remaining: 0,
  running: false, finished: false, interval: null,
};
const CIRC = 597; // 2 * π * 95

function openTaskTimer(taskId, title, category, desc, xpReward, timeMin, isDaily, isDone) {
  clearInterval(timerState.interval);
  const total = timeMin * 60;
  timerState = { taskId, title, category, desc, xpEarned: xpReward, isDaily: !!isDaily,
    isDone: !!isDone, totalSecs: total, remaining: total,
    running: false, finished: false, interval: null };

  document.getElementById('timerCategory').textContent = category;
  document.getElementById('timerTitle').textContent = title;
  document.getElementById('timerDesc').textContent = desc;
  document.getElementById('timerDailyBadge').style.display = isDaily ? 'inline-flex' : 'none';
  document.getElementById('timerXpVal').textContent = '+' + xpReward;
  setTimerDisplay(total);
  setTimerStatus('READY', '');
  setTimerRing(1, false);
  setPlayBtn(false);

  const cb = document.getElementById('timerCompleteBtn');
  if (isDone) { cb.textContent = '✅ Already Completed'; cb.disabled = true; cb.className = 'timer-complete-btn done'; }
  else { cb.textContent = '⚡ Mark Mission Complete'; cb.disabled = false; cb.className = 'timer-complete-btn ripple'; }

  document.getElementById('timerPlayBtn').disabled = !!isDone;
  document.getElementById('timerModal').style.display = 'flex';
}

function closeTimer() {
  clearInterval(timerState.interval);
  timerState.running = false;
  document.getElementById('timerModal').style.display = 'none';
}

function handleTimerOverlayClick(e) {
  if (e.target === document.getElementById('timerModal')) closeTimer();
}

function toggleTimer() {
  if (timerState.isDone || timerState.finished) return;
  timerState.running ? pauseTimer() : startTimer();
}

function startTimer() {
  if (timerState.remaining <= 0 || timerState.isDone) return;
  timerState.running = true;
  setPlayBtn(true);
  setTimerStatus('RUNNING', 'running');

  timerState.interval = setInterval(() => {
    timerState.remaining = Math.max(0, timerState.remaining - 1);
    const pct = timerState.remaining / timerState.totalSecs;
    setTimerDisplay(timerState.remaining);
    setTimerRing(pct, true);

    // Color shifts
    if (pct <= 0.25) setTimerStatus('TIME LOW!', 'danger');
    else if (pct <= 0.5) setTimerStatus('HALFWAY', '');

    // Tick sound every 10 seconds when low
    if (timerState.remaining <= 30 && timerState.remaining % 5 === 0) playTone(880, 0.05, 'sine', 0.06);

    if (timerState.remaining <= 0) {
      clearInterval(timerState.interval);
      timerState.running = false;
      timerState.finished = true;
      setPlayBtn(false);
      document.getElementById('timerPlayBtn').disabled = true;
      setTimerStatus('TIME\'S UP!', 'done-status');
      setTimerRing(0, false);
      playSuccess();
      showConfetti();
      showToast('⏱ Time\'s up! Mark mission complete!', 'info');
    }
  }, 1000);
}

function pauseTimer() {
  clearInterval(timerState.interval);
  timerState.running = false;
  setPlayBtn(false);
  setTimerStatus('PAUSED', '');
  document.getElementById('timerPlayBtn').classList.add('paused');
}

function resetTimer() {
  clearInterval(timerState.interval);
  timerState.running = false;
  timerState.finished = false;
  timerState.remaining = timerState.totalSecs;
  setTimerDisplay(timerState.totalSecs);
  setTimerRing(1, false);
  setPlayBtn(false);
  setTimerStatus('READY', '');
  document.getElementById('timerPlayBtn').disabled = !!timerState.isDone;
  document.getElementById('timerPlayBtn').classList.remove('paused');
}

function setTimerDisplay(secs) {
  const m = Math.floor(secs / 60), s = secs % 60;
  document.getElementById('timerDisplay').textContent =
    `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}

function setTimerStatus(text, cls) {
  const el = document.getElementById('timerStatusLabel');
  el.textContent = text;
  el.className = `timer-status-label ${cls}`;
}

function setTimerRing(pct, running) {
  const fill = document.getElementById('timerRingFill');
  fill.style.strokeDashoffset = CIRC * (1 - pct);
  fill.className = 'timer-ring-fill';
  if (pct === 0) fill.classList.add('done-ring');
  else if (pct <= 0.25) fill.classList.add('danger');
  else if (pct <= 0.5) fill.classList.add('warning');
  else { if (running) fill.classList.add('running'); }
}

function setPlayBtn(isRunning) {
  document.getElementById('timerPlayIcon').textContent = isRunning ? '⏸' : '▶';
  document.getElementById('timerPlayLabel').textContent = isRunning ? 'Pause' : (timerState.remaining < timerState.totalSecs && timerState.remaining > 0 ? 'Resume' : 'Start');
  const btn = document.getElementById('timerPlayBtn');
  if (isRunning) btn.classList.remove('paused'); else btn.classList.remove('paused');
}

async function completeFromTimer() {
  if (timerState.isDone) return;
  clearInterval(timerState.interval);
  timerState.running = false;
  const btn = document.getElementById('timerCompleteBtn');
  btn.disabled = true; btn.textContent = '⏳ Saving…';
  try {
    const res = await api('POST', `/api/users/${state.user._id}/complete-task`, {
      taskId: timerState.taskId, title: timerState.title,
      category: timerState.category, xpEarned: timerState.xpEarned, isDaily: timerState.isDaily
    });
    state.user = res.user;
    if (timerState.isDaily) { state.dailyDone = true; renderDailyBanner(); }
    renderAll();
    const curFilter = document.querySelector('.filter-btn.active')?.dataset.filter || 'all';
    renderTasks(curFilter);
    closeTimer();
    showConfetti(); playSuccess(); showXpBurst(timerState.xpEarned);
    showToast(`+${timerState.xpEarned} XP — Mission Complete!`, 'success');
    if (res.leveledUp) setTimeout(() => { showLevelUp(res.newLevel); playLevelUp(); }, 700);
    if (res.newAchievements?.length) setTimeout(() => showAchievementQueue(res.newAchievements), 1100);
  } catch(err) {
    btn.disabled = false; btn.textContent = '⚡ Mark Mission Complete';
    showToast(err.message === 'Task already completed' ? 'Already completed!' : err.message, 'error');
  }
}

/* ═══════════════════════════ TASK DETAIL PAGE ═══════════════════════════ */
let detailTask = null;
let detailTimerState = { totalSecs: 3600, remaining: 3600, running: false, finished: false, interval: null };

function openTaskDetail(taskId) {
  const task = state.tasks.find(t => t._id === taskId) || (state.dailyChallenge?._id === taskId ? state.dailyChallenge : null);
  if (!task) return;
  clearInterval(detailTimerState.interval);
  detailTask = task;
  const isDone = state.user.completedTasks.some(t => t.taskId === taskId);
  const isDaily = state.dailyChallenge?._id === taskId;

  document.getElementById('detailTitle').textContent = task.title;
  document.getElementById('detailCategory').textContent = task.category;
  document.getElementById('detailCategoryVal').textContent = task.category;
  document.getElementById('detailDesc').textContent = task.description;
  document.getElementById('detailDifficulty').textContent = task.difficulty === 'easy' ? 'RECON' : task.difficulty === 'medium' ? 'ASSAULT' : 'ELITE';
  document.getElementById('detailDifficulty').className = 'pixel-stat-val diff-' + task.difficulty;
  document.getElementById('detailXp').textContent = '+' + task.xpReward + ' XP';
  document.getElementById('detailStatus').textContent = isDone ? '✅ DONE' : 'AVAILABLE';
  document.getElementById('detailStatus').className = 'pixel-stat-val ' + (isDone ? 'done-val' : 'avail-val');
  document.getElementById('detailDailyBadge').style.display = isDaily ? 'inline-block' : 'none';
  document.getElementById('detailTags').innerHTML = (task.tags||[]).map(tag => `<span class="pixel-tag">${esc(tag)}</span>`).join('');

  const completeBtn = document.getElementById('detailCompleteBtn');
  if (isDone) {
    completeBtn.textContent = '✅ ALREADY COMPLETED';
    completeBtn.disabled = true;
    completeBtn.className = 'pixel-complete-btn done';
  } else {
    completeBtn.textContent = '⚡ MARK MISSION COMPLETE';
    completeBtn.disabled = false;
    completeBtn.className = 'pixel-complete-btn ripple';
  }

  const defaultMin = task.timeMin || 60;
  const chips = document.querySelectorAll('.pixel-time-chip');
  const times = [15, 30, 45, 60, 90, 120];
  let closest = 60, closestChip = chips[3];
  chips.forEach((c, i) => {
    c.classList.remove('active');
    if (Math.abs(times[i] - defaultMin) < Math.abs(closest - defaultMin)) { closest = times[i]; closestChip = c; }
  });
  closestChip?.classList.add('active');
  initDetailTimer(closest, isDone);
  navigate('task-detail');
}

function initDetailTimer(mins, isDone) {
  clearInterval(detailTimerState.interval);
  detailTimerState = { totalSecs: mins * 60, remaining: mins * 60, running: false, finished: false, interval: null };
  updateDetailDisplay();
  document.getElementById('detailTimerStatus').textContent = 'READY';
  document.getElementById('detailTimerStatus').className = 'pixel-clock-status';
  document.getElementById('detailTimerBar').style.width = '100%';
  document.getElementById('detailTimerBar').className = 'pixel-progress-fill';
  const playBtn = document.getElementById('detailPlayBtn');
  playBtn.textContent = '▶ START';
  playBtn.disabled = !!isDone;
}

function selectDetailTime(mins, btn) {
  document.querySelectorAll('.pixel-time-chip').forEach(c => c.classList.remove('active'));
  if (btn) btn.classList.add('active');
  const isDone = detailTask ? state.user.completedTasks.some(t => t.taskId === detailTask._id) : false;
  initDetailTimer(mins, isDone);
  playClick();
}

function updateDetailDisplay() {
  const secs = detailTimerState.remaining;
  const m = Math.floor(secs / 60), s = secs % 60;
  document.getElementById('detailTimerDisplay').textContent = `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
  const pct = detailTimerState.totalSecs > 0 ? detailTimerState.remaining / detailTimerState.totalSecs : 0;
  const bar = document.getElementById('detailTimerBar');
  bar.style.width = (pct * 100) + '%';
  if (pct <= 0.25) bar.className = 'pixel-progress-fill danger';
  else if (pct <= 0.5) bar.className = 'pixel-progress-fill warning';
  else bar.className = 'pixel-progress-fill';
}

function toggleDetailTimer() {
  if (detailTimerState.finished) return;
  detailTimerState.running ? pauseDetailTimer() : startDetailTimer();
}

function startDetailTimer() {
  if (detailTimerState.remaining <= 0) return;
  detailTimerState.running = true;
  const playBtn = document.getElementById('detailPlayBtn');
  const statusEl = document.getElementById('detailTimerStatus');
  playBtn.textContent = '⏸ PAUSE';
  statusEl.textContent = 'RUNNING';
  statusEl.className = 'pixel-clock-status running';
  detailTimerState.interval = setInterval(() => {
    detailTimerState.remaining = Math.max(0, detailTimerState.remaining - 1);
    updateDetailDisplay();
    const pct = detailTimerState.remaining / detailTimerState.totalSecs;
    if (pct <= 0.25) { statusEl.textContent = 'TIME LOW!'; statusEl.className = 'pixel-clock-status danger'; }
    else if (pct <= 0.5 && statusEl.textContent === 'RUNNING') { statusEl.textContent = 'HALFWAY'; }
    if (detailTimerState.remaining <= 30 && detailTimerState.remaining % 5 === 0) playTone(880, 0.05, 'sine', 0.06);
    if (detailTimerState.remaining <= 0) {
      clearInterval(detailTimerState.interval);
      detailTimerState.running = false;
      detailTimerState.finished = true;
      playBtn.textContent = '▶ START';
      playBtn.disabled = true;
      statusEl.textContent = "TIME'S UP!";
      statusEl.className = 'pixel-clock-status done-status';
      document.getElementById('detailTimerBar').className = 'pixel-progress-fill done-fill';
      playSuccess(); showConfetti();
      showToast("⏱ Time's up! Mark mission complete!", 'info');
    }
  }, 1000);
}

function pauseDetailTimer() {
  clearInterval(detailTimerState.interval);
  detailTimerState.running = false;
  document.getElementById('detailPlayBtn').textContent = '▶ RESUME';
  document.getElementById('detailTimerStatus').textContent = 'PAUSED';
  document.getElementById('detailTimerStatus').className = 'pixel-clock-status paused';
}

function resetDetailTimer() {
  clearInterval(detailTimerState.interval);
  detailTimerState.running = false;
  detailTimerState.finished = false;
  detailTimerState.remaining = detailTimerState.totalSecs;
  updateDetailDisplay();
  const isDone = detailTask ? state.user.completedTasks.some(t => t.taskId === detailTask._id) : false;
  document.getElementById('detailTimerStatus').textContent = 'READY';
  document.getElementById('detailTimerStatus').className = 'pixel-clock-status';
  document.getElementById('detailTimerBar').className = 'pixel-progress-fill';
  document.getElementById('detailPlayBtn').textContent = '▶ START';
  document.getElementById('detailPlayBtn').disabled = isDone;
  playClick();
}

async function completeFromDetail() {
  if (!detailTask) return;
  const isDone = state.user.completedTasks.some(t => t.taskId === detailTask._id);
  if (isDone) return;
  clearInterval(detailTimerState.interval);
  detailTimerState.running = false;
  const btn = document.getElementById('detailCompleteBtn');
  btn.disabled = true; btn.textContent = '⏳ SAVING...';
  const isDaily = state.dailyChallenge?._id === detailTask._id;
  try {
    const res = await api('POST', `/api/users/${state.user._id}/complete-task`, {
      taskId: detailTask._id, title: detailTask.title,
      category: detailTask.category, xpEarned: detailTask.xpReward, isDaily
    });
    state.user = res.user;
    if (isDaily) { state.dailyDone = true; renderDailyBanner(); }
    renderAll();
    btn.textContent = '✅ MISSION COMPLETE';
    btn.className = 'pixel-complete-btn done';
    document.getElementById('detailStatus').textContent = '✅ DONE';
    document.getElementById('detailStatus').className = 'pixel-stat-val done-val';
    document.getElementById('detailPlayBtn').disabled = true;
    showConfetti(); playSuccess(); showXpBurst(detailTask.xpReward);
    showToast(`+${detailTask.xpReward} XP — Mission Complete!`, 'success');
    if (res.leveledUp) setTimeout(() => { showLevelUp(res.newLevel); playLevelUp(); }, 700);
    if (res.newAchievements?.length) setTimeout(() => showAchievementQueue(res.newAchievements), 1100);
  } catch(err) {
    btn.disabled = false; btn.textContent = '⚡ MARK MISSION COMPLETE';
    showToast(err.message === 'Task already completed' ? 'Already completed!' : err.message, 'error');
  }
}

/* ═══════════════════════════ TASKS / MISSIONS ═══════════════════════════ */
function renderTasks(filter = 'all') {
  if (!state.user) return;
  const completedIds = new Set(state.user.completedTasks.map(t => t.taskId));
  const filtered = filter === 'all' ? state.tasks : state.tasks.filter(t => t.difficulty === filter);
  const grid = document.getElementById('tasksGrid');
  if (filtered.length === 0) { grid.innerHTML = '<div class="empty-state">No missions found.</div>'; return; }
  grid.innerHTML = filtered.map((t, i) => {
    const done = completedIds.has(t._id);
    const isDaily = state.dailyChallenge?._id === t._id;
    const diffLabel = t.difficulty === 'easy' ? '⬜ RECON' : t.difficulty === 'medium' ? '🟧 ASSAULT' : '🟥 ELITE';
    return `<div class="task-card ${done?'completed':''}" style="animation-delay:${i*0.04}s" onclick="openTaskDetail('${t._id}')">
      ${isDaily ? '<div class="daily-ribbon">👑 Daily Mission</div>' : ''}
      <div class="task-card-header"><span class="task-title">${esc(t.title)}</span><span class="difficulty-badge diff-${t.difficulty}">${diffLabel}</span></div>
      <p class="task-desc">${esc(t.description)}</p>
      <div class="task-tags">${(t.tags||[]).map(tag=>`<span class="task-tag">${esc(tag)}</span>`).join('')}</div>
      <div class="task-card-footer"><span class="task-category">${esc(t.category)}</span><span class="task-xp">+${t.xpReward} XP</span></div>
      <div class="task-enter-row">
        <span class="task-enter-status">${done ? '✅ COMPLETED' : '🟢 AVAILABLE'}</span>
        <button class="task-enter-btn ${done?'done':''}" onclick="event.stopPropagation();openTaskDetail('${t._id}')">
          ${done ? 'VIEW MISSION' : 'ENTER MISSION ▶'}
        </button>
      </div>
    </div>`;
  }).join('');
}

async function completeTask(taskId, title, category, xpEarned, isDaily) {
  try {
    const res = await api('POST', `/api/users/${state.user._id}/complete-task`, { taskId, title, category, xpEarned, isDaily });
    state.user = res.user;
    if (isDaily) { state.dailyDone = true; renderDailyBanner(); }
    renderAll();
    renderTasks(document.querySelector('.filter-btn.active')?.textContent.toLowerCase().includes('all') ? 'all' :
      document.querySelector('.filter-btn.active')?.textContent.toLowerCase().includes('rec') ? 'easy' :
      document.querySelector('.filter-btn.active')?.textContent.toLowerCase().includes('assault') ? 'medium' :
      document.querySelector('.filter-btn.active')?.textContent.toLowerCase().includes('elite') ? 'hard' : 'all');
    showConfetti(); playSuccess(); showXpBurst(xpEarned);
    showToast(`+${xpEarned} XP — Mission accomplished!`, 'success');
    if (res.leveledUp) setTimeout(() => { showLevelUp(res.newLevel); playLevelUp(); }, 700);
    if (res.newAchievements?.length) setTimeout(() => showAchievementQueue(res.newAchievements), 1100);
  } catch(err) { showToast(err.message || 'Failed to complete', 'error'); }
}

function filterTasks(filter) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  event.target.classList.add('active');
  event.target.dataset.filter = filter;
  renderTasks(filter);
}

/* ═══════════════════════════ ROADMAP ═══════════════════════════ */
function renderRoadmap() {
  if (!state.user) return;
  const currentLevel = state.user.level;
  const MAX_LEVELS = 20;
  const LEVELS_PER_ROW = 5;
  const grid = document.getElementById('roadmapGrid');
  const rows = [];
  for (let i = 0; i < MAX_LEVELS; i += LEVELS_PER_ROW) {
    rows.push(Array.from({length: LEVELS_PER_ROW}, (_, j) => i + j + 1).filter(l => l <= MAX_LEVELS));
  }
  let html = '';
  rows.forEach((row, rowIdx) => {
    const isReverse = rowIdx % 2 === 1;
    const displayRow = isReverse ? [...row].reverse() : row;
    html += `<div class="roadmap-row ${isReverse ? 'reverse' : ''}">`;
    displayRow.forEach((lvl, i) => {
      const xpNeeded = (lvl - 1) * 200;
      const isUnlocked = state.user.xp >= xpNeeded;
      const isCurrent = lvl === currentLevel;
      const isLocked = !isUnlocked && !isCurrent;
      let cls = 'roadmap-node';
      if (isCurrent) cls += ' current';
      else if (isUnlocked) cls += ' unlocked';
      else cls += ' locked';
      html += `<div class="roadmap-node-wrap">
        <div class="${cls}" title="Level ${lvl} — ${xpNeeded} XP needed">${isCurrent ? '★' : lvl}</div>
        <div class="roadmap-node-label">${isCurrent ? '▶ YOU' : isLocked ? '🔒' : `${xpNeeded} XP`}</div>
      </div>`;
      if (i < displayRow.length - 1) {
        const connLvl = isReverse ? displayRow[i+1] : lvl;
        const connUnlocked = state.user.xp >= connLvl * 200;
        html += `<div class="roadmap-connector ${connUnlocked ? 'unlocked' : ''}"></div>`;
      }
    });
    html += '</div>';
    if (rowIdx < rows.length - 1) {
      const cornerLvl = isReverse ? row[0] : row[row.length-1];
      const connUnlocked = state.user.xp >= cornerLvl * 200;
      html += `<div style="display:flex;justify-content:${isReverse?'flex-start':'flex-end'};padding:0 45px">
        <div class="roadmap-v-connector ${connUnlocked ? 'unlocked' : ''}"></div>
      </div>`;
    }
  });
  grid.innerHTML = html;
}

/* ═══════════════════════════ ACHIEVEMENTS ═══════════════════════════ */
function renderAchievements() {
  if (!state.user) return;
  const unlockedMap = {};
  (state.user.achievements||[]).forEach(a => { unlockedMap[a.id] = a; });
  const unlocked = ACHIEVEMENTS_LIST.filter(a => unlockedMap[a.id]);
  const locked = ACHIEVEMENTS_LIST.filter(a => !unlockedMap[a.id]);
  document.getElementById('achSummary').innerHTML = `
    <div class="ach-stat"><span class="ach-stat-num">${unlocked.length}</span><span class="ach-stat-label">Unlocked</span></div>
    <div class="ach-stat"><span class="ach-stat-num">${locked.length}</span><span class="ach-stat-label">Locked</span></div>
    <div class="ach-stat"><span class="ach-stat-num">${Math.round((unlocked.length/ACHIEVEMENTS_LIST.length)*100)}%</span><span class="ach-stat-label">Complete</span></div>`;
  const all = [...ACHIEVEMENTS_LIST].sort((a,b) => (unlockedMap[b.id]?1:0)-(unlockedMap[a.id]?1:0));
  document.getElementById('achGrid').innerHTML = all.map((a,i) => {
    const ua = unlockedMap[a.id];
    return `<div class="ach-card ${ua?'unlocked':'locked'}" style="animation-delay:${i*0.05}s">
      <span class="ach-icon">${a.icon}</span>
      <span class="ach-title">${a.title}</span>
      <span class="ach-desc">${a.description}</span>
      ${ua ? `<span class="ach-date">Unlocked ${formatDate(ua.unlockedAt)}</span>` : '<span class="ach-locked-label">🔒 Locked</span>'}
    </div>`;
  }).join('');
}

/* ═══════════════════════════ HISTORY ═══════════════════════════ */
function renderHistory() {
  if (!state.user) return;
  const sorted = [...state.user.completedTasks].sort((a,b) => new Date(b.completedAt)-new Date(a.completedAt));
  const list = document.getElementById('historyList');
  if (sorted.length === 0) { list.innerHTML = '<div class="glass-card"><div class="empty-state">No ops on record. Accept a mission!</div></div>'; return; }
  list.innerHTML = sorted.map((t,i) => `
    <div class="history-item" style="animation-delay:${i*0.04}s">
      <span class="history-num">#${String(i+1).padStart(2,'0')}</span>
      <div class="history-info">
        <div class="history-title">${esc(t.title)}</div>
        <div class="history-meta">${esc(t.category)} · ${formatDate(t.completedAt)} ${t.isDaily?'<span class="history-daily-badge">👑 Daily</span>':''}</div>
      </div>
      <div style="text-align:right">
        <div class="history-xp">+${t.xpEarned} XP</div>
        <div class="history-date">${timeAgo(t.completedAt)}</div>
      </div>
    </div>`).join('');
}

/* ═══════════════════════════ PROFILE ═══════════════════════════ */
function renderProfile() {
  if (!state.user) return;
  const { avatarTier, xp, level, name, gender } = state.user;
  const tier = TIER_CFG[avatarTier] || TIER_CFG.bronze;
  document.getElementById('profileEmoji').textContent = getAvatar();
  const ring = document.getElementById('profileRing');
  ring.className = `profile-avatar-ring ${avatarTier}-ring`;
  const tl = document.getElementById('profileTierLabel');
  tl.textContent = `${tier.label} Shield`; tl.className = `profile-tier-label ${avatarTier === 'silver' ? 'silver' : avatarTier === 'gold' ? 'gold' : ''}`;
  document.getElementById('profileXpDisplay').textContent = `${xp.toLocaleString()} XP · Level ${level}`;
  document.getElementById('profileName').value = name || '';
  const gi = document.querySelector(`input[name="gender"][value="${gender||'prefer_not'}"]`);
  if (gi) gi.checked = true;
  [{ id:'shieldBronze', req:0, t:'bronze' }, { id:'shieldSilver', req:1000, t:'silver' }, { id:'shieldGold', req:5000, t:'gold' }].forEach(s => {
    const el = document.getElementById(s.id); el.className = 'tier-shield-item';
    if (s.t === avatarTier) el.classList.add('current');
    else if (xp >= s.req) el.classList.add('unlocked');
  });
}

async function saveProfile(e) {
  e.preventDefault();
  const name = document.getElementById('profileName').value.trim() || 'Coder';
  const gender = document.querySelector('input[name="gender"]:checked')?.value || 'prefer_not';
  const btn = document.getElementById('saveProfileBtn'); const fb = document.getElementById('saveFeedback');
  btn.disabled = true; btn.textContent = 'Saving…';
  try {
    state.user = await api('PUT', `/api/users/${state.user._id}/profile`, { name, gender });
    renderAll(); fb.style.color = 'var(--green)'; fb.textContent = '✓ Dossier updated!';
    showToast('Profile saved!', 'success');
    setTimeout(() => fb.textContent = '', 3000);
  } catch { fb.style.color = 'var(--danger)'; fb.textContent = 'Save failed. Try again.'; }
  finally { btn.disabled = false; btn.textContent = 'Save Dossier'; }
}

/* ═══════════════════════════ AI PICKS ═══════════════════════════ */
function setChip(type, val, el) {
  state.recInputs[type] = val;
  const groupId = type === 'mood' ? 'moodChips' : type === 'energy' ? 'energyChips' : 'timeChips';
  document.querySelectorAll(`#${groupId} .chip`).forEach(c => c.classList.remove('active'));
  el.classList.add('active');
}

async function fetchRecommendations() {
  const btn = document.getElementById('getRecsBtn'), btnText = document.getElementById('recBtnText');
  btn.disabled = true; btnText.textContent = '🤖 Analyzing intel…';
  try {
    const data = await api('POST', `/api/recommendations/${state.user._id}`, { mood:state.recInputs.mood, energy:state.recInputs.energy, timeAvailable:parseInt(state.recInputs.time) });
    const results = document.getElementById('recResults');
    results.style.display = 'block';
    typewriterEffect('gmMessage', data.gameMasterMessage);
    renderRecCards(data.recommendations);
    results.scrollIntoView({ behavior:'smooth', block:'start' });
  } catch { showToast('Failed to get intel. Try again.', 'error'); }
  finally { btn.disabled = false; btnText.textContent = '⚡ Deploy AI Tactician'; }
}

function typewriterEffect(elId, text) {
  const el = document.getElementById(elId);
  const typing = document.getElementById('gmTyping');
  el.textContent = '';
  typing.style.display = 'flex';
  let i = 0;
  const speed = Math.max(18, Math.min(40, 3000 / text.length));
  const timer = setInterval(() => {
    if (i < text.length) { el.textContent += text[i++]; }
    else { clearInterval(timer); typing.style.display = 'none'; }
  }, speed);
}

function renderRecCards(recs) {
  const completedIds = new Set(state.user.completedTasks.map(t => t.taskId));
  const container = document.getElementById('recCards');
  if (recs.length === 0) { container.innerHTML = '<div class="glass-card"><div class="empty-state">All missions completed — you are a legend! 🏆</div></div>'; return; }
  container.innerHTML = recs.map((t, i) => {
    const done = completedIds.has(t._id);
    const isMain = i === 0;
    const timerArgs = `'${t._id}','${esc(t.title)}','${esc(t.category)}','${esc(t.description)}',${t.xpReward},${t.timeMin},false,${done}`;
    return `<div class="rec-card ${isMain?'main-mission':''}" style="animation-delay:${i*0.06}s">
      <div class="mission-tag ${isMain?'tag-main':'tag-side'}">${isMain?'🎯 MAIN MISSION':'⚡ SIDE QUEST'}</div>
      <div class="task-card-header"><span class="task-title" style="font-size:${isMain?'16':'14'}px">${esc(t.title)}</span><span class="difficulty-badge diff-${t.difficulty}">${t.difficulty}</span></div>
      <p class="task-desc">${esc(t.description)}</p>
      <div class="rec-reasons">${(t.reasons||[]).map(r=>`<span class="rec-reason-tag">${esc(r)}</span>`).join('')}<span class="rec-reason-tag">⏱ ~${t.timeMin} min</span></div>
      <div class="task-card-footer"><span class="task-category">${esc(t.category)}</span><span class="task-xp" style="font-size:${isMain?'20':'16'}px">+${t.xpReward} XP</span></div>
      <div class="task-btn-row">
        <button class="timer-open-btn ripple ${done?'done':''}" onclick="openTaskTimer(${timerArgs})" title="Start Session Timer">⏱</button>
        <button class="complete-btn ripple ${done?'done':''}" onclick="completeTaskFromRec('${t._id}','${esc(t.title)}','${esc(t.category)}',${t.xpReward},this)" ${done?'disabled':''}>
          ${done ? '✅ Done' : isMain ? '🎯 Accept Main' : '⚡ Accept Quest'}
        </button>
      </div>
    </div>`;
  }).join('');
}

async function completeTaskFromRec(taskId, title, category, xpEarned, btn) {
  btn.disabled = true; btn.textContent = '⏳ Saving…';
  try {
    const res = await api('POST', `/api/users/${state.user._id}/complete-task`, { taskId, title, category, xpEarned });
    state.user = res.user; renderAll();
    btn.className = 'complete-btn done'; btn.textContent = '✅ Mission Complete';
    showConfetti(); playSuccess(); showXpBurst(xpEarned);
    showToast(`+${xpEarned} XP — Mission accomplished!`, 'success');
    if (res.leveledUp) setTimeout(() => { showLevelUp(res.newLevel); playLevelUp(); }, 700);
    if (res.newAchievements?.length) setTimeout(() => showAchievementQueue(res.newAchievements), 1100);
  } catch(err) { btn.disabled = false; btn.textContent = '⚡ Accept'; showToast(err.message||'Failed', 'error'); }
}

/* ═══════════════════════════ NAVIGATION ═══════════════════════════ */
function navigate(page) {
  state.currentPage = page;
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById(`page-${page}`)?.classList.add('active');
  const navPage = page === 'task-detail' ? 'tasks' : page;
  document.querySelector(`[data-page="${navPage}"]`)?.classList.add('active');
  if (page === 'tasks') renderTasks('all');
  if (page === 'roadmap') renderRoadmap();
  if (page === 'history') renderHistory();
  if (page === 'profile') renderProfile();
  if (page === 'dashboard') renderDashboard();
  if (page === 'achievements') renderAchievements();
  if (page === 'tasks') { clearInterval(detailTimerState.interval); detailTimerState.running = false; }
}

/* ═══════════════════════════ CELEBRATIONS ═══════════════════════════ */
function showLevelUp(level) {
  document.getElementById('levelUpNum').textContent = level;
  const ov = document.getElementById('levelUpOverlay');
  ov.style.display = 'flex';
  showConfetti();
}

let achQueue = [], achShowing = false;
function showAchievementQueue(list) { achQueue.push(...list); if (!achShowing) processAchQueue(); }
function processAchQueue() {
  if (!achQueue.length) { achShowing = false; return; }
  achShowing = true;
  const ach = achQueue.shift();
  const popup = document.getElementById('achPopup');
  document.getElementById('achPopupIcon').textContent = ach.icon;
  document.getElementById('achPopupTitle').textContent = ach.title;
  popup.style.display = 'flex'; popup.style.animation = 'slideInRight 0.4s cubic-bezier(0.34,1.56,0.64,1)';
  showToast(`🏅 Achievement: ${ach.title}!`, 'info');
  setTimeout(() => { popup.style.animation = 'slideOutRight 0.3s ease forwards'; setTimeout(() => { popup.style.display='none'; processAchQueue(); }, 350); }, 3200);
}

function showXpBurst(amount) {
  const burst = document.getElementById('xpBurst');
  document.getElementById('xpBurstVal').textContent = amount;
  burst.style.cssText = `display:block;top:${Math.random()*30+35}%;left:${Math.random()*30+35}%;animation:xpFloat 1.2s ease forwards`;
  setTimeout(() => burst.style.display = 'none', 1200);
}

function showConfetti() {
  const container = document.getElementById('confetti-container');
  const colors = ['#a855f7','#6366f1','#10b981','#f59e0b','#ef4444','#38bdf8','#fff'];
  for (let i = 0; i < 70; i++) {
    const el = document.createElement('div');
    el.className = 'confetti-piece';
    el.style.cssText = `left:${Math.random()*100}vw;background:${colors[Math.floor(Math.random()*colors.length)]};animation-duration:${0.9+Math.random()*1.2}s;animation-delay:${Math.random()*0.5}s;transform:rotate(${Math.random()*360}deg);width:${6+Math.random()*9}px;height:${6+Math.random()*9}px;border-radius:${Math.random()>0.5?'50%':'2px'}`;
    container.appendChild(el);
    setTimeout(() => el.remove(), 2400);
  }
}

/* ═══════════════════════════ HACKER MODE ═══════════════════════════ */
function toggleHackerMode() {
  state.hackerMode = !state.hackerMode;
  document.body.classList.toggle('hacker', state.hackerMode);
  document.getElementById('hackerBtn').textContent = state.hackerMode ? '🟢' : '💻';
  localStorage.setItem('xpcode_hacker', state.hackerMode ? '1' : '0');
  showToast(state.hackerMode ? '> HACKER MODE ACTIVATED_' : 'Normal mode restored', 'info');
}

/* ═══════════════════════════ TOAST ═══════════════════════════ */
function showToast(msg, type='info') {
  const t = document.getElementById('toast');
  t.textContent = msg; t.className = `toast show ${type}`;
  clearTimeout(t._t);
  t._t = setTimeout(() => t.classList.remove('show'), 3600);
}

/* ═══════════════════════════ UTILS ═══════════════════════════ */
function esc(s) { return s ? String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;') : ''; }
function timeAgo(d) { const m=Math.floor((Date.now()-new Date(d))/60000); if(m<1)return'just now'; if(m<60)return`${m}m ago`; const h=Math.floor(m/60); if(h<24)return`${h}h ago`; return`${Math.floor(h/24)}d ago`; }
function formatDate(d) { return new Date(d).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}); }

init().catch(console.error);
