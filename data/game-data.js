// 操場勇者 RPG — 魔王資料、24 枚收藏徽章、寒暑假運動＆個人自律任務範本

export const HERO_AVATARS = ['🏃', '⛹️', '🎸', '🐱', '🦖', '🦊', '🐼', '🦸'];

export const BOSSES = [
  {
    id: 'sofa',
    name: '沙發馬鈴薯魔王',
    hp: 100,
    rewardCoins: 45,
    quote: '「不要出門啦～躺在沙發吹冷氣多舒服！」',
    svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="54" width="80" height="32" rx="10" fill="#C96B4B" stroke="#2A241C" stroke-width="3"/>
      <rect x="6" y="48" width="16" height="34" rx="6" fill="#A84F32" stroke="#2A241C" stroke-width="3"/>
      <rect x="78" y="48" width="16" height="34" rx="6" fill="#A84F32" stroke="#2A241C" stroke-width="3"/>
      <ellipse cx="50" cy="48" rx="28" ry="26" fill="#E3B266" stroke="#2A241C" stroke-width="3"/>
      <circle cx="38" cy="42" r="4.5" fill="#2A241C"/>
      <circle cx="62" cy="42" r="4.5" fill="#2A241C"/>
      <path d="M33 34 L44 38 M67 34 L56 38" stroke="#2A241C" stroke-width="3" stroke-linecap="round"/>
      <path d="M40 56 Q50 50 60 56" fill="none" stroke="#2A241C" stroke-width="3" stroke-linecap="round"/>
      <path d="M45 20 L50 10 L56 21" fill="#E8A317" stroke="#2A241C" stroke-width="2.5"/>
    </svg>`
  },
  {
    id: 'slime3c',
    name: '3C 滑手機史萊姆',
    hp: 150,
    rewardCoins: 65,
    quote: '「再看一支短影片就好…再滑五分鐘嘛！」',
    svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <path d="M14 78 Q12 30 50 22 Q88 30 86 78 Q50 90 14 78 Z" fill="#4BA3C3" stroke="#2A241C" stroke-width="3"/>
      <rect x="36" y="34" width="28" height="40" rx="5" fill="#2A241C"/>
      <rect x="40" y="39" width="20" height="28" rx="2" fill="#FEF5DA"/>
      <circle cx="46" cy="50" r="3" fill="#D94632"/>
      <circle cx="55" cy="50" r="3" fill="#D94632"/>
      <path d="M44 59 Q50 63 56 59" fill="none" stroke="#2A241C" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="28" cy="50" r="5" fill="#A6DFEE" opacity="0.7"/>
      <circle cx="74" cy="46" r="4" fill="#A6DFEE" opacity="0.7"/>
    </svg>`
  },
  {
    id: 'sleepydino',
    name: '賴床大恐龍',
    hp: 220,
    rewardCoins: 85,
    quote: '「被窩封印發動！早起跳繩什麼的明天再說～」',
    svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <path d="M22 82 L22 44 Q22 20 50 20 Q78 20 78 46 L78 82 Z" fill="#599B6D" stroke="#2A241C" stroke-width="3"/>
      <path d="M16 74 Q50 60 84 74 L84 86 L16 86 Z" fill="#E8A317" stroke="#2A241C" stroke-width="3"/>
      <path d="M35 42 Q40 47 45 42 M55 42 Q60 47 65 42" fill="none" stroke="#2A241C" stroke-width="3" stroke-linecap="round"/>
      <circle cx="50" cy="56" r="6" fill="#D94632" stroke="#2A241C" stroke-width="2.5"/>
      <text x="68" y="24" font-size="14" font-weight="900" fill="#26679E">Zzz</text>
    </svg>`
  },
  {
    id: 'homeworkdragon',
    name: '開學前一天作業巨龍',
    hp: 300,
    rewardCoins: 110,
    quote: '「哇哈哈！還有 20 頁寒暑假作業沒寫吧！」',
    svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <path d="M10 54 L28 36 L34 62 Z M90 54 L72 36 L66 62 Z" fill="#E07022" stroke="#2A241C" stroke-width="3"/>
      <rect x="28" y="24" width="44" height="58" rx="12" fill="#D94632" stroke="#2A241C" stroke-width="3"/>
      <rect x="35" y="48" width="30" height="24" rx="4" fill="#FFFDF8" stroke="#2A241C" stroke-width="2.5"/>
      <path d="M40 55 H60 M40 61 H56 M40 67 H52" stroke="#887C6C" stroke-width="2"/>
      <circle cx="40" cy="37" r="4.5" fill="#FEF5DA"/>
      <circle cx="60" cy="37" r="4.5" fill="#FEF5DA"/>
      <circle cx="40" cy="37" r="2" fill="#2A241C"/>
      <circle cx="60" cy="37" r="2" fill="#2A241C"/>
      <path d="M32 24 L26 12 L42 22 M68 24 L74 12 L58 22" fill="#E8A317" stroke="#2A241C" stroke-width="2.5"/>
    </svg>`
  },
  {
    id: 'snackmonster',
    name: '過年宵夜大怪獸',
    hp: 400,
    rewardCoins: 150,
    quote: '「吃飽就睡才幸福，快把跳繩收起來！」',
    svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <path d="M18 46 Q50 12 82 46 Z" fill="#E8A317" stroke="#2A241C" stroke-width="3"/>
      <rect x="16" y="46" width="68" height="10" rx="4" fill="#1E7A56" stroke="#2A241C" stroke-width="2.5"/>
      <rect x="18" y="56" width="64" height="14" rx="5" fill="#8C3F28" stroke="#2A241C" stroke-width="2.5"/>
      <path d="M20 70 H80 Q80 86 50 86 Q20 86 20 70 Z" fill="#E8A317" stroke="#2A241C" stroke-width="3"/>
      <circle cx="38" cy="34" r="5" fill="#FFFDF8" stroke="#2A241C" stroke-width="2"/>
      <circle cx="62" cy="34" r="5" fill="#FFFDF8" stroke="#2A241C" stroke-width="2"/>
      <circle cx="38" cy="34" r="2.2" fill="#2A241C"/>
      <circle cx="62" cy="34" r="2.2" fill="#2A241C"/>
    </svg>`
  }
];

export const DIFFICULTY_TABLE = {
  easy: { label: '輕鬆任務', atk: 18, xp: 15, coins: 12 },
  normal: { label: '標準任務', atk: 28, xp: 25, coins: 20 },
  hard: { label: '大挑戰！', atk: 42, xp: 40, coins: 32 }
};

export const HABIT_PRESETS = {
  student: [
    { id: 'h_rope', emoji: '🪢', title: '跳繩 100 下（可分段累計）', cat: '🏃 運動', diff: 'normal' },
    { id: 'h_run', emoji: '🏃', title: '慢跑或快走 15 分鐘', cat: '🏃 運動', diff: 'hard' },
    { id: 'h_stretch', emoji: '🤸', title: '暖身伸展＋開合跳 30 下', cat: '🏃 運動', diff: 'easy' },
    { id: 'h_hw', emoji: '📚', title: '寫寒暑假作業 30 分鐘', cat: '📚 功課', diff: 'normal' },
    { id: 'h_water', emoji: '💧', title: '多喝開水、今天不喝含糖飲料', cat: '🌿 生活', diff: 'easy' },
    { id: 'h_chore', emoji: '🧹', title: '幫忙做一件家事', cat: '🌿 生活', diff: 'easy' },
    { id: 'h_sleep', emoji: '🌙', title: '晚上 10:30 前準時上床睡覺', cat: '🌿 生活', diff: 'normal' }
  ],
  personal: [
    { id: 'p_run', emoji: '🏃', title: '慢跑或核心訓練 30 分鐘', cat: '🏃 運動', diff: 'hard' },
    { id: 'p_song', emoji: '🎸', title: '寫兩句歌詞或哼一段新旋律', cat: '🎵 創作', diff: 'normal' },
    { id: 'p_read', emoji: '📖', title: '專心閱讀 20 分鐘', cat: '📚 學習', diff: 'normal' },
    { id: 'p_water', emoji: '💧', title: '喝滿 2000cc 白開水', cat: '🌿 生活', diff: 'easy' },
    { id: 'p_stretch', emoji: '🧘', title: '睡前肩頸拉筋 10 分鐘', cat: '🏃 運動', diff: 'easy' },
    { id: 'p_noscreen', emoji: '📵', title: '睡前 30 分鐘不滑手機', cat: '🌿 生活', diff: 'normal' }
  ]
};

export const DEFAULT_SHOP_REWARDS = [
  { id: 'r1', emoji: '📺', title: '多看 20 分鐘卡通／球賽', cost: 60 },
  { id: 'r2', emoji: '🍦', title: '兌換一支點心或霜淇淋', cost: 100 },
  { id: 'r3', emoji: '🏀', title: '週末去公園打球／騎腳踏車', cost: 120 },
  { id: 'r4', emoji: '🧋', title: '週末特權：選一杯喜歡的手搖飲', cost: 150 },
  { id: 'r5', emoji: '🎁', title: '寒暑假全勤大獎（找家長／老師領）', cost: 300 }
];

// 24 枚台灣校園＆運動冒險收藏徽章（N / R / SR / SSR）
export const BADGES = [
  // N (Common - 8)
  { id: 'b01', emoji: '🪢', name: '跳繩新手繩', rarity: 'N', desc: '一跳一躍，勇者的第一步！' },
  { id: 'b02', emoji: '💧', name: '補水小水壺', rarity: 'N', desc: '多喝白開水，體力條馬上回滿。' },
  { id: 'b03', emoji: '👟', name: '操場小白鞋', rarity: 'N', desc: '踩在 PU 跑道上超有精神！' },
  { id: 'b04', emoji: '✏️', name: '準時小鉛筆', rarity: 'N', desc: '作業每天寫一點，開學不慌張。' },
  { id: 'b05', emoji: '🧹', name: '家事小幫手', rarity: 'N', desc: '掃地擦桌都是隱藏版體能訓練！' },
  { id: 'b06', emoji: '🌙', name: '早睡乖寶寶', rarity: 'N', desc: '睡飽長高高，明天更有力氣打怪。' },
  { id: 'b07', emoji: '🍎', name: '元氣蘋果盾', rarity: 'N', desc: '均衡飲食讓防護力大幅提升。' },
  { id: 'b08', emoji: '🎒', name: '冒險小書包', rarity: 'N', desc: '背起裝備，寒暑假冒險正式出發！' },

  // R (Rare - 7)
  { id: 'b09', emoji: '🏃', name: '操場風火輪', rarity: 'R', desc: '慢跑累積的耐力讓你如風般前進！' },
  { id: 'b10', emoji: '🏀', name: '三分球神射手', rarity: 'R', desc: '空心進網！全場為你歡呼。' },
  { id: 'b11', emoji: '⚾', name: '樂樂全壘打王', rarity: 'R', desc: '一棒轟出外野，把懶散打飛！' },
  { id: 'b12', emoji: '🏸', name: '羽球閃電拍', rarity: 'R', desc: '殺球快如閃電，魔王根本接不到。' },
  { id: 'b13', emoji: '☀️', name: '早起升旗小太陽', rarity: 'R', desc: '陽光灑在臉上，精神滿分！' },
  { id: 'b14', emoji: '📖', name: '知識魔法書', rarity: 'R', desc: '文武雙全的勇者最帥氣！' },
  { id: 'b15', emoji: '🧋', name: '珍奶半糖勇者', rarity: 'R', desc: '台灣味滿點，偶爾犒賞自己超快樂。' },

  // SR (Super Rare - 6)
  { id: 'b16', emoji: '⚡', name: '雙迴旋跳繩大師', rarity: 'SR', desc: '跳繩轉到發光！體能界的超級明星。' },
  { id: 'b17', emoji: '🛡️', name: '3C 魔王剋星盾', rarity: 'SR', desc: '準時放下手機，保護靈魂之窗！' },
  { id: 'b18', emoji: '🎸', name: '旅人港灣吟遊者', rarity: 'SR', desc: '帶著歌聲與節奏奔向明天的創作旅人。' },
  { id: 'b19', emoji: '🔥', name: '自律不滅聖火', rarity: 'SR', desc: '連續打卡燃燒不熄的驚人毅力！' },
  { id: 'b20', emoji: '🏅', name: '體育老師金哨子', rarity: 'SR', desc: '獲得倔強的體育老師最高認證！' },
  { id: 'b21', emoji: '🦁', name: '舞獅開運神獸', rarity: 'SR', desc: '過年團圓充滿活力，好運旺旺來！' },

  // SSR (Legendary - 3)
  { id: 'b22', emoji: '🏆', name: '傳說級寒暑假全勤王', rarity: 'SSR', desc: '超稀有傳說！你已經養成無敵好習慣！' },
  { id: 'b23', emoji: '🐉', name: '屠龍體育傳奇', rarity: 'SSR', desc: '一舉擊敗所有懶散巨龍的最強勇者！' },
  { id: 'b24', emoji: '👑', name: '操場之王皇冠', rarity: 'SSR', desc: '金光閃閃！全校最耀眼的運動自律王者！' }
];
