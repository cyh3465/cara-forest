// ================= 1. 初始化全屏画布与治愈八音盒 BGM 系统 =================
const bgCanvas = document.getElementById('bgCanvas');
const bgCtx = bgCanvas.getContext('2d');
let fireflies = new Array();

function resizeBg() {
  bgCanvas.width = window.innerWidth;
  bgCanvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeBg);
resizeBg();

for (let i = 0; i < 40; i++) {
  fireflies.push({
    x: Math.random() * bgCanvas.width,
    y: Math.random() * bgCanvas.height,
    r: Math.random() * 2.2 + 0.8,
    vx: (Math.random() - 0.5) * 0.3,
    vy: -Math.random() * 0.35 - 0.1,
    phase: Math.random() * Math.PI * 2
  });
}

function drawBgParticles() {
  bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
  for (let i = 0; i < fireflies.length; i++) {
    let f = fireflies[i];
    f.x += f.vx; f.y += f.vy; f.phase += 0.03;
    if (f.y < -10) f.y = bgCanvas.height + 10;
    if (f.x < -10) f.x = bgCanvas.width + 10;
    if (f.x > bgCanvas.width + 10) f.x = -10;
    let a = (Math.sin(f.phase) + 1) * 0.35 + 0.12;
    bgCtx.beginPath();
    bgCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    bgCtx.fillStyle = 'rgba(255, 228, 132, ' + a + ')';
    bgCtx.fill();
  }
  requestAnimationFrame(drawBgParticles);
}
drawBgParticles();

// 治愈系八音盒循环背景音乐 (Web Audio API)
let muted = false;
let bgmTimer = null;
const AudioCtx = window.AudioContext || window.webkitAudioContext;
const actx = AudioCtx ? new AudioCtx() : null;

document.getElementById('muteBtn').onclick = function() {
  muted = !muted;
  this.textContent = muted ? '🔇' : '🔊';
};

function tone(freq, type, dur, vol) {
  if (muted || !actx) return;
  if (actx.state === 'suspended') actx.resume();
  const o = actx.createOscillator();
  const g = actx.createGain();
  o.type = type || 'sine';
  o.frequency.setValueAtTime(freq, actx.currentTime);
  g.gain.setValueAtTime(vol || 0.08, actx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0008, actx.currentTime + (dur || 0.7));
  o.connect(g); g.connect(actx.destination);
  o.start(); o.stop(actx.currentTime + (dur || 0.7));
}

function startHealingBGM() {
  if (bgmTimer) return;
  // 治愈五声音阶八音盒旋律序列
  const melody = new Array(
    523.25, 659.25, 783.99, 659.25,
    587.33, 783.99, 880.00, 783.99,
    659.25, 523.25, 587.33, 659.25,
    523.25, 392.00, 440.00, 523.25
  );
  let step = 0;
  bgmTimer = setInterval(function() {
    if (!muted) {
      tone(melody.at(step % melody.length), 'sine', 0.85, 0.045);
      if (step % 4 === 0) {
        tone(melody.at(step % melody.length) * 0.5, 'sine', 1.2, 0.03);
      }
    }
    step++;
  }, 520);
}

// ================= 2. 地图关卡数据结构与图鉴配置 =================
// 地图图块定义：0=草地空地, 1=治愈魔法松树(碰撞), 2=发光溪水(碰撞), 3=木桥通道, 4=传送门/终点树屋
const MAPS = new Array(
  {
    name: '第一幕 · 萤火虫林间营地',
    hint: '靠近【咩咩咩】或拾取星星，向右走过木桥前往烘焙庭院！',
    bg: new Array('#0e292d', '#184240', '#23594f'),
    playerStart: { x: 75, y: 180 },
    grid: new Array(
      new Array(1,1,1,1,1,1,1,1,1,1,1,1,1,1),
      new Array(1,0,0,0,0,1,0,0,0,0,2,2,0,1),
      new Array(1,0,0,0,0,0,0,0,0,0,2,2,0,1),
      new Array(1,0,0,0,0,0,0,1,0,0,3,3,0,4),
      new Array(1,0,0,1,0,0,0,0,0,0,3,3,0,4),
      new Array(1,0,0,0,0,0,0,0,0,0,2,2,0,1),
      new Array(1,0,0,0,1,0,0,0,0,0,2,2,0,1),
      new Array(1,1,1,1,1,1,1,1,1,1,1,1,1,1)
    ),
    npcs: new Array(
      { id: 'meimei', x: 175, y: 150, icon: '🐑', name: '咩咩咩', text: '欢迎来到星光森林，Cara！沿途收集发光的星光碎片，穿过东边的木桥就能到达烘焙庭院啦~' },
      { id: 'deer', x: 295, y: 235, icon: '🦌', name: '小白鹿', text: '森林里的树和溪水都有结界保护，绕开它们走木桥就可以过去哦！' }
    ),
    stars: new Array(
      { x: 145, y: 245, got: false },
      { x: 265, y: 105, got: false },
      { x: 455, y: 105, got: false }
    ),
    clouds: new Array()
  },
  {
    name: '第二幕 · 肉桂松鼠烘焙庭院',
    hint: '收集庭院里的 4 颗星光糖霜（避开打瞌睡乌云），前往右下角传送阵！',
    bg: new Array('#241b35', '#3d2c54', '#5c416e'),
    playerStart: { x: 65, y: 150 },
    grid: new Array(
      new Array(1,1,1,1,1,1,1,1,1,1,1,1,1,1),
      new Array(1,0,0,0,1,0,0,0,0,1,0,0,0,1),
      new Array(1,0,0,0,0,0,0,0,0,0,0,0,0,1),
      new Array(1,0,0,0,0,1,0,0,0,0,0,0,0,1),
      new Array(1,0,0,0,0,0,0,0,1,0,0,0,0,1),
      new Array(1,0,1,0,0,0,0,0,0,0,0,0,0,4),
      new Array(1,0,0,0,0,0,0,0,0,0,0,0,0,4),
      new Array(1,1,1,1,1,1,1,1,1,1,1,1,1,1)
    ),
    npcs: new Array(
      { id: 'squirrel', x: 155, y: 115, icon: '🐿️', name: '肉桂松鼠', text: 'Cara 来得正好！帮我把庭院里的星光糖霜都拾起来，就可以去山顶树屋开派对啦！' },
      { id: 'owl', x: 350, y: 225, icon: '🦉', name: '猫头鹰乐师', text: '小心飘来飘去的打瞌睡乌云，碰到会掉一点点元气值哦~' }
    ),
    stars: new Array(
      { x: 225, y: 95, got: false },
      { x: 310, y: 150, got: false },
      { x: 435, y: 105, got: false },
      { x: 220, y: 245, got: false }
    ),
    clouds: new Array(
      { x: 260, y: 120, vx: 0, vy: 1.3, min: 70, max: 250 },
      { x: 395, y: 230, vx: 0, vy: -1.4, min: 70, max: 250 }
    )
  },
  {
    name: '第三幕 · 山顶极光星光树屋',
    hint: '点亮最后 3 颗星灯，走进中央的星光树屋与大家会合吧！',
    bg: new Array('#1d2440', '#383f6b', '#69588a'),
    playerStart: { x: 75, y: 165 },
    grid: new Array(
      new Array(1,1,1,1,1,1,1,1,1,1,1,1,1,1),
      new Array(1,0,0,0,0,0,0,0,0,0,0,0,0,1),
      new Array(1,0,0,1,0,0,0,0,0,1,0,0,0,1),
      new Array(1,0,0,0,0,0,0,0,0,0,0,4,4,1),
      new Array(1,0,0,0,0,0,0,0,0,0,0,4,4,1),
      new Array(1,0,0,1,0,0,0,0,0,1,0,0,0,1),
      new Array(1,0,0,0,0,0,0,0,0,0,0,0,0,1),
      new Array(1,1,1,1,1,1,1,1,1,1,1,1,1,1)
    ),
    npcs: new Array(
      { id: 'fox', x: 235, y: 165, icon: '🦊', name: '占卜小狐狸', text: '极光已经为你点亮啦！集齐所有星星后，直接走进前方的星光树屋吧！' }
    ),
    stars: new Array(
      { x: 185, y: 95, got: false },
      { x: 185, y: 240, got: false },
      { x: 345, y: 165, got: false }
    ),
    clouds: new Array()
  }
);

const CREATURES = new Array(
  { id: 'meimei', icon: '🐑', name: '向导 咩咩咩', desc: '星光森林的暖心向导，永远备着热腾腾的桂花茶。' },
  { id: 'deer', icon: '🦌', name: '引路小白鹿', desc: '森林结界的守护者，只对温柔善良的旅人点头。' },
  { id: 'squirrel', icon: '🐿️', name: '肉桂松鼠烘焙师', desc: '擅长用星光糖霜烤制让人瞬间元气满满的舒芙蕾。' },
  { id: 'fox', icon: '🦊', name: '星象占卜小狐狸', desc: '山顶树屋的守望者，能召唤最绚烂的极光。' }
);

let G = {
  hp: 100,
  stars: 0,
  mapIdx: 0,
  dex: new Array(),
  items: new Array(),
  dialogText: '使用方向键 / WASD 或下方虚拟按键移动 Cara！',
  dialogSpeaker: '✨ 冒险提示',
  finished: false
};

// 治愈小角色 Cara 的物理与动画状态
let player = {
  x: 75, y: 180,
  r: 13,
  speed: 2.6,
  dir: 'right',
  walkTick: 0,
  trail: new Array(),
  invuln: 0
};

let keys = {};
window.addEventListener('keydown', function(e) { keys[e.key.toLowerCase()] = true; });
window.addEventListener('keyup', function(e) { keys[e.key.toLowerCase()] = false; });

const stage = document.getElementById('stage');
const hud = document.getElementById('hud');

function el(tag, cls, txt) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (txt !== undefined) n.textContent = txt;
  return n;
}

function toast(msg) {
  const t = el('div', 'toast', msg);
  document.body.appendChild(t);
  setTimeout(function() { t.remove(); }, 1800);
}

function syncHUD() {
  document.getElementById('hpVal').textContent = G.hp;
  document.getElementById('luckVal').textContent = G.stars + ' 颗';
  document.getElementById('dexVal').textContent = G.dex.length + '/4';
  const bag = document.getElementById('bagRow');
  bag.innerHTML = '';
  const hintSpan = el('span', '', '🎵 治愈八音盒 BGM 播放中 · 收集全图 10 颗星光通关');
  hintSpan.style.fontSize = '12px';
  hintSpan.style.color = '#d8f3dc';
  bag.appendChild(hintSpan);
}

// 图鉴弹窗
document.getElementById('openDexBtn').onclick = function() {
  const grid = document.getElementById('dexGrid');
  grid.innerHTML = '';
  CREATURES.forEach(function(c) {
    const ok = G.dex.indexOf(c.id) !== -1;
    const cell = el('div', ok ? 'dex-cell unlocked' : 'dex-cell');
    cell.appendChild(el('div', '', ok ? c.icon : '❓')).style.fontSize = '28px';
    cell.appendChild(el('div', '', ok ? c.name : '未结识的伙伴')).style.fontWeight = '700';
    const d = el('div', '', ok ? c.desc : '在地图中走到它身边即可结识！');
    d.style.fontSize = '11.5px'; d.style.opacity = '0.8'; d.style.marginTop = '4px';
    cell.appendChild(d);
    grid.appendChild(cell);
  });
  document.getElementById('dexModal').style.display = 'flex';
};
document.getElementById('closeDexBtn').onclick = function() {
  document.getElementById('dexModal').style.display = 'none';
};

// ================= 3. 开始封面与实景地图渲染引擎 =================
function renderIntro() {
  hud.style.display = 'none';
  stage.innerHTML = '';
  const tr = el('div', 'tag-row');
  tr.appendChild(el('span', 'tag', '🎮 2D 治愈角色自由探索冒险'));
  tr.appendChild(el('span', 'npc-badge', '主角：Cara · 向导：咩咩咩'));
  stage.appendChild(tr);

  stage.appendChild(el('div', 'art-box', '👧🦌🌲🏡✨'));
  stage.appendChild(el('h1', '', 'Cara 的星光森林漫步物语'));

  const box = el('div', 'dialogue');
  box.appendChild(el('div', 'speaker', '🌿 玩法说明'));
  box.appendChild(el('div', '',
    '在这片会呼吸的星光森林里，你可以亲自操控可爱的 Q 版 Cara 自由走动：\n' +
    '• 电脑端：按键盘【W A S D】或【上下左右方向键】移动\n' +
    '• 手机端：按住屏幕下方的【虚拟方向按钮】走动\n' +
    '• 走近森林小伙伴自动触发暖心对话，绕开树木与溪水，集齐全部 10 颗星光抵达山顶树屋！'
  ));
  stage.appendChild(box);

  const btn = el('button', 'btn btn-main', '🌟 启动音乐，进入星光森林');
  btn.onclick = startWorld;
  stage.appendChild(btn);
}

let gameLoopId = null;
let worldCanvas = null;
let wctx = null;
let dialogSpeakerEl = null;
let dialogTextEl = null;
let mapTitleEl = null;

function startWorld() {
  startHealingBGM();
  tone(523.25, 'sine', 0.4);
  G = {
    hp: 100, stars: 0, mapIdx: 0,
    dex: new Array(), items: new Array(),
    dialogSpeaker: '🐑 向导 咩咩咩',
    dialogText: '哈喽 Cara！走过来和我打个招呼，然后去收集林间的星光吧~',
    finished: false
  };
  // 重置所有地图星星状态
  MAPS.forEach(function(m) {
    m.stars.forEach(function(s) { s.got = false; });
  });

  hud.style.display = 'flex';
  syncHUD();
  buildWorldUI();
  loadMap(0);
}

function buildWorldUI() {
  stage.innerHTML = '';
  const tr = el('div', 'tag-row');
  mapTitleEl = el('span', 'tag', MAPS.at(0).name);
  tr.appendChild(mapTitleEl);
  tr.appendChild(el('span', 'npc-badge', 'WASD / 方向键移动'));
  stage.appendChild(tr);

worldCanvas = el('canvas', '');
worldCanvas.width = 532;
worldCanvas.height = 304;
worldCanvas.style.width = '100%';
worldCanvas.style.height = 'auto';
worldCanvas.style.borderRadius = '16px';
worldCanvas.style.border = '1px solid rgba(255,255,255,0.22)';
worldCanvas.style.background = '#133330';
worldCanvas.style.display = 'block';
worldCanvas.style.marginBottom = '10px';
wctx = worldCanvas.getContext('2d');
stage.appendChild(worldCanvas);
// 实时对话气泡栏
const dBox = el('div', 'dialogue');
dBox.style.marginBottom = '10px';
dBox.style.padding = '10px 12px';
dialogSpeakerEl = el('div', 'speaker', G.dialogSpeaker);
dialogTextEl = el('div', '', G.dialogText);
dialogTextEl.style.fontSize = '13.5px';
dBox.appendChild(dialogSpeakerEl);
dBox.appendChild(dialogTextEl);
stage.appendChild(dBox);
// 手机与鼠标通用虚拟方向控制器
const padWrap = el('div', '');
padWrap.style.display = 'grid';
padWrap.style.gridTemplateColumns = 'repeat(3, 56px)';
padWrap.style.gap = '6px';
padWrap.style.justifyContent = 'center';
function makeDirBtn(label, keyName) {
const b = el('button', 'btn', label);
b.style.padding = '10px 0';
b.style.justifyContent = 'center';
b.style.fontWeight = '700';
b.onpointerdown = function(e) { e.preventDefault(); keys[keyName] = true; };
b.onpointerup = function(e) { e.preventDefault(); keys[keyName] = false; };
b.onpointerleave = function() { keys[keyName] = false; };
return b;
}
padWrap.appendChild(el('div', ''));
padWrap.appendChild(makeDirBtn('▲', 'arrowup'));
padWrap.appendChild(el('div', ''));
padWrap.appendChild(makeDirBtn('◀', 'arrowleft'));
padWrap.appendChild(makeDirBtn('▼', 'arrowdown'));
padWrap.appendChild(makeDirBtn('▶', 'arrowright'));
stage.appendChild(padWrap);
cancelAnimationFrame(gameLoopId);
gameLoopId = requestAnimationFrame(worldTick);
}
function loadMap(idx) {
G.mapIdx = idx;
const m = MAPS.at(idx);
document.documentElement.style.setProperty('--bg1', m.bg.at(0));
document.documentElement.style.setProperty('--bg2', m.bg.at(1));
document.documentElement.style.setProperty('--bg3', m.bg.at(2));
if (mapTitleEl) mapTitleEl.textContent = m.name;
player.x = m.playerStart.x;
player.y = m.playerStart.y;
player.trail = new Array();
setDialog('🗺️ 抵达新区域', m.hint);
}
function setDialog(speaker, text) {
if (G.dialogText === text) return;
G.dialogSpeaker = speaker;
G.dialogText = text;
if (dialogSpeakerEl) dialogSpeakerEl.textContent = speaker;
if (dialogTextEl) dialogTextEl.textContent = text;
}
// 网格碰撞检测（38x38 像素一格，14列 x 8行 = 532 x 304）
const TILE = 38;
function isBlocked(nx, ny) {
const m = MAPS.at(G.mapIdx);
const r = player.r - 3;
const checkPts = new Array(
{ x: nx - r, y: ny - r },
{ x: nx + r, y: ny - r },
{ x: nx - r, y: ny + r },
{ x: nx + r, y: ny + r }
);
for (let i = 0; i < checkPts.length; i++) {
const col = Math.floor(checkPts.at(i).x / TILE);
const row = Math.floor(checkPts.at(i).y / TILE);
if (row < 0 || row >= 8 || col < 0 || col >= 14) return true;
const cell = m.grid.at(row).at(col);
if (cell === 1 || cell === 2) return true; // 树和溪水不可穿过
}
return false;
}
function worldTick() {
if (G.finished) return;
const m = MAPS.at(G.mapIdx);
// 1. 角色移动与真实碰撞检测
let dx = 0;
let dy = 0;
if (keys['w'] || keys['arrowup']) { dy -= player.speed; }
if (keys['s'] || keys['arrowdown']) { dy += player.speed; }
if (keys['a'] || keys['arrowleft']) { dx -= player.speed; player.dir = 'left'; }
if (keys['d'] || keys['arrowright']) { dx += player.speed; player.dir = 'right'; }
if (dx !== 0 && dy !== 0) {
dx *= 0.707;
dy *= 0.707;
}
let moved = false;
if (dx !== 0 && !isBlocked(player.x + dx, player.y)) {
player.x += dx;
moved = true;
}
if (dy !== 0 && !isBlocked(player.x, player.y + dy)) {
player.y += dy;
moved = true;
}
if (moved) {
player.walkTick += 0.22;
if (Math.random() < 0.35) {
player.trail.push({ x: player.x, y: player.y + 10, life: 1 });
}
} else {
player.walkTick = 0;
}
if (player.invuln > 0) player.invuln--;
// 2. 乌云巡逻与碰撞扣血
m.clouds.forEach(function(cl) {
cl.y += cl.vy;
if (cl.y < cl.min || cl.y > cl.max) cl.vy *= -1;
if (Math.hypot(player.x - cl.x, player.y - cl.y) < 24 && player.invuln === 0) {
player.invuln = 55;
G.hp = Math.max(10, G.hp - 10);
syncHUD();
tone(196, 'triangle', 0.3, 0.12);
toast('☁️ 撞到打瞌睡乌云，元气 -10！');
}
});
// 3. 拾取星光碎片
m.stars.forEach(function(st) {
if (!st.got && Math.hypot(player.x - st.x, player.y - st.y) < 24) {
st.got = true;
G.stars++;
G.hp = Math.min(120, G.hp + 5);
syncHUD();
tone(783.99, 'sine', 0.35, 0.12);
toast('✨ 收集到星光碎片！（总计 ' + G.stars + ' / 10 颗）');
}
});
// 4. 靠近 NPC 触发对话与图鉴解锁
m.npcs.forEach(function(npc) {
if (Math.hypot(player.x - npc.x, player.y - npc.y) < 34) {
setDialog(npc.icon + ' ' + npc.name, npc.text);
if (G.dex.indexOf(npc.id) === -1) {
G.dex.push(npc.id);
syncHUD();
toast('📖 结识新伙伴：' + npc.icon + ' ' + npc.name);
}
}
});
// 5. 检测传送门与最终树屋通关
const pCol = Math.floor(player.x / TILE);
const pRow = Math.floor(player.y / TILE);
if (m.grid.at(pRow) && m.grid.at(pRow).at(pCol) === 4) {
if (G.mapIdx < MAPS.length - 1) {
tone(659.25, 'sine', 0.4, 0.12);
toast('🌈 穿过魔法光门，前往下一片森林！');
loadMap(G.mapIdx + 1);
} else {
renderEndingScreen();
return;
}
}
// 6. 绘制地图、NPC 与治愈小主角 Cara
renderWorldCanvas(m);
gameLoopId = requestAnimationFrame(worldTick);
}
function renderWorldCanvas(m) {
wctx.clearRect(0, 0, 532, 304);
// 绘制地形网格
for (let r = 0; r < 8; r++) {
for (let c = 0; c < 14; c++) {
const cell = m.grid.at(r).at(c);
const x = c * TILE;
const y = r * TILE;
// 柔和草地底纹
wctx.fillStyle = (r + c) % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.06)';
wctx.fillRect(x, y, TILE, TILE);
if (cell === 1) {
// 治愈Q版魔法松树
wctx.font = '26px sans-serif';
wctx.textAlign = 'center';
wctx.textBaseline = 'middle';
wctx.fillText('🌲', x + TILE / 2, y + TILE / 2);
} else if (cell === 2) {
// 发光荧光溪水
wctx.fillStyle = 'rgba(114, 239, 221, 0.28)';
wctx.fillRect(x, y, TILE, TILE);
} else if (cell === 3) {
// 温暖木桥
wctx.fillStyle = '#a47148';
wctx.fillRect(x, y + 4, TILE, TILE - 8);
} else if (cell === 4) {
// 传送光门或终章树屋
wctx.font = '28px sans-serif';
wctx.textAlign = 'center';
wctx.textBaseline = 'middle';
wctx.fillText(G.mapIdx === 2 ? '🏡' : '🌀', x + TILE / 2, y + TILE / 2);
}
}
}
// 绘制脚印星尘拖尾
for (let i = player.trail.length - 1; i >= 0; i--) {
let tr = player.trail.at(i);
tr.life -= 0.03;
if (tr.life <= 0) { player.trail.splice(i, 1); continue; }
wctx.beginPath();
wctx.arc(tr.x, tr.y, 3 * tr.life, 0, Math.PI * 2);
wctx.fillStyle = 'rgba(255, 209, 102, ' + (tr.life * 0.7) + ')';
wctx.fill();
}
// 绘制可收集的星光碎片
const pulse = Math.sin(Date.now() * 0.006) * 3;
m.stars.forEach(function(st) {
if (st.got) return;
wctx.font = '22px sans-serif';
wctx.textAlign = 'center';
wctx.textBaseline = 'middle';
wctx.fillText('⭐', st.x, st.y + pulse);
});
// 绘制 NPC 小伙伴
m.npcs.forEach(function(npc) {
wctx.font = '26px sans-serif';
wctx.textAlign = 'center';
wctx.textBaseline = 'middle';
wctx.fillText(npc.icon, npc.x, npc.y);
wctx.font = '10px sans-serif';
wctx.fillStyle = '#ffd166';
wctx.fillText(npc.name, npc.x, npc.y - 19);
});
// 绘制巡逻乌云
m.clouds.forEach(function(cl) {
wctx.font = '26px sans-serif';
wctx.textAlign = 'center';
wctx.textBaseline = 'middle';
wctx.fillText('☁️', cl.x, cl.y);
});
// 绘制主角：治愈系 Q 版小鹿角少女 Cara（走路 Q 弹上下晃动）
const bounce = Math.abs(Math.sin(player.walkTick)) * 4;
wctx.save();
if (player.invuln > 0 && Math.floor(player.invuln / 5) % 2 === 0) {
wctx.globalAlpha = 0.45;
}
// 脚底小影子
wctx.beginPath();
wctx.ellipse(player.x, player.y + 13, 10, 4, 0, 0, Math.PI * 2);
wctx.fillStyle = 'rgba(0,0,0,0.35)';
wctx.fill();
// 小角色身体与头饰
wctx.font = '28px sans-serif';
wctx.textAlign = 'center';
wctx.textBaseline = 'middle';
wctx.fillText('👧', player.x, player.y - bounce);
// 头顶名牌
wctx.font = 'bold 11px sans-serif';
wctx.fillStyle = '#80ed99';
wctx.fillText('Cara', player.x, player.y - 21 - bounce);
wctx.restore();
}
// ================= 4. 终章树屋极光派对结算 =================
function renderEndingScreen() {
G.finished = true;
cancelAnimationFrame(gameLoopId);
tone(523.25, 'sine', 0.6, 0.1);
setTimeout(function() { tone(659.25, 'sine', 0.6, 0.1); }, 140);
setTimeout(function() { tone(783.99, 'sine', 0.8, 0.1); }, 280);
stage.innerHTML = '';
const tr = el('div', 'tag-row');
tr.appendChild(el('span', 'tag', '🎆 终章 · 山顶星光树屋极光派对'));
tr.appendChild(el('span', 'npc-badge', '收集星光：' + G.stars + ' / 10 颗'));
stage.appendChild(tr);
stage.appendChild(el('div', 'art-box', '🏡🌌🎂👧🐑🦌🐿️🦊'));
stage.appendChild(el('h2', '', '欢迎抵达极光树屋，Cara！'));
const box = el('div', 'dialogue');
box.appendChild(el('div', 'speaker', '🐑 咩咩咩 & 森林全体小伙伴'));
box.appendChild(el('div', '',
'Cara 穿过三片奇幻林地，终于推开了山顶星光树屋的大门！\n' +
'松鼠端出了刚烤好的星光舒芙蕾，小狐狸在窗外点亮了绚烂的极光，大家围在一起为你唱起了治愈的八音盒歌谣：\n\n' +
'「愿现实世界里的 Cara，也像今晚在星光森林里一样，自由自在、永远元气满满、被温柔与好运包围 ✨」'
));
stage.appendChild(box);
const card = el('div', 'mg-panel');
card.style.borderColor = '#ffd166';
const title = el('div', '', G.stars >= 10 ? '👑 完美全收集：星光森林大冒险家' : '🌟 通关纪念：星光森林温柔旅人');
title.style.fontSize = '18px'; title.style.fontWeight = '700'; title.style.color = '#ffd166';
const info = el('div', '', '最终元气：' + G.hp + '   |   收集星光：' + G.stars + ' / 10 颗   |   结识伙伴：' + G.dex.length + ' / 4 位');
info.style.fontSize = '13px'; info.style.marginTop = '8px'; info.style.color = '#7ae582';
card.appendChild(title);
card.appendChild(info);
stage.appendChild(card);
const btn = el('button', 'btn btn-main', '🔄 再漫步一次星光森林');
btn.onclick = startWorld;
stage.appendChild(btn);
}
renderIntro();
