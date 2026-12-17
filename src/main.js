import { sound } from './audio.js';
import { createWorld1 } from './level.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

// UI Elements
const hud = document.getElementById('hud');
const touchControls = document.getElementById('touch-controls');
const titleOverlay = document.getElementById('title-overlay');
const winOverlay = document.getElementById('win-overlay');
const moonCountEl = document.getElementById('moon-count');
const coinCountEl = document.getElementById('coin-count');
const winSummaryEl = document.getElementById('win-summary');

const btnPlay = document.getElementById('btn-play');
const btnPlayAgain = document.getElementById('btn-play-again');
const btnSound = document.getElementById('btn-sound');
const btnRestart = document.getElementById('btn-restart');

const btnLeft = document.getElementById('btn-left');
const btnRight = document.getElementById('btn-right');
const btnJump = document.getElementById('btn-jump');
const btnCap = document.getElementById('btn-cap');

// Constants
const VIRTUAL_H = 540;
const GRAVITY = 1580;
const MOVE_ACCEL = 2200;
const MAX_SPEED = 310;
const FRICTION = 1900;
const JUMP_VEL = -610;
const CAP_BOUNCE_VEL = -660;
const COYOTE_TIME = 0.13;
const JUMP_BUFFER = 0.13;

// Game State
let state = 'title'; // 'title' | 'playing' | 'won'
let world = createWorld1();
let time = 0;
let lastTime = 0;
let viewW = 960;
let scale = 1;

const camera = { x: 0, y: 0 };

const input = {
  left: false,
  right: false,
  jumpHeld: false,
  jumpJustPressed: false,
  capJustPressed: false
};

const player = {
  x: 140,
  y: 360,
  w: 36,
  h: 48,
  vx: 0,
  vy: 0,
  facing: 1,
  onGround: false,
  coyoteTimer: 0,
  jumpBufferTimer: 0,
  scaleX: 1,
  scaleY: 1,
  invulnTimer: 0,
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

// Resize handling
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = Math.floor(w * dpr);
  canvas.height = Math.floor(h * dpr);
  scale = canvas.height / VIRTUAL_H;
  viewW = canvas.width / scale;
}
window.addEventListener('resize', resize);
resize();

function resetGame() {
  world = createWorld1();
  coinsCollected = 0;
  moonsCollected = 0;
  particles = [];
  toast = { text: '', timer: 0 };

  player.x = world.spawn.x;
  player.y = world.spawn.y;
  player.vx = 0;
  player.vy = 0;
  player.facing = 1;
  player.onGround = false;
  player.coyoteTimer = 0;
  player.jumpBufferTimer = 0;
  player.scaleX = 1;
  player.scaleY = 1;
  player.invulnTimer = 0;
  player.respawnX = world.spawn.x;
  player.respawnY = world.spawn.y;

  cap.active = false;
  cap.returning = false;

  camera.x = 0;
  camera.y = 0;
  updateHud();
}

function updateHud() {
  moonCountEl.textContent = `${moonsCollected} / ${world.moons.length}`;
  coinCountEl.textContent = `${coinsCollected}`;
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

// Input Setup (Keyboard + Touch)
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
bindHoldButton(
  btnCap,
  () => {
    input.capJustPressed = true;
  },
  () => {}
);

btnPlay.addEventListener('click', () => {
  sound.init();
  sound.startMusic();
  resetGame();
  state = 'playing';
  titleOverlay.classList.add('hidden');
  hud.classList.remove('hidden');
  touchControls.classList.remove('hidden');
});

btnPlayAgain.addEventListener('click', () => {
  sound.init();
  sound.startMusic();
  resetGame();
  state = 'playing';
  winOverlay.classList.add('hidden');
});

btnRestart.addEventListener('click', () => {
  resetGame();
});

btnSound.addEventListener('click', () => {
  const muted = sound.toggleMute();
  btnSound.textContent = muted ? '🔇' : '🔊';
});

// Physics & Gameplay Update
function update(dt) {
  time += dt;
  if (toast.timer > 0) toast.timer = Math.max(0, toast.timer - dt);

  // Update particles even on title/win
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 420 * dt;
    p.life -= dt;
    if (p.life <= 0) particles.splice(i, 1);
  }

  if (state !== 'playing') return;

  // Player horizontal movement
  const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  if (dir !== 0) {
    player.facing = dir;
    player.vx += dir * MOVE_ACCEL * dt;
    if (Math.abs(player.vx) > MAX_SPEED) player.vx = dir * MAX_SPEED;
  } else {
    const drop = FRICTION * dt;
    if (Math.abs(player.vx) <= drop) player.vx = 0;
    else player.vx -= Math.sign(player.vx) * drop;
  }

  // Coyote time & jump buffer
  if (player.onGround) {
    player.coyoteTimer = COYOTE_TIME;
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
    player.vy = JUMP_VEL;
    player.onGround = false;
    player.coyoteTimer = 0;
    player.jumpBufferTimer = 0;
    player.scaleX = 0.78;
    player.scaleY = 1.25;
    sound.playJump();
    spawnParticles(player.x + player.w / 2, player.y + player.h, '#ffffff', 6, 90);
  }

  // Variable jump height for gentle control
  if (!input.jumpHeld && player.vy < -240) {
    player.vy += GRAVITY * 1.4 * dt;
  }

  // Gravity
  player.vy += GRAVITY * dt;
  if (player.vy > 900) player.vy = 900;

  // Move X & resolve platforms
  player.x += player.vx * dt;
  if (player.x < 0) {
    player.x = 0;
    player.vx = 0;
  }
  if (player.x + player.w > world.width) {
    player.x = world.width - player.w;
    player.vx = 0;
  }

  // Move Y & resolve platforms (one-way / solid top for forgiving kid-friendly platforming)
  const prevBottom = player.y + player.h;
  player.y += player.vy * dt;
  const wasOnGround = player.onGround;
  player.onGround = false;

  for (const plat of world.platforms) {
    const overlapX = player.x + player.w > plat.x + 6 && player.x < plat.x + plat.w - 6;
    if (
      overlapX &&
      player.vy >= 0 &&
      prevBottom <= plat.y + 14 &&
      player.y + player.h >= plat.y
    ) {
      player.y = plat.y - player.h;
      if (!wasOnGround && player.vy > 180) {
        player.scaleX = 1.22;
        player.scaleY = 0.8;
      }
      player.vy = 0;
      player.onGround = true;
    }
  }

  // Smooth squash-and-stretch recovery
  player.scaleX += (1 - player.scaleX) * Math.min(1, dt * 14);
  player.scaleY += (1 - player.scaleY) * Math.min(1, dt * 14);
  player.scarfWave += (Math.abs(player.vx) * 0.03 + 3) * dt;
  player.blinkTimer -= dt;
  if (player.blinkTimer <= -0.12) player.blinkTimer = 2.2 + Math.random() * 2.5;
  if (player.invulnTimer > 0) player.invulnTimer = Math.max(0, player.invulnTimer - dt);

  // Throw LumiCap
  if (input.capJustPressed) {
    input.capJustPressed = false;
    if (!cap.active) {
      cap.active = true;
      cap.returning = false;
      cap.bouncedThisThrow = false;
      cap.x = player.x + player.w / 2 + player.facing * 18;
      cap.y = player.y + 14;
      cap.vx = player.facing * 560;
      cap.vy = 0;
      cap.hoverTimer = 0.68;
      cap.spin = 0;
      sound.playCapThrow();
      spawnParticles(cap.x, cap.y, '#fb7185', 8, 120);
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
        if (cap.hoverTimer <= 0) {
          cap.returning = true;
        }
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
        const speed = 720;
        cap.x += (dx / dist) * speed * dt;
        cap.y += (dy / dist) * speed * dt;
      }
    }

    // Cap Bounce! (Mario Odyssey signature move)
    const pCx = player.x + player.w / 2;
    const pBottom = player.y + player.h;
    if (
      cap.active &&
      !cap.bouncedThisThrow &&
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
      sound.playCapBounce();
      spawnParticles(cap.x, cap.y, '#fde047', 14, 210);
    }
  }

  // Springs
  for (const s of world.springs) {
    const pCx = player.x + player.w / 2;
    const pBottom = player.y + player.h;
    if (player.vy >= 0 && Math.abs(pCx - s.x) < 30 && Math.abs(pBottom - s.y) < 24) {
      player.vy = s.power;
      player.onGround = false;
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

  // Coins (player OR LumiCap can collect!)
  for (const c of world.coins) {
    if (c.collected) continue;
    const hitPlayer =
      Math.abs(player.x + player.w / 2 - c.x) < 30 && Math.abs(player.y + player.h / 2 - c.y) < 34;
    const hitCap = cap.active && Math.hypot(cap.x - c.x, cap.y - c.y) < 32;
    if (hitPlayer || hitCap) {
      c.collected = true;
      coinsCollected++;
      updateHud();
      sound.playCoin();
      spawnParticles(c.x, c.y, '#facc15', 10, 140);
    }
  }

  // Moons (player OR LumiCap can collect!)
  for (const m of world.moons) {
    if (m.collected) continue;
    const hitPlayer =
      Math.abs(player.x + player.w / 2 - m.x) < 36 && Math.abs(player.y + player.h / 2 - m.y) < 40;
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
        winSummaryEl.textContent = `Apanhaste todas as ${world.moons.length} Luas Douradas e ${coinsCollected} moedas!`;
        winOverlay.classList.remove('hidden');
      }
    }
  }

  // Enemies (Pufflings)
  for (const en of world.enemies) {
    if (!en.alive) continue;
    en.x += en.vx * dt;
    if (en.x < en.minX) {
      en.x = en.minX;
      en.vx = Math.abs(en.vx);
    } else if (en.x > en.maxX) {
      en.x = en.maxX;
      en.vx = -Math.abs(en.vx);
    }

    // LumiCap bonks enemy!
    if (cap.active && Math.hypot(cap.x - en.x, cap.y - en.y) < 34) {
      en.alive = false;
      sound.playBonk();
      spawnParticles(en.x, en.y, '#a78bfa', 16, 200);
      continue;
    }

    // Player collision with enemy
    const dx = Math.abs(player.x + player.w / 2 - en.x);
    const dy = player.y + player.h / 2 - en.y;
    if (dx < 32 && Math.abs(dy) < 32) {
      if (player.vy > 0 && player.y + player.h - 14 < en.y) {
        // Stomp from above
        en.alive = false;
        player.vy = -460;
        sound.playBonk();
        spawnParticles(en.x, en.y, '#c084fc', 16, 190);
      } else if (player.invulnTimer <= 0) {
        // Gentle knockback (no harsh lives/game over for kids!)
        player.invulnTimer = 1.1;
        player.vy = -340;
        player.vx = (player.x + player.w / 2 < en.x ? -1 : 1) * 260;
        sound.playHurt();
        spawnParticles(player.x + player.w / 2, player.y + 20, '#fca5a5', 10, 140);
      }
    }
  }

  // Gentle cloud-rescue if falling below islands
  if (player.y > world.fallY) {
    player.x = player.respawnX;
    player.y = player.respawnY;
    player.vx = 0;
    player.vy = 0;
    cap.active = false;
    sound.playHurt();
    spawnParticles(player.x + player.w / 2, player.y + player.h / 2, '#e0f2fe', 16, 160);
  }

  // Smooth Camera Follow
  const targetCamX = Math.max(0, Math.min(world.width - viewW, player.x - viewW * 0.36 + player.facing * 50));
  camera.x += (targetCamX - camera.x) * Math.min(1, dt * 6.5);
}

// Rendering
function drawBackground() {
  // Sky gradient
  const grad = ctx.createLinearGradient(0, 0, 0, VIRTUAL_H);
  grad.addColorStop(0, '#0284c7');
  grad.addColorStop(0.55, '#38bdf8');
  grad.addColorStop(1, '#bae6fd');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, viewW, VIRTUAL_H);

  // Warm glowing sun
  const sunX = viewW * 0.82 - camera.x * 0.04;
  const sunY = 92;
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 16, sunX, sunY, 120);
  sunGlow.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
  sunGlow.addColorStop(0.4, 'rgba(253, 224, 71, 0.35)');
  sunGlow.addColorStop(1, 'rgba(253, 224, 71, 0)');
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 120, 0, Math.PI * 2);
  ctx.fill();

  // Distant parallax floating islands
  ctx.fillStyle = 'rgba(14, 116, 144, 0.22)';
  for (let i = 0; i < 6; i++) {
    const ix = ((i * 340 - camera.x * 0.15) % (viewW + 400)) - 120;
    const iy = 230 + (i % 3) * 45 + Math.sin(time * 0.8 + i) * 6;
    ctx.beginPath();
    ctx.roundRect(ix, iy, 130, 32, 16);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(ix + 20, iy + 28);
    ctx.lineTo(ix + 65, iy + 78);
    ctx.lineTo(ix + 110, iy + 28);
    ctx.fill();
  }

  // Fluffy parallax clouds
  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  for (let i = 0; i < 8; i++) {
    const cx = ((i * 290 + time * 14 - camera.x * 0.28) % (viewW + 320)) - 100;
    const cy = 65 + (i % 4) * 52;
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.arc(cx + 22, cy - 8, 28, 0, Math.PI * 2);
    ctx.arc(cx + 48, cy, 22, 0, Math.PI * 2);
    ctx.fill();
  }

  // Bottom cloud sea
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  for (let x = -60; x < viewW + 80; x += 90) {
    const offset = ((x - camera.x * 0.4) % 90);
    ctx.beginPath();
    ctx.arc(x - (camera.x * 0.4) % 90, VIRTUAL_H + 10, 62, Math.PI, 0);
    ctx.fill();
  }
}

function drawPlatform(p) {
  if (p.style === 'cloud') {
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.roundRect(p.x, p.y + 8, p.w, p.h - 8, 20);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    for (let cx = p.x + 22; cx < p.x + p.w - 18; cx += 34) {
      ctx.beginPath();
      ctx.arc(cx, p.y + 14, 20, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#bae6fd';
    ctx.beginPath();
    ctx.roundRect(p.x + 12, p.y + p.h - 12, p.w - 24, 8, 4);
    ctx.fill();
    return;
  }

  if (p.style === 'gold') {
    const grad = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
    grad.addColorStop(0, '#fde047');
    grad.addColorStop(1, '#f59e0b');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(p.x, p.y, p.w, p.h, 16);
    ctx.fill();
    ctx.strokeStyle = '#fef9c3';
    ctx.lineWidth = 3;
    ctx.strokeRect(p.x + 3, p.y + 3, p.w - 6, p.h - 6);
    return;
  }

  // Lush grass floating island
  ctx.fillStyle = '#92400e';
  ctx.beginPath();
  ctx.roundRect(p.x + 6, p.y + 14, p.w - 12, p.h - 14, 22);
  ctx.fill();

  ctx.fillStyle = '#b45309';
  ctx.beginPath();
  ctx.roundRect(p.x + 14, p.y + 20, p.w - 28, p.h - 32, 16);
  ctx.fill();

  // Grass top
  const grassGrad = ctx.createLinearGradient(p.x, p.y, p.x, p.y + 24);
  grassGrad.addColorStop(0, '#4ade80');
  grassGrad.addColorStop(1, '#16a34a');
  ctx.fillStyle = grassGrad;
  ctx.beginPath();
  ctx.roundRect(p.x, p.y, p.w, 24, 12);
  ctx.fill();
}

function drawPlayer() {
  if (player.invulnTimer > 0 && Math.floor(time * 16) % 2 === 0) return;

  const cx = player.x + player.w / 2;
  const by = player.y + player.h;

  ctx.save();
  ctx.translate(cx, by);
  ctx.scale(player.scaleX, player.scaleY);

  // Flowing scarf
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -26);
  ctx.quadraticCurveTo(
    -player.facing * 18,
    -24 + Math.sin(player.scarfWave) * 5,
    -player.facing * 30,
    -18 + Math.cos(player.scarfWave) * 6
  );
  ctx.stroke();

  // Body (blue explorer tunic)
  ctx.fillStyle = '#2563eb';
  ctx.beginPath();
  ctx.roundRect(-14, -30, 28, 24, 10);
  ctx.fill();

  // Boots
  ctx.fillStyle = '#78350f';
  ctx.beginPath();
  ctx.roundRect(-13, -8, 11, 8, 4);
  ctx.roundRect(2, -8, 11, 8, 4);
  ctx.fill();

  // Head
  ctx.fillStyle = '#fed7aa';
  ctx.beginPath();
  ctx.arc(0, -37, 13, 0, Math.PI * 2);
  ctx.fill();

  // Eyes
  if (player.blinkTimer > 0) {
    ctx.fillStyle = '#0f172a';
    const ex = player.facing * 4;
    ctx.beginPath();
    ctx.arc(ex - 3, -38, 2.2, 0, Math.PI * 2);
    ctx.arc(ex + 4, -38, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // LumiCap on head when not thrown
  if (!cap.active) {
    ctx.fillStyle = '#e11d48';
    ctx.beginPath();
    ctx.arc(0, -44, 13, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(-13, -46, 26, 4);
    // Brim
    ctx.fillStyle = '#be123c';
    ctx.beginPath();
    ctx.ellipse(player.facing * 6, -44, 12, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Cap eyes
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(player.facing * 3 - 3, -49, 2.5, 0, Math.PI * 2);
    ctx.arc(player.facing * 3 + 3, -49, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawCap() {
  if (!cap.active) return;
  ctx.save();
  ctx.translate(cap.x, cap.y);

  // Glowing aura ring
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.7)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 0, 24, 9, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.rotate(Math.sin(cap.spin) * 0.2);
  ctx.fillStyle = '#e11d48';
  ctx.beginPath();
  ctx.ellipse(0, 0, 18, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -3, 12, Math.PI, 0);
  ctx.fill();

  // Friendly eyes on LumiCap
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(-4, -5, 2.6, 0, Math.PI * 2);
  ctx.arc(4, -5, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMoon(m) {
  const bob = Math.sin(time * 3 + m.id) * 6;
  ctx.save();
  ctx.translate(m.x, m.y + bob);

  // Glow
  const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 32);
  glow.addColorStop(0, 'rgba(253, 224, 71, 0.85)');
  glow.addColorStop(1, 'rgba(253, 224, 71, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 32, 0, Math.PI * 2);
  ctx.fill();

  // Crescent Moon
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(0, 0, 16, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(7, -3, 13, 0, Math.PI * 2);
  ctx.fill();

  // Sparkle
  ctx.fillStyle = '#fef9c3';
  ctx.beginPath();
  ctx.arc(-6, -5, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawWorld() {
  ctx.save();
  ctx.scale(scale, scale);

  drawBackground();

  ctx.save();
  ctx.translate(-camera.x, -camera.y);

  // Platforms
  for (const p of world.platforms) {
    drawPlatform(p);
  }

  // Springs
  for (const s of world.springs) {
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.ellipse(s.x, s.y - 10, 22, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(s.x - 10, s.y - 8, 20, 8);
  }

  // Checkpoints
  for (const cp of world.checkpoints) {
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(cp.x - 3, cp.y - 68, 6, 68);
    ctx.fillStyle = cp.activated ? '#22c55e' : '#ef4444';
    ctx.beginPath();
    ctx.moveTo(cp.x + 3, cp.y - 66);
    ctx.lineTo(cp.x + 34, cp.y - 54);
    ctx.lineTo(cp.x + 3, cp.y - 42);
    ctx.closePath();
    ctx.fill();
  }

  // Coins
  for (const c of world.coins) {
    if (c.collected) continue;
    const wScale = 0.55 + Math.abs(Math.sin(time * 4 + c.id)) * 0.45;
    ctx.save();
    ctx.translate(c.x, c.y + Math.sin(time * 3 + c.id) * 3);
    ctx.scale(wScale, 1);
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ca8a04';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  // Moons
  for (const m of world.moons) {
    if (!m.collected) drawMoon(m);
  }

  // Enemies (Pufflings)
  for (const en of world.enemies) {
    if (!en.alive) continue;
    const hop = Math.abs(Math.sin(time * 5 + en.x * 0.02)) * 5;
    ctx.save();
    ctx.translate(en.x, en.y - hop);
    ctx.fillStyle = '#a855f7';
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(-6, -4, 4, 0, Math.PI * 2);
    ctx.arc(6, -4, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-6 + Math.sign(en.vx) * 1.5, -4, 2, 0, Math.PI * 2);
    ctx.arc(6 + Math.sign(en.vx) * 1.5, -4, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Player & LumiCap
  drawPlayer();
  drawCap();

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

  // Toast banner
  if (toast.timer > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, toast.timer * 1.5);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    const tw = 300;
    ctx.beginPath();
    ctx.roundRect(viewW / 2 - tw / 2, 68, tw, 40, 20);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.font = '800 16px Nunito, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(toast.text, viewW / 2, 88);
    ctx.restore();
  }

  ctx.restore();
}

function loop(timestamp) {
  const dt = Math.min(0.033, (timestamp - lastTime) / 1000 || 0.016);
  lastTime = timestamp;

  update(dt);
  drawWorld();
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
