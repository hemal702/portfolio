/* ============================================================
   HEMAL MAKWANA — PREMIUM 3D PORTFOLIO
   About Page Script · 2026 Premium Edition
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
  }


  /* ==========================================
     MOBILE HAMBURGER MENU
     ========================================== */
  const hamburger = document.getElementById('hamburger-menu');
  const navList = document.querySelector('.nav-list');
  const hamburgerNavLinks = document.querySelectorAll('.nav-link');

  if (hamburger && navList) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('is-active');
      navList.classList.toggle('mobile-active');
    });

    // Close menu when a link is clicked
    hamburgerNavLinks.forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('is-active');
        navList.classList.remove('mobile-active');
      });
    });
  }

  /* ==========================================
     GSAP + SCROLLTRIGGER SETUP
     ========================================== */
  gsap.registerPlugin(ScrollTrigger);

  /* ==========================================
     LENIS SMOOTH SCROLL
     ========================================== */
  const lenis = new Lenis({
    duration: 1.3,
    easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 1,
  });

  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(time => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  const hash = window.location.hash;
  if (!hash) {
    window.scrollTo(0, 0);
    lenis.scrollTo(0, { immediate: true, duration: 0 });
  }

  /* ==========================================
     CUSTOM MAGNETIC CURSOR
     ========================================== */
  const cursorDot  = document.getElementById('cursor-dot');
  const cursorRing = document.getElementById('cursor-ring');

  let mouseX = 0, mouseY = 0;
  let ringX = 0, ringY = 0;
  let dotX = 0, dotY = 0;

  window.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  (function animateCursor() {
    dotX  += (mouseX - dotX)  * 0.85;
    dotY  += (mouseY - dotY)  * 0.85;
    cursorDot.style.left = dotX + 'px';
    cursorDot.style.top  = dotY + 'px';

    ringX += (mouseX - ringX) * 0.12;
    ringY += (mouseY - ringY) * 0.12;
    cursorRing.style.left = ringX + 'px';
    cursorRing.style.top  = ringY + 'px';

    requestAnimationFrame(animateCursor);
  })();

  const hoverEls = document.querySelectorAll(
    'a, button, .bento-card, .footer-nav-item, .social-link, .brand-box'
  );
  hoverEls.forEach(el => {
    el.addEventListener('mouseenter', () => cursorRing.classList.add('hovered'));
    el.addEventListener('mouseleave', () => cursorRing.classList.remove('hovered'));
  });

  document.addEventListener('mousedown', () => cursorRing.classList.add('clicking'));
  document.addEventListener('mouseup',   () => cursorRing.classList.remove('clicking'));

  document.addEventListener('mouseleave', () => {
    cursorDot.style.opacity  = '0';
    cursorRing.style.opacity = '0';
  });
  document.addEventListener('mouseenter', () => {
    cursorDot.style.opacity  = '1';
    cursorRing.style.opacity = '1';
  });

  /* ==========================================
     THREE.JS HERO 3D SCENE
     ========================================== */
  const initHero3D = () => {
    const canvas = document.getElementById('hero-canvas');
    if (!canvas || typeof THREE === 'undefined') return;

    const W = window.innerWidth;
    const H = window.innerHeight;

    const scene    = new THREE.Scene();
    const camera   = new THREE.PerspectiveCamera(65, W / H, 0.1, 100);
    camera.position.z = 8;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setSize(W, H);
    // Lower pixel ratio on mobile for better performance
    renderer.setPixelRatio(window.innerWidth < 768 ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);

    /* --- Torus Knot Mesh (main shape) --- */
    const knotGeo  = new THREE.TorusKnotGeometry(2.2, 0.6, 220, 28, 2, 3);
    const knotMat  = new THREE.MeshPhongMaterial({
      color:             0x0d0b1a,
      emissive:          0x7B6EF6,
      emissiveIntensity: 0.25,
      shininess:         80,
      transparent:       true,
      opacity:           0.55,
    });
    const knotMesh = new THREE.Mesh(knotGeo, knotMat);
    scene.add(knotMesh);

    /* --- Wireframe overlay --- */
    const wireGeo  = new THREE.TorusKnotGeometry(2.2, 0.6, 120, 16, 2, 3);
    const wireMat  = new THREE.MeshBasicMaterial({
      color:       0x7B6EF6,
      wireframe:   true,
      transparent: true,
      opacity:     0.18,
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    scene.add(wireMesh);

    /* --- Outer ring torus --- */
    const ringGeo  = new THREE.TorusGeometry(3.8, 0.012, 16, 160);
    const ringMat  = new THREE.MeshBasicMaterial({
      color:       0x7B6EF6,
      transparent: true,
      opacity:     0.22,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI / 2.5;
    scene.add(ringMesh);

    /* --- Ambient particles --- */
    const particlesCount = 80;
    const pGeo           = new THREE.BufferGeometry();
    const pPositions     = new Float32Array(particlesCount * 3);

    for (let i = 0; i < particlesCount * 3; i += 3) {
      pPositions[i]     = (Math.random() - 0.5) * 14;
      pPositions[i + 1] = (Math.random() - 0.5) * 14;
      pPositions[i + 2] = (Math.random() - 0.5) * 14;
    }

    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const pMat = new THREE.PointsMaterial({
      size:        0.04,
      color:       0xBEDAB9,
      transparent: true,
      opacity:     0.4,
    });
    const particleSystem = new THREE.Points(pGeo, pMat);
    scene.add(particleSystem);

    /* --- Lighting --- */
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0x7B6EF6, 1.5);
    dirLight1.position.set(5, 5, 5);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xBEDAB9, 1.2);
    dirLight2.position.set(-5, -5, 5);
    scene.add(dirLight2);

    /* --- Mouse drift parallax --- */
    let targetX = 0, targetY = 0;
    document.addEventListener('mousemove', e => {
      targetX = (e.clientX - W / 2) * 0.0003;
      targetY = (e.clientY - H / 2) * 0.0003;
    });

    /* --- Animation loop --- */
    const clock = new THREE.Clock();
    const animateScene = () => {
      requestAnimationFrame(animateScene);

      const elapsed = clock.getElapsedTime();

      knotMesh.rotation.x = elapsed * 0.15;
      knotMesh.rotation.y = elapsed * 0.22;

      wireMesh.rotation.x = elapsed * 0.15;
      wireMesh.rotation.y = elapsed * 0.22;

      ringMesh.rotation.z = -elapsed * 0.08;

      particleSystem.rotation.y = elapsed * 0.03;

      camera.position.x += (targetX - camera.position.x) * 0.05;
      camera.position.y += (-targetY - camera.position.y) * 0.05;
      camera.lookAt(scene.position);

      renderer.render(scene, camera);
    };

    animateScene();

    /* --- Handle Resize --- */
    window.addEventListener('resize', () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
  };

  // Run Three.js scene
  initHero3D();

  /* ==========================================
     NAME REVEAL HERO ANIMATION
     ========================================== */
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  tl.to('#nav-logo', { opacity: 1, duration: 0.5 })
    .to('#about-hero-tag', { opacity: 1, y: 0, duration: 0.8 }, '-=0.2')
    .to('#about-hero-line-1', { opacity: 1, y: 0, duration: 0.9 }, '-=0.5')
    .to('#about-hero-line-2', { opacity: 1, y: 0, duration: 1.2, ease: 'power4.out' }, '-=0.6')
    .to('#about-hero-sub', { opacity: 1, y: 0, duration: 0.8 }, '-=0.6')
    .to('#about-hero-actions', { opacity: 1, y: 0, duration: 0.8 }, '-=0.65');

  /* ==========================================
     MAGNETIC BUTTON PULL
     ========================================== */
  const magnetics = document.querySelectorAll('.magnetic');
  magnetics.forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const r = btn.getBoundingClientRect();
      const x = e.clientX - r.left - r.width  / 2;
      const y = e.clientY - r.top  - r.height / 2;
      gsap.to(btn, { x: x * 0.3, y: y * 0.3, duration: 0.4, ease: 'power2.out' });
    });
    btn.addEventListener('mouseleave', () => {
      gsap.to(btn, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1.1, 0.4)' });
    });
  });

  /* ==========================================
     NAVIGATION — SCROLL BEHAVIOUR
     ========================================== */
  const header = document.getElementById('site-header');
  lenis.on('scroll', ({ scroll }) => {
    if (scroll > 60) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  /* ==========================================
     GSAP SCROLLTRIGGER REVEALS
     ========================================== */
  gsap.utils.toArray('.reveal-up').forEach(el => {
    gsap.fromTo(el,
      { opacity: 0, y: 50 },
      {
        opacity: 1, y: 0,
        duration: 1.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          toggleActions: 'play none none none',
        }
      }
    );
  });

  gsap.utils.toArray('.reveal-left').forEach(el => {
    gsap.fromTo(el,
      { opacity: 0, x: -50 },
      {
        opacity: 1, x: 0,
        duration: 1.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 82%',
          toggleActions: 'play none none none',
        }
      }
    );
  });

  gsap.utils.toArray('.reveal-right').forEach(el => {
    gsap.fromTo(el,
      { opacity: 0, x: 50 },
      {
        opacity: 1, x: 0,
        duration: 1.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 82%',
          toggleActions: 'play none none none',
        }
      }
    );
  });

  // Stagger cards in highlights
  gsap.fromTo('.bento-card',
    { opacity: 0, y: 50, scale: 0.95 },
    {
      opacity: 1, y: 0, scale: 1,
      duration: 0.85,
      stagger: 0.08,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.work-grid-3x3',
        start: 'top 80%',
        toggleActions: 'play none none none',
      }
    }
  );

  // Stat cards animation
  gsap.fromTo('.stat-card',
    { opacity: 0, y: 30, scale: 0.95 },
    {
      opacity: 1, y: 0, scale: 1,
      duration: 0.7,
      stagger: 0.12,
      ease: 'back.out(1.5)',
      scrollTrigger: {
        trigger: '.stats-grid-horizontal',
        start: 'top 82%',
        toggleActions: 'play none none none',
      }
    }
  );

  // Tools span animation
  gsap.fromTo('.about-tools span',
    { opacity: 0, y: 20, scale: 0.85 },
    {
      opacity: 1, y: 0, scale: 1,
      duration: 0.6,
      stagger: 0.08,
      ease: 'back.out(1.7)',
      scrollTrigger: {
        trigger: '.about-tools',
        start: 'top 88%',
        toggleActions: 'play none none none',
      }
    }
  );

  /* ==========================================
     ANIMATED STAT COUNTERS
     ========================================== */
  const statNums = document.querySelectorAll('.stat-num');
  statNums.forEach(num => {
    const target = parseInt(num.getAttribute('data-target'), 10);
    const suffix = num.getAttribute('data-suffix') || '';
    let obj = { val: 0 };

    ScrollTrigger.create({
      trigger: num,
      start: 'top 85%',
      once: true,
      onEnter: () => {
        gsap.to(obj, {
          val: target,
          duration: 2.2,
          ease: 'power2.out',
          onUpdate: () => {
            num.textContent = Math.floor(obj.val) + suffix;
          }
        });
      }
    });
  });

  /* ==========================================
     3D TILT EFFECT ON CARDS
     ========================================== */
  document.querySelectorAll('.bento-card').forEach(card => {
    const media = card.querySelector('.card-media');
    if (!media) return;

    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      const rx = -((y / r.height) - 0.5) * 12;
      const ry =  ((x / r.width)  - 0.5) * 12;

      gsap.to(card, {
        rotateX: rx, rotateY: ry,
        transformPerspective: 900,
        duration: 0.45,
        ease: 'power2.out',
        transformOrigin: 'center center',
      });
    });

    card.addEventListener('mouseleave', () => {
      gsap.to(card, {
        rotateX: 0, rotateY: 0,
        duration: 0.7,
        ease: 'power2.out',
      });
    });
  });

  /* ==========================================
     VIDEO LIGHTBOX
     ========================================== */
  const lightbox     = document.getElementById('video-lightbox');
  const lightboxWrap = document.getElementById('lightbox-video-wrap');
  const lightboxDesc = document.getElementById('lightbox-desc');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxBg   = document.getElementById('lightbox-backdrop');

  const openLightbox = (videoUrl, desc) => {
    if (!lightbox) return;

    let html = '';
    if (videoUrl.includes('youtube.com') || videoUrl.includes('youtu.be')) {
      const id = videoUrl.includes('youtu.be')
        ? videoUrl.split('/').pop()
        : videoUrl.split('v=')[1]?.split('&')[0];
      html = `<iframe src="https://www.youtube.com/embed/${id}?autoplay=1&rel=0" allow="autoplay; fullscreen" allowfullscreen></iframe>`;
    } else if (videoUrl.includes('vimeo.com')) {
      const id = videoUrl.split('/').pop().split('?')[0];
      html = `<iframe src="https://player.vimeo.com/video/${id}?autoplay=1&color=7B6EF6" allow="autoplay; fullscreen" allowfullscreen></iframe>`;
    } else {
      html = `<video src="${videoUrl}" controls autoplay playsinline></video>`;
    }

    lightboxWrap.innerHTML = html;
    if (lightboxDesc) lightboxDesc.textContent = desc || '';
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
    lenis.stop();
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove('active');
    setTimeout(() => { lightboxWrap.innerHTML = ''; }, 350);
    document.body.style.overflow = 'auto';
    lenis.start();
  };

  document.querySelectorAll('.bento-card').forEach(card => {
    const open = () => {
      const url  = card.getAttribute('data-video');
      const desc = card.getAttribute('data-description');
      if (url) openLightbox(url, desc);
    };
    card.addEventListener('click', open);
    card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxBg)    lightboxBg.addEventListener('click',   closeLightbox);
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' && lightbox && lightbox.classList.contains('active')) {
      closeLightbox();
    }
  });

  /* ==========================================
     PAGE GLITCH TRANSITION (ABOUT ME)
     ========================================== */
  const aboutLinks = document.querySelectorAll('a[href="about.html"]');
  const glitchOverlay = document.getElementById('glitch-overlay');
  
  aboutLinks.forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      const targetUrl = link.getAttribute('href');
      if (glitchOverlay) {
        glitchOverlay.classList.add('active');
        setTimeout(() => {
          window.location.href = targetUrl;
        }, 700); // Wait for the glitch animation to hit peak coverage
      } else {
        window.location.href = targetUrl;
      }
    });
  });

  /* ==========================================
     SMOOTH SCROLL TO FOOTER CONNECT
     ========================================== */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const href = a.getAttribute('href');
      if (href === '#' || href === '') return;
      try {
        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          lenis.scrollTo(target, { offset: -80, duration: 1.6 });
        }
      } catch (err) {
        console.warn('Invalid scroll target selector:', href);
      }
    });
  });

  /* ==========================================
     SECTION TAG LINE SCROLL ANIMATION
     ========================================== */
  gsap.utils.toArray('.section-tag').forEach(tag => {
    gsap.fromTo(tag,
      { opacity: 0, x: -20 },
      {
        opacity: 1, x: 0,
        duration: 0.8,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: tag,
          start: 'top 88%',
          toggleActions: 'play none none none',
        }
      }
    );
  });

}); // end DOMContentLoaded
