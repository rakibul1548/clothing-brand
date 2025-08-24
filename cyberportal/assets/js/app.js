/* Utilities */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

/* Theme */
const themeToggle = $('#theme-toggle');
const root = document.documentElement;
const savedTheme = localStorage.getItem('theme');
if (savedTheme) root.setAttribute('data-theme', savedTheme);
updateThemeButton();

themeToggle.addEventListener('click', () => {
  const current = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  const next = current === 'light' ? 'dark' : 'light';
  root.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
  updateThemeButton();
});

function updateThemeButton() {
  const isLight = root.getAttribute('data-theme') === 'light';
  themeToggle.setAttribute('aria-pressed', String(isLight));
  themeToggle.querySelector('.icon').textContent = isLight ? '🌞' : '🌙';
}

/* Sound */
const soundToggle = $('#sound-toggle');
let soundEnabled = localStorage.getItem('sound') !== 'off';
soundToggle.setAttribute('aria-pressed', String(soundEnabled));
updateSoundIcon();
let audioCtx;

soundToggle.addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  localStorage.setItem('sound', soundEnabled ? 'on' : 'off');
  soundToggle.setAttribute('aria-pressed', String(soundEnabled));
  updateSoundIcon();
  ping();
});

function updateSoundIcon() {
  soundToggle.querySelector('.icon').textContent = soundEnabled ? '🔊' : '🔇';
}

function ping(freq = 640, duration = 0.08, volume = 0.05) {
  if (!soundEnabled) return;
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const o = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  o.type = 'triangle'; o.frequency.value = freq;
  g.gain.value = volume;
  o.connect(g).connect(audioCtx.destination);
  o.start();
  o.stop(audioCtx.currentTime + duration);
}

/* Navbar */
const hamburger = $('#hamburger');
const mobileMenu = $('#mobile-menu');

hamburger.addEventListener('click', () => {
  const expanded = hamburger.classList.toggle('active');
  hamburger.setAttribute('aria-expanded', String(expanded));
  if (expanded) {
    mobileMenu.removeAttribute('hidden');
  } else {
    mobileMenu.setAttribute('hidden', '');
  }
  ping(520, 0.06);
});

$$('.mobile-link').forEach(a => a.addEventListener('click', () => {
  hamburger.classList.remove('active');
  hamburger.setAttribute('aria-expanded', 'false');
  mobileMenu.setAttribute('hidden', '');
}));

/* Smooth scroll + active link */
const sections = ['hero','featured','news','esports','community','store'].map(id => ({ id, el: document.getElementById(id) }));
const navLinks = $$('.nav-link');
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.id;
      navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === `#${id}`));
    }
  });
}, { rootMargin: '-45% 0px -50% 0px', threshold: 0.01 });
sections.forEach(s => s.el && observer.observe(s.el));

/* Reveal on scroll */
$$('.section .card, .section .grid > *').forEach(el => el.classList.add('reveal'));
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); revealObs.unobserve(e.target);} });
}, { threshold: 0.12 });
$$('.reveal').forEach(el => revealObs.observe(el));

/* Three.js Hero */
import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

const canvas = document.getElementById('hero-canvas');
let renderer, scene, camera, controller, stars;

function initThree() {
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(60, canvas.clientWidth / canvas.clientHeight, 0.1, 1000);
  camera.position.set(0, 0.3, 3.8);

  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  onResize();

  const ambient = new THREE.AmbientLight(0x88aaff, 0.7);
  const key = new THREE.PointLight(0x7b5cff, 2.4, 12);
  key.position.set(3, 3, 2);
  const rim = new THREE.PointLight(0x00e5ff, 2.2, 12);
  rim.position.set(-3, -2, 2);
  scene.add(ambient, key, rim);

  // Controller made from primitives
  const baseGeo = new THREE.TorusGeometry(1.2, 0.15, 32, 100);
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x11131a, metalness: 0.6, roughness: 0.2, emissive: 0x0, envMapIntensity: 0.6 });
  const base = new THREE.Mesh(baseGeo, baseMat);

  const stickMat = new THREE.MeshStandardMaterial({ color: 0x151a22, metalness: 0.7, roughness: 0.25, emissive: 0x221144, emissiveIntensity: 0.3 });
  const stick1 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.35, 24), stickMat);
  stick1.position.set(-0.6, 0.12, 0.2);
  const stick2 = stick1.clone();
  stick2.position.set(0.6, 0.12, -0.2);

  const btnMatPink = new THREE.MeshStandardMaterial({ color: 0x220016, emissive: 0xff3db1, emissiveIntensity: 1.5 });
  const btnMatCyan = new THREE.MeshStandardMaterial({ color: 0x00161a, emissive: 0x00e5ff, emissiveIntensity: 1.3 });
  const btnMatLime = new THREE.MeshStandardMaterial({ color: 0x071a11, emissive: 0x53ffa3, emissiveIntensity: 1.2 });
  const buttonGeo = new THREE.SphereGeometry(0.11, 24, 24);
  const b1 = new THREE.Mesh(buttonGeo, btnMatPink); b1.position.set(0.9, 0.05, 0.32);
  const b2 = new THREE.Mesh(buttonGeo, btnMatCyan); b2.position.set(1.05, -0.02, 0.1);
  const b3 = new THREE.Mesh(buttonGeo, btnMatLime); b3.position.set(0.88, -0.05, -0.12);
  const b4 = new THREE.Mesh(buttonGeo, btnMatCyan); b4.position.set(1.02, 0.02, -0.34);

  controller = new THREE.Group();
  controller.add(base, stick1, stick2, b1, b2, b3, b4);
  controller.rotation.x = -0.15;
  controller.rotation.z = 0.2;
  scene.add(controller);

  // Starfield particles
  const starCount = 1200;
  const starGeo = new THREE.BufferGeometry();
  const positions = new Float32Array(starCount * 3);
  const colors = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const i3 = i * 3;
    positions[i3] = (Math.random() - 0.5) * 20;
    positions[i3 + 1] = (Math.random() - 0.5) * 14;
    positions[i3 + 2] = (Math.random() - 0.5) * 18 - 3;
    const c = new THREE.Color().setHSL(0.6 + Math.random() * 0.3, 0.8, 0.6);
    colors[i3] = c.r; colors[i3 + 1] = c.g; colors[i3 + 2] = c.b;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const starMat = new THREE.PointsMaterial({ size: 0.05, vertexColors: true, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending });
  stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  animate();
}

function animate() {
  requestAnimationFrame(animate);
  const t = performance.now() * 0.001;
  if (controller) {
    controller.rotation.y = Math.sin(t * 0.6) * 0.35;
    controller.position.y = Math.sin(t * 1.2) * 0.05;
  }
  if (stars) {
    stars.rotation.y += 0.0008;
  }
  renderer.render(scene, camera);
}

function onResize() {
  if (!renderer || !camera) return;
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h || 1;
  camera.updateProjectionMatrix();
}

window.addEventListener('resize', onResize);
initThree();

/* Parallax */
const parallaxEls = $$('.parallax');
window.addEventListener('scroll', () => {
  const y = window.scrollY;
  parallaxEls.forEach((el, i) => {
    const speed = i === 0 ? 0.25 : 0.4;
    el.style.transform = `translateY(${y * speed * 0.06}px)`;
  });
});

window.addEventListener('mousemove', (e) => {
  const x = (e.clientX / window.innerWidth) - 0.5;
  const y = (e.clientY / window.innerHeight) - 0.5;
  if (controller) controller.rotation.x = -0.15 + y * 0.2;
});

/* Featured videos hover play */
$$('.game-card').forEach(card => {
  const v = $('video', card);
  const play = () => { v.play().catch(() => {}); };
  const stop = () => { v.pause(); v.currentTime = 0; };
  card.addEventListener('mouseenter', () => { play(); ping(760, 0.04, 0.03); });
  card.addEventListener('focus', play);
  card.addEventListener('mouseleave', stop);
  card.addEventListener('blur', stop);
});

/* Countdown timers */
function formatRemaining(ms) {
  if (ms <= 0) return 'LIVE NOW';
  const s = Math.floor(ms / 1000);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${d}d ${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`;
}

const countdownEls = $$('.countdown');
setInterval(() => {
  countdownEls.forEach(el => {
    const target = new Date(el.dataset.date).getTime();
    el.textContent = formatRemaining(target - Date.now());
  });
}, 1000);

/* Chat (local only) */
const chatForm = $('#chat-form');
const chatLog = $('#chat-log');
const chatName = $('#chat-name');
const chatText = $('#chat-text');

const CHAT_KEY = 'cyberportal-chat';
let chatData = [];
try { chatData = JSON.parse(localStorage.getItem(CHAT_KEY) || '[]'); } catch {}

function renderChat() {
  chatLog.innerHTML = '';
  chatData.slice(-100).forEach(msg => chatLog.appendChild(chatMessageEl(msg)));
  chatLog.scrollTop = chatLog.scrollHeight;
}

function chatMessageEl({ name, text, time }) {
  const wrap = document.createElement('div'); wrap.className = 'chat-msg';
  const av = document.createElement('div'); av.className = 'avatar'; av.dataset.initials = (name || '??').slice(0,2).toUpperCase();
  const bubble = document.createElement('div'); bubble.className = 'chat-bubble';
  const meta = document.createElement('div'); meta.className = 'chat-meta'; meta.textContent = `${name || 'Anon'} • ${new Date(time).toLocaleTimeString()}`;
  const body = document.createElement('div'); body.textContent = text;
  bubble.appendChild(meta); bubble.appendChild(body);
  wrap.appendChild(av); wrap.appendChild(bubble);
  return wrap;
}

chatForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = chatName.value.trim() || 'Anon';
  const text = chatText.value.trim();
  if (!text) return;
  const msg = { name, text, time: Date.now() };
  chatData.push(msg);
  localStorage.setItem(CHAT_KEY, JSON.stringify(chatData));
  chatLog.appendChild(chatMessageEl(msg));
  chatText.value = '';
  chatLog.scrollTop = chatLog.scrollHeight;
  ping(880, 0.05, 0.06);
});

renderChat();

/* Footer year */
$('#year').textContent = String(new Date().getFullYear());