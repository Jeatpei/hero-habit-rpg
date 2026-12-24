import {
  HERO_AVATARS,
  BOSSES,
  DIFFICULTY_TABLE,
  HABIT_PRESETS,
  DEFAULT_SHOP_REWARDS,
  BADGES
} from '../data/game-data.js';
import { rpgSfx, burstConfetti } from './sfx.js';

const STORAGE_KEY = 'hero_habit_rpg_v1';

function todayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function defaultState() {
  return {
    hero: {
      name: '操場小勇者',
      subtitle: '寒暑假運動集點冒險中',
      avatar: '🏃',
      level: 1,
      xp: 0,
      coins: 30,
      tickets: 1,
      equippedBadgeId: ''
    },
    boss: {
      index: 0,
      hp: BOSSES[0].hp,
      maxHp: BOSSES[0].hp,
      defeatedCount: 0
    },
    habits: HABIT_PRESETS.student.map((h) => ({ ...h })),
    completedByDate: {}, // { 'YYYY-MM-DD': ['h_rope', ...] }
    totalCompleted: 0,
    badges: {}, // { badgeId: count }
    rewards: DEFAULT_SHOP_REWARDS.map((r) => ({ ...r })),
    redeemLog: []
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...defaultState(), ...parsed };
    }
  } catch {}
  return defaultState();
}

const state = loadState();
let selectedAvatarTmp = state.hero.avatar;
let isDrawingGacha = false;

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

function xpNeededFor(level) {
  return 80 + (level - 1) * 35;
}

function getTodayDoneList() {
  const key = todayKey();
  if (!state.completedByDate[key]) state.completedByDate[key] = [];
  return state.completedByDate[key];
}

function calcStreak() {
  let streak = 0;
  const d = new Date();
  // Check today; if today is 0, start checking from yesterday
  const tk = todayKey();
  if (!state.completedByDate[tk] || state.completedByDate[tk].length === 0) {
    d.setDate(d.getDate() - 1);
  }
  for (let i = 0; i < 365; i++) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const k = `${y}-${m}-${day}`;
    if (state.completedByDate[k] && state.completedByDate[k].length > 0) {
      streak++;
      d.setDate(d.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

// =========================================================
// Toast
// =========================================================
let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}

// =========================================================
// Combat, Level-Up & Boss Logic
// =========================================================
function toggleHabitToday(habit) {
  const doneList = getTodayDoneList();
  const idx = doneList.indexOf(habit.id);
  const reward = DIFFICULTY_TABLE[habit.diff] || DIFFICULTY_TABLE.normal;

  if (idx !== -1) {
    // Undo today's check-off gently
    doneList.splice(idx, 1);
    state.totalCompleted = Math.max(0, state.totalCompleted - 1);
    state.hero.coins = Math.max(0, state.hero.coins - reward.coins);
    state.hero.xp = Math.max(0, state.hero.xp - reward.xp);
    state.boss.hp = Math.min(state.boss.maxHp, state.boss.hp + reward.atk);
    rpgSfx.play('undo');
    saveState();
    renderAll();
    showToast(`已取消「${habit.title}」的今日打怪`);
    return;
  }

  // STRIKE BOSS!
  doneList.push(habit.id);
  state.totalCompleted++;
  state.hero.coins += reward.coins;
  state.hero.xp += reward.xp;
  state.boss.hp = Math.max(0, state.boss.hp - reward.atk);

  animateBossHit(reward.atk);
  rpgSfx.play('hit');

  let levelUps = 0;
  while (state.hero.xp >= xpNeededFor(state.hero.level)) {
    state.hero.xp -= xpNeededFor(state.hero.level);
    state.hero.level++;
    state.hero.tickets++;
    levelUps++;
  }

  let bossDefeated = false;
  let defeatedBossName = '';
  if (state.boss.hp <= 0) {
    bossDefeated = true;
    const currentBoss = BOSSES[state.boss.index % BOSSES.length];
    defeatedBossName = currentBoss.name;
    state.boss.defeatedCount++;
    state.hero.coins += currentBoss.rewardCoins;
    state.hero.tickets++;
    state.boss.index = (state.boss.index + 1) % BOSSES.length;
    const nextBoss = BOSSES[state.boss.index];
    const loopBonus = Math.floor(state.boss.defeatedCount / BOSSES.length) * 60;
    state.boss.maxHp = nextBoss.hp + loopBonus;
    state.boss.hp = state.boss.maxHp;
  }

  saveState();
  renderAll();

  if (bossDefeated) {
    rpgSfx.play('bossdown');
    burstConfetti(110);
    showToast(`🏆 擊敗【${defeatedBossName}】！加贈金幣＋免費抽徽章券 🎟️`);
  } else if (levelUps > 0) {
    rpgSfx.play('levelup');
    burstConfetti(85);
    showToast(`✨ 勇者升級 Lv.${state.hero.level}！免費獲得 ${levelUps} 張抽徽章券 🎟️`);
  } else {
    showToast(`⚔️ 命中魔王 -${reward.atk} HP！獲得 +${reward.xp} XP・+${reward.coins} 金幣`);
  }
}

function animateBossHit(dmg) {
  const wrap = document.getElementById('boss-sprite-wrap');
  if (!wrap) return;
  wrap.classList.remove('hit');
  void wrap.offsetWidth;
  wrap.classList.add('hit');

  const pop = document.createElement('span');
  pop.className = 'dmg-pop';
  pop.textContent = `-${dmg} HP!`;
  wrap.appendChild(pop);
  setTimeout(() => pop.remove(), 860);
}

// =========================================================
// Gacha Badge Machine (24 Badges)
// =========================================================
function rollBadge() {
  const r = Math.random() * 100;
  let tier = 'N';
  if (r < 8) tier = 'SSR';
  else if (r < 28) tier = 'SR';
  else if (r < 62) tier = 'R';

  const pool = BADGES.filter((b) => b.rarity === tier);
  // Slight friendly bias toward unowned badges in that tier
  const unowned = pool.filter((b) => !state.badges[b.id]);
  const pickPool = unowned.length > 0 && Math.random() < 0.7 ? unowned : pool;
  return pickPool[Math.floor(Math.random() * pickPool.length)];
}

function runGacha(mode) {
  if (isDrawingGacha) return;
  if (mode === 'ticket') {
    if (state.hero.tickets <= 0) {
      showToast('🎟️ 扭蛋券用完啦！完成習慣升級或打倒魔王就會免費送喔');
      return;
    }
    state.hero.tickets--;
  } else {
    if (state.hero.coins < 50) {
      showToast('💰 金幣還不夠 50 枚，快去打怪賺金幣吧！');
      return;
    }
    state.hero.coins -= 50;
  }

  isDrawingGacha = true;
  const stage = document.getElementById('capsule-stage');
  const card = document.getElementById('gacha-result-card');
  card.classList.remove('show');
  stage.textContent = '🪩';
  stage.classList.add('shaking');
  rpgSfx.play('gacha');
  saveState();
  renderArena();
  renderGachaCounters();

  setTimeout(() => {
    stage.classList.remove('shaking');
    const badge = rollBadge();
    const isNew = !state.badges[badge.id];
    state.badges[badge.id] = (state.badges[badge.id] || 0) + 1;
    if (!state.hero.equippedBadgeId) {
      state.hero.equippedBadgeId = badge.id;
    }

    stage.textContent = badge.emoji;
    const rarEl = document.getElementById('gr-rarity');
    rarEl.className = `rarity-tag rarity-${badge.rarity}`;
    rarEl.textContent = `${badge.rarity} 稀有度`;
    document.getElementById('gr-emoji').textContent = badge.emoji;
    document.getElementById('gr-name').textContent = badge.name;
    document.getElementById('gr-desc').textContent = badge.desc;
    document.getElementById('gr-status').textContent = isNew
      ? '✨ NEW！解鎖全新圖鑑徽章！'
      : `⭐ 重複收集（已擁有 x${state.badges[badge.id]}）`;
    card.classList.add('show');

    if (badge.rarity === 'SSR' || badge.rarity === 'SR') {
      rpgSfx.play('ssr');
      burstConfetti(badge.rarity === 'SSR' ? 120 : 70);
    } else {
      rpgSfx.play('coin');
    }

    isDrawingGacha = false;
    saveState();
    renderAll();
    showToast(`🎁 抽中【${badge.rarity}】${badge.emoji} ${badge.name}！`);
  }, 650);
}

// =========================================================
// Export Adventure Certificate PNG (for PE teacher / parents!)
// =========================================================
function exportCertificatePNG() {
  const c = document.createElement('canvas');
  c.width = 1080;
  c.height = 760;
  const ctx = c.getContext('2d');

  // Storybook parchment background
  const bg = ctx.createLinearGradient(0, 0, 0, 760);
  bg.addColorStop(0, '#FCF7EB');
  bg.addColorStop(1, '#F1E4C8');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 760);

  // Double gold-and-forest decorative certificate frame
  ctx.strokeStyle = '#1E7A56';
  ctx.lineWidth = 14;
  ctx.strokeRect(24, 24, 1032, 712);
  ctx.strokeStyle = '#E8A317';
  ctx.lineWidth = 4;
  ctx.strokeRect(42, 42, 996, 676);

  // Header ribbon
  ctx.fillStyle = '#1E7A56';
  ctx.fillRect(140, 68, 800, 74);
  ctx.fillStyle = '#FFFDF8';
  ctx.font = '900 36px "Noto Sans TC", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🏅 操場勇者・運動與好習慣冒險認證單', 540, 118);

  // Hero identity
  ctx.fillStyle = '#221D17';
  ctx.font = '900 44px "Noto Sans TC", sans-serif';
  ctx.fillText(`${state.hero.avatar} ${state.hero.name}   (Lv.${state.hero.level})`, 540, 212);

  ctx.fillStyle = '#5C5245';
  ctx.font = '700 24px "Noto Sans TC", sans-serif';
  const eqBadge = BADGES.find((b) => b.id === state.hero.equippedBadgeId);
  const titleLine = `${state.hero.subtitle || '寒暑假運動集點冒險'}${eqBadge ? ` ｜ 稱號：${eqBadge.emoji} ${eqBadge.name}` : ''}`;
  ctx.fillText(titleLine, 540, 256);

  // 4 Big Stat Boxes
  const stats = [
    { label: '累積完成打怪任務', val: `${state.totalCompleted} 次`, color: '#1E7A56' },
    { label: '擊敗懶散大魔王', val: `${state.boss.defeatedCount} 隻`, color: '#D94632' },
    { label: '連續冒險打卡', val: `${calcStreak()} 天`, color: '#E07022' },
    { label: '收藏冒險徽章', val: `${Object.keys(state.badges).length} / ${BADGES.length}`, color: '#26679E' }
  ];

  stats.forEach((st, idx) => {
    const bx = 82 + idx * 234;
    const by = 296;
    ctx.fillStyle = '#FFFDF8';
    ctx.strokeStyle = '#2A241C';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(bx, by, 214, 134, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#5C5245';
    ctx.font = '700 20px "Noto Sans TC", sans-serif';
    ctx.fillText(st.label, bx + 107, by + 44);

    ctx.fillStyle = st.color;
    ctx.font = '900 40px "Outfit", "Noto Sans TC", sans-serif';
    ctx.fillText(st.val, bx + 107, by + 102);
  });

  // Showcase collected badges
  ctx.fillStyle = '#221D17';
  ctx.font = '900 24px "Noto Sans TC", sans-serif';
  ctx.fillText('✨ 已解鎖的榮耀徽章收藏', 540, 488);

  const owned = BADGES.filter((b) => state.badges[b.id]).slice(0, 10);
  if (owned.length === 0) {
    ctx.fillStyle = '#887C6C';
    ctx.font = '700 20px "Noto Sans TC", sans-serif';
    ctx.fillText('（剛踏上冒險旅途，快升級抽下你的第一枚徽章吧！）', 540, 540);
  } else {
    const startX = 540 - ((owned.length - 1) * 84) / 2;
    owned.forEach((b, i) => {
      const cx = startX + i * 84;
      ctx.fillStyle = '#FEF5DA';
      ctx.strokeStyle = '#E8A317';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, 548, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.font = '34px sans-serif';
      ctx.fillText(b.emoji, cx, 560);
    });
  }

  // Footer signature line
  ctx.fillStyle = '#5C5245';
  ctx.font = '700 20px "Noto Sans TC", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`認證日期：${todayKey()}`, 84, 676);
  ctx.textAlign = 'right';
  ctx.fillText('家長／體育老師簽章：________________', 996, 676);

  const a = document.createElement('a');
  a.download = `hero-adventure-cert-${todayKey()}.png`;
  a.href = c.toDataURL('image/png');
  a.click();
  showToast('🏅 已下載高解析《冒險成果認證單》圖片！');
}

// =========================================================
// Rendering Functions
// =========================================================
function renderArena() {
  const h = state.hero;
  const need = xpNeededFor(h.level);
  const xpPct = Math.min(100, Math.round((h.xp / need) * 100));

  document.getElementById('btn-hero-avatar').textContent = h.avatar;
  document.getElementById('hero-name').textContent = h.name;
  document.getElementById('hero-lv').textContent = `Lv.${h.level}`;

  const eq = BADGES.find((b) => b.id === h.equippedBadgeId);
  document.getElementById('hero-title').textContent = eq
    ? `🏅 稱號：${eq.emoji} ${eq.name}（${eq.rarity}）`
    : `🎒 ${h.subtitle || '寒暑假運動冒險中'}`;

  document.getElementById('xp-text').textContent = `${h.xp} / ${need}`;
  document.getElementById('xp-fill').style.width = `${xpPct}%`;
  document.getElementById('res-coins').textContent = String(h.coins);
  document.getElementById('res-tickets').textContent = String(h.tickets);
  document.getElementById('res-streak').textContent = `${calcStreak()} 天`;

  const ticketBadge = document.getElementById('nav-ticket-badge');
  ticketBadge.textContent = String(h.tickets);
  ticketBadge.hidden = h.tickets <= 0;

  // Boss
  const boss = BOSSES[state.boss.index % BOSSES.length];
  const hpPct = Math.max(0, Math.min(100, Math.round((state.boss.hp / state.boss.maxHp) * 100)));
  document.getElementById('boss-stage-tag').textContent = `⚔️ 第 ${state.boss.defeatedCount + 1} 關魔王`;
  document.getElementById('boss-defeated-count').textContent = `已擊敗 ${state.boss.defeatedCount} 隻魔王`;
  document.getElementById('boss-sprite-wrap').innerHTML = boss.svg;
  document.getElementById('boss-name').textContent = boss.name;
  document.getElementById('boss-quote').textContent = boss.quote;
  document.getElementById('boss-hp-text').textContent = `${state.boss.hp} / ${state.boss.maxHp}`;
  document.getElementById('boss-hp-fill').style.width = `${hpPct}%`;
}

function renderQuests() {
  const list = document.getElementById('quest-list');
  const doneList = getTodayDoneList();
  const doneCount = state.habits.filter((h) => doneList.includes(h.id)).length;
  document.getElementById('today-summary').textContent =
    `今天 (${todayKey()}) 已完成 ${doneCount} / ${state.habits.length} 項打怪任務・明天自動刷新！`;

  list.innerHTML = '';
  state.habits.forEach((h) => {
    const isDone = doneList.includes(h.id);
    const r = DIFFICULTY_TABLE[h.diff] || DIFFICULTY_TABLE.normal;
    const card = document.createElement('div');
    card.className = `quest-card${isDone ? ' done' : ''}`;
    card.innerHTML = `
      <button type="button" class="quest-strike-btn" aria-label="${isDone ? '取消完成' : '完成打怪'} ${escapeHtml(h.title)}">
        ${isDone ? '✅' : escapeHtml(h.emoji)}
      </button>
      <div class="quest-body">
        <div class="quest-title">${escapeHtml(h.title)}</div>
        <div class="quest-rewards">
          <span class="r-tag">${escapeHtml(h.cat)}</span>
          <span class="r-tag atk">⚔️ -${r.atk}</span>
          <span class="r-tag xp">⭐ +${r.xp}</span>
          <span class="r-tag coin">💰 +${r.coins}</span>
        </div>
      </div>
      <button type="button" class="quest-del-btn" title="刪除此習慣">✕</button>
    `;
    card.querySelector('.quest-strike-btn').addEventListener('click', () => toggleHabitToday(h));
    card.querySelector('.quest-del-btn').addEventListener('click', () => {
      state.habits = state.habits.filter((x) => x.id !== h.id);
      saveState();
      renderAll();
      showToast(`已移除任務「${h.title}」`);
    });
    list.appendChild(card);
  });
}

function renderGachaCounters() {
  document.getElementById('gacha-tickets-val').textContent = String(state.hero.tickets);
  document.getElementById('gacha-coins-val').textContent = String(state.hero.coins);
  const ownedCount = Object.keys(state.badges).length;
  document.getElementById('badge-progress').textContent = `圖鑑 ${ownedCount} / ${BADGES.length}`;
}

function renderBadgeDex() {
  renderGachaCounters();
  const grid = document.getElementById('badge-grid');
  grid.innerHTML = '';

  BADGES.forEach((b) => {
    const count = state.badges[b.id] || 0;
    const unlocked = count > 0;
    const equipped = state.hero.equippedBadgeId === b.id;

    const card = document.createElement('div');
    card.className = `badge-card ${unlocked ? 'unlocked' : 'locked'}${equipped ? ' equipped' : ''}`;
    card.innerHTML = `
      <span class="rarity-tag rarity-${b.rarity}">${b.rarity}</span>
      <div class="badge-emoji">${unlocked ? b.emoji : '❓'}</div>
      <div class="badge-name">${unlocked ? escapeHtml(b.name) : '尚未解鎖'}</div>
      <div class="badge-count">${unlocked ? (equipped ? '✅ 裝備中' : `擁有 x${count}（點此裝備）`) : '抽扭蛋解鎖'}</div>
    `;
    if (unlocked) {
      card.addEventListener('click', () => {
        state.hero.equippedBadgeId = b.id;
        saveState();
        renderArena();
        renderBadgeDex();
        showToast(`🏅 已裝備稱號【${b.emoji} ${b.name}】！`);
      });
    }
    grid.appendChild(card);
  });
}

function renderShop() {
  const grid = document.getElementById('shop-grid');
  grid.innerHTML = '';
  state.rewards.forEach((rw) => {
    const canBuy = state.hero.coins >= rw.cost;
    const card = document.createElement('div');
    card.className = 'shop-card';
    card.innerHTML = `
      <div class="shop-top">
        <div class="shop-title">${escapeHtml(rw.emoji)} ${escapeHtml(rw.title)}</div>
        <button type="button" class="quest-del-btn" title="刪除獎勵">✕</button>
      </div>
      <div class="shop-bottom">
        <span class="shop-price">💰 ${rw.cost} 金幣</span>
        <button type="button" class="mini-btn ${canBuy ? 'accent' : ''}">${canBuy ? '✨ 兌換' : '金幣不足'}</button>
      </div>
    `;
    card.querySelector('.quest-del-btn').addEventListener('click', () => {
      state.rewards = state.rewards.filter((x) => x.id !== rw.id);
      saveState();
      renderShop();
    });
    card.querySelector('.mini-btn').addEventListener('click', () => {
      if (state.hero.coins < rw.cost) {
        showToast(`還差 ${rw.cost - state.hero.coins} 金幣，再打幾隻怪就能換啦！`);
        return;
      }
      state.hero.coins -= rw.cost;
      state.redeemLog.unshift({
        date: todayKey(),
        text: `${rw.emoji} ${rw.title} (-${rw.cost} 金幣)`
      });
      state.redeemLog = state.redeemLog.slice(0, 12);
      rpgSfx.play('coin');
      burstConfetti(55);
      saveState();
      renderAll();
      showToast(`🎉 兌換成功！【${rw.title}】快去享受獎勵吧！`);
    });
    grid.appendChild(card);
  });

  const logEl = document.getElementById('redeem-log');
  if (state.redeemLog.length === 0) {
    logEl.innerHTML = '<span>尚未兌換過獎勵，存滿金幣快來挑一個犒賞自己！</span>';
  } else {
    logEl.innerHTML = state.redeemLog
      .map((item) => `<div>✅ ${escapeHtml(item.date)} — <strong>${escapeHtml(item.text)}</strong></div>`)
      .join('');
  }
}

function renderCalendar() {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  document.getElementById('cal-month-title').textContent =
    `${y} 年 ${m + 1} 月冒險打卡月曆（顏色越深代表當天完成越多項打怪習慣！）`;

  const grid = document.getElementById('cal-grid');
  grid.innerHTML = '';
  ['日', '一', '二', '三', '四', '五', '六'].forEach((d) => {
    const el = document.createElement('div');
    el.className = 'cal-dow';
    el.textContent = d;
    grid.appendChild(el);
  });

  const firstDow = new Date(y, m, 1).getDay();
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const tk = todayKey();

  for (let i = 0; i < firstDow; i++) {
    const empty = document.createElement('div');
    empty.className = 'cal-day empty';
    grid.appendChild(empty);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const key = `${y}-${String(m + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const count = (state.completedByDate[key] || []).length;
    let lvClass = '';
    if (count >= 5) lvClass = 'lv3';
    else if (count >= 3) lvClass = 'lv2';
    else if (count >= 1) lvClass = 'lv1';

    const cell = document.createElement('div');
    cell.className = `cal-day ${lvClass}${key === tk ? ' today' : ''}`;
    cell.innerHTML = `<span>${day}</span>${count > 0 ? `<span class="cal-dot-num">⚔️${count}</span>` : ''}`;
    grid.appendChild(cell);
  }
}

function renderAll() {
  renderArena();
  renderQuests();
  renderBadgeDex();
  renderShop();
  renderCalendar();
}

// =========================================================
// Event Wiring
// =========================================================
function initEvents() {
  // Navigation tabs
  document.querySelectorAll('.nav-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      document.querySelectorAll('.nav-tab').forEach((t) => t.classList.toggle('active', t === tab));
      document.querySelectorAll('.panel').forEach((p) => p.classList.toggle('active', p.id === `panel-${target}`));
    });
  });

  // Mute toggle
  const btnMute = document.getElementById('btn-mute');
  btnMute.addEventListener('click', () => {
    rpgSfx.muted = !rpgSfx.muted;
    btnMute.classList.toggle('muted', rpgSfx.muted);
    document.getElementById('mute-icon').textContent = rpgSfx.muted ? '🔇' : '🔊';
    showToast(rpgSfx.muted ? '🔇 已靜音' : '🔊 RPG 音效已開啟');
  });

  // Export Adventure Certificate
  document.getElementById('btn-export-cert').addEventListener('click', exportCertificatePNG);
  document.getElementById('btn-export-cert-2').addEventListener('click', exportCertificatePNG);

  // Preset switchers
  document.getElementById('btn-preset-student').addEventListener('click', () => {
    state.habits = HABIT_PRESETS.student.map((h) => ({ ...h }));
    state.hero.subtitle = '寒暑假運動集點冒險中';
    saveState();
    renderAll();
    showToast('🎒 已套用「國小寒暑假運動冒險」任務清單！');
  });

  document.getElementById('btn-preset-personal').addEventListener('click', () => {
    state.habits = HABIT_PRESETS.personal.map((h) => ({ ...h }));
    state.hero.subtitle = '個人自律與創作打怪旅程';
    saveState();
    renderAll();
    showToast('🎸 已套用「個人自律＆寫歌打怪」任務清單！');
  });

  document.getElementById('btn-reset-today').addEventListener('click', () => {
    state.completedByDate[todayKey()] = [];
    saveState();
    renderAll();
    showToast('↺ 今日任務勾選已清空，可以重新挑戰！');
  });

  // Add Custom Habit Modal
  document.getElementById('btn-open-add-habit').addEventListener('click', () => {
    document.getElementById('nh-title').value = '';
    document.getElementById('nh-emoji').value = '⚡';
    document.getElementById('habit-modal').classList.add('open');
  });

  document.getElementById('btn-save-habit').addEventListener('click', () => {
    const title = document.getElementById('nh-title').value.trim();
    if (!title) {
      showToast('請輸入任務名稱！');
      return;
    }
    state.habits.unshift({
      id: `custom_${Date.now()}`,
      emoji: document.getElementById('nh-emoji').value.trim() || '⚡',
      title,
      cat: document.getElementById('nh-cat').value,
      diff: document.getElementById('nh-diff').value
    });
    saveState();
    document.getElementById('habit-modal').classList.remove('open');
    renderAll();
    showToast(`⚔️ 已新增自訂打怪習慣「${title}」！`);
  });

  // Gacha draw buttons
  document.getElementById('btn-draw-ticket').addEventListener('click', () => runGacha('ticket'));
  document.getElementById('btn-draw-coin').addEventListener('click', () => runGacha('coin'));

  // Add Custom Reward Modal
  document.getElementById('btn-open-add-reward').addEventListener('click', () => {
    document.getElementById('nr-title').value = '';
    document.getElementById('nr-emoji').value = '🎁';
    document.getElementById('nr-cost').value = '80';
    document.getElementById('reward-modal').classList.add('open');
  });

  document.getElementById('btn-save-reward').addEventListener('click', () => {
    const title = document.getElementById('nr-title').value.trim();
    if (!title) {
      showToast('請輸入獎勵內容！');
      return;
    }
    const cost = Math.max(10, Number(document.getElementById('nr-cost').value) || 80);
    state.rewards.push({
      id: `rw_${Date.now()}`,
      emoji: document.getElementById('nr-emoji').value.trim() || '🎁',
      title,
      cost
    });
    saveState();
    document.getElementById('reward-modal').classList.remove('open');
    renderShop();
    showToast(`🏪 已上架新獎勵「${title}」！`);
  });

  // Edit Hero Profile Modal
  const openHeroModal = () => {
    document.getElementById('hp-name').value = state.hero.name;
    document.getElementById('hp-class').value = state.hero.subtitle || '';
    selectedAvatarTmp = state.hero.avatar;
    const picker = document.getElementById('avatar-picker');
    picker.innerHTML = '';
    HERO_AVATARS.forEach((av) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `avatar-opt${av === selectedAvatarTmp ? ' selected' : ''}`;
      btn.textContent = av;
      btn.addEventListener('click', () => {
        selectedAvatarTmp = av;
        picker.querySelectorAll('.avatar-opt').forEach((b) => b.classList.toggle('selected', b === btn));
      });
      picker.appendChild(btn);
    });
    document.getElementById('hero-modal').classList.add('open');
  };
  document.getElementById('btn-edit-hero').addEventListener('click', openHeroModal);
  document.getElementById('btn-hero-avatar').addEventListener('click', openHeroModal);

  document.getElementById('btn-save-hero').addEventListener('click', () => {
    state.hero.name = document.getElementById('hp-name').value.trim() || '操場小勇者';
    state.hero.subtitle = document.getElementById('hp-class').value.trim() || '寒暑假運動集點冒險中';
    state.hero.avatar = selectedAvatarTmp;
    saveState();
    document.getElementById('hero-modal').classList.remove('open');
    renderArena();
    showToast('✅ 勇者冒險卡已更新！');
  });

  // Universal Modal Close
  document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.getElementById(btn.dataset.close)?.classList.remove('open');
    });
  });
  document.querySelectorAll('.modal-backdrop').forEach((bg) => {
    bg.addEventListener('click', (e) => {
      if (e.target === bg) bg.classList.remove('open');
    });
  });
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function boot() {
  initEvents();
  renderAll();
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

boot();
