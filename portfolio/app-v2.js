/* ============================================================
   HEMAL MAKWANA — PREMIUM 3D PORTFOLIO
   Main Application Script · 2025 Premium Edition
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

  // Smooth cursor animation loop
  (function animateCursor() {
    // Dot: snappy
    dotX  += (mouseX - dotX)  * 0.85;
    dotY  += (mouseY - dotY)  * 0.85;
    cursorDot.style.left = dotX + 'px';
    cursorDot.style.top  = dotY + 'px';

    // Ring: lagging
    ringX += (mouseX - ringX) * 0.12;
    ringY += (mouseY - ringY) * 0.12;
    cursorRing.style.left = ringX + 'px';
    cursorRing.style.top  = ringY + 'px';

    requestAnimationFrame(animateCursor);
  })();

  // Hover state on interactive elements
  const hoverEls = document.querySelectorAll(
    'a, button, .bento-card, .filter-pill, .service-row, .social-link, .brand-box'
  );
  hoverEls.forEach(el => {
    el.addEventListener('mouseenter', () => cursorRing.classList.add('hovered'));
    el.addEventListener('mouseleave', () => cursorRing.classList.remove('hovered'));
  });

  document.addEventListener('mousedown', () => cursorRing.classList.add('clicking'));
  document.addEventListener('mouseup',   () => cursorRing.classList.remove('clicking'));

  // Hide cursor when leaving window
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

    /* --- Second ring (neon yellow accent) --- */
    const ring2Geo = new THREE.TorusGeometry(4.5, 0.008, 16, 160);
    const ring2Mat = new THREE.MeshBasicMaterial({
      color:       0xE8FF57,
      transparent: true,
      opacity:     0.10,
    });
    const ring2Mesh = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2Mesh.rotation.x = Math.PI / 3.5;
    ring2Mesh.rotation.z = Math.PI / 6;
    scene.add(ring2Mesh);

    /* --- Particle field --- */
    const pCount = 900;
    const pGeo   = new THREE.BufferGeometry();
    const pPos   = new Float32Array(pCount * 3);
    const pCol   = new Float32Array(pCount * 3);

    const colViolet = new THREE.Color(0x7B6EF6);
    const colYellow = new THREE.Color(0xE8FF57);
    const colWhite  = new THREE.Color(0xF0EEF8);

    for (let i = 0; i < pCount * 3; i += 3) {
      const r = 5 + Math.random() * 14;
      const theta = Math.random() * Math.PI * 2;
      const phi   = Math.acos(2 * Math.random() - 1);
      pPos[i]     = r * Math.sin(phi) * Math.cos(theta);
      pPos[i + 1] = r * Math.sin(phi) * Math.sin(theta);
      pPos[i + 2] = r * Math.cos(phi);

      const rand = Math.random();
      const c    = rand < 0.5
        ? new THREE.Color().lerpColors(colViolet, colWhite,  Math.random())
        : new THREE.Color().lerpColors(colYellow, colViolet, Math.random());
      pCol[i]     = c.r;
      pCol[i + 1] = c.g;
      pCol[i + 2] = c.b;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute('color',    new THREE.BufferAttribute(pCol, 3));

    const pMat = new THREE.PointsMaterial({
      size:           0.06,
      vertexColors:   true,
      transparent:    true,
      opacity:        0.55,
      sizeAttenuation:true,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    /* --- Lights --- */
    scene.add(new THREE.AmbientLight(0x7B6EF6, 0.6));

    const light1 = new THREE.PointLight(0x7B6EF6, 5, 20);
    light1.position.set(4, 4, 4);
    scene.add(light1);

    const light2 = new THREE.PointLight(0xE8FF57, 3, 16);
    light2.position.set(-4, -3, 3);
    scene.add(light2);

    /* --- Mouse parallax --- */
    let tgtX = 0, tgtY = 0, curX = 0, curY = 0;
    window.addEventListener('mousemove', e => {
      tgtX = (e.clientX / window.innerWidth  - 0.5) * 0.6;
      tgtY = (e.clientY / window.innerHeight - 0.5) * 0.4;
    });

    /* --- Resize handler --- */
    window.addEventListener('resize', () => {
      const w = window.innerWidth, h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });

    /* --- Scroll-linked opacity fade --- */
    let heroOpacity = 1;
    lenis.on('scroll', ({ progress }) => {
      const sectionH = document.getElementById('hero').offsetHeight;
      heroOpacity = 1 - Math.min(1, window.scrollY / (sectionH * 0.6));
      canvas.style.opacity = heroOpacity;
    });

    /* --- Animation loop --- */
    let t = 0;
    const animate = () => {
      requestAnimationFrame(animate);
      t += 0.004;

      // Rotate torus knot
      knotMesh.rotation.x += 0.003;
      knotMesh.rotation.y += 0.005;
      wireMesh.rotation.x = knotMesh.rotation.x;
      wireMesh.rotation.y = knotMesh.rotation.y;

      // Ring orbits
      ringMesh.rotation.z  += 0.0015;
      ring2Mesh.rotation.y += 0.001;
      ring2Mesh.rotation.z -= 0.0008;

      // Particles slow spin
      particles.rotation.y += 0.0006;
      particles.rotation.x += 0.0003;

      // Pulsing light
      light1.intensity = 4 + Math.sin(t * 1.5) * 1.5;
      light2.intensity = 2.5 + Math.cos(t * 1.2) * 1;

      // Mouse parallax ease
      curX += (tgtX - curX) * 0.05;
      curY += (tgtY - curY) * 0.05;
      scene.rotation.y = curX;
      scene.rotation.x = curY;

      renderer.render(scene, camera);
    };
    animate();
  };

  /* ==========================================
     PRELOADER ANIMATION
     ========================================== */
  document.body.style.overflow = 'hidden';

  const preLoader  = document.getElementById('preloader');
  const preBar     = document.getElementById('pre-bar');
  const preCount   = document.getElementById('pre-count');
  const preLetters = document.querySelectorAll('#pre-name span');

  // Stagger letters in
  gsap.to(preLetters, {
    y: 0,
    opacity: 1,
    duration: 1,
    stagger: 0.07,
    ease: 'power3.out',
    delay: 0.2,
  });

  // Counter progress
  let countVal = { n: 0 };
  gsap.to(countVal, {
    n: 100,
    duration: 2.8,
    ease: 'power2.inOut',
    onUpdate() {
      const v = Math.floor(countVal.n);
      preCount.textContent = v.toString().padStart(3, '0');
      preBar.style.width   = v + '%';
    },
    onComplete() {
      // Letters out
      gsap.to(preLetters, {
        y: -60,
        opacity: 0,
        duration: 0.5,
        stagger: 0.04,
        ease: 'power2.in',
        onComplete() {
          preLoader.classList.add('exit');
          document.body.style.overflow = 'auto';
          setTimeout(() => {
            preLoader.style.display = 'none';
            // Init Three.js after preloader done
            initHero3D();
            // Hero reveal
            revealHero();

            // Scroll to hash on load (e.g. #work or #services)
            const hash = window.location.hash;
            if (hash) {
              const target = document.querySelector(hash);
              if (target) {
                setTimeout(() => {
                  lenis.scrollTo(target, { offset: -80, duration: 1.8 });
                }, 800);
              }
            }
          }, 1000);
        }
      });
    }
  });

  /* ==========================================
     HERO ENTRANCE ANIMATION
     ========================================== */
  const revealHero = () => {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    // 1. Logo appears + bracket corners draw in
    tl.to('#nav-logo', {
      opacity: 1, duration: 0.5
    })
    .to('.logo-svg .lp-br', {
      strokeDashoffset: 0,
      duration: 0.45,
      stagger: 0.1,
      ease: 'power2.out',
    }, '-=0.2')

    // 2. H strokes draw in (left bar → crossbar → shared middle)
    .to('.logo-svg .lp-h', {
      strokeDashoffset: 0,
      duration: 0.5,
      stagger: 0.12,
      ease: 'power2.inOut',
    }, '-=0.1')

    // 3. M strokes cascade (left peak → right peak → right bar)
    .to('.logo-svg .lp-m', {
      strokeDashoffset: 0,
      duration: 0.45,
      stagger: 0.1,
      ease: 'power2.out',
    }, '-=0.15')

    // 4. Accent dot pulses in
    .to('.logo-svg .lp-dot', {
      opacity: 1, duration: 0.4, ease: 'power2.out'
    }, '-=0.1')

    // 5. Hero tag
    .to('#hero-tag', {
      opacity: 1, y: 0, duration: 0.8
    }, '-=0.2')

    // 6. First name small
    .to('#hero-line-1', {
      opacity: 1, y: 0, duration: 0.9
    }, '-=0.5')

    // 7. Last name giant
    .to('#hero-line-2', {
      opacity: 1, y: 0, duration: 1.2, ease: 'power4.out'
    }, '-=0.6')

    // 8. Sub + Actions
    .to('#hero-sub', {
      opacity: 1, y: 0, duration: 0.8
    }, '-=0.6')
    .to('#hero-actions', {
      opacity: 1, y: 0, duration: 0.8
    }, '-=0.65')
    .to('#scroll-indicator', {
      opacity: 1, duration: 0.7
    }, '-=0.4');
  };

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

  /* Active nav highlight based on section in view */
  const sections   = document.querySelectorAll('section[id]');
  const navLinks   = document.querySelectorAll('.nav-link');
  const sectionIds = ['work', 'services', 'about', 'contact'];

  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach(a => {
          a.style.color = '';
          if (a.getAttribute('href') === '#' + id) {
            a.style.color = 'var(--text)';
          }
        });
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => navObserver.observe(s));

  /* ==========================================
     GSAP SCROLLTRIGGER REVEALS
     ========================================== */

  // Generic reveal-up elements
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

  // Bento cards stagger in
  gsap.fromTo('.bento-card',
    { opacity: 0, y: 50, scale: 0.95 },
    {
      opacity: 1, y: 0, scale: 1,
      duration: 0.85,
      stagger: 0.07,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.bento-grid',
        start: 'top 80%',
        toggleActions: 'play none none none',
      }
    }
  );

  // Service rows cascade
  gsap.fromTo('.service-row',
    { opacity: 0, x: -30 },
    {
      opacity: 1, x: 0,
      duration: 0.9,
      stagger: 0.15,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.services-list',
        start: 'top 80%',
        toggleActions: 'play none none none',
      }
    }
  );

  // Stat cards pop
  gsap.fromTo('.stat-card',
    { opacity: 0, y: 30, scale: 0.9 },
    {
      opacity: 1, y: 0, scale: 1,
      duration: 0.7,
      stagger: 0.12,
      ease: 'back.out(1.5)',
      scrollTrigger: {
        trigger: '.stats-grid',
        start: 'top 82%',
        toggleActions: 'play none none none',
      }
    }
  );

  // About tools tags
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

  // Contact headline character split
  const contactHeadline = document.querySelector('.contact-headline');
  if (contactHeadline) {
    gsap.fromTo(contactHeadline,
      { opacity: 0, y: 60 },
      {
        opacity: 1, y: 0,
        duration: 1.2,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: contactHeadline,
          start: 'top 80%',
          toggleActions: 'play none none none',
        }
      }
    );
  }

  // Contact email link
  gsap.fromTo('.contact-email-link',
    { opacity: 0, y: 25 },
    {
      opacity: 1, y: 0,
      duration: 0.9,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.contact-email-link',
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
     3D TILT EFFECT ON BENTO CARDS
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
     PROJECT FILTER
     ========================================== */
  const filterBtns  = document.querySelectorAll('.filter-pill');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const val = btn.getAttribute('data-filter');
      const dynamicCards = document.querySelectorAll('.bento-card');

      dynamicCards.forEach(card => {
        const cat = card.getAttribute('data-category');
        const show = val === 'all' || cat === val;

        if (show) {
          card.style.display = '';
          gsap.fromTo(card,
            { opacity: 0, scale: 0.92, y: 20 },
            { opacity: 1, scale: 1,    y: 0,
              duration: 0.5, ease: 'power2.out' }
          );
        } else {
          gsap.to(card, {
            opacity: 0, scale: 0.9, duration: 0.3, ease: 'power2.in',
            onComplete: () => { card.style.display = 'none'; }
          });
        }
      });

      setTimeout(() => ScrollTrigger.refresh(), 500);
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

  // Card click — open lightbox
  const bindLightboxEvents = () => {
    const bentoCards = document.querySelectorAll('.bento-card');
    bentoCards.forEach(card => {
      const open = () => {
        const url  = card.getAttribute('data-video');
        const desc = card.getAttribute('data-description');
        if (url) openLightbox(url, desc);
      };
      // Remove old listeners to prevent duplicates if re-rendered
      const newCard = card.cloneNode(true);
      card.parentNode.replaceChild(newCard, card);
      
      newCard.addEventListener('click', open);
      newCard.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    });
  };

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxBg)    lightboxBg.addEventListener('click',   closeLightbox);
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' && lightbox && lightbox.classList.contains('active')) {
      closeLightbox();
    }
  });

  /* ==========================================
     FETCH PROJECTS FROM BACKEND
     ========================================== */
  const fetchAndRenderProjects = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/projects');
      if (!res.ok) throw new Error('Network response was not ok');
      const projects = await res.json();
      
      const bentoGrid = document.getElementById('bento-grid');
      if (!bentoGrid) return;
      
      bentoGrid.innerHTML = ''; // Clear hardcoded ones

      projects.forEach((p, index) => {
        // Map category string to data-filter class
        let filterClass = '3d-anim';
        if (p.category.toLowerCase().includes('reel')) filterClass = 'reels';
        else if (p.category.toLowerCase().includes('youtube')) filterClass = 'youtube-videos';

        const article = document.createElement('article');
        article.className = 'bento-card reveal-up';
        article.id = `card-${index}`;
        article.setAttribute('data-category', filterClass);
        article.setAttribute('data-video', p.videoUrl || '');
        article.setAttribute('data-description', p.description);
        article.tabIndex = 0;
        article.setAttribute('role', 'button');
        article.setAttribute('aria-label', `Play ${p.title} video`);

        article.innerHTML = `
          <div class="card-media">
            <img src="${p.thumbnailUrl || p.image}" alt="${p.title}" loading="lazy">
          </div>
          <div class="card-info">
            <div class="card-meta">
              <span class="card-cat">${p.category}</span>
              <span class="card-client">${p.techStack.length > 0 ? p.techStack[0] : 'Project'}</span>
            </div>
            <h3 class="card-title">${p.title}</h3>
          </div>
          <div class="card-hover-cta" aria-hidden="true">
            <span>Play</span>
            <div class="play-btn-circle">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M6 4.5L13.5 9L6 13.5V4.5Z" fill="currentColor"/></svg>
            </div>
          </div>
        `;
        bentoGrid.appendChild(article);
      });

      bindLightboxEvents();
      ScrollTrigger.refresh();
    } catch (error) {
      console.warn('Could not fetch projects from backend, falling back to static HTML cards.', error);
      bindLightboxEvents(); // Bind static cards if fetch fails
    }
  };

  fetchAndRenderProjects();

  /* ==========================================
     SERVICE ROW HOVER PARALLAX TITLE
     ========================================== */
  document.querySelectorAll('.service-row').forEach(row => {
    const title = row.querySelector('.service-title');
    if (!title) return;

    row.addEventListener('mouseenter', () => {
      gsap.to(title, { x: 12, duration: 0.4, ease: 'power2.out' });
    });
    row.addEventListener('mouseleave', () => {
      gsap.to(title, { x: 0, duration: 0.6, ease: 'elastic.out(1, 0.4)' });
    });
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
     SMOOTH SCROLL NAV LINKS
     ========================================== */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        lenis.scrollTo(target, { offset: -80, duration: 1.6 });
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



  /* ==========================================
     MORE WORKS BUTTON (HOMEPAGE INLINE REVEAL)
     ========================================== */
  const btnMoreWorks = document.getElementById('btn-more-works');
  if (btnMoreWorks) {
    btnMoreWorks.addEventListener('click', () => {
      const moreCards = document.querySelectorAll('.more-work-card');
      
      // Make them visible
      moreCards.forEach(card => {
        card.style.display = 'block';
      });

      // Stagger animate them in
      gsap.fromTo(moreCards,
        { opacity: 0, y: 50, scale: 0.95 },
        {
          opacity: 1, y: 0, scale: 1,
          duration: 0.8,
          stagger: 0.08,
          ease: 'power3.out',
          onComplete: () => {
            ScrollTrigger.refresh();
          }
        }
      );

      // Fade out and hide the button
      gsap.to(btnMoreWorks.parentElement, {
        opacity: 0,
        y: 20,
        duration: 0.5,
        ease: 'power2.in',
        onComplete: () => {
          btnMoreWorks.parentElement.style.display = 'none';
        }
      });
    });
  }
}); // end DOMContentLoaded

