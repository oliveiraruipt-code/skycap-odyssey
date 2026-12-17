import { sound } from './audio.js';
import { createWorld, DIFFICULTIES, HATS, WORLDS } from './level.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

// UI Elements
const hud = document.getElementById('hud');
const touchControls = document.getElementById('touch-controls');
const titleOverlay = document.getElementById('title-overlay');
const winOverlay = document.getElementById('win-overlay');
const gameoverOverlay = document.getElementById('gameover-overlay');

const hpDisplayEl = document.getElementById('hp-display');
const moonCountEl = document.getElementById('moon-count');
const coinCountEl = document.getElementById('coin-count');
const timerDisplayEl = document.getElementById('timer-display');
const bankCoinsEl = document.getElementById('bank-coins');
const recordLineEl = document.getElementById('record-line');

const worldSelectorEl = document.getElementById('world-selector');
const diffSelectorEl = document.getElementById('diff-selector');
const hatSelectorEl = document.getElementById('hat-selector');

const winSummaryEl = document.getElementById('win-summary');
const winTitleEl = document.getElementById('win-title');
const gameoverSummaryEl = document.getElementById('gameover-summary');

const btnPlay = document.getElementById('btn-play');
const btnNextWorld = document.getElementById('btn-next-world');
const btnPlayAgain = document.getElementById('btn-play-again');
const btnWinMenu = document.getElementById('btn-win-menu');
const btnRetryLevel = document.getElementById('btn-retry-level');
const btnGameoverMenu = document.getElementById('btn-gameover-menu');
const btnHome = document.getElementById('btn-home');
const btnSound = document.getElementById('btn-sound');
const btnRestart = document.getElementById('btn-restart');

const btnLeft = document.getElementById('btn-left');
const btnRight = document.getElementById('btn-right');
const btnJump = document.getElementById('btn-jump');
const btnCap = document.getElementById('btn-cap');

// Persistent Save Data
const SAVE_KEY = 'skycap_odyssey_v2_save';
function loadSave() {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
    return {
      bankCoins: Number(raw.bankCoins || 0),
      unlockedHats: Array.isArray(raw.unlockedHats) && raw.unlockedHats.length ? raw.unlockedHats : ['classic'],
      equippedHat: raw.equippedHat || 'classic',
      selectedWorld: Number(raw.selectedWorld || 1),
      selectedDiff: raw.selectedDiff && DIFFICULTIES[raw.selectedDiff] ? raw.selectedDiff : 'aventureiro',
      records: raw.records && typeof raw.records === 'object' ? raw.records : {}
    };
  } catch {
    return {
      bankCoins: 0,
      unlockedHats: ['classic'],
      equippedHat: 'classic',
      selectedWorld: 1,
      selectedDiff: 'aventureiro',
      records: {}
    };
  }
}
let save = loadSave();
function persistSave() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch {}
}

// Constants
const VIRTUAL_H = 540;
const BASE_GRAVITY = 1580;
const MOVE_ACCEL = 2200;
const MAX_SPEED = 315;
const JUMP_VEL = -610;
const CAP_BOUNCE_VEL = -665;
const COYOTE_TIME = 0.13;
const JUMP_BUFFER = 0.13;

let state = 'title'; // 'title' | 'playing' | 'won' | 'gameover'
let currentDiff = DIFFICULTIES[save.selectedDiff] || DIFFICULTIES.aventureiro;
let world = createWorld(save.selectedWorld, save.selectedDiff);
let time = 0;
let levelTime = 0;
let lastTime = 0;
let viewW = 960;
let scale = 1;
let airCapBouncesUsed = 0;

const camera = { x: 0, y: 0 };
const input = { left: false, right: false, jumpHeld: false, jumpJustPressed: false, capJustPressed: false };

const player = {
  x: 140,
  y: 360,
  w: 36,
  h: 48,
  vx: 0,
  vy: 0,
  facing: 1,
  onGround: false,
  onIce: false,
  inQuicksand: false,
  coyoteTimer: 0,
  jumpBufferTimer: 0,
  scaleX: 1,
  scaleY: 1,
  invulnTimer: 0,
  hp: 3,
  maxHp: 3,
  captureTimer: 0,
  respawnX: 140,
  respawnY: 360,
  scarfWave: 0,
  blinkTimer: 2.5
};

const cap = {
  active: false,
  returning: false,
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
  hoverTimer: 0,
  spin: 0,
  bouncedThisThrow: false
};

let coinsCollected = 0;
let moonsCollected = 0;
let particles = [];
let toast = { text: '', timer: 0 };

function getActiveHat() {
  return HATS.find((h) => h.id === save.equippedHat) || HATS[0];
}

function formatClock(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  const d = Math.floor((sec % 1) * 10);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${d}`;
}

function renderMenu() {
  bankCoinsEl.textContent = String(save.bankCoins);

  worldSelectorEl.innerHTML = '';
  for (const w of WORLDS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'choice-chip' + (save.selectedWorld === w.id ? ' selected' : '');
    btn.innerHTML = `${w.icon} M${w.id}<small>${w.name}</small>`;
    btn.onclick = () => {
      save.selectedWorld = w.id;
      persistSave();
      renderMenu();
    };
    worldSelectorEl.appendChild(btn);
  }

  diffSelectorEl.innerHTML = '';
  for (const d of Object.values(DIFFICULTIES)) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'choice-chip' + (save.selectedDiff === d.id ? ' selected' : '');
    btn.innerHTML = `${d.label}<small>${d.desc}</small>`;
    btn.onclick = () => {
      save.selectedDiff = d.id;
      persistSave();
      renderMenu();
    };
    diffSelectorEl.appendChild(btn);
  }

  hatSelectorEl.innerHTML = '';
  for (const h of HATS) {
    const unlocked = save.unlockedHats.includes(h.id);
    const equipped = save.equippedHat === h.id;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'choice-chip' + (equipped ? ' selected' : '') + (!unlocked ? ' locked' : '');
    btn.innerHTML = `${h.emoji} ${h.name}<small>${equipped ? 'Equipado' : unlocked ? 'Usar' : `🪙 ${h.price}`}</small>`;
    btn.onclick = () => {
      if (unlocked) {
        save.equippedHat = h.id;
        persistSave();
        renderMenu();
      } else if (save.bankCoins >= h.price) {
        save.bankCoins -= h.price;
        save.unlockedHats.push(h.id);
        save.equippedHat = h.id;
        sound.playMoon();
        persistSave();
        renderMenu();
      } else {
        sound.playHurt();
      }
    };
    hatSelectorEl.appendChild(btn);
  }

  const key = `${save.selectedWorld}_${save.selectedDiff}`;
  const rec = save.records[key];
  if (rec) {
    recordLineEl.textContent = `Recorde: ${rec.medal} ${formatClock(rec.time)} • ${rec.moons} luas`;
  } else {
    recordLineEl.textContent = 'Sem recorde ainda neste mundo + dificuldade';
  }
}

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  scale = canvas.height / VIRTUAL_H;
  viewW = canvas.width / scale;
}
window.addEventListener('resize', resize);
resize();

function resetGame() {
  currentDiff = DIFFICULTIES[save.selectedDiff] || DIFFICULTIES.aventureiro;
  world = createWorld(save.selectedWorld, save.selectedDiff);
  coinsCollected = 0;
  moonsCollected = 0;
  levelTime = 0;
  airCapBouncesUsed = 0;
  particles = [];
  toast = { text: `${WORLDS.find((w) => w.id === world.id)?.icon || '✨'} ${world.name}`, timer: 2.5 };

  player.x = world.spawn.x;
  player.y = world.spawn.y;
  player.vx = 0;
  player.vy = 0;
  player.facing = 1;
  player.onGround = false;
  player.onIce = false;
  player.inQuicksand = false;
  player.coyoteTimer = 0;
  player.jumpBufferTimer = 0;
  player.scaleX = 1;
  player.scaleY = 1;
  player.invulnTimer = 0;
  player.maxHp = currentDiff.hearts;
  player.hp = currentDiff.hearts;
  player.captureTimer = 0;
  player.respawnX = world.spawn.x;
  player.respawnY = world.spawn.y;

  cap.active = false;
  cap.returning = false;
  camera.x = 0;
  camera.y = 0;
  updateHud();
}

function updateHud() {
  hpDisplayEl.textContent = '❤️'.repeat(Math.max(0, player.hp)) + '🖤'.repeat(Math.max(0, player.maxHp - player.hp));
  moonCountEl.textContent = `${moonsCollected} / ${world.moons.length}`;
  coinCountEl.textContent = `${coinsCollected}`;
  timerDisplayEl.textContent = formatClock(levelTime);
}

function spawnParticles(x, y, color, count = 12, speed = 180) {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
    const mag = speed * (0.4 + Math.random() * 0.7);
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * mag,
      vy: Math.sin(angle) * mag - 40,
      life: 0.45 + Math.random() * 0.35,
      maxLife: 0.8,
      size: 3 + Math.random() * 4,
      color
    });
  }
}

function showToast(text) {
  toast.text = text;
  toast.timer = 2.6;
}

function hurtPlayer(knockDir = 0) {
  if (player.invulnTimer > 0 || state !== 'playing') return;
  player.hp -= 1;
  player.invulnTimer = 1.25;
  player.vy = -360;
  if (knockDir !== 0) player.vx = knockDir * 270;
  sound.playHurt();
  spawnParticles(player.x + player.w / 2, player.y + 20, '#fca5a5', 12, 160);
  updateHud();

  if (player.hp <= 0) {
    state = 'gameover';
    sound.playGameOver();
    gameoverSummaryEl.textContent = `Chegaste a ${moonsCollected}/${world.moons.length} Luas em ${formatClock(levelTime)}.`;
    gameoverOverlay.classList.remove('hidden');
  }
}

// Input Setup
window.addEventListener('keydown', (e) => {
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') input.left = true;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') input.right = true;
  if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
    if (!input.jumpHeld) input.jumpJustPressed = true;
    input.jumpHeld = true;
  }
  if (e.code === 'KeyX' || e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyE') {
    input.capJustPressed = true;
  }
});

window.addEventListener('keyup', (e) => {
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') input.left = false;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') input.right = false;
  if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
    input.jumpHeld = false;
  }
});

function bindHoldButton(el, onDown, onUp) {
  const start = (e) => {
    e.preventDefault();
    el.classList.add('pressed');
    onDown();
  };
  const end = (e) => {
    e.preventDefault();
    el.classList.remove('pressed');
    onUp();
  };
  el.addEventListener('touchstart', start, { passive: false });
  el.addEventListener('touchend', end, { passive: false });
  el.addEventListener('touchcancel', end, { passive: false });
  el.addEventListener('mousedown', start);
  el.addEventListener('mouseup', end);
  el.addEventListener('mouseleave', end);
}

bindHoldButton(btnLeft, () => (input.left = true), () => (input.left = false));
bindHoldButton(btnRight, () => (input.right = true), () => (input.right = false));
bindHoldButton(
  btnJump,
  () => {
    if (!input.jumpHeld) input.jumpJustPressed = true;
    input.jumpHeld = true;
  },
  () => {
    input.jumpHeld = false;
  }
);
bindHoldButton(btnCap, () => (input.capJustPressed = true), () => {});

function startLevel() {
  sound.init();
  sound.startMusic();
  resetGame();
  state = 'playing';
  titleOverlay.classList.add('hidden');
  winOverlay.classList.add('hidden');
  gameoverOverlay.classList.add('hidden');
  hud.classList.remove('hidden');
  touchControls.classList.remove('hidden');
}

function openMenu() {
  state = 'title';
  hud.classList.add('hidden');
  touchControls.classList.add('hidden');
  winOverlay.classList.add('hidden');
  gameoverOverlay.classList.add('hidden');
  renderMenu();
  titleOverlay.classList.remove('hidden');
}

btnPlay.addEventListener('click', startLevel);
btnPlayAgain.addEventListener('click', startLevel);
btnRetryLevel.addEventListener('click', startLevel);
btnNextWorld.addEventListener('click', () => {
  save.selectedWorld = save.selectedWorld < WORLDS.length ? save.selectedWorld + 1 : 1;
  persistSave();
  startLevel();
});
btnWinMenu.addEventListener('click', openMenu);
btnGameoverMenu.addEventListener('click', openMenu);
btnHome.addEventListener('click', openMenu);
btnRestart.addEventListener('click', resetGame);
btnSound.addEventListener('click', () => {
  const muted = sound.toggleMute();
  btnSound.textContent = muted ? '🔇' : '🔊';
});

function isLowGrav() {
  const cx = player.x + player.w / 2;
  const cy = player.y + player.h / 2;
  return world.lowGravZones.some((z) => cx >= z.x && cx <= z.x + z.w && cy >= z.y && cy <= z.y + z.h);
}

function update(dt) {
  time += dt;
  if (toast.timer > 0) toast.timer = Math.max(0, toast.timer - dt);

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 420 * dt;
    p.life -= dt;
    if (p.life <= 0) particles.splice(i, 1);
  }

  if (state !== 'playing') return;

  levelTime += dt;
  timerDisplayEl.textContent = formatClock(levelTime);

  // Update switches
  for (const sw of world.switches) {
    if (sw.timer > 0) sw.timer = Math.max(0, sw.timer - dt);
  }

  // Update moving & crumble platforms
  for (const plat of world.platforms) {
    plat.dx = 0;
    plat.dy = 0;
    if (plat.style === 'moving') {
      const prevX = plat.x;
      const prevY = plat.y;
      if (plat.moveAxis === 'x') {
        plat.x = plat.originX + Math.sin(time * plat.speed) * plat.range;
      } else {
        plat.y = plat.originY + Math.sin(time * plat.speed) * plat.range;
      }
      plat.dx = plat.x - prevX;
      plat.dy = plat.y - prevY;
    } else if (plat.style === 'crumble') {
      if (plat.broken) {
        plat.respawnTimer -= dt;
        if (plat.respawnTimer <= 0) {
          plat.broken = false;
          plat.crumbleTimer = 0;
        }
      } else if (plat.crumbleTimer > 0) {
        plat.crumbleTimer -= dt;
        if (plat.crumbleTimer <= 0) {
          plat.broken = true;
          plat.respawnTimer = 3.2;
          spawnParticles(plat.x + plat.w / 2, plat.y + 12, '#cbd5e1', 10, 130);
        }
      }
    }
  }

  // Horizontal movement (ice reduces friction; wind pushes gently)
  const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  const accel = player.onIce ? MOVE_ACCEL * 0.45 : MOVE_ACCEL;
  const friction = player.onIce ? 340 : 1900;
  if (dir !== 0) {
    player.facing = dir;
    player.vx += dir * accel * dt;
    if (Math.abs(player.vx) > MAX_SPEED) player.vx = dir * MAX_SPEED;
  } else {
    const drop = friction * dt;
    if (Math.abs(player.vx) <= drop) player.vx = 0;
    else player.vx -= Math.sign(player.vx) * drop;
  }

  if (world.wind !== 0) {
    const gust = world.wind * (0.65 + 0.35 * Math.sin(time * 1.4));
    player.x += gust * dt;
  }

  // Capture mode (flying!)
  if (player.captureTimer > 0) {
    player.captureTimer = Math.max(0, player.captureTimer - dt);
    if (input.jumpJustPressed || input.jumpHeld) {
      player.vy = -260;
      input.jumpJustPressed = false;
    }
  }

  // Coyote & jump buffer
  if (player.onGround) {
    player.coyoteTimer = COYOTE_TIME;
    airCapBouncesUsed = 0;
  } else {
    player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);
  }

  if (input.jumpJustPressed) {
    player.jumpBufferTimer = JUMP_BUFFER;
    input.jumpJustPressed = false;
  } else {
    player.jumpBufferTimer = Math.max(0, player.jumpBufferTimer - dt);
  }

  if (player.jumpBufferTimer > 0 && player.coyoteTimer > 0) {
    player.vy = player.inQuicksand ? JUMP_VEL * 0.78 : JUMP_VEL;
    player.onGround = false;
    player.coyoteTimer = 0;
    player.jumpBufferTimer = 0;
    player.scaleX = 0.78;
    player.scaleY = 1.25;
    sound.playJump();
    spawnParticles(player.x + player.w / 2, player.y + player.h, '#ffffff', 6, 90);
  }

  const gravMult = isLowGrav() ? 0.52 : 1.0;
  const grav = BASE_GRAVITY * gravMult;
  if (!input.jumpHeld && player.vy < -240 && player.captureTimer <= 0) {
    player.vy += grav * 1.4 * dt;
  }
  player.vy += grav * dt;
  if (player.vy > (isLowGrav() ? 560 : 900)) player.vy = isLowGrav() ? 560 : 900;

  player.x += player.vx * dt;
  if (player.x < 0) {
    player.x = 0;
    player.vx = 0;
  }
  if (player.x + player.w > world.width) {
    player.x = world.width - player.w;
    player.vx = 0;
  }

  // Move Y & resolve platforms
  const prevBottom = player.y + player.h;
  player.y += player.vy * dt;
  const wasOnGround = player.onGround;
  player.onGround = false;
  player.onIce = false;
  player.inQuicksand = false;

  for (const plat of world.platforms) {
    if (plat.style === 'crumble' && plat.broken) continue;
    if (plat.style === 'switchBridge') {
      const sw = world.switches.find((s) => s.id === plat.switchId);
      if (!sw || sw.timer <= 0) continue;
    }
    const overlapX = player.x + player.w > plat.x + 6 && player.x < plat.x + plat.w - 6;
    if (overlapX && player.vy >= 0 && prevBottom <= plat.y + 15 && player.y + player.h >= plat.y) {
      player.y = plat.y - player.h;
      if (!wasOnGround && player.vy > 180) {
        player.scaleX = 1.22;
        player.scaleY = 0.8;
      }
      player.vy = 0;
      player.onGround = true;
      airCapBouncesUsed = 0;
      if (plat.style === 'moving' && plat.dx) player.x += plat.dx;
      if (plat.style === 'ice') player.onIce = true;
      if (plat.style === 'quicksand') {
        player.inQuicksand = true;
        player.y += 16 * dt;
      }
      if (plat.style === 'crumble' && !plat.crumbleTimer) {
        plat.crumbleTimer = 0.78;
      }
    }
  }

  player.scaleX += (1 - player.scaleX) * Math.min(1, dt * 14);
  player.scaleY += (1 - player.scaleY) * Math.min(1, dt * 14);
  player.scarfWave += (Math.abs(player.vx) * 0.03 + 3) * dt;
  player.blinkTimer -= dt;
  if (player.blinkTimer <= -0.12) player.blinkTimer = 2.2 + Math.random() * 2.5;
  if (player.invulnTimer > 0) player.invulnTimer = Math.max(0, player.invulnTimer - dt);

  // Throw LumiCap
  const hat = getActiveHat();
  if (input.capJustPressed) {
    input.capJustPressed = false;
    if (!cap.active) {
      cap.active = true;
      cap.returning = false;
      cap.bouncedThisThrow = false;
      cap.x = player.x + player.w / 2 + player.facing * 18;
      cap.y = player.y + 14;
      cap.vx = player.facing * 560 * hat.speedBonus;
      cap.vy = 0;
      cap.hoverTimer = currentDiff.capHoverTime;
      cap.spin = 0;
      sound.playCapThrow();
      spawnParticles(cap.x, cap.y, hat.color, 8, 120);
    }
  }

  // Update LumiCap
  if (cap.active) {
    cap.spin += dt * 22;
    if (!cap.returning) {
      cap.x += cap.vx * dt;
      cap.vx *= Math.pow(0.06, dt);
      if (Math.abs(cap.vx) < 40) {
        cap.hoverTimer -= dt;
        if (cap.hoverTimer <= 0) cap.returning = true;
      }
    } else {
      const tx = player.x + player.w / 2;
      const ty = player.y + 14;
      const dx = tx - cap.x;
      const dy = ty - cap.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 28) {
        cap.active = false;
      } else {
        const retSpeed = currentDiff.capReturnSpeed * hat.speedBonus;
        cap.x += (dx / dist) * retSpeed * dt;
        cap.y += (dy / dist) * retSpeed * dt;
      }
    }

    // Cap Bounce (respects maxAirCapBounces per flight!)
    const pCx = player.x + player.w / 2;
    const pBottom = player.y + player.h;
    if (
      cap.active &&
      !cap.bouncedThisThrow &&
      airCapBouncesUsed < currentDiff.maxAirCapBounces &&
      player.vy > -40 &&
      Math.abs(pCx - cap.x) < 34 &&
      Math.abs(pBottom - cap.y) < 28
    ) {
      player.vy = CAP_BOUNCE_VEL;
      player.onGround = false;
      player.scaleX = 0.75;
      player.scaleY = 1.3;
      cap.bouncedThisThrow = true;
      cap.returning = true;
      airCapBouncesUsed++;
      sound.playCapBounce();
      spawnParticles(cap.x, cap.y, '#fde047', 14, 210);
    }

    // Cap Switches
    for (const sw of world.switches) {
      if (Math.hypot(cap.x - sw.x, cap.y - sw.y) < 30 && sw.timer < sw.duration - 0.5) {
        sw.timer = sw.duration;
        cap.returning = true;
        sound.playSwitch();
        showToast('🌉 Ponte Mágica Ativada!');
        spawnParticles(sw.x, sw.y, '#38bdf8', 16, 200);
      }
    }
  }

  // Springs
  for (const s of world.springs) {
    const pCx = player.x + player.w / 2;
    const pBottom = player.y + player.h;
    if (player.vy >= 0 && Math.abs(pCx - s.x) < 32 && Math.abs(pBottom - s.y) < 24) {
      player.vy = s.power;
      if (s.vx) player.vx = s.vx;
      player.onGround = false;
      airCapBouncesUsed = 0;
      player.scaleX = 0.72;
      player.scaleY = 1.34;
      sound.playSpring();
      spawnParticles(s.x, s.y - 10, '#f472b6', 12, 180);
    }
  }

  // Checkpoints
  for (const cp of world.checkpoints) {
    if (!cp.activated && Math.abs(player.x + player.w / 2 - cp.x) < 42 && Math.abs(player.y + player.h - cp.y) < 70) {
      cp.activated = true;
      player.respawnX = cp.x - player.w / 2;
      player.respawnY = cp.y - player.h - 10;
      sound.playCheckpoint();
      showToast('🚩 Ponto de Controlo Ativado!');
      spawnParticles(cp.x, cp.y - 45, '#4ade80', 16, 170);
    }
  }

  // Hazards (Icicles)
  for (const hz of world.hazards) {
    if (!hz.active) continue;
    if (!hz.triggered && Math.abs(player.x + player.w / 2 - hz.x) < 75 && player.y > hz.y) {
      hz.triggered = true;
    }
    if (hz.triggered) {
      hz.vy += 900 * dt;
      hz.y += hz.vy * dt;
      if (Math.abs(player.x + player.w / 2 - hz.x) < 24 && Math.abs(player.y + player.h / 2 - hz.y) < 30) {
        hurtPlayer(0);
      }
      if (hz.y > world.fallY) {
        hz.y = hz.originY;
        hz.vy = 0;
        hz.triggered = false;
      }
    }
  }

  // Rising Lava (World 5)
  if (world.risingLava && player.x < world.risingLava.activeUntilX) {
    world.risingLava.y = Math.max(world.risingLava.minY, world.risingLava.y - world.risingLava.speed * dt);
    if (player.y + player.h > world.risingLava.y) {
      hurtPlayer(0);
      player.x = player.respawnX;
      player.y = player.respawnY;
      player.vx = 0;
      player.vy = 0;
      world.risingLava.y = 620;
    }
  }

  // Coins
  for (const c of world.coins) {
    if (c.collected) continue;
    const hitPlayer = Math.abs(player.x + player.w / 2 - c.x) < 30 && Math.abs(player.y + player.h / 2 - c.y) < 34;
    const hitCap = cap.active && Math.hypot(cap.x - c.x, cap.y - c.y) < 32;
    if (hitPlayer || hitCap) {
      c.collected = true;
      coinsCollected++;
      save.bankCoins++;
      persistSave();
      updateHud();
      sound.playCoin();
      spawnParticles(c.x, c.y, '#facc15', 10, 140);
    }
  }

  // Enemies
  for (const en of world.enemies) {
    if (!en.alive) continue;
    en.x += en.vx * currentDiff.enemySpeedMult * dt;
    if (en.x < en.minX) {
      en.x = en.minX;
      en.vx = Math.abs(en.vx);
    } else if (en.x > en.maxX) {
      en.x = en.maxX;
      en.vx = -Math.abs(en.vx);
    }

    if (cap.active && Math.hypot(cap.x - en.x, cap.y - en.y) < 34) {
      if (en.kind === 'flyer') {
        en.alive = false;
        cap.returning = true;
        player.captureTimer = 5.0;
        sound.playCapture();
        showToast('🪽 Puffling Capturado! Carrega Saltar para voar!');
        spawnParticles(en.x, en.y, '#38bdf8', 20, 220);
        continue;
      }
      if (en.kind === 'armored' && en.armor > 0) {
        en.armor = 0;
        cap.returning = true;
        sound.playBonk();
        spawnParticles(en.x, en.y - 10, '#94a3b8', 14, 180);
        continue;
      }
      en.alive = false;
      sound.playBonk();
      spawnParticles(en.x, en.y, '#a78bfa', 16, 200);
      continue;
    }

    const dx = Math.abs(player.x + player.w / 2 - en.x);
    const dy = player.y + player.h / 2 - en.y;
    if (dx < 32 && Math.abs(dy) < 32) {
      if (player.vy > 0 && player.y + player.h - 14 < en.y && en.kind !== 'spiky') {
        if (en.kind === 'armored' && en.armor > 0) {
          en.armor = 0;
        } else {
          en.alive = false;
        }
        player.vy = -480;
        airCapBouncesUsed = 0;
        sound.playBonk();
        spawnParticles(en.x, en.y, '#c084fc', 16, 190);
      } else {
        hurtPlayer(player.x + player.w / 2 < en.x ? -1 : 1);
      }
    }
  }

  // Boss Final (World 5)
  const boss = world.boss;
  if (boss && boss.alive && player.x > 2050) {
    if (boss.invulnTimer > 0) boss.invulnTimer = Math.max(0, boss.invulnTimer - dt);
    const rage = 1 + (boss.maxHp - boss.hp) * 0.35;
    boss.x += boss.vx * rage * dt;
    if (boss.x < boss.minX) {
      boss.x = boss.minX;
      boss.vx = Math.abs(boss.vx);
    } else if (boss.x > boss.maxX) {
      boss.x = boss.maxX;
      boss.vx = -Math.abs(boss.vx);
    }

    boss.shootTimer -= dt * rage;
    if (boss.shootTimer <= 0) {
      boss.shootTimer = 2.0;
      const dirToPlayer = player.x < boss.x ? -1 : 1;
      boss.projectiles.push({ x: boss.x + dirToPlayer * 35, y: boss.y, vx: dirToPlayer * 260, reflected: false });
    }

    for (let i = boss.projectiles.length - 1; i >= 0; i--) {
      const pr = boss.projectiles[i];
      pr.x += pr.vx * dt;
      if (cap.active && !pr.reflected && Math.hypot(cap.x - pr.x, cap.y - pr.y) < 34) {
        pr.reflected = true;
        pr.vx = (boss.x > pr.x ? 1 : -1) * 440;
        cap.returning = true;
        sound.playSwitch();
        spawnParticles(pr.x, pr.y, '#fde047', 12, 160);
      }
      if (pr.reflected && Math.hypot(boss.x - pr.x, boss.y - pr.y) < 48 && boss.invulnTimer <= 0) {
        boss.projectiles.splice(i, 1);
        damageBoss();
        continue;
      }
      if (!pr.reflected && Math.hypot(player.x + player.w / 2 - pr.x, player.y + player.h / 2 - pr.y) < 28) {
        boss.projectiles.splice(i, 1);
        hurtPlayer(Math.sign(pr.vx));
        continue;
      }
      if (pr.x < 2000 || pr.x > 3550) boss.projectiles.splice(i, 1);
    }

    // Stomp boss crown from above
    const bDx = Math.abs(player.x + player.w / 2 - boss.x);
    const bDy = player.y + player.h - (boss.y - 36);
    if (bDx < 46 && bDy > -10 && bDy < 34 && player.vy > 0 && boss.invulnTimer <= 0) {
      player.vy = -560;
      airCapBouncesUsed = 0;
      damageBoss();
    } else if (bDx < 42 && Math.abs(player.y + player.h / 2 - boss.y) < 42) {
      hurtPlayer(player.x + player.w / 2 < boss.x ? -1 : 1);
    }
  }

  // Moons
  for (const m of world.moons) {
    if (m.collected) continue;
    if (m.lockedUntilBossDead && world.boss && world.boss.alive) continue;
    const hitPlayer = Math.abs(player.x + player.w / 2 - m.x) < 36 && Math.abs(player.y + player.h / 2 - m.y) < 40;
    const hitCap = cap.active && Math.hypot(cap.x - m.x, cap.y - m.y) < 36;
    if (hitPlayer || hitCap) {
      m.collected = true;
      moonsCollected++;
      updateHud();
      sound.playMoon();
      showToast(`🌙 ${m.name}!`);
      spawnParticles(m.x, m.y, '#fde047', 24, 240);

      if (moonsCollected >= world.moons.length) {
        state = 'won';
        sound.playWin();
        const medal = levelTime <= currentDiff.goldTime ? '🥇 Ouro' : levelTime <= currentDiff.goldTime * 1.45 ? '🥈 Prata' : '🥉 Bronze';
        const key = `${world.id}_${currentDiff.id}`;
        const prev = save.records[key];
        if (!prev || levelTime < prev.time) {
          save.records[key] = { time: levelTime, medal, moons: moonsCollected };
          persistSave();
        }
        winTitleEl.textContent = `${world.name} Completo!`;
        winSummaryEl.textContent = `${medal} • Tempo: ${formatClock(levelTime)} • ${moonsCollected} Luas • Banco: 🪙 ${save.bankCoins}`;
        btnNextWorld.textContent = world.id < WORLDS.length ? `PRÓXIMO: MUNDO ${world.id + 1} ➡️` : 'RECOMEÇAR DO MUNDO 1 ➡️';
        winOverlay.classList.remove('hidden');
      }
    }
  }

  // Fall below world
  if (player.y > world.fallY) {
    hurtPlayer(0);
    if (state === 'playing') {
      player.x = player.respawnX;
      player.y = player.respawnY;
      player.vx = 0;
      player.vy = 0;
      cap.active = false;
    }
  }

  const targetCamX = Math.max(0, Math.min(world.width - viewW, player.x + player.w / 2 - viewW * 0.38));
  camera.x += (targetCamX - camera.x) * Math.min(1, dt * 8);
}

function damageBoss() {
  const boss = world.boss;
  if (!boss || !boss.alive) return;
  boss.hp -= 1;
  boss.invulnTimer = 1.0;
  sound.playBossHit();
  spawnParticles(boss.x, boss.y, '#f97316', 24, 240);
  if (boss.hp <= 0) {
    boss.alive = false;
    boss.projectiles = [];
    showToast('👑 Rei Sombra Derrotado! Apanha a Grande Lua!');
    spawnParticles(boss.x, boss.y, '#fde047', 40, 300);
  } else {
    showToast(`💥 Acerto no Rei Sombra! (${boss.hp} restantes)`);
  }
}

function drawBackground() {
  const grad = ctx.createLinearGradient(0, 0, 0, VIRTUAL_H);
  if (world.theme === 'forest') {
    grad.addColorStop(0, '#1e1b4b');
    grad.addColorStop(1, '#065f46');
  } else if (world.theme === 'desert') {
    grad.addColorStop(0, '#7c2d12');
    grad.addColorStop(0.5, '#ea580c');
    grad.addColorStop(1, '#fde047');
  } else if (world.theme === 'crystal') {
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(1, '#0284c7');
  } else if (world.theme === 'volcano') {
    grad.addColorStop(0, '#1f102e');
    grad.addColorStop(1, '#9a3412');
  } else {
    grad.addColorStop(0, '#0ea5e9');
    grad.addColorStop(0.55, '#38bdf8');
    grad.addColorStop(1, '#bae6fd');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, viewW, VIRTUAL_H);

  // Sun / Moon / Stars
  ctx.fillStyle = world.theme === 'forest' || world.theme === 'crystal' ? 'rgba(224,242,254,0.8)' : 'rgba(254,240,138,0.45)';
  ctx.beginPath();
  ctx.arc(viewW * 0.82, 92, 44, 0, Math.PI * 2);
  ctx.fill();

  // Parallax clouds/shapes
  ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
  for (let i = 0; i < 8; i++) {
    const cx = ((i * 290 + time * 14 - camera.x * 0.25) % (viewW + 320)) - 100;
    const cy = 65 + (i % 4) * 52;
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.arc(cx + 22, cy - 8, 28, 0, Math.PI * 2);
    ctx.arc(cx + 48, cy, 22, 0, Math.PI * 2);
    ctx.fill();
  }

  // Wind streaks
  if (world.wind !== 0) {
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 10; i++) {
      const wx = ((i * 190 - time * 260) % (viewW + 100) + viewW + 100) % (viewW + 100) - 50;
      const wy = 90 + (i * 43) % 380;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.lineTo(wx - 45, wy);
      ctx.stroke();
    }
  }
}

function drawPlatform(p) {
  if (p.style === 'crumble' && p.broken) return;
  if (p.style === 'switchBridge') {
    const sw = world.switches.find((s) => s.id === p.switchId);
    if (!sw || sw.timer <= 0) {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.setLineDash([6, 6]);
      ctx.strokeRect(p.x, p.y, p.w, p.h);
      ctx.setLineDash([]);
      return;
    }
  }

  const shakeX = p.style === 'crumble' && p.crumbleTimer > 0 ? Math.sin(time * 55) * 3 : 0;
  const px = p.x + shakeX;

  if (p.style === 'cloud' || p.style === 'crumble') {
    ctx.fillStyle = p.style === 'crumble' ? '#e2e8f0' : '#f8fafc';
    ctx.beginPath();
    ctx.roundRect(px, p.y + 8, p.w, p.h - 8, 18);
    ctx.fill();
    ctx.fillStyle = p.style === 'crumble' ? '#fca5a5' : '#bae6fd';
    ctx.fillRect(px + 12, p.y + p.h - 10, p.w - 24, 5);
    return;
  }

  if (p.style === 'gold') {
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.roundRect(px, p.y, p.w, p.h, 14);
    ctx.fill();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 3;
    ctx.strokeRect(px + 3, p.y + 3, p.w - 6, p.h - 6);
    return;
  }

  if (p.style === 'ice') {
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.roundRect(px, p.y, p.w, p.h, 14);
    ctx.fill();
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.roundRect(px, p.y, p.w, 12, 8);
    ctx.fill();
    return;
  }

  if (p.style === 'switchBridge') {
    ctx.fillStyle = 'rgba(56, 189, 248, 0.85)';
    ctx.beginPath();
    ctx.roundRect(px, p.y, p.w, p.h, 10);
    ctx.fill();
    return;
  }

  const bodyColors = {
    forest: ['#3b0764', '#10b981'],
    sand: ['#9a3412', '#f59e0b'],
    quicksand: ['#78350f', '#fbbf24'],
    obsidian: ['#1e1b4b', '#f97316'],
    moving: ['#334155', '#38bdf8']
  };
  const [baseCol, topCol] = bodyColors[p.style] || ['#92400e', '#4ade80'];

  ctx.fillStyle = baseCol;
  ctx.beginPath();
  ctx.roundRect(px + 4, p.y + 10, p.w - 8, p.h - 10, 16);
  ctx.fill();

  ctx.fillStyle = topCol;
  ctx.beginPath();
  ctx.roundRect(px, p.y, p.w, 20, 10);
  ctx.fill();
}

function drawPlayer() {
  if (player.invulnTimer > 0 && Math.floor(time * 16) % 2 === 0) return;

  const hat = getActiveHat();
  const cx = player.x + player.w / 2;
  const by = player.y + player.h;

  ctx.save();
  ctx.translate(cx, by);
  ctx.scale(player.scaleX, player.scaleY);

  // Capture wings
  if (player.captureTimer > 0) {
    ctx.fillStyle = '#38bdf8';
    const flap = Math.sin(time * 22) * 8;
    ctx.beginPath();
    ctx.ellipse(-20, -26 + flap, 14, 7, -0.3, 0, Math.PI * 2);
    ctx.ellipse(20, -26 + flap, 14, 7, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -26);
  ctx.quadraticCurveTo(-player.facing * 18, -24 + Math.sin(player.scarfWave) * 5, -player.facing * 30, -18 + Math.cos(player.scarfWave) * 6);
  ctx.stroke();

  ctx.fillStyle = '#2563eb';
  ctx.beginPath();
  ctx.roundRect(-14, -30, 28, 24, 10);
  ctx.fill();

  ctx.fillStyle = '#78350f';
  ctx.beginPath();
  ctx.roundRect(-13, -8, 11, 8, 4);
  ctx.roundRect(2, -8, 11, 8, 4);
  ctx.fill();

  ctx.fillStyle = '#fed7aa';
  ctx.beginPath();
  ctx.arc(0, -37, 13, 0, Math.PI * 2);
  ctx.fill();

  if (player.blinkTimer > 0) {
    ctx.fillStyle = '#0f172a';
    const ex = player.facing * 4;
    ctx.beginPath();
    ctx.arc(ex - 3, -38, 2.2, 0, Math.PI * 2);
    ctx.arc(ex + 4, -38, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  if (!cap.active) {
    ctx.fillStyle = hat.color;
    ctx.beginPath();
    ctx.arc(0, -44, 13, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(-13, -46, 26, 4);
    ctx.fillStyle = hat.brim;
    ctx.beginPath();
    ctx.ellipse(player.facing * 6, -44, 12, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function draw() {
  ctx.save();
  ctx.scale(scale, scale);

  drawBackground();

  ctx.save();
  ctx.translate(-camera.x, -camera.y);

  // Low gravity zones
  for (const z of world.lowGravZones) {
    ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
    ctx.fillRect(z.x, z.y, z.w, z.h);
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.4)';
    ctx.strokeRect(z.x, z.y, z.w, z.h);
  }

  for (const plat of world.platforms) drawPlatform(plat);

  // Springs
  for (const s of world.springs) {
    ctx.fillStyle = '#475569';
    ctx.fillRect(s.x - 16, s.y - 6, 32, 6);
    ctx.fillStyle = s.vx ? '#a855f7' : '#ec4899';
    ctx.beginPath();
    ctx.roundRect(s.x - 20, s.y - 16, 40, 10, 6);
    ctx.fill();
  }

  // Cap Switches
  for (const sw of world.switches) {
    ctx.fillStyle = sw.timer > 0 ? '#38bdf8' : '#f43f5e';
    ctx.beginPath();
    ctx.arc(sw.x, sw.y, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  // Checkpoints
  for (const cp of world.checkpoints) {
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(cp.x - 3, cp.y - 54, 6, 54);
    ctx.fillStyle = cp.activated ? '#22c55e' : '#ef4444';
    ctx.beginPath();
    ctx.moveTo(cp.x + 3, cp.y - 52);
    ctx.lineTo(cp.x + 32, cp.y - 42);
    ctx.lineTo(cp.x + 3, cp.y - 32);
    ctx.fill();
  }

  // Coins
  for (const c of world.coins) {
    if (c.collected) continue;
    const bob = Math.sin(time * 4 + c.id) * 4;
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(c.x, c.y + bob, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  // Moons
  for (const m of world.moons) {
    if (m.collected) continue;
    if (m.lockedUntilBossDead && world.boss && world.boss.alive) continue;
    const bob = Math.sin(time * 3 + m.id) * 6;
    ctx.save();
    ctx.translate(m.x, m.y + bob);
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Hazards (Icicles)
  for (const hz of world.hazards) {
    ctx.fillStyle = '#bae6fd';
    ctx.beginPath();
    ctx.moveTo(hz.x - 12, hz.y - 22);
    ctx.lineTo(hz.x + 12, hz.y - 22);
    ctx.lineTo(hz.x, hz.y + 18);
    ctx.closePath();
    ctx.fill();
  }

  // Enemies
  for (const en of world.enemies) {
    if (!en.alive) continue;
    const bob = en.kind === 'flyer' ? Math.sin(time * 6) * 10 : Math.abs(Math.sin(time * 6)) * 4;
    ctx.fillStyle = en.kind === 'spiky' ? '#db2777' : en.kind === 'flyer' ? '#0ea5e9' : '#8b5cf6';
    ctx.beginPath();
    ctx.arc(en.x, en.y - bob, 18, 0, Math.PI * 2);
    ctx.fill();
    if (en.kind === 'spiky') {
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(en.x - 8, en.y - 16 - bob);
      ctx.lineTo(en.x, en.y - 28 - bob);
      ctx.lineTo(en.x + 8, en.y - 16 - bob);
      ctx.fill();
    }
    if (en.kind === 'armored' && en.armor > 0) {
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.arc(en.x, en.y - 6 - bob, 18, Math.PI, 0);
      ctx.fill();
    }
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(en.x - 5, en.y - 4 - bob, 4, 0, Math.PI * 2);
    ctx.arc(en.x + 5, en.y - 4 - bob, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Boss Final
  const boss = world.boss;
  if (boss && boss.alive) {
    if (!(boss.invulnTimer > 0 && Math.floor(time * 16) % 2 === 0)) {
      ctx.fillStyle = '#7e22ce';
      ctx.beginPath();
      ctx.arc(boss.x, boss.y, 40, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.fillRect(boss.x - 20, boss.y - 48, 40, 12);
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(boss.x - 14, boss.y - 8, 6, 0, Math.PI * 2);
      ctx.arc(boss.x + 14, boss.y - 8, 6, 0, Math.PI * 2);
      ctx.fill();
      // Boss HP bar
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(boss.x - 36, boss.y - 64, 72, 8);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(boss.x - 36, boss.y - 64, (72 * boss.hp) / boss.maxHp, 8);
    }
    for (const pr of boss.projectiles) {
      ctx.fillStyle = pr.reflected ? '#fde047' : '#f97316';
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, 12, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawPlayer();

  // Thrown LumiCap
  if (cap.active) {
    const hat = getActiveHat();
    ctx.save();
    ctx.translate(cap.x, cap.y);
    ctx.rotate(cap.spin);
    ctx.fillStyle = hat.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, 20, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }

  // Rising Lava
  if (world.risingLava) {
    ctx.fillStyle = 'rgba(239, 68, 68, 0.85)';
    ctx.fillRect(0, world.risingLava.y, 2100, 400);
  }

  // Particles
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  if (toast.timer > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, toast.timer);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.beginPath();
    ctx.roundRect(viewW / 2 - 200, 68, 400, 38, 19);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.font = '800 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(toast.text, viewW / 2, 87);
    ctx.restore();
  }

  ctx.restore();
}

function loop(ts) {
  if (!lastTime) lastTime = ts;
  const dt = Math.min(0.033, (ts - lastTime) / 1000);
  lastTime = ts;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}

renderMenu();
resetGame();
requestAnimationFrame(loop);
