/* ===================================================
   Navjivan Kumar Mehta — Portfolio Script
   Three.js 3D Hero | GSAP Animations | Interactions
   =================================================== */

'use strict';

/* ==================== CURSOR ==================== */
const cursor = document.getElementById('cursor');
const follower = document.getElementById('cursor-follower');
let mouseX = 0, mouseY = 0;
let followerX = 0, followerY = 0;

// Disable on touch devices
const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
if (isTouch) {
  cursor.style.display = 'none';
  follower.style.display = 'none';
  document.body.style.cursor = 'auto';
} else {
  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursor.style.left = mouseX + 'px';
    cursor.style.top  = mouseY + 'px';
  });

  (function animateCursor() {
    followerX += (mouseX - followerX) * 0.1;
    followerY += (mouseY - followerY) * 0.1;
    follower.style.left = followerX + 'px';
    follower.style.top  = followerY + 'px';
    requestAnimationFrame(animateCursor);
  })();
}

/* ==================== NAVBAR ==================== */
const navbar = document.getElementById('navbar');
const scrollHint = document.querySelector('.hero-scroll-hint');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
  if (scrollHint) scrollHint.classList.toggle('hidden', window.scrollY > 80);
}, { passive: true });

// Mobile menu
const burger = document.getElementById('navBurger');
const mobileMenu = document.getElementById('mobileMenu');
burger.addEventListener('click', () => {
  mobileMenu.classList.toggle('open');
});
mobileMenu.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => mobileMenu.classList.remove('open'));
});

/* ==================== TYPED TEXT ==================== */
const roles = [
  'Python Backend Developer',
  'Cloud Engineer · GCP',
  'IoT Systems Builder',
  'API Architect',
  'FastAPI · Flask · Docker'
];
let roleIndex = 0;
let charIndex = 0;
let isDeleting = false;
const typedEl = document.getElementById('typed-output');

function typeLoop() {
  const current = roles[roleIndex];
  if (isDeleting) {
    typedEl.textContent = current.slice(0, --charIndex);
  } else {
    typedEl.textContent = current.slice(0, ++charIndex);
  }
  let delay = isDeleting ? 40 : 75;
  if (!isDeleting && charIndex === current.length) {
    delay = 2200;
    isDeleting = true;
  } else if (isDeleting && charIndex === 0) {
    isDeleting = false;
    roleIndex = (roleIndex + 1) % roles.length;
    delay = 300;
  }
  setTimeout(typeLoop, delay);
}
setTimeout(typeLoop, 1200);

/* ==================== THREE.JS HERO CANVAS ==================== */
(function initThreeScene() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(canvas.offsetWidth, canvas.offsetHeight);
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, canvas.offsetWidth / canvas.offsetHeight, 0.1, 200);
  camera.position.set(0, 0, 8);

  /* ---- Lights ---- */
  scene.add(new THREE.AmbientLight(0x0a0f2a, 3));
  const blueLight = new THREE.PointLight(0x4f8ef7, 4, 20);
  blueLight.position.set(3, 2, 3);
  scene.add(blueLight);
  const purpleLight = new THREE.PointLight(0x8b5cf6, 3, 15);
  purpleLight.position.set(-3, -2, 2);
  scene.add(purpleLight);
  const cyanLight = new THREE.PointLight(0x06b6d4, 2, 12);
  cyanLight.position.set(0, 3, 1);
  scene.add(cyanLight);

  /* ---- Background Particle Field ---- */
  const bgParticleCount = 1800;
  const bgPositions = new Float32Array(bgParticleCount * 3);
  const bgColors = new Float32Array(bgParticleCount * 3);

  for (let i = 0; i < bgParticleCount; i++) {
    bgPositions[i * 3]     = (Math.random() - 0.5) * 40;
    bgPositions[i * 3 + 1] = (Math.random() - 0.5) * 30;
    bgPositions[i * 3 + 2] = (Math.random() - 0.5) * 20 - 5;

    const col = Math.random();
    if (col < 0.5) {
      bgColors[i * 3] = 0.31; bgColors[i * 3+1] = 0.56; bgColors[i * 3+2] = 0.97; // blue
    } else if (col < 0.75) {
      bgColors[i * 3] = 0.55; bgColors[i * 3+1] = 0.36; bgColors[i * 3+2] = 0.96; // purple
    } else {
      bgColors[i * 3] = 0.9; bgColors[i * 3+1] = 0.9; bgColors[i * 3+2] = 1.0; // white
    }
  }

  const bgGeo = new THREE.BufferGeometry();
  bgGeo.setAttribute('position', new THREE.BufferAttribute(bgPositions, 3));
  bgGeo.setAttribute('color', new THREE.BufferAttribute(bgColors, 3));
  const bgMat = new THREE.PointsMaterial({
    size: 0.04, vertexColors: true,
    transparent: true, opacity: 0.7,
    sizeAttenuation: true,
  });
  scene.add(new THREE.Points(bgGeo, bgMat));

  /* ---- Network Connection Lines ---- */
  const linePositions = [];
  const lineCount = 80;
  const pts = [];
  for (let i = 0; i < 80; i++) {
    pts.push({
      x: (Math.random() - 0.5) * 20,
      y: (Math.random() - 0.5) * 14,
      z: (Math.random() - 0.5) * 8 - 2,
    });
  }
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      const dx = pts[i].x - pts[j].x;
      const dy = pts[i].y - pts[j].y;
      const dz = pts[i].z - pts[j].z;
      const dist = Math.sqrt(dx*dx + dy*dy + dz*dz);
      if (dist < 3.5) {
        linePositions.push(pts[i].x, pts[i].y, pts[i].z);
        linePositions.push(pts[j].x, pts[j].y, pts[j].z);
      }
    }
  }
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(linePositions), 3));
  const lineMat = new THREE.LineBasicMaterial({ color: 0x4f8ef7, transparent: true, opacity: 0.08 });
  scene.add(new THREE.LineSegments(lineGeo, lineMat));

  /* ---- Abstract 3D Avatar ---- */
  const avatarGroup = new THREE.Group();
  avatarGroup.position.set(3.5, 0, 0);
  scene.add(avatarGroup);

  // Outermost wireframe icosahedron
  const outerGeo = new THREE.IcosahedronGeometry(2.4, 1);
  const outerMat = new THREE.MeshBasicMaterial({
    color: 0x4f8ef7, wireframe: true, transparent: true, opacity: 0.12
  });
  const outerMesh = new THREE.Mesh(outerGeo, outerMat);
  avatarGroup.add(outerMesh);

  // Mid icosahedron solid
  const midGeo = new THREE.IcosahedronGeometry(1.7, 0);
  const midMat = new THREE.MeshPhongMaterial({
    color: 0x0d1117,
    emissive: 0x1a3060,
    emissiveIntensity: 0.4,
    shininess: 60,
    transparent: true, opacity: 0.9,
  });
  const midMesh = new THREE.Mesh(midGeo, midMat);
  avatarGroup.add(midMesh);

  // Mid wireframe overlay
  const midWireGeo = new THREE.IcosahedronGeometry(1.7, 0);
  const midWireMat = new THREE.MeshBasicMaterial({
    color: 0x4f8ef7, wireframe: true, transparent: true, opacity: 0.5
  });
  avatarGroup.add(new THREE.Mesh(midWireGeo, midWireMat));

  // Inner spinning octahedron
  const innerGeo = new THREE.OctahedronGeometry(0.85, 0);
  const innerMat = new THREE.MeshPhongMaterial({
    color: 0x8b5cf6,
    emissive: 0x4c1d95,
    emissiveIntensity: 0.6,
    shininess: 80,
    transparent: true, opacity: 0.85,
  });
  const innerMesh = new THREE.Mesh(innerGeo, innerMat);
  avatarGroup.add(innerMesh);

  // Inner wireframe
  const innerWireGeo = new THREE.OctahedronGeometry(0.85, 0);
  const innerWireMat = new THREE.MeshBasicMaterial({
    color: 0x8b5cf6, wireframe: true, transparent: true, opacity: 0.7
  });
  const innerWireMesh = new THREE.Mesh(innerWireGeo, innerWireMat);
  avatarGroup.add(innerWireMesh);

  // Orbiting torus ring 1
  const ring1 = new THREE.Mesh(
    new THREE.TorusGeometry(2.6, 0.015, 8, 80),
    new THREE.MeshBasicMaterial({ color: 0x4f8ef7, transparent: true, opacity: 0.35 })
  );
  ring1.rotation.x = Math.PI / 4;
  avatarGroup.add(ring1);

  // Orbiting torus ring 2
  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(2.3, 0.012, 8, 80),
    new THREE.MeshBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: 0.25 })
  );
  ring2.rotation.x = -Math.PI / 3;
  ring2.rotation.y = Math.PI / 5;
  avatarGroup.add(ring2);

  // Orbiting small spheres on ring1
  const orbitSphereGeo = new THREE.SphereGeometry(0.08, 8, 8);
  const orbitSphereMat = new THREE.MeshPhongMaterial({ color: 0x4f8ef7, emissive: 0x2563eb, emissiveIntensity: 1 });
  const orbitAngles = [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5];
  const orbitSpheres = orbitAngles.map(angle => {
    const s = new THREE.Mesh(orbitSphereGeo, orbitSphereMat);
    s.position.set(2.6 * Math.cos(angle), 0, 2.6 * Math.sin(angle));
    avatarGroup.add(s);
    return { mesh: s, angle };
  });

  // Particle shell around avatar
  const shellCount = 400;
  const shellPositions = new Float32Array(shellCount * 3);
  for (let i = 0; i < shellCount; i++) {
    const phi = Math.acos(-1 + (2 * i) / shellCount);
    const theta = Math.sqrt(shellCount * Math.PI) * phi;
    const r = 2.9 + (Math.random() - 0.5) * 0.5;
    shellPositions[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
    shellPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    shellPositions[i * 3 + 2] = r * Math.cos(phi);
  }
  const shellGeo = new THREE.BufferGeometry();
  shellGeo.setAttribute('position', new THREE.BufferAttribute(shellPositions, 3));
  const shellMat = new THREE.PointsMaterial({
    color: 0x4f8ef7, size: 0.05, transparent: true, opacity: 0.6, sizeAttenuation: true
  });
  avatarGroup.add(new THREE.Points(shellGeo, shellMat));

  // Floating small dodecahedra
  const floatGeo = new THREE.DodecahedronGeometry(0.12, 0);
  const floatMat = new THREE.MeshPhongMaterial({ color: 0x06b6d4, emissive: 0x0891b2, emissiveIntensity: 0.8, wireframe: true });
  const floaters = [];
  for (let i = 0; i < 8; i++) {
    const f = new THREE.Mesh(floatGeo, floatMat);
    const angle = (i / 8) * Math.PI * 2;
    const r = 3.2 + Math.random() * 0.4;
    f.position.set(
      r * Math.cos(angle),
      (Math.random() - 0.5) * 2,
      r * Math.sin(angle)
    );
    f.userData = { baseY: f.position.y, speed: 0.5 + Math.random() * 0.5, phase: Math.random() * Math.PI * 2 };
    avatarGroup.add(f);
    floaters.push(f);
  }

  /* ---- Mouse Parallax ---- */
  let targetRotX = 0, targetRotY = 0;
  let currentRotX = 0, currentRotY = 0;
  let mouseNX = 0, mouseNY = 0;

  document.addEventListener('mousemove', e => {
    mouseNX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseNY = (e.clientY / window.innerHeight - 0.5) * 2;
    targetRotY = mouseNX * 0.3;
    targetRotX = -mouseNY * 0.2;
  });

  /* ---- Floating Code Labels in Scene ---- */
  // These are CSS elements handled in HTML, not Three.js sprites

  /* ---- Animate ---- */
  let time = 0;
  function animate() {
    requestAnimationFrame(animate);
    time += 0.008;

    // Smooth mouse follow
    currentRotX += (targetRotX - currentRotX) * 0.05;
    currentRotY += (targetRotY - currentRotY) * 0.05;

    // Avatar rotation
    outerMesh.rotation.y = time * 0.25;
    outerMesh.rotation.x = time * 0.1;
    midMesh.rotation.y = -time * 0.4;
    midMesh.rotation.x = time * 0.15;
    innerMesh.rotation.y = time * 0.9;
    innerMesh.rotation.z = time * 0.6;
    innerWireMesh.rotation.y = innerMesh.rotation.y;
    innerWireMesh.rotation.z = innerMesh.rotation.z;

    // Ring rotations
    ring1.rotation.z = time * 0.3;
    ring2.rotation.z = -time * 0.2;
    ring2.rotation.x = -Math.PI / 3 + Math.sin(time * 0.5) * 0.1;

    // Orbit spheres
    orbitSpheres.forEach((s, i) => {
      const a = s.angle + time * 0.6;
      s.mesh.position.set(
        2.6 * Math.cos(a),
        Math.sin(time * 1.5 + i) * 0.3,
        2.6 * Math.sin(a)
      );
      // Apply ring1's rotation context
      const cosT = Math.cos(ring1.rotation.z);
      const sinT = Math.sin(ring1.rotation.z);
      const x = s.mesh.position.x;
      const z = s.mesh.position.z;
      s.mesh.position.x = x * cosT - z * sinT;
      s.mesh.position.z = x * sinT + z * cosT;
    });

    // Floaters
    floaters.forEach(f => {
      f.position.y = f.userData.baseY + Math.sin(time * f.userData.speed + f.userData.phase) * 0.3;
      f.rotation.x += 0.02;
      f.rotation.y += 0.015;
    });

    // Avatar group mouse parallax
    avatarGroup.rotation.x = currentRotX * 0.5;
    avatarGroup.rotation.y = currentRotY * 0.5;

    // Background particle drift
    bgPositions[0] = bgPositions[0]; // static, skip for perf
    const posAttr = bgGeo.attributes.position;
    for (let i = 0; i < bgParticleCount; i += 10) {
      posAttr.array[i * 3 + 1] += Math.sin(time * 0.3 + i) * 0.0002;
    }
    posAttr.needsUpdate = true;

    // Pulsing lights
    blueLight.intensity = 3 + Math.sin(time * 1.2) * 1;
    purpleLight.intensity = 2 + Math.cos(time * 0.8) * 0.8;

    // Camera slight drift
    camera.position.x = Math.sin(time * 0.08) * 0.3 + currentRotY * -0.5;
    camera.position.y = Math.cos(time * 0.06) * 0.15 + currentRotX * 0.3;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
  }
  animate();

  /* ---- Resize ---- */
  function onResize() {
    const hero = document.getElementById('hero');
    const w = hero.offsetWidth, h = hero.offsetHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', onResize);

})();

/* ==================== GSAP SCROLL ANIMATIONS ==================== */
if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);

  // Hero content entrance
  gsap.from('.hero-tag', { opacity: 0, y: 20, duration: 0.8, delay: 0.2 });
  gsap.from('.hero-bio', { opacity: 0, y: 20, duration: 0.8, delay: 0.7 });
  gsap.from('.hero-buttons', { opacity: 0, y: 20, duration: 0.8, delay: 0.9 });
  gsap.from('.hero-socials', { opacity: 0, y: 20, duration: 0.8, delay: 1.1 });
  gsap.from('.hero-right', { opacity: 0, x: 40, duration: 1.0, delay: 0.5 });
  gsap.from('.hero-scroll-hint', { opacity: 0, duration: 1.0, delay: 1.5 });

  // Section reveal on scroll
  gsap.utils.toArray('.reveal').forEach((el, i) => {
    gsap.fromTo(el,
      { opacity: 0, y: 36 },
      {
        opacity: 1, y: 0,
        duration: 0.75,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          toggleActions: 'play none none none',
        },
        delay: parseFloat(getComputedStyle(el).getPropertyValue('--delay') || 0),
      }
    );
  });

  // Staggered skill groups
  gsap.utils.toArray('.skill-group').forEach((el, i) => {
    gsap.fromTo(el,
      { opacity: 0, y: 24, scale: 0.97 },
      {
        opacity: 1, y: 0, scale: 1,
        duration: 0.6,
        ease: 'back.out(1.5)',
        scrollTrigger: {
          trigger: el, start: 'top 90%',
          toggleActions: 'play none none none',
        },
        delay: i * 0.08,
      }
    );
  });

  // Achievement cards stagger
  gsap.utils.toArray('.ach-card').forEach((el, i) => {
    gsap.fromTo(el,
      { opacity: 0, y: 30, rotateX: 10 },
      {
        opacity: 1, y: 0, rotateX: 0,
        duration: 0.65,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el, start: 'top 90%',
          toggleActions: 'play none none none',
        },
        delay: i * 0.07,
      }
    );
  });

  // Project cards
  gsap.utils.toArray('.project-card').forEach((el, i) => {
    gsap.fromTo(el,
      { opacity: 0, y: 40 },
      {
        opacity: 1, y: 0,
        duration: 0.7,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el, start: 'top 88%',
          toggleActions: 'play none none none',
        },
        delay: i * 0.12,
      }
    );
  });

  // Timeline items
  gsap.utils.toArray('.tl-item').forEach((el, i) => {
    gsap.fromTo(el,
      { opacity: 0, x: -30 },
      {
        opacity: 1, x: 0,
        duration: 0.75,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el, start: 'top 88%',
          toggleActions: 'play none none none',
        },
        delay: i * 0.15,
      }
    );
  });

  // Contact section
  gsap.fromTo('.contact-left',
    { opacity: 0, x: -40 },
    {
      opacity: 1, x: 0, duration: 0.8, ease: 'power2.out',
      scrollTrigger: { trigger: '#contact', start: 'top 80%', toggleActions: 'play none none none' }
    }
  );
  gsap.fromTo('.contact-card-big',
    { opacity: 0, x: 40 },
    {
      opacity: 1, x: 0, duration: 0.8, ease: 'power2.out', delay: 0.15,
      scrollTrigger: { trigger: '#contact', start: 'top 80%', toggleActions: 'play none none none' }
    }
  );

  // Orbit core pulse on scroll
  gsap.fromTo('.orbit-core',
    { scale: 0.5, opacity: 0 },
    {
      scale: 1, opacity: 1, duration: 1.2, ease: 'elastic.out(1, 0.5)',
      scrollTrigger: { trigger: '#skills', start: 'top 80%', toggleActions: 'play none none none' }
    }
  );
}

/* ==================== PLAIN SCROLL REVEAL FALLBACK ==================== */
// If GSAP not loaded
if (typeof gsap === 'undefined') {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
  }, { threshold: 0.1 });
  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
}

/* ==================== 3D CARD TILT ==================== */
document.querySelectorAll('[data-tilt]').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const rotX = ((y - cy) / cy) * -8;
    const rotY = ((x - cx) / cx) * 8;
    card.style.transform = `perspective(800px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateZ(4px)`;
    card.style.transition = 'transform 0.1s ease';
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) translateZ(0)';
    card.style.transition = 'transform 0.5s ease';
  });
});

/* ==================== TERMINAL ANIMATION ==================== */
(function initTerminal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });
  const terminal = document.querySelector('.terminal-window');
  if (terminal) observer.observe(terminal);
})();

/* ==================== ACTIVE NAV LINK ==================== */
const navLinks = document.querySelectorAll('.nav-links a:not(.nav-cta)');
const sections = document.querySelectorAll('section[id]');

window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(sec => {
    if (window.scrollY >= sec.offsetTop - 120) {
      current = sec.getAttribute('id');
    }
  });
  navLinks.forEach(a => {
    a.style.color = '';
    if (a.getAttribute('href') === '#' + current) {
      a.style.color = 'var(--text)';
    }
  });
}, { passive: true });

/* ==================== SMOOTH SCROLL ==================== */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

/* ==================== FLOATING CODE BACKGROUND TEXT ==================== */
(function createFloatingCode() {
  const hero = document.getElementById('hero');
  if (!hero) return;
  const snippets = [
    'async def handler():', 'await db.commit()', 'FastAPI()', '@router.post("/api")',
    'docker build .', 'gcloud run deploy', 'SELECT * FROM users', 'pub.publish(msg)',
    'if idempotent:', 'response_model=Schema', 'firestore.collection()', 'Cloud Run',
    'retry(max=3)', 'structured_log()', 'POST /v1/compute', 'ESP32.begin()',
  ];
  snippets.forEach((text, i) => {
    const el = document.createElement('div');
    el.textContent = text;
    el.style.cssText = `
      position: absolute;
      font-family: 'JetBrains Mono', monospace;
      font-size: ${10 + Math.random() * 4}px;
      color: rgba(79, 142, 247, ${0.04 + Math.random() * 0.06});
      top: ${5 + Math.random() * 85}%;
      left: ${Math.random() * 100}%;
      transform: rotate(${(Math.random() - 0.5) * 15}deg);
      white-space: nowrap;
      pointer-events: none;
      user-select: none;
      z-index: 0;
      animation: float-code ${8 + Math.random() * 8}s ease-in-out infinite;
      animation-delay: ${-Math.random() * 8}s;
    `;
    hero.appendChild(el);
  });

  const style = document.createElement('style');
  style.textContent = `
    @keyframes float-code {
      0%, 100% { transform: translateY(0) rotate(var(--r, 0deg)); opacity: 0.6; }
      50% { transform: translateY(-20px) rotate(var(--r, 0deg)); opacity: 1; }
    }
  `;
  document.head.appendChild(style);
})();

/* ==================== STATS COUNTER ANIMATION ==================== */
function animateCounter(el, target, suffix = '') {
  let start = 0;
  const duration = 1500;
  const startTime = performance.now();
  const isFloat = target % 1 !== 0;

  function update(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = start + (target - start) * eased;
    el.textContent = (isFloat ? current.toFixed(1) : Math.floor(current)) + suffix;
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.querySelectorAll('.ccb-num').forEach(el => {
      const text = el.textContent;
      const num = parseFloat(text);
      const suffix = text.replace(/[\d.]/g, '');
      if (!isNaN(num)) animateCounter(el, num, suffix);
    });
    statsObserver.unobserve(entry.target);
  });
}, { threshold: 0.5 });

const contactCard = document.querySelector('.contact-card-big');
if (contactCard) statsObserver.observe(contactCard);

/* ==================== EASTER EGG (KONAMI CODE) ==================== */
const konamiCode = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
let konamiIdx = 0;
document.addEventListener('keydown', e => {
  if (e.key === konamiCode[konamiIdx]) {
    konamiIdx++;
    if (konamiIdx === konamiCode.length) {
      konamiIdx = 0;
      document.body.style.transition = 'filter 0.5s';
      document.body.style.filter = 'hue-rotate(180deg)';
      setTimeout(() => { document.body.style.filter = ''; }, 2500);
    }
  } else {
    konamiIdx = 0;
  }
});

console.log(`
%c Navjivan Kumar Mehta — Portfolio
%c Python Backend Developer · GCP · IoT

%c 💡 Psst... try the Konami Code!

%c navjivan2005@gmail.com
%c github.com/navjivan-02
`,
  'color: #4f8ef7; font-size: 18px; font-weight: bold;',
  'color: #8b5cf6; font-size: 13px;',
  'color: #3ecf8e; font-size: 12px;',
  'color: #94a3b8; font-size: 12px;',
  'color: #94a3b8; font-size: 12px;',
);
