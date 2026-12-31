// ================= 1. 多层极光与点击星尘烟花 Canvas 背景 =================
const bgCanvas = document.getElementById('bgCanvas');
const bgCtx = bgCanvas.getContext('2d');
let fireflies = [];
let bursts = [];

function resizeBg() {
  bgCanvas.width = window.innerWidth;
  bgCanvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeBg);
resizeBg();

for (let i = 0; i < 55; i++) {
  fireflies.push({
    x: Math.random() * bgCanvas.width,
    y: Math.random() * bgCanvas.height,
    r: Math.random() * 2.5 + 0.8,
    vx: (Math.random() - 0.5) * 0.35,
    vy: -Math.random() * 0.45 - 0.1,
    phase: Math.random() * Math.PI * 2,
    hue: Math.random() > 0.3 ? '255, 225, 130' : '122, 229, 130'
  });
}

window.addEventListener('pointerdown', function(e) {
  for (let i = 0; i < 12; i++) {
    let ang = (Math.PI * 2 / 12) * i;
    let spd = Math.random() * 2.5 + 1;
    bursts.push({
      x: e.clientX, y: e.clientY,
      vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
      life: 1
    });
  }
});

function drawBg() {
  bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);

  // 底部柔和剪影山丘层次
  bgCtx.fillStyle = 'rgba(7, 19, 24, 0.42)';
  bgCtx.beginPath();
  bgCtx.moveTo(0, bgCanvas.height);
  for (let x = 0; x <= bgCanvas.width; x += 40) {
    let y = bgCanvas.height - 65 - Math.sin(x * 0.004) * 28 - Math.cos(x * 0.009) * 16;
    bgCtx.lineTo(x, y);
  }
  bgCtx.lineTo(bgCanvas.width, bgCanvas.height);
  bgCtx.fill();

  // 萤火虫粒子
  for (let i = 0; i < fireflies.length; i++) {
    let f = fireflies[i];
    f.x += f.vx; f.y += f.vy; f.phase += 0.03;
    if (f.y < -10) f.y = bgCanvas.height + 10;
    if (f.x < -10) f.x = bgCanvas.width + 10;
    if (f.x > bgCanvas.width + 10) f.x = -10;
    let a = (Math.sin(f.phase) + 1) * 0.38 + 0.15;
    bgCtx.beginPath();
    bgCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    bgCtx.fillStyle = 'rgba(' + f.hue + ',' + a + ')';
    bgCtx.fill();
  }

  // 点击星尘烟花
  for (let i = bursts.length - 1; i >= 0; i--) {
    let b = bursts[i];
    b.x += b.vx; b.y += b.vy; b.life -= 0.035;
    if (b.life <= 0) { bursts.splice(i, 1); continue; }
    bgCtx.beginPath();
    bgCtx.arc(b.x, b.y, 2.2 * b.life, 0, Math.PI * 2);
    bgCtx.fillStyle = 'rgba(255, 209, 102, ' + b.life + ')';
    bgCtx.fill();
  }
  requestAnimationFrame(drawBg);
}
drawBg();

// ================= 2. 治愈钢琴与风铃合成音效 =================
let muted = false;
const AudioCtx = window.AudioContext || window.webkitAudioContext;
const actx = AudioCtx ? new AudioCtx() : null;

document.getElementById('muteBtn').onclick = function() {
  muted = !muted;
  this.textContent = muted ? '🔇' : '🔊';
};

function tone(freq, type, dur) {
  if (muted || !actx) return;
  if (actx.state === 'suspended') actx.resume();
  const o = actx.createOscillator();
  const g = actx.createGain();
  o.type = type || 'sine';
  o.frequency.setValueAtTime(freq || 523.25, actx.currentTime);
  g.gain.setValueAtTime(0.13, actx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + (dur || 0.45));
  o.connect(g); g.connect(actx.destination);
  o.start(); o.stop(actx.currentTime + (dur || 0.45));
}

function chord(freqs) {
  freqs.forEach(function(f, idx) {
    setTimeout(function() { tone(f, 'sine', 0.6); }, idx * 110);
  });
}

// ================= 3. 游戏状态、背包与图鉴系统 =================
const CREATURES = [
  { id: 'deer', icon: '🦌', name: '引路小白鹿', desc: '背着星光邮差包的森林使者，只对温柔的人现身。' },
  { id: 'squirrel', icon: '🐿️', name: '肉桂松鼠烘焙师', desc: '擅长用晨露和桂花烤出能让人瞬间开心的小点心。' },
  { id: 'owl', icon: '🦉', name: '月光旋律猫头鹰', desc: '守护着迷雾溪谷的古老乐师，喜欢听合拍的琴声。' },
  { id: 'fox', icon: '🦊', name: '星象占卜小狐狸', desc: '尾巴尖闪着极光，能看穿夜空星座背后的秘密。' }
];

let G = {
  hp: 100,
  luck: 50,
  items: [],
  dex: [],
  visited: {},
  logs: []
};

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

function setBg(c1, c2, c3) {
  document.documentElement.style.setProperty('--bg1', c1);
  document.documentElement.style.setProperty('--bg2', c2);
  document.documentElement.style.setProperty('--bg3', c3);
}

function unlockDex(id) {
  if (G.dex.indexOf(id) === -1) {
    G.dex.push(id);
    const c = CREATURES.find(function(x) { return x.id === id; });
    toast('📖 图鉴解锁：' + c.icon + ' ' + c.name);
    chord([523.25, 659.25, 783.99]);
    syncHUD();
  }
}

function addItem(item) {
  G.items.push(item);
  toast('🎒 获得道具：' + item.icon + ' ' + item.name);
  tone(783.99, 'sine', 0.45);
  syncHUD();
}

function stat(dhp, dluck, msg) {
  G.hp = Math.max(10, Math.min(130, G.hp + dhp));
  G.luck = Math.max(0, G.luck + dluck);
  if (msg) toast(msg);
  if (dhp < 0) {
    stage.classList.remove('shake');
    void stage.offsetWidth;
    stage.classList.add('shake');
    tone(196, 'triangle', 0.35);
  } else if (dhp > 0 || dluck > 0) {
    tone(659.25, 'sine', 0.35);
  }
  syncHUD();
}

function syncHUD() {
  document.getElementById('hpVal').textContent = G.hp;
  document.getElementById('luckVal').textContent = G.luck;
  document.getElementById('dexVal').textContent = G.dex.length + '/4';
  const bag = document.getElementById('bagRow');
  bag.innerHTML = '';
  if (G.items.length === 0) {
    const empty = el('span', '', '🎒 行囊空空（探索林间可收集道具）');
    empty.style.fontSize = '12px'; empty.style.opacity = '0.6';
    bag.appendChild(empty);
  } else {
    G.items.forEach(function(it, i) {
      const b = el('span', 'bag-item', it.icon + ' ' + it.name);
      b.onclick = function() {
        if (it.usable) {
          G.items.splice(i, 1);
          stat(it.heal || 25, it.luck || 5, '使用了 ' + it.name + '，元气恢复！');
        } else {
          toast(it.icon + ' ' + it.name + '：' + it.desc);
        }
      };
      bag.appendChild(b);
    });
  }
}

// 图鉴弹窗交互
document.getElementById('openDexBtn').onclick = function() {
  const grid = document.getElementById('dexGrid');
  grid.innerHTML = '';
  CREATURES.forEach(function(c) {
    const ok = G.dex.indexOf(c.id) !== -1;
    const cell = el('div', ok ? 'dex-cell unlocked' : 'dex-cell');
    cell.appendChild(el('div', '', ok ? c.icon : '❓')).style.fontSize = '28px';
    cell.appendChild(el('div', '', ok ? c.name : '未结识的生灵')).style.fontWeight = '700';
    const d = el('div', '', ok ? c.desc : '继续在森林探索即可遇见它');
    d.style.fontSize = '11.5px'; d.style.opacity = '0.8'; d.style.marginTop = '4px';
    cell.appendChild(d);
    grid.appendChild(cell);
  });
  document.getElementById('dexModal').style.display = 'flex';
};
document.getElementById('closeDexBtn').onclick = function() {
  document.getElementById('dexModal').style.display = 'none';
};

function makeBtn(text, badge, fn, primary) {
  const b = el('button', primary ? 'btn btn-main' : 'btn');
  if (primary) {
    b.textContent = text;
  } else {
    b.appendChild(el('span', '', text));
    if (badge) b.appendChild(el('span', 'badge', badge));
  }
  b.onclick = fn;
  return b;
}

function makeDialogue(speaker, text) {
  const box = el('div', 'dialogue');
  if (speaker) box.appendChild(el('div', 'speaker', speaker));
  box.appendChild(el('div', '', text));
  return box;
}

// ================= 4. 六幕完整剧情 + 3 款真·互动小游戏 =================
function renderTitle() {
  hud.style.display = 'none';
  setBg('#0b1d26', '#163840', '#245550');
  stage.innerHTML = '';
  const tr = el('div', 'tag-row');
  tr.appendChild(el('span', 'tag', '✨ 治愈系多分支互动奇幻 RPG'));
  tr.appendChild(el('span', 'npc-badge', '主角：Cara · 向导：咩咩咩'));
  stage.appendChild(tr);

  stage.appendChild(el('div', 'art-box', '🦌🌲🏡✨'));
  stage.appendChild(el('h1', '', 'Cara 的星光森林奇幻物语 2.0'));
  stage.appendChild(makeDialogue('💌 来自森林深处的信笺',
    '黄昏降临时，一只背着邮差包的小白鹿轻轻叩响了窗户。\n信封里飘出一缕桂花与青草的香气：\n\n「今晚星光森林将举办一年一度的极光茶话会！向导 咩咩咩 已经在林间营地准备好了热茶，但要抵达山顶树屋，需要 Cara 亲自收集三枚森林星徽——准备好开启这场温柔大冒险了吗？」'
  ));
  const c = el('div', 'choices');
  c.appendChild(makeBtn('🌟 推开木门，踏入星光森林', '', startNewGame, true));
  stage.appendChild(c);
}

function startNewGame() {
  G = { hp: 100, luck: 50, items: [], dex: [], visited: {}, logs: [] };
  hud.style.display = 'flex';
  unlockDex('deer');
  syncHUD();
  renderHub();
}

// 自由探索枢纽地图（可自选顺序探索 3 个区域，集齐星徽解锁终章）
function renderHub() {
  setBg('#102a33', '#1c464d', '#2b6763');
  const doneCount = Object.keys(G.visited).length;
  stage.innerHTML = '';

  const tr = el('div', 'tag-row');
  tr.appendChild(el('span', 'tag', '🗺️ 森林自由探索枢纽'));
  tr.appendChild(el('span', 'npc-badge', '已收集星徽：' + doneCount + ' / 3'));
  stage.appendChild(tr);

  stage.appendChild(el('div', 'art-box', doneCount === 3 ? '🌈🏰✨' : '🧭🏮🌿'));
  stage.appendChild(el('h2', '', doneCount === 3 ? '三枚星徽已集齐！树屋大门正在发光' : '咩咩咩的林间篝火营地'));

  const msg = doneCount === 0
    ? '咩咩咩 递给你一盏暖黄色的小提灯：「森林里有三个充满魔法的角落，Cara 可以按自己喜欢的顺序去探索，集齐三枚星徽就能开启山顶树屋的极光派对！」'
    : doneCount < 3
    ? '营地的篝火噼啪作响，咩咩咩 笑着给你添了杯热果茶：「太棒啦！我们已经拿到 ' + doneCount + ' 枚星徽，接下来想去哪边看看？」'
    : '三枚星徽在 Cara 手心连成一道璀璨的星轨，通往山顶星光树屋的彩虹阶梯缓缓降落！';

  stage.appendChild(makeDialogue('🐑 向导 咩咩咩', msg));

  const c = el('div', 'choices');

  if (!G.visited.bakery) {
    c.appendChild(makeBtn('🧁 区域一：松鼠肉桂烘焙屋（小游戏：接住流星许愿瓶）', '获得治愈甜点', renderArea1Catch, false));
  }
  if (!G.visited.valley) {
    c.appendChild(makeBtn('🍄 区域二：迷雾萤火虫溪谷（小游戏：森林蘑菇音符记忆）', '解锁猫头鹰乐师', renderArea2Melody, false));
  }
  if (!G.visited.library) {
    c.appendChild(makeBtn('🔭 区域三：树梢星象占卜台（小游戏：点亮守护星座连线）', '解锁占卜小狐狸', renderArea3Constellation, false));
  }
  if (doneCount === 3) {
    c.appendChild(makeBtn('🎆 登上彩虹阶梯，前往山顶星光树屋（终章）', '', renderFinale, true));
  }
  stage.appendChild(c);
}

// ================= 小游戏 1：接住流星许愿瓶（Canvas 实时物理接物） =================
function renderArea1Catch() {
  setBg('#2b1e34', '#4a2c40', '#734b5e');
  stage.innerHTML = '';
  const tr = el('div', 'tag-row');
  tr.appendChild(el('span', 'tag', '🧁 区域一 · 松鼠烘焙屋'));
tr.appendChild(el('span', 'npc-badge', '互动挑战 1/3'));
stage.appendChild(tr);
stage.appendChild(el('h2', '', '收集制作舒芙蕾的星光糖霜'));
stage.appendChild(makeDialogue('🐿️ 肉桂松鼠烘焙师',
'「哎呀！刚从夜空采下来的星光糖霜瓶洒出来啦！Cara 快帮我端着魔法烘焙篮接住 8 颗金星星（小心别接到灰色的打瞌睡乌云哦）！」'
));
const panel = el('div', 'mg-panel');
const info = el('div', '', '左右滑动屏幕或移动鼠标控制篮子 · 目标：接住 8 颗星星');
info.style.fontSize = '12.5px'; info.style.color = '#ffd166'; info.style.marginBottom = '8px';
const cv = el('canvas', '');
cv.id = 'catchCanvas';
panel.appendChild(info);
panel.appendChild(cv);
stage.appendChild(panel);
setTimeout(function() { startCatchGame(cv, info); }, 50);
}
function startCatchGame(cv, infoEl) {
const c = cv.getContext('2d');
cv.width = cv.offsetWidth || 480;
cv.height = 240;
let basketX = cv.width / 2;
let score = 0;
let drops = [];
let frame = 0;
let running = true;
function moveHandler(clientX) {
const rect = cv.getBoundingClientRect();
basketX = Math.max(30, Math.min(cv.width - 30, clientX - rect.left));
}
cv.addEventListener('mousemove', function(e) { moveHandler(e.clientX); });
cv.addEventListener('touchmove', function(e) {
e.preventDefault();
if (e.touches[0]) moveHandler(e.touches[0].clientX);
}, { passive: false });
function loop() {
if (!running) return;
frame++;
c.clearRect(0, 0, cv.width, cv.height);
if (frame % 28 === 0) {
drops.push({
x: Math.random() * (cv.width - 40) + 20,
y: -15,
vy: Math.random() * 1.8 + 2.2,
bad: Math.random() < 0.25
});
}
// 绘制魔法篮子
c.font = '32px sans-serif';
c.textAlign = 'center';
c.fillText('🧺', basketX, cv.height - 14);
for (let i = drops.length - 1; i >= 0; i--) {
let d = drops[i];
d.y += d.vy;
c.font = '24px sans-serif';
c.fillText(d.bad ? '☁️' : '⭐', d.x, d.y);
if (Math.abs(d.x - basketX) < 34 && Math.abs(d.y - (cv.height - 24)) < 24) {
drops.splice(i, 1);
if (d.bad) {
tone(200, 'triangle', 0.25);
score = Math.max(0, score - 1);
infoEl.textContent = '接到打瞌睡乌云啦！当前星霜：' + score + ' / 8';
} else {
tone(587.33 + score * 40, 'sine', 0.25);
score++;
infoEl.textContent = '✨ 接住星光糖霜！当前进度：' + score + ' / 8';
if (score >= 8) {
running = false;
G.visited.bakery = true;
unlockDex('squirrel');
addItem({ icon: '🧁', name: '星光桂花舒芙蕾', desc: '点击食用恢复 30 点元气', usable: true, heal: 30, luck: 10 });
stat(10, 15, '烘焙大成功！获得第一枚【甜心星徽】！');
setTimeout(renderHub, 1100);
return;
}
}
} else if (d.y > cv.height + 20) {
drops.splice(i, 1);
}
}
requestAnimationFrame(loop);
}
loop();
}
// ================= 小游戏 2：森林蘑菇音符记忆协奏曲 =================
function renderArea2Melody() {
setBg('#102542', '#1b3b6f', '#215273');
stage.innerHTML = '';
const tr = el('div', 'tag-row');
tr.appendChild(el('span', 'tag', '🍄 区域二 · 迷雾萤火虫溪谷'));
tr.appendChild(el('span', 'npc-badge', '互动挑战 2/3'));
stage.appendChild(tr);
stage.appendChild(el('h2', '', '与月光猫头鹰的森林合奏'));
stage.appendChild(makeDialogue('🦉 月光旋律猫头鹰',
'「咕咕~ 想要穿过迷雾溪谷，只需要记住发光蘑菇亮起的顺序，跟着弹奏出两段森林小调就可以啦！仔细看它们闪烁的节奏哦~」'
));
const panel = el('div', 'mg-panel');
const status = el('div', '', '准备聆听第 1 段旋律...');
status.style.fontSize = '13.5px'; status.style.color = '#72efdd';
const grid = el('div', 'pad-grid');
const padData = [
{ icon: '🍄', name: 'Do', freq: 523.25 },
{ icon: '🌸', name: 'Mi', freq: 659.25 },
{ icon: '🍀', name: 'Sol', freq: 783.99 },
{ icon: '🔔', name: 'La', freq: 880.00 }
];
const padEls = [];
let seq = [];
let userIdx = 0;
let round = 1;
let locked = true;
padData.forEach(function(p, idx) {
const cell = el('div', 'music-pad');
cell.appendChild(el('div', '', p.icon));
const lbl = el('div', '', p.name);
lbl.style.fontSize = '12px'; lbl.style.opacity = '0.8';
cell.appendChild(lbl);
cell.onclick = function() {
if (locked) return;
flashPad(idx);
if (idx === seq[userIdx]) {
userIdx++;
if (userIdx === seq.length) {
locked = true;
if (round === 1) {
round = 2;
status.textContent = '✨ 第一段完美合奏！准备聆听第 2 段（4 个音符）...';
setTimeout(function() { playRound(4); }, 1000);
} else {
status.textContent = '🎶 森林竖琴共鸣成功！迷雾散开啦！';
G.visited.valley = true;
unlockDex('owl');
addItem({ icon: '🎵', name: '月光八音盒碎片', desc: '蕴含治愈旋律的纪念物', usable: false });
stat(10, 20, '合奏满分！获得第二枚【旋律星徽】！');
setTimeout(renderHub, 1100);
}
}
} else {
locked = true;
status.textContent = '💫 音符按错了一点点，猫头鹰再为你演示一遍~';
tone(220, 'triangle', 0.3);
setTimeout(function() { playSequence(); }, 1000);
}
};
grid.appendChild(cell);
padEls.push(cell);
});
function flashPad(i) {
padEls[i].classList.add('lit');
tone(padData[i].freq, 'sine', 0.4);
setTimeout(function() { padEls[i].classList.remove('lit'); }, 320);
}
function playSequence() {
locked = true;
userIdx = 0;
seq.forEach(function(padIdx, step) {
setTimeout(function() {
flashPad(padIdx);
if (step === seq.length - 1) {
setTimeout(function() {
locked = false;
status.textContent = '轮到 Cara 啦！请按刚才的顺序点击蘑菇（' + seq.length + ' 个音符）';
}, 420);
}
}, (step + 1) * 620);
});
}
function playRound(len) {
seq = [];
for (let k = 0; k < len; k++) seq.push(Math.floor(Math.random() * 4));
playSequence();
}
panel.appendChild(status);
panel.appendChild(grid);
stage.appendChild(panel);
setTimeout(function() { playRound(3); }, 600);
}
// ================= 小游戏 3：点亮守护星座连线 =================
function renderArea3Constellation() {
setBg('#1f1d36', '#3f3351', '#6b496e');
stage.innerHTML = '';
const tr = el('div', 'tag-row');
tr.appendChild(el('span', 'tag', '🔭 区域三 · 树梢星象占卜台'));
tr.appendChild(el('span', 'npc-badge', '互动挑战 3/3'));
stage.appendChild(tr);
stage.appendChild(el('h2', '', '按星轨序号点亮「守护小鹿座」'));
stage.appendChild(makeDialogue('🦊 星象占卜小狐狸',
'「今晚的极光被云层遮住了一角，只要 Cara 按照从小到大的星光数字顺序（1 → 2 → 3 → 4 → 5 → 6）依次点亮星盘上的六颗主星，就能唤醒极光啦！」'
));
const panel = el('div', 'mg-panel');
const tip = el('div', '', '请按顺序点击数字 1 到 6 的星辰节点');
tip.style.fontSize = '13px'; tip.style.color = '#ffd166';
const grid = el('div', 'star-grid');
let nums = new Array(1, 2, 3, 4, 5, 6);
// 打乱顺序
for (let i = nums.length - 1; i > 0; i--) {
let j = Math.floor(Math.random() * (i + 1));
let tmp = nums[i]; nums[i] = nums[j]; nums[j] = tmp;
}
let expect = 1;
nums.forEach(function(n) {
const node = el('div', 'star-node', '✦ ' + n);
node.onclick = function() {
if (node.classList.contains('active')) return;
if (n === expect) {
node.classList.add('active');
tone(440 + expect * 65, 'sine', 0.35);
expect++;
tip.textContent = expect <= 6 ? '很棒！下一颗请点亮：✦ ' + expect : '🌌 守护星座已全部连成星轨！';
if (expect > 6) {
G.visited.library = true;
unlockDex('fox');
addItem({ icon: '🔮', name: '极光许愿水晶', desc: '凝聚了整片夜空星辉的护身符', usable: false });
stat(15, 25, '星轨点亮成功！获得第三枚【星象星徽】！');
setTimeout(renderHub, 1100);
}
} else {
tone(210, 'triangle', 0.25);
tip.textContent = '哎呀，现在应该先找数字 ✦ ' + expect + ' 哦！';
}
};
grid.appendChild(node);
});
panel.appendChild(tip);
panel.appendChild(grid);
stage.appendChild(panel);
}
// ================= 终章：山顶星光树屋极光派对 & 专属疗愈手账 =================
function renderFinale() {
setBg('#2b193d', '#5c3366', '#9e5a63');
chord([523.25, 659.25, 783.99, 1046.5]);
stage.innerHTML = '';
const tr = el('div', 'tag-row');
tr.appendChild(el('span', 'tag', '🎆 终章 · 山顶星光树屋极光派对'));
tr.appendChild(el('span', 'npc-badge', '全图鉴达成：' + G.dex.length + '/4'));
stage.appendChild(tr);
stage.appendChild(el('div', 'art-box', '🏰🌌🎂🦊🦉🐿️🦌'));
stage.appendChild(el('h2', '', '欢迎抵达极光树屋，Cara！'));
stage.appendChild(makeDialogue('🐑 向导 咩咩咩 & 森林全体小伙伴',
'推开挂满星灯的树屋大门，肉桂松鼠端出刚烤好的舒芙蕾，月光猫头鹰拨响了琴弦，占卜小狐狸在窗外点亮了一整片绚烂的绿色极光！\n\n「谢谢你陪我们走过这趟奇幻旅程，Cara！愿这片森林里的微风、甜点和星光，能变成你现实生活里随时可以支取的好心情与温柔力量 ✨」'
));
const card = el('div', 'mg-panel');
card.style.borderColor = '#ffd166';
const title = el('div', '', '👑 专属称号：星光森林首席治愈冒险家');
title.style.fontSize = '18px'; title.style.fontWeight = '700'; title.style.color = '#ffd166';
const stats = el('div', '', '最终元气：' + G.hp + '   |   最终灵感：' + G.luck + '   |   解锁生灵：' + G.dex.length + ' 只');
stats.style.fontSize = '13px'; stats.style.marginTop = '8px'; stats.style.color = '#7ae582';
const note = el('div', '', '📸 记得截个图发给 咩咩咩，领取你的今日份好心情认证哦~');
note.style.fontSize = '12.5px'; note.style.marginTop = '10px'; note.style.opacity = '0.85';
card.appendChild(title);
card.appendChild(stats);
card.appendChild(note);
stage.appendChild(card);
const c = el('div', 'choices');
c.appendChild(makeBtn('🔄 重新开启一趟星光森林之旅', '', renderTitle, true));
stage.appendChild(c);
}
renderTitle();
