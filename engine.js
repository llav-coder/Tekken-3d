let scene, camera, renderer, p1, p2, animId;
let hitStop = 0, shake = 0, timeScale = 1, gameOver = false, roundTime = 60, timerInterval;
const sparks = [], keys = {};

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playSound(type) {
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
  osc.connect(gain); gain.connect(audioCtx.destination);
  const now = audioCtx.currentTime;
  const cfg = {
    hit: ['triangle', 165, 38, 0.45, 0.14],
    heavy: ['sawtooth', 125, 24, 0.65, 0.3],
    guard: ['square', 540, 210, 0.25, 0.09],
    ko: ['sawtooth', 190, 28, 0.7, 0.9]
  }[type];
  osc.type = cfg[0]; osc.frequency.setValueAtTime(cfg[1], now);
  osc.frequency.exponentialRampToValueAtTime(cfg[2], now + cfg[4]);
  gain.gain.setValueAtTime(cfg[3], now);
  gain.gain.exponentialRampToValueAtTime(0.01, now + cfg[4]);
  osc.start(now); osc.stop(now + cfg[4]);
}

function initThree() {
  if (renderer) return;
  scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x07080c, 0.04);
  camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 3.1, 8.2);
  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  document.getElementById('game-container').appendChild(renderer.domElement);

  scene.add(new THREE.AmbientLight(0x282c40, 1.25));
  const key = new THREE.DirectionalLight(0xffe0bd, 1.75);
  key.position.set(5, 10, 6); key.castShadow = true; scene.add(key);
  const rim1 = new THREE.DirectionalLight(0x00d2ff, 2.3); rim1.position.set(-5, 5, -6); scene.add(rim1);
  const rim2 = new THREE.DirectionalLight(0xff2a55, 1.9); rim2.position.set(5, 4, -5); scene.add(rim2);

  const floor = new THREE.Mesh(
    new THREE.CylinderGeometry(8.8, 8.8, 0.4, 44),
    new THREE.MeshStandardMaterial({ color: 0x151822, roughness: 0.22, metalness: 0.7 })
  );
  floor.receiveShadow = true; scene.add(floor);
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(8.1, 8.4, 48),
    new THREE.MeshBasicMaterial({ color: 0xff9f1c, side: THREE.DoubleSide })
  );
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.21; scene.add(ring);
}

function buildFighterMesh(charData, xPos) {
  const group = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.35, metalness: 0.1 });
  const outfit = new THREE.MeshStandardMaterial({ color: charData.colors.outfit, roughness: 0.4, metalness: 0.3 });
  const hairM = new THREE.MeshStandardMaterial({ color: charData.colors.hair, roughness: 0.6 });
  const gloveM = new THREE.MeshStandardMaterial({ color: charData.colors.glove, roughness: 0.25, metalness: 0.5 });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.25, 0.45), skin);
  torso.position.y = 1.48; torso.castShadow = true;
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.16, 0.49), new THREE.MeshStandardMaterial({ color: 0x111111 }));
  belt.position.y = 0.92;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 16), skin);
  head.position.y = 2.38; head.castShadow = true;
  const hair = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.42, 7), hairM);
  hair.position.set(0, 2.66, -0.04); hair.rotation.x = -0.25;

  const armR = new THREE.Group();
  const uArmR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.85, 0.24), skin); uArmR.position.y = -0.35;
  const gloveR = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), gloveM); gloveR.position.y = -0.78;
  armR.add(uArmR, gloveR); armR.position.set(0.54, 1.95, 0.1);
  const armL = armR.clone(); armL.position.set(-0.54, 1.95, 0.1);

  const legR = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.92, 0.32), outfit);
  legR.position.set(0.23, 0.46, 0); legR.castShadow = true;
  const legL = legR.clone(); legL.position.set(-0.23, 0.46, 0);

  group.add(torso, belt, head, hair, armR, armL, legR, legL);
  group.position.set(xPos, 0.2, 0); scene.add(group);
  return {
    data: charData, group, armR, armL, legR, legL,
    hp: charData.hp, maxHp: charData.hp, crouch: false, guard: false,
    activeLimb: null, timer: 0, velY: 0, inputHistory: [], lastInputTime: 0, comboHits: 0
  };
}

function spawnSparks(pos, color = 0xffbe0b, count = 16) {
  for (let i = 0; i < count; i++) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.09), new THREE.MeshBasicMaterial({ color }));
    s.position.copy(pos);
    s.vel = new THREE.Vector3((Math.random()-0.5)*0.32, Math.random()*0.26, (Math.random()-0.5)*0.32);
    s.life = 20; scene.add(s); sparks.push(s);
  }
}

function performMove(attacker, defender, btnNum) {
  if (gameOver || attacker.timer > 0) return;
  const now = Date.now();
  attacker.inputHistory = (now - attacker.lastInputTime < 900) ? [...attacker.inputHistory, btnNum].slice(-3) : [btnNum];
  attacker.lastInputTime = now;

  const combo = attacker.data.combos[attacker.inputHistory.join(",")];
  const base = attacker.data.moves[btnNum];
  const move = combo
    ? { ...combo, push: combo.push || 0.6, limb: base.limb, isFinisher: true }
    : { ...base, push: 0.3, isFinisher: false };

  attacker.activeLimb = move.limb;
  attacker.timer = move.isFinisher ? 18 : 12;

  if (attacker.group.position.distanceTo(defender.group.position) < 2.05) {
    const air = defender.group.position.y > 0.35;
    if (!air && defender.crouch && move.height === "high") {
      showCallout(attacker === p1 ? "HIGH EVADED!" : "DUCKED!"); return;
    }
    const blocked = !air && defender.guard && ((!defender.crouch && move.height !== "low") || (defender.crouch && move.height === "low"));
    if (blocked) {
      defender.hp = Math.max(0, defender.hp - Math.max(1, Math.floor(move.dmg * 0.15)));
      playSound('guard');
      spawnSparks(defender.group.position.clone().add(new THREE.Vector3(0, 1.4, 0)), 0x00d2ff, 10);
      hitStop = 2;
    } else {
      defender.hp = Math.max(0, defender.hp - (air ? Math.floor(move.dmg * 0.8) : move.dmg));
      attacker.comboHits++;
      playSound(move.isFinisher || move.launcher ? 'heavy' : 'hit');
      spawnSparks(defender.group.position.clone().add(new THREE.Vector3(0, 1.4, 0)), attacker.data.colors.aura, 20);
      const pushDir = defender.group.position.clone().sub(attacker.group.position).normalize();
      defender.group.position.addScaledVector(pushDir, air ? 0.35 : move.push);
      if (move.launcher && !air) defender.velY = 0.25;
      else if (air) defender.velY = 0.15;
      hitStop = move.isFinisher || move.launcher ? 6 : 3;
      shake = move.isFinisher || move.launcher ? 0.35 : 0.14;
      if (attacker === p1) showCallout(move.isFinisher ? `${move.name}!` : (attacker.comboHits > 1 ? `${attacker.comboHits} HIT JUGGLE!` : move.name));
    }
    updateHudBars();
    if (defender.hp <= 0) triggerKO(attacker === p1 ? `K.O. - ${p1.data.name} WINS!` : `K.O. - ${p2.data.name} WINS!`);
    if (move.isFinisher) attacker.inputHistory = [];
  } else {
    attacker.comboHits = 0;
  }
}

function showCallout(text) {
  const el = document.getElementById('combo-ui'); el.innerText = text;
  clearTimeout(window.calloutTimer); window.calloutTimer = setTimeout(() => el.innerText = '', 1100);
}

function updateHudBars() {
  document.getElementById('p1-hp').style.width = ((p1.hp / p1.maxHp) * 100) + '%';
  document.getElementById('p2-hp').style.width = ((p2.hp / p2.maxHp) * 100) + '%';
}

function triggerKO(text) {
  gameOver = true; timeScale = 0.25; playSound('ko');
  document.getElementById('msg').innerText = text;
  setTimeout(() => { timeScale = 1; document.getElementById('post-actions').style.display = 'flex'; }, 1800);
}

function startMatch(p1Char, p2Char) {
  initThree();
  if (p1) scene.remove(p1.group);
  if (p2) scene.remove(p2.group);
  p1 = buildFighterMesh(p1Char, -2.2); p2 = buildFighterMesh(p2Char, 2.2);
  document.getElementById('p1-name').innerText = `${p1Char.name} (${p1Char.style})`;
  document.getElementById('p2-name').innerText = `${p2Char.name} (${p2Char.style})`;
  updateHudBars();
  roundTime = 60; gameOver = false; timeScale = 1;
  document.getElementById('timer').innerText = roundTime;
  document.getElementById('post-actions').style.display = 'none';
  document.getElementById('msg').innerText = 'GET READY... FIGHT!';
  setTimeout(() => { if (!gameOver) document.getElementById('msg').innerText = ''; }, 1100);

  clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    if (!gameOver && roundTime > 0) {
      roundTime--; document.getElementById('timer').innerText = roundTime;
      if (roundTime === 0) triggerKO((p1.hp/p1.maxHp) >= (p2.hp/p2.maxHp) ? 'TIME OVER - WIN!' : 'TIME OVER - LOSE');
    }
  }, 1000);
  if (!animId) animate();
}

let aiCooldown = 30;
function animate() {
  animId = requestAnimationFrame(animate);
  if (!p1 || !p2) return;
  if (hitStop > 0) { hitStop--; renderer.render(scene, camera); return; }

  p1.group.lookAt(p2.group.position.x, p1.group.position.y, p2.group.position.z);
  p2.group.lookAt(p1.group.position.x, p2.group.position.y, p1.group.position.z);

  if (!gameOver) {
    const s1 = p1.data.speed * timeScale;
    if (keys.left) p1.group.position.x -= s1;
    if (keys.right) p1.group.position.x += s1;
    if (keys.up) p1.group.position.z -= s1;
    if (keys.down) p1.group.position.z += s1;
    p1.crouch = !!keys.crouch; p1.guard = !!keys.guard;

    [p1, p2].forEach(f => {
      const r = Math.hypot(f.group.position.x, f.group.position.z);
      if (r > 7.7) { f.group.position.x *= 7.7 / r; f.group.position.z *= 7.7 / r; }
    });

    aiCooldown--;
    if (p1.group.position.distanceTo(p2.group.position) > 1.8) {
      p2.group.position.lerp(p1.group.position, p2.data.speed * 0.32);
    } else if (aiCooldown <= 0) {
p2.guard = Math.random() < 0.28; p2.crouch = Math.random() < 0.25;
if (!p2.guard) performMove(p2, p1, ["1", "2", "3", "4"][Math.floor(Math.random() * 4)]);
aiCooldown = 28 + Math.floor(Math.random() * 26);
}
}
[p1, p2].forEach(f => {
if (f.group.position.y > 0.2 || f.velY !== 0) {
f.group.position.y += f.velY * timeScale; f.velY -= 0.014 * timeScale;
if (f.group.position.y <= 0.2) { f.group.position.y = 0.2; f.velY = 0; f.comboHits = 0; }
}
f.group.scale.y = f.crouch ? 0.72 : 1.0;
f.armL.rotation.x = f.activeLimb === 'armL' ? -1.55 : f.guard ? -1.05 : 0;
f.armR.rotation.x = f.activeLimb === 'armR' ? -1.55 : f.guard ? -1.05 : 0;
f.legL.rotation.x = f.activeLimb === 'legL' ? -1.35 : 0;
f.legR.rotation.x = f.activeLimb === 'legR' ? -1.45 : 0;
if (f.timer > 0) { f.timer--; if (f.timer === 0) f.activeLimb = null; }
});
for (let i = sparks.length - 1; i >= 0; i--) {
sparks[i].position.addScaledVector(sparks[i].vel, timeScale);
if (--sparks[i].life <= 0) { scene.remove(sparks[i]); sparks.splice(i, 1); }
}
const midX = (p1.group.position.x + p2.group.position.x) * 0.5;
const midZ = (p1.group.position.z + p2.group.position.z) * 0.5;
camera.position.x += (midX - camera.position.x) * 0.1 + (Math.random()-0.5)*shake;
camera.position.y += (3.1 - camera.position.y) * 0.1 + (Math.random()-0.5)*shake;
camera.position.z += (midZ + 8.2 - camera.position.z) * 0.1;
camera.lookAt(midX, 1.4, midZ);
shake *= 0.8;
renderer.render(scene, camera);
}
