import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { montaRua } from './rua.js';
import { criaDemo } from './demo.js';
import { criaStreamer } from './streamer.js';

// ---------------- configuração (URL > localStorage)
const qs = new URLSearchParams(location.search);
let salvo = {}; try { salvo = JSON.parse(localStorage.getItem('carameloBatalha') || '{}'); } catch { }
const CFG = { usuario: (qs.get('user') || salvo.usuario || '').replace(/^@/, ''), voz: qs.get('voz') || salvo.voz || '', auto: qs.get('auto') === '1', demo: qs.get('demo') === '1' || !!window.DEMO };

// ---------------- render (tela sempre vertical 9:16)
// &leve=1: modo leve pra PC sem placa de vídeo (sem antisserrilhado, resolução interna menor, bolinha do streamer atualizada menos vezes)
const LEVE2 = qs.get('leve') === '2', LEVE = qs.get('leve') === '1' || LEVE2; // leve=2: ultraleve (pra batalha no PC sem placa de vídeo)
const renderer = new THREE.WebGLRenderer({ antialias: !LEVE, powerPreference: 'high-performance', preserveDrawingBuffer: qs.get('print') === '1' });
const ESCALA_MAX = LEVE2 ? .7 : LEVE ? .8 : 1.5, ESCALA_MIN = LEVE2 ? .55 : .6;
let escala = Math.min(ESCALA_MAX, devicePixelRatio || 1); renderer.setPixelRatio(escala);
const palco = document.getElementById('palco');
let SW = 0, SH = 0;
function medePalco() {
  SH = innerHeight; SW = Math.round(SH * 9 / 16);
  if (SW > innerWidth) { SW = innerWidth; SH = Math.round(SW * 16 / 9); }
  palco.style.width = SW + 'px'; palco.style.height = SH + 'px'; palco.style.setProperty('--u', (SW / 100) + 'px');
}
medePalco(); renderer.setSize(SW, SH);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
document.getElementById('cena').appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x1b1840);
const camera = new THREE.PerspectiveCamera(58, 9 / 16, .05, 40);
addEventListener('resize', () => { medePalco(); renderer.setSize(SW, SH); bw = 0; });
{ const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .35; pm.dispose(); }
const luzFrente = new THREE.DirectionalLight(0xfff1e0, .9); scene.add(luzFrente); scene.add(luzFrente.target);
scene.add(new THREE.HemisphereLight(0xb9b4ff, 0x4a3a2a, .55));

// ---------------- estado
let batalha = { ativa: false, oponente: '', eu: 0, eles: 0, estado: 'empate' };
// (o objeto se chama "tio" por herança do Julius em Batalha: aqui é o Caramelo)
const tio = { obj: null, mixer: null, acts: {}, yaw: 0, estado: 'sentado', cabeca: null, falando: false, malhas: [], ossos: {} };
let rua = null, pronto = false;
const ALTURA = .84; // altura do Caramelo (com as orelhas)
const CENTRO = { x: 0, z: -.15 };
// cores do vira-lata caramelo (o modelo original é um shiba)
const CORES = { Main: 0xc7843f, Main_Light: 0xf3dfb8, Black: 0x3a2618 };

rua = montaRua(scene);
const LIM = rua.limites;

function carregaModelo(ok, erro) {
  const L = new GLTFLoader();
  // versão de teste publicada: o modelo vem como texto (base64)
  if (window.MODELO_B64) fetch(window.MODELO_B64).then(r => r.text()).then(txt => { const bin = atob(txt.trim()), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); L.parse(u8.buffer, '', ok, erro); }).catch(erro);
  else L.load(window.MODELO || 'models/caramelo.glb', ok, undefined, erro);
}
carregaModelo((g) => {
  const root = g.scene;
  root.traverse(o => {
    if (o.isMesh) { o.frustumCulled = false; tio.malhas.push(o); for (const m of [].concat(o.material)) { if (CORES[m.name] !== undefined) m.color.setHex(CORES[m.name]); m.metalness = 0; m.roughness = .8; } }
    if (o.isBone) tio.ossos[o.name] = o;
  });
  tio.cabeca = tio.ossos.Head;
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root, true);
  const s = ALTURA / (box.max.y - box.min.y);
  const holder = new THREE.Group(); root.scale.multiplyScalar(s); root.position.y = -box.min.y * s;
  root.position.z = -(box.min.z + box.max.z) / 2 * s; // centro do corpo na origem (gira em volta dele mesmo)
  holder.add(root); scene.add(holder); tio.obj = holder;
  tio.mixer = new THREE.AnimationMixer(root);
  for (const clip of g.animations) {
    // tira o deslocamento do corpo pra frente/trás (quem anda é o código)
    for (const tr of clip.tracks) if (/^Body\.position$/.test(tr.name)) { const v = tr.values; for (let k = 0; k < v.length; k += 3) { v[k] = v[0]; v[k + 2] = v[2]; } }
    tio.acts[clip.name] = tio.mixer.clipAction(clip);
  }
  for (const n of ['morrendo', 'levando_pancada', 'levando_pancada_2']) if (tio.acts[n]) { tio.acts[n].setLoop(THREE.LoopOnce); tio.acts[n].clampWhenFinished = true; }
  // sombra redonda
  const sh = new THREE.Mesh(new THREE.CircleGeometry(.26, 24), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .38, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2; sh.scale.set(.75, 1.25, 1); sh.position.y = .006; holder.add(sh);
  holder.position.set(CENTRO.x, 0, CENTRO.z);
  sentar(.1); proximoGesto = performance.now() + 20000;
  if (LEVE2) simplificaCena();
  pronto = true;
  renderer.compile(scene, camera);
  document.getElementById('carregando').style.display = 'none';
}, (e) => { document.getElementById('carregando').textContent = 'Erro ao carregar o Caramelo: ' + (e?.message || e); });

function trocar(nome, fade = .35) {
  const novo = tio.acts[nome]; if (!novo) return;
  tio.clipAtual = nome;
  for (const [k, a] of Object.entries(tio.acts)) { if (k === nome) continue; if (a.isRunning()) a.fadeOut(fade); else if (a.getEffectiveWeight() > 0) a.stop(); }
  novo.reset().setEffectiveWeight(1).fadeIn(fade).play(); novo.timeScale = 1;
}
const espera = (s) => new Promise(r => setTimeout(r, s * 1000));
const suave = (k) => k * k * (3 - 2 * k);
const animadores = [];
function anima(fn) { animadores.push(fn); }
function gira(de, ate, T) { return new Promise(res => { const t0 = performance.now(); anima(() => { const k = Math.min(1, (performance.now() - t0) / 1000 / T); tio.yaw = de + (ate - de) * suave(k); if (k >= 1) { res(); return false; } }); }); }
const angDif = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

// parado (respirando, abanando o rabo); alterna entre os dois "parados" do modelo
function emPe(fade = .4) { const n = tio.parado || 'parado'; if (tio.clipAtual !== n || !tio.acts[n].isRunning()) trocar(n, fade); }
function sentar(fade = .5) { tio.estado = 'sentado'; emPe(fade); }
// anda (ou corre) até um ponto, virando pra lá; depois vira de frente pra câmera
async function andaAte(x, z, vel = .7, correndo = false) {
  const p = tio.obj.position, d = Math.hypot(x - p.x, z - p.z); if (d < .03) return;
  const want = Math.atan2(x - p.x, z - p.z);
  trocar(correndo ? 'galopando' : 'andando', .25);
  await gira(tio.yaw, tio.yaw + angDif(tio.yaw, want), .3);
  const x0 = p.x, z0 = p.z, T = d / vel;
  await new Promise(res => { const t0 = performance.now(); anima(() => { const k = Math.min(1, (performance.now() - t0) / 1000 / T); p.x = x0 + (x - x0) * k; p.z = z0 + (z - z0) * k; if (k >= 1) { res(); return false; } }); });
}
async function viraFrente(T = .45) { emPe(.3); await gira(tio.yaw, tio.yaw + angDif(tio.yaw, 0), T); tio.yaw = 0; }
async function voltaCentro() { await andaAte(CENTRO.x, CENTRO.z, .8); await viraFrente(); sentar(.4); }

// ---------- danças de cachorro (tudo por código: o modelo não tem dança)
const DANCAS = ['rabo', 'pulinhos', 'rebolado'];
let ultDanca = '', danca = null; // danca = { tipo, t0 }
function comecaDanca(tipo) {
  danca = { tipo, t0: performance.now() / 1000 };
  if (tipo === 'rabo') trocar('galopando', .3);
  else if (tipo === 'pulinhos') trocar('parado_2', .3);
  else trocar('parado', .3);
}
function paraDanca() { if (!danca) return; danca = null; tio.obj.position.y = 0; }
function aplicaDanca(dt, t) {
  if (!danca) return;
  const s = t - danca.t0, O = tio.ossos;
  if (danca.tipo === 'rabo') { // corre atrás do rabo: gira no lugar, dá uma pausa e gira pro outro lado
    const ciclo = s % 4.2, lado = Math.floor(s / 4.2) % 2 ? -1 : 1;
    if (ciclo < 2.6) { tio.yaw += lado * dt * 7.5; if (tio.clipAtual !== 'galopando') trocar('galopando', .2); }
    else if (tio.clipAtual !== 'parado_2') trocar('parado_2', .25);
  } else if (danca.tipo === 'pulinhos') { // pulinhos de alegria, virando pros lados
    const f = (s * 2.2) % 1; tio.obj.position.y = Math.sin(f * Math.PI) * .13; tio.yaw = Math.sin(s * 2.2 * Math.PI / 2) * .5;
    O.Head?.rotateX(Math.sin(s * 13.8) * .12);
  } else { // rebolado: o corpo balança de um lado pro outro no ritmo, cabeça e rabo junto
    tio.yaw = Math.sin(s * 3.1) * .35; tio.obj.position.y = Math.abs(Math.sin(s * 6.2)) * .035;
    O.Torso?.rotateZ(Math.sin(s * 6.2) * .18); O.Head?.rotateZ(Math.sin(s * 6.2 + 1) * .2); O.Neck1?.rotateY(Math.sin(s * 3.1) * .2);
  }
}
async function levantaEDanca(segundos = 9, tipo) {
  if (tio.estado !== 'sentado') return;
  tio.estado = 'dancando';
  const c = tipo || (() => { const op = DANCAS.filter(d => d !== ultDanca); return ultDanca = op[Math.floor(Math.random() * op.length)]; })();
  comecaDanca(c);
  await espera(segundos);
  if (tio.estado !== 'dancando') return; // o Diego pegou o controle no meio
  paraDanca(); await viraFrente(); sentar(.4);
}
// "zoomies": corrida maluca de alegria em volta da calçada (quando vira a batalha ou chega um agrado enorme)
async function corridaMaluca(segundos = 10) {
  tio.estado = 'acao'; paraDanca();
  const fim = performance.now() + segundos * 1000, pts = [[LIM.xMin, LIM.zMax], [LIM.xMax - .1, LIM.zMax - .05], [LIM.xMax - .1, LIM.zMin], [LIM.xMin + .05, LIM.zMin + .05]];
  let i = Math.floor(Math.random() * 4);
  while (performance.now() < fim) { const [x, z] = pts[i++ % 4]; await andaAte(x, z, 2.2, true); if (Math.random() < .3) { trocar('galopando_e_pulando', .15); await espera(.6); } }
  await voltaCentro();
}
// finge de morto (perdeu a batalha): cai de lado, fica um tempinho e levanta sacudindo
async function fingeDeMorto(segundos = 7) {
  tio.estado = 'acao'; paraDanca(); await viraFrente(.3);
  trocar('morrendo', .25); await espera(segundos);
  const a = tio.acts.morrendo; a.timeScale = -1.6; a.paused = false; a.play(); await espera(a.getClip().duration / 1.6 + .1);
  sacode = performance.now() / 1000; sentar(.3);
}
// guarda de batalha (começo da batalha / "tep tep"): late e dá uns pulinhos
async function guardaBatalha(segundos = 6) {
  tio.estado = 'acao'; paraDanca(); await viraFrente(.3);
  const fim = performance.now() + segundos * 1000;
  while (performance.now() < fim) {
    trocar('atacando', .2); await espera(tio.acts.atacando.getClip().duration * .95);
    trocar('pulo', .15); await espera(Math.min(1, tio.acts.pulo.getClip().duration));
  }
  sentar(.4);
}
// espirro (no lugar da tosse do Julius): cabeça pra trás, atchim e sacode a cabeça
let espirro = 0, sacode = 0;
async function espirra() { espirro = performance.now() / 1000; await espera(1.6); }
// vai até a tigela beber água (de vez em quando, sozinho)
async function vaiTigela() {
  if (tio.estado !== 'sentado' || !tio.acts.comendo) return;
  tio.estado = 'acao'; tio.gesto = true; tio.cancela = false;
  const para = () => { if (!tio.cancela) return false; tio.gesto = false; tio.cancela = false; sentar(.3); return true; };
  await andaAte(rua.tigela.x - .05, rua.tigela.z + .42, .55); if (para()) return;
  await gira(tio.yaw, tio.yaw + angDif(tio.yaw, Math.PI), .4); if (para()) return;
  trocar('comendo', .3);
  for (let i = 0; i < 9; i++) { await espera(.5); if (para()) return; }
  tio.gesto = false; await voltaCentro();
}
// cheira o chão (parado de cabeça baixa)
async function cheira() {
  if (tio.estado !== 'sentado' || !tio.acts.parado_cabeca_baixa_2) return;
  tio.estado = 'acao'; tio.gesto = true; tio.cancela = false; trocar('parado_cabeca_baixa_2', .4);
  for (let i = 0; i < 7 && !tio.cancela; i++) await espera(.5);
  tio.gesto = false; tio.cancela = false; sentar(.5);
}
let proximoGesto = Infinity; // começa a contar quando o modelo carrega

async function fazAcao(a, sub) {
  if (!pronto || !a) return;
  if (tio.gesto) tio.cancela = true; // bebendo água ou cheirando o chão: larga e vem
  const t0 = performance.now(); while (!['sentado', 'controle', 'dancando'].includes(tio.estado) && performance.now() - t0 < 25000) await espera(.2);
  if (tio.estado === 'dancando' || tio.estado === 'controle') { paraDanca(); tio.estado = 'sentado'; await viraFrente(.3); }
  if (tio.estado !== 'sentado') return;
  if (a === 'tosse') return espirra();
  if (a === 'diva') return /perd/.test(sub || '') ? fingeDeMorto(7) : corridaMaluca(9);
  if (a === 'danca') return levantaEDanca(9);
  if (a === 'levanta' || a === 'boxe') return guardaBatalha(a === 'boxe' ? 7 : 6);
}

// ossos vivos: rabo abanando, orelhas, respiração, cabeça acompanhando a fala
function ossosVivos(t, dt) {
  const O = tio.ossos, fala = tio.falando ? 1 : 0, feliz = fala || tio.estado === 'dancando' || batalha.ativa ? 1 : 0;
  const vel = 7 + feliz * 9, amp = .35 + feliz * .25;
  O.Tail1?.rotateY(Math.sin(t * vel) * amp); O.Tail2?.rotateY(Math.sin(t * vel - .6) * amp * .8); O.Tail3?.rotateY(Math.sin(t * vel - 1.2) * amp * .6);
  O.Torso2?.rotateX(Math.sin(t * 1.9) * .015);
  if (['sentado', 'controle'].includes(tio.estado) && tio.clipAtual?.startsWith('parado')) {
    O.Head?.rotateY(Math.sin(t * .31) * .22 * (1 - fala * .7)); // olha em volta
    O.Head?.rotateX(Math.sin(t * .23) * .06);
  }
  if (fala) { // "fala": a cabeça acompanha a voz (sobe e desce), as orelhas mexem
    const v = tio.voz || 0;
    O.Head?.rotateX(-v * .22 + Math.sin(t * 9) * .03 * v); O.Neck1?.rotateX(-v * .08);
    O.Head?.rotateZ(Math.sin(t * 2.3) * .08);
  }
  for (const n of ['Ear1L', 'Ear1R']) O[n]?.rotateX(Math.sin(t * (fala ? 5 : 1.3) + (n.endsWith('L') ? 0 : 1.7)) * (fala ? .18 : .06));
  // espirro e sacudida
  const se = t - espirro; if (se < 1.4) { const w = se < .6 ? suave(se / .6) : 0, b = se >= .6 && se < .9 ? Math.sin((se - .6) / .3 * Math.PI) : 0; O.Head?.rotateX(-.45 * w + .55 * b); if (se > .9) O.Head?.rotateZ(Math.sin(se * 40) * .35 * (1.4 - se) / .5); }
  const ss = t - sacode; if (ss < 1.2) { const k = (1.2 - ss) / 1.2; O.Torso?.rotateZ(Math.sin(ss * 38) * .25 * k); O.Head?.rotateZ(Math.sin(ss * 38 + .5) * .35 * k); }
}

// ultraleve: a rua e os objetos passam pra um material bem mais barato (Lambert, sem reflexo),
// e o Caramelo continua com o material bonito (é ele que o público olha)
function simplificaCena() {
  const troca = new Map();
  scene.traverse((o) => {
    if (!o.isMesh || o.isSkinnedMesh) return;
    const mats = [].concat(o.material);
    const novos = mats.map((m) => {
      if (!m || !(m.isMeshStandardMaterial || m.isMeshPhysicalMaterial)) return m;
      if (troca.has(m)) return troca.get(m);
      const n = new THREE.MeshLambertMaterial({ color: m.color, map: m.map, emissive: m.emissive, emissiveMap: m.emissiveMap, emissiveIntensity: m.emissiveIntensity, transparent: m.transparent, opacity: m.opacity, side: m.side, alphaTest: m.alphaTest, depthWrite: m.depthWrite, vertexColors: m.vertexColors });
      troca.set(m, n); return n;
    });
    o.material = Array.isArray(o.material) ? novos : novos[0];
  });
  console.log('ultraleve: ' + troca.size + ' materiais simplificados');
}

// ---------------- controle pelo teclado (o Diego "joga" com o Caramelo):
// W/A/S/D (ou setas) anda pela calçada, Espaço pula, Shift dança (aperta de novo pra trocar de dança)
const teclas = new Set(); let ultimoControle = -1e9, pulando = false, dancaManualAte = 0, ultDancaManual = '';
const TECLAS_ANDAR = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
const ehCampo = (e) => e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
addEventListener('keydown', (e) => {
  if (ehCampo(e)) return;
  if (TECLAS_ANDAR[e.code]) { teclas.add(e.code); e.preventDefault(); ultimoControle = performance.now(); }
  else if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) pula(); }
  else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') { if (!e.repeat) dancaTeclado(); }
  else if (e.code === 'KeyP' && !e.repeat) { piloto.ativo = !piloto.ativo; piloto.alvo = null; setStatus(piloto.ativo ? 'Piloto automático LIGADO (P desliga)' : 'Piloto automático desligado (P liga)', true); }
});
// piloto automático (&piloto=1 ou tecla P): parece que o Diego está jogando — o Caramelo dá umas voltinhas
// pela calçada, às vezes pula ou dança, e sempre para de frente pra câmera pra falar com o chat
const piloto = { ativo: qs.get('piloto') === '1', prox: performance.now() + 6000, alvo: null, ultDanca: 0 };
function pilotoDir(now) {
  if (!piloto.ativo || teclas.size) { piloto.alvo = null; return null; }
  const p = tio.obj.position;
  if (piloto.alvo) {
    const dx = piloto.alvo.x - p.x, dz = piloto.alvo.z - p.z, d = Math.hypot(dx, dz);
    if (d < .08 || now > piloto.alvo.ate || !['controle', 'sentado'].includes(tio.estado)) {
      piloto.alvo = null; piloto.prox = now + 7000 + Math.random() * 9000;
      const r = Math.random();
      if (r < .22) setTimeout(pula, 250);
      else if (r < .34 && now - piloto.ultDanca > 90000 && !tio.falando) { piloto.ultDanca = now; setTimeout(dancaTeclado, 400); }
      return null;
    }
    return [dx / d, dz / d];
  }
  if (now < piloto.prox || tio.estado !== 'sentado' || tio.falando || tocando || fila.length) return null;
  let x, z, k = 0; do { x = LIM.xMin + .15 + Math.random() * (LIM.xMax - LIM.xMin - .3); z = LIM.zMin + .1 + Math.random() * (LIM.zMax - LIM.zMin - .2); k++; } while (Math.hypot(x - p.x, z - p.z) < .5 && k < 8);
  piloto.alvo = { x, z, ate: now + 3500 };
  return null;
}
addEventListener('keyup', (e) => teclas.delete(e.code));
addEventListener('blur', () => teclas.clear());
const livreParaControle = () => ['sentado', 'controle', 'dancando'].includes(tio.estado);
function pula() {
  if (!pronto || pulando || !livreParaControle()) return;
  ultimoControle = performance.now();
  if (tio.estado === 'dancando') { paraDanca(); tio.estado = 'controle'; }
  if (tio.estado === 'sentado') tio.estado = 'controle';
  pulando = true; const t0 = performance.now(), T = .6, H = .28; const antes = tio.clipAtual; trocar('pulo', .12);
  anima(() => { const k = Math.min(1, (performance.now() - t0) / 1000 / T); tio.obj.position.y = Math.sin(k * Math.PI) * H; if (k >= 1) { tio.obj.position.y = 0; pulando = false; if (tio.clipAtual === 'pulo') { if (antes === 'andando' || antes === 'galopando') trocar(antes, .15); else emPe(.25); } return false; } });
}
function dancaTeclado() {
  if (!pronto || !livreParaControle()) return;
  ultimoControle = performance.now();
  const op = DANCAS.filter(d => d !== ultDancaManual && d !== ultDanca);
  ultDancaManual = op[Math.floor(Math.random() * op.length)];
  tio.estado = 'dancando'; dancaManualAte = performance.now() + 15000;
  tio.yaw = 0; comecaDanca(ultDancaManual);
}
const VEL = 1.1, _dir = new THREE.Vector2();
function controleTeclado(dt, now) {
  if (!pronto) return;
  _dir.set(0, 0); for (const k of teclas) { const d = TECLAS_ANDAR[k]; if (d) { _dir.x += d[0]; _dir.y += d[1]; } }
  const pd = pilotoDir(now); if (pd) { _dir.set(pd[0], pd[1]); }
  const andando = _dir.lengthSq() > 0;
  // dança manual acaba sozinha depois de um tempo (fica parado onde está, de frente)
  if (tio.estado === 'dancando' && dancaManualAte && now > dancaManualAte && !andando) { dancaManualAte = 0; paraDanca(); tio.estado = 'controle'; emPe(.5); }
  if (andando) {
    if (teclas.size) ultimoControle = now; else piloto.andou = now;
    if (!livreParaControle()) return; // fingindo de morto ou na corrida maluca: espera
    if (tio.estado !== 'controle') { if (tio.estado === 'dancando') paraDanca(); tio.estado = 'controle'; dancaManualAte = 0; }
    const clipe = teclas.size ? 'galopando' : 'andando', vel = teclas.size ? VEL : .7; // no teclado ele trota; no piloto vai andando
    if (!pulando && (tio.clipAtual !== clipe || !tio.acts[clipe].isRunning())) trocar(clipe, .25); // só começa uma vez (senão desliza)
    _dir.normalize();
    const p = tio.obj.position;
    p.x = Math.max(LIM.xMin, Math.min(LIM.xMax, p.x + _dir.x * vel * dt));
    p.z = Math.max(LIM.zMin, Math.min(LIM.zMax, p.z + _dir.y * vel * dt));
    const want = Math.atan2(_dir.x, _dir.y); let dy = Math.atan2(Math.sin(want - tio.yaw), Math.cos(want - tio.yaw));
    tio.yaw += Math.sign(dy) * Math.min(Math.abs(dy), 9 * dt);
    tio.parouEm = 0;
  } else if (tio.estado === 'controle') {
    // soltou as teclas: para e vira de frente pra câmera; logo depois volta a conversar normal (estado "sentado" = em pé parado)
    if (!tio.parouEm) { tio.parouEm = now; if (!pulando) emPe(.3); }
    let dy = Math.atan2(Math.sin(-tio.yaw), Math.cos(-tio.yaw)); tio.yaw += Math.sign(dy) * Math.min(Math.abs(dy), 7 * dt);
    if (Math.abs(dy) < .02 && !pulando && now - tio.parouEm > 350) { tio.yaw = 0; tio.parouEm = 0; tio.estado = 'sentado'; }
  }
}

// ---------------- streamer da bolinha: reage ao que acontece (sem falar por enquanto)
const streamer = criaStreamer({ ativo: qs.get('streamer') !== '0', leve: LEVE, ultra: LEVE2 }); window.__streamer = streamer;

// ---------------- câmera: sempre em movimento leve e enquadrando o Caramelo
const camPos = new THREE.Vector3(0, 1.0, 2.4), camLook = new THREE.Vector3(0, .5, 0);
const _cp = new THREE.Vector3(), _cl = new THREE.Vector3();
function alvoCamera(t) {
  const dist = 2.75 - (batalha.ativa ? .25 : 0) - (tio.falando && tio.estado === 'sentado' ? .2 : 0);
  const x = Math.sin(t * .11) * .3 + Math.sin(t * .037) * .15;
  const p = tio.obj ? tio.obj.position : _cl.set(0, 0, 0), ox = p.x * .65, oz = p.z, oy = p.y;
  _cp.set(x + ox, .95 + oy * .4 + Math.sin(t * .09) * .05, dist + oz);
  _cl.set(x * .25 + ox, .55 + oy * .4, oz - .1);
  return [_cp, _cl];
}

// ---------------- balão de fala
const balao = document.getElementById('balao');
const bFoto = document.getElementById('b-foto'), bNome = document.getElementById('b-nome'), bPerg = document.getElementById('b-perg'), bResp = document.getElementById('b-resp');
const tmpV = new THREE.Vector3(); let bw = 0, bh = 0, bx = -1, by = -1;
function posicionaBalao() { // fixo lá em cima, centralizado (na batalha um pouco mais abaixo, onde o TikTok não corta)
  if (balao.style.display === 'none') return;
  if (!bw) { bw = balao.offsetWidth; bh = balao.offsetHeight; }
  const x = Math.round((SW - bw) / 2), y = Math.round(batalha.ativa ? SH * .145 : SH * .035);
  if (x !== bx || y !== by) { bx = x; by = y; balao.style.transform = `translate(${x}px, ${y}px)`; }
}

// ---------------- voz e fila de falas
const fila = []; let tocando = false;
const audioEl = new Audio(); let actx = null; audioEl.crossOrigin = 'anonymous';
const GANHO = Math.max(.2, Math.min(5, parseFloat(qs.get('volume') || '2.8')));
let mestre = null;
function saida() { if (mestre && mestre.context === actx) return mestre; const lim = actx.createDynamicsCompressor(); lim.threshold.value = -3; lim.knee.value = 2; lim.ratio.value = 20; lim.attack.value = .001; lim.release.value = .12; lim.connect(actx.destination); return (mestre = lim); }
let amplificado = false, volume = null; const _buf = new Uint8Array(512);
async function amplifica() {
  if (amplificado) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state !== 'running') { try { await Promise.race([actx.resume(), new Promise(r => setTimeout(r, 300))]); } catch { } }
    if (actx.state !== 'running') return;
    amplificado = true;
    const src = actx.createMediaElementSource(audioEl), g = actx.createGain(); g.gain.value = GANHO;
    volume = actx.createAnalyser(); volume.fftSize = 512; src.connect(volume); // pra boca acompanhar a voz
    const comp = actx.createDynamicsCompressor(); comp.threshold.value = -16; comp.knee.value = 6; comp.ratio.value = 5; comp.attack.value = .003; comp.release.value = .2;
    src.connect(g); g.connect(comp); comp.connect(saida());
  } catch (e) { relata('amplificador falhou: ' + e.message); }
}
let temVoz = true, somDaFala = true;
function relata(t) { console.warn(t); try { window.__sock && window.__sock.emit('log', t); } catch { } }
let diegoFalando = false;
async function falarAudio(texto, audioUrl, ehDiego) {
  let dur = Math.max(2.5, texto.length / 14), fim, tocou = false;
  const done = new Promise(res => fim = res);
  const mudo = !somDaFala; if (mudo) audioUrl = null;
  if (audioUrl) {
    try {
      audioEl.src = audioUrl; audioEl.volume = 1; await amplifica(); await audioEl.play(); tocou = true;
      audioEl.onended = () => fim(); audioEl.onerror = () => fim();
      await new Promise(r => { if (isFinite(audioEl.duration)) r(); else audioEl.onloadedmetadata = r; setTimeout(r, 800); });
      if (isFinite(audioEl.duration)) dur = audioEl.duration;
    } catch (e) { relata('áudio 1 falhou: ' + (e && (e.name + ' ' + e.message))); }
    if (!tocou) {
      try {
        actx = actx || new (window.AudioContext || window.webkitAudioContext)();
        if (actx.state !== 'running') { try { await Promise.race([actx.resume(), new Promise(r => setTimeout(r, 400))]); } catch { } }
        if (actx.state !== 'running') throw new Error('som bloqueado: clique na tela');
        const ab = await actx.decodeAudioData(await (await fetch(audioUrl)).arrayBuffer());
        const src = actx.createBufferSource(); src.buffer = ab; const g2 = actx.createGain(); g2.gain.value = GANHO; src.connect(g2); g2.connect(saida());
        src.onended = () => fim(); src.start(); tocou = true; dur = ab.duration;
      } catch (e) { relata('áudio 2 falhou: ' + (e && (e.name + ' ' + e.message))); }
    }
  }
  if (!tocou && !audioUrl && !mudo && 'speechSynthesis' in window) {
    const u = new SpeechSynthesisUtterance(texto); u.lang = 'pt-BR'; u.rate = ehDiego ? 1.08 : batalha.ativa ? 1.3 : 1.02; u.pitch = ehDiego ? 1.15 : .95; // na batalha: mais rápido
    const vs = speechSynthesis.getVoices().filter(v => /pt[-_]BR/i.test(v.lang));
    const v = vs.find(v => /antonio|daniel|ricardo|male|masculin/i.test(v.name) && !/female|feminin|maria|francisca|luciana/i.test(v.name)) || vs[0];
    if (v) u.voice = v;
    u.onend = () => fim(); u.onerror = () => fim(); speechSynthesis.cancel(); speechSynthesis.speak(u); tocou = true;
  }
  const t0 = performance.now(); let ultimo = -1;
  const tick = () => { if (ehDiego) return; const k = Math.min(1, (performance.now() - t0) / (dur * 1000 * .92)); const nn = Math.ceil(texto.length * k); if (nn !== ultimo) { ultimo = nn; bResp.textContent = texto.slice(0, nn); bw = 0; } if (k < 1 && tio.falando) requestAnimationFrame(tick); };
  tick();
  const limite = new Promise(r => setTimeout(r, (dur + 6) * 1000));
  if (!tocou) setTimeout(() => fim(), dur * 1000);
  const minimo = new Promise(r => setTimeout(r, Math.max(2500, texto.length / 15 * 1000)));
  await Promise.race([Promise.all([done, minimo]), limite]);
  bResp.textContent = texto;
}
const falasVistas = new Set();
function receberFala(f) {
  if (f.id) { if (falasVistas.has(f.id)) return; falasVistas.add(f.id); if (falasVistas.size > 300) falasVistas.clear(); }
  if (f.batalha) atualizaBatalha(f.batalha);
  if (f.tipo === 'batalha') { const i = fila.findIndex(x => x.tipo !== 'batalha'); if (i >= 0) { fila.splice(i, 0, f); tocarProxima(); return; } }
  fila.push(f); tocarProxima();
}
let tocandoDesde = 0;
setInterval(() => { if (tocando && performance.now() - tocandoDesde > 120000) { relata('fala travada: destravando'); tocando = false; tio.falando = false; tocarProxima(); } }, 5000);
const FOTO_VAZIA = (n) => 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><rect width="40" height="40" fill="#f59e0b"/><text x="20" y="27" font-size="20" text-anchor="middle" fill="#fff" font-family="Arial">' + ((n || '?')[0] || '?').toUpperCase() + '</text></svg>');
async function tocarProxima() {
  if (tocando || !fila.length) return;
  tocando = true; tocandoDesde = performance.now();
  const f = fila.shift();
  if (f.tipo === 'streamer') { // fala do Diego: só a voz dele (sem legenda nem balão), e a bolinha mexe com a voz
    somDaFala = temVoz; diegoFalando = true; streamer.fala(true);
    await falarAudio(f.resposta, f.audio, true);
    diegoFalando = false; streamer.fala(false);
    await espera(.5); if (f.onDone) f.onDone(); tocando = false; setTimeout(tocarProxima, 300); return;
  }

  // balão: só nos comentários, agrados e chegadas (falando sozinho ou na batalha é só a voz, com a legenda embaixo)
  // comentário: sem balão (a tela fica limpa na batalha); ele responde chamando a pessoa pelo nome e a resposta sai na legenda
  const comBalao = f.tipo === 'presente' || f.tipo === 'chegada';
  if (comBalao) {
    bFoto.src = f.foto || FOTO_VAZIA(f.nome); bNome.textContent = f.nome ? '@' + f.nome : '';
    bPerg.textContent = '';
    if (f.presenteImg) { const im = document.createElement('img'); im.className = 'presente-img'; im.src = f.presenteImg; im.alt = ''; im.onerror = () => { im.src = 'img/coracao.png'; }; bPerg.appendChild(im); if ((f.qtd || 1) > 1) { const q = document.createElement('span'); q.className = 'presente-qtd'; q.textContent = f.qtd + 'x'; bPerg.appendChild(q); } }
    else bPerg.textContent = f.pergunta || (f.tipo === 'chegada' ? 'chegou na live 👋' : '');
    bPerg.style.display = bPerg.childNodes.length ? 'flex' : 'none';
    balao.classList.toggle('vip', !!f.vip);
    balao.style.display = 'flex'; bw = 0; balao.classList.remove('sai'); void balao.offsetWidth; balao.classList.add('entra');
  }
  legenda(f.tipo === 'batalha' || f.tipo === 'monologo' || f.tipo === 'comentario' ? f.resposta : '');
  bResp.textContent = '';
  somDaFala = temVoz;
  // movimento: na peruca, ele fala depois de vestido; nos outros, fala já levantando
  let mov = Promise.resolve();
  if (f.acao === 'diva') { mov = fazAcao('diva', f.sub); await espera(1.2); }
  else if (f.acao === 'tosse') { await fazAcao('tosse'); }
  else if (f.acao) mov = fazAcao(f.acao, f.sub);
  // começa a fala parado: troca o "parado" (variedade)
  if (tio.estado === 'sentado' && !f.acao) { tio.parado = Math.random() < .5 ? 'parado' : 'parado_2'; emPe(.5); }
  tio.falando = true;
  await falarAudio(f.resposta, f.audio);
  tio.falando = false;
  await Promise.race([mov, espera(f.acao === 'diva' ? 25 : 15)]);
  await espera(.9);
  if (comBalao) { balao.classList.remove('entra'); balao.classList.add('sai'); await espera(.35); balao.style.display = 'none'; }
  legenda('');
  if (f.onDone) f.onDone();
  tocando = false;
  setTimeout(tocarProxima, 400);
}
const legEl = document.getElementById('legenda');
function legenda(t) { if (!t) { legEl.classList.remove('mostra'); return; } legEl.textContent = t; legEl.classList.remove('mostra'); void legEl.offsetWidth; legEl.classList.add('mostra'); }

// ---------------- batalha (o que a tela mostra)
const faixa = document.getElementById('faixa-batalha');
function atualizaBatalha(b) {
  const comecou = b.ativa && !batalha.ativa;
  batalha = b;
  palco.classList.toggle('em-batalha', !!b.ativa);
  if (comecou) { faixa.querySelector('span').textContent = 'VS ' + (b.oponente || 'oponente'); faixa.classList.remove('mostra'); void faixa.offsetWidth; faixa.classList.add('mostra'); }
}


// ---------------- loop
const clock = new THREE.Clock(); const perf = { n: 0, t: 0 };
// &fps=30: desenha no máximo 30 quadros por segundo (o PC sem placa de vídeo aguenta a imagem nítida sem travar)
const FPS_MAX = Math.max(15, Math.min(60, parseInt(qs.get('fps') || '60', 10) || 60)); let ultQuadro = 0;
function nivelAudio() { if (!volume || audioEl.paused) return 0; volume.getByteTimeDomainData(_buf); let s = 0; for (let i = 0; i < _buf.length; i++) { const d = (_buf[i] - 128) / 128; s += d * d; } return Math.min(1, Math.sqrt(s / _buf.length) * 5.5); }
function loop() {
  requestAnimationFrame(loop);
  if (FPS_MAX < 60) { const agora = performance.now(); if (agora - ultQuadro < 1000 / FPS_MAX - 3) return; ultQuadro = agora; }
  const dt = Math.min(clock.getDelta(), window.__DTMAX || .05), now = performance.now(), t = now / 1000;
  if (pronto) {
    tio.obj.rotation.set(0, tio.yaw, 0);
    // os ossos que o código mexe voltam ao que a animação mandou (senão as correções se acumulam)
    if (tio.ossosMexidos) for (const [o, q] of tio.ossosMexidos) o.quaternion.copy(q);
    tio.mixer.update(dt);
    if (!tio.ossosMexidos) tio.ossosMexidos = ['Head', 'Neck1', 'Torso', 'Torso2', 'Tail1', 'Tail2', 'Tail3', 'Ear1L', 'Ear1R'].map(n => tio.ossos[n]).filter(Boolean).map(o => [o, new THREE.Quaternion()]);
    for (const [o, q] of tio.ossosMexidos) q.copy(o.quaternion);
    // volume da voz do Caramelo (pra cabeça acompanhar a fala)
    let alvoV = 0;
    if (tio.falando) alvoV = volume && !audioEl.paused ? nivelAudio() : Math.max(0, Math.sin(now / 95) * .5 + Math.sin(now / 57) * .35 + .25);
    tio.voz = (tio.voz || 0) + (alvoV - (tio.voz || 0)) * Math.min(1, dt * (alvoV > (tio.voz || 0) ? 22 : 12));
    aplicaDanca(dt, t);
    ossosVivos(t, dt);
    // de vez em quando, sozinho: bebe água ou cheira o chão (fora da batalha, sem ninguém controlando)
    if (tio.estado === 'sentado' && !tio.falando && !tocando && !fila.length && !batalha.ativa && now > proximoGesto && now - ultimoControle > 30000) {
      proximoGesto = now + 25000 + Math.random() * 25000; (Math.random() < .5 ? vaiTigela : cheira)();
    }
    controleTeclado(dt, now);
    const nivelDiego = diegoFalando ? nivelAudio() : 0;
    streamer.anima(t, { nivelVoz: nivelDiego, dx: _dir.x, dz: _dir.y, jogando: teclas.size > 0 || pulando || (tio.estado === 'dancando' && dancaManualAte > 0) || now - ultimoControle < 2500 || now - (piloto.andou || 0) < 2500 });
    for (let k = animadores.length - 1; k >= 0; k--) if (animadores[k](dt) === false) animadores.splice(k, 1);
    rua.atualiza(dt, t, batalha);
    const [cp, cl] = alvoCamera(t), k = 1 - Math.exp(-dt * 1.6);
    camPos.lerp(cp, k); camLook.lerp(cl, 1 - Math.exp(-dt * 3));
    camera.position.copy(camPos); camera.lookAt(camLook); if (window.__CAMF) window.__CAMF(camera);
    luzFrente.position.copy(camPos); luzFrente.position.y += 1.5; luzFrente.target.position.set(0, .4, tio.obj.position.z);
  }
  renderer.render(scene, camera);
  posicionaBalao();
  perf.n++; perf.t += dt;
  if (perf.t > 2) { const fps = perf.n / perf.t; perf.n = 0; perf.t = 0; const alvo = fps < FPS_MAX * .75 ? Math.max(LEVE ? ESCALA_MIN : FPS_MAX < 60 ? .85 : .6, escala - .1) : fps > FPS_MAX * .96 && escala < Math.min(ESCALA_MAX, devicePixelRatio || 1) ? escala + .05 : escala; if (alvo !== escala) { escala = alvo; renderer.setPixelRatio(escala); } }
}
loop();

// ---------------- novo seguidor: faixa curta no topo
const segEl = document.getElementById('seguiu'); const segFila = []; let segAtivo = false;
function novoSeguidor(s) { if (segFila.length >= 6) segFila.pop(); segFila.push(s); if (!segAtivo) proximoSeguidor(); }
function proximoSeguidor() {
  const s = segFila.shift(); if (!s) { segAtivo = false; return; }
  segAtivo = true;
  segEl.querySelector('img').src = s.foto || FOTO_VAZIA(s.nome);
  segEl.querySelector('span').textContent = '@' + (s.nome || '').slice(0, 22);
  segEl.classList.remove('mostra'); void segEl.offsetWidth; segEl.classList.add('mostra');
  setTimeout(() => { segEl.classList.remove('mostra'); setTimeout(proximoSeguidor, 300); }, 3800);
}

// ---------------- conexão com o servidor
const status = document.getElementById('status');
function setStatus(t, ok) { status.textContent = t; status.className = ok ? 'ok' : ''; status.style.opacity = 1; clearTimeout(setStatus.t); setStatus.t = setTimeout(() => status.style.opacity = 0, ok ? 6000 : 12000); }
function botoesTeste(sock) {
  if (document.getElementById('testes')) return;
  const box = document.createElement('div'); box.id = 'testes';
  const bt = (txt, cmd, cls) => { const b = document.createElement('button'); b.textContent = txt; if (cls) b.className = cls; b.onclick = () => cmd === 'tigela' ? vaiTigela() : sock.emit('teste', cmd); box.appendChild(b); };
  bt('💬 Comentário', 'comentario'); bt('🌹 Agrado', 'presente'); bt('💃 Pedir dança', 'danca'); bt('🐕 Dança sozinho', 'sozinho'); bt('🤧 Espirro', 'tosse'); bt('🐾 Late + tep tep', 'boxe'); bt('💧 Tigela', 'tigela'); bt('🎧 Diego fala', 'diego_chat');
  bt('⚔️ Começar batalha', 'b_inicio', 'b'); bt('😬 Perdendo', 'b_perdendo', 'b'); bt('😎 Virou', 'b_ganhando', 'b'); bt('🗯️ Provocar', 'b_provoca', 'b');
  bt('🌹x4 Pequenos', 'ag_pequenos'); bt('🍩 Médio', 'ag_medio'); bt('🦁 Grande', 'ag_grande'); bt('👑 Lendário', 'ag_lendario'); bt('🌌 Absurdo', 'ag_absurdo');
  bt('⏱️ Últimos seg.', 'b_final', 'b'); bt('🏆 Ganhou', 'b_ganhou', 'b'); bt('💀 Perdeu (finge de morto)', 'b_perdeu', 'b');
  const esconde = document.createElement('button'); esconde.textContent = '🙈'; esconde.title = 'esconder botões'; esconde.onclick = () => box.classList.toggle('mini'); box.appendChild(esconde);
  palco.appendChild(box);
}
export function iniciar(cfg) {
  Object.assign(CFG, cfg);
  try { localStorage.setItem('carameloBatalha', JSON.stringify({ usuario: CFG.usuario, voz: CFG.voz })); } catch { }
  document.getElementById('inicio').style.display = 'none';
  amplifica();
  if (CFG.demo || typeof io === 'undefined') { // demonstração: tudo no navegador, sem servidor
    try { speechSynthesis.getVoices(); } catch { }
    botoesTeste(criaDemo({ receberFala, atualizaBatalha, setStatus }));
    setStatus('Demonstração: toque nos botões (voz do navegador)', true); return;
  }
  const sock = io();
  if (CFG.modoTeste) botoesTeste(sock);
  sock.on('connect', () => sock.emit('iniciar', { usuario: CFG.usuario, voz: CFG.voz, teste: !!CFG.modoTeste }));
  sock.on('status', (s) => setStatus(s.texto, s.ok));
  sock.on('fala', (f) => { f.onDone = () => sock.emit('tocou', f.id); receberFala(f); });
  sock.on('batalha', atualizaBatalha);
  sock.on('seguiu', novoSeguidor);
  sock.on('papel', (p) => { temVoz = !!p.voz; if (!temVoz) setStatus('Esta tela está sem voz (a voz sai só em uma tela, sem eco)', true); });
  sock.on('disconnect', () => setStatus('Servidor desconectado, tentando de novo…'));
  window.__sock = sock;
}
document.getElementById('in-user').value = CFG.usuario;
document.getElementById('in-voz').value = CFG.voz;
document.getElementById('btn-live').onclick = () => { const u = document.getElementById('in-user').value.replace(/^@/, '').trim(); if (!u) return alert('Digite o @ da live'); iniciar({ usuario: u, voz: document.getElementById('in-voz').value.trim() }); };
document.getElementById('btn-teste').onclick = () => iniciar({ usuario: '', voz: document.getElementById('in-voz').value.trim(), modoTeste: true });
if (CFG.auto && CFG.usuario) iniciar({});
if (qs.get('teste') === '1') iniciar({ modoTeste: true });
document.addEventListener('pointerdown', () => { amplifica(); try { actx && actx.resume(); } catch { } });
window.__tio = tio; window.__acao = fazAcao; window.__bat = atualizaBatalha; window.__fala = receberFala; window.__pose = (n, tt) => { tio.estado = 'teste'; trocar(n, .01); const a = tio.acts[n]; a.time = tt < 0 ? a.getClip().duration + tt : tt; a.timeScale = 0; }; window.__danca = (d) => { tio.estado = 'sentado'; levantaEDanca(9, d); };

// ---------------- música de fundo (parte 2 da trilha), em loop e bem baixinha: ~30% do volume da voz
// (a voz sai com ganho e compressor; a música já vem alta, então 0.3 no elemento fica perto de 30% da fala)
const MUSICA_VOL = Math.max(0, Math.min(1, parseFloat(qs.get('musica') ?? '0.3')));
const musica = { el: null, v: 0, tocando: false };
setInterval(() => {
  if (MUSICA_VOL <= 0 || window.DEMO) return; // no teste fica sem música
  const deve = pronto && temVoz;
  if (deve && !musica.tocando) {
    if (!musica.el) { musica.el = new Audio('sons/musica.mp3'); musica.el.loop = true; musica.el.preload = 'auto'; musica.el.volume = 0; }
    musica.tocando = true; musica.el.play().catch(() => { musica.tocando = false; });
  }
  if (!musica.el) return;
  musica.v += ((deve ? MUSICA_VOL : 0) - musica.v) * .2; // entra e sai suave
  musica.el.volume = Math.max(0, Math.min(1, musica.v));
}, 250);
