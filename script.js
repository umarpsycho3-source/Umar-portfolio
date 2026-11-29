/**
 * AHMED HAMED — PORTFOLIO INTERACTIONS
 * 60 FPS GSAP Motion Engine & Interactive Effects
 */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons
  if (window.lucide) {
    lucide.createIcons();
  }

  // Register GSAP Plugins
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
  }

  /* ========================================================
     1. CUSTOM CURSOR WITH VELOCITY TRAILING
     ======================================================== */
  const cursor = document.getElementById('customCursor');
  const isMobileOrTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || (window.innerWidth <= 1024) || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);

  if (isMobileOrTouch) {
    if (cursor) {
      cursor.style.display = 'none';
      cursor.remove();
    }
  } else {
    if (cursor) document.body.classList.add('has-custom-cursor');
  }

  const cursorDot = (!isMobileOrTouch && cursor) ? cursor.querySelector('.cursor-dot') : null;
  const cursorRing = (!isMobileOrTouch && cursor) ? cursor.querySelector('.cursor-ring') : null;

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let ringX = mouseX;
  let ringY = mouseY;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    if (cursorDot) {
      cursorDot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
    }
  });

  // Smooth cursor ring animation loop
  function updateCursor() {
    ringX += (mouseX - ringX) * 0.22;
    ringY += (mouseY - ringY) * 0.22;
    
    if (cursorRing) {
      cursorRing.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
    }
    requestAnimationFrame(updateCursor);
  }
  updateCursor();

  // Hover states on interactive elements
  const hoverables = document.querySelectorAll('a, button, .pill-badge, .project-card, .email-copy-pill, .about-profile-card');
  hoverables.forEach(el => {
    el.addEventListener('mouseenter', () => cursor?.classList.add('hovering'));
    el.addEventListener('mouseleave', () => cursor?.classList.remove('hovering'));
  });

  /* ========================================================
     2. PRELOADER & IRIS EXPANSION TRANSITION (Scene 1 - DESKTOP ONLY)
     ======================================================== */
  const preloader = document.getElementById('preloader');
  const loadingBarFill = document.getElementById('loadingBarFill');
  const loadingPercent = document.getElementById('loadingPercent');
  const irisCircle = document.getElementById('irisCircle');

  // Check if mobile or touch screen -> skip preloader completely for instant load
  const isMobileScreen = (window.innerWidth <= 1024) || ('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);

  if (isMobileScreen) {
    if (preloader) {
      preloader.style.display = 'none';
      preloader.remove();
    }
    if (irisCircle) irisCircle.remove();
    // Directly initialize hero section on mobile without waiting
    setTimeout(() => {
      if (typeof initHeroEntrance === 'function') {
        initHeroEntrance();
      }
    }, 50);
  } else {
    // Desktop loading sequence
    let progress = 0;
    const loadInterval = setInterval(() => {
      progress += Math.floor(Math.random() * 8) + 4;
      if (progress > 100) progress = 100;
      
      if (loadingBarFill) loadingBarFill.style.width = `${progress}%`;
      if (loadingPercent) loadingPercent.textContent = `${progress}%`;

      if (progress === 100) {
        clearInterval(loadInterval);
        setTimeout(launchIrisReveal, 200);
      }
    }, 40);
  }

  function launchIrisReveal() {
    if (!window.gsap) {
      preloader.style.display = 'none';
      return;
    }

    const tl = gsap.timeline();
    // Fade out preloader content
    tl.to('.preloader-content', {
      opacity: 0,
      y: -20,
      duration: 0.4,
      ease: 'power2.in'
    })
    // Expand Iris Aperture circle (red transition seen in video at 00:02)
    .to(irisCircle, {
      scale: 45,
      duration: 0.85,
      ease: 'power4.inOut'
    })
    // Hide preloader overlay
    .to(preloader, {
      opacity: 0,
      duration: 0.4,
      onComplete: () => {
        preloader.style.display = 'none';
        initHeroEntrance();
      }
    });
  }

  /* ========================================================
     3. HERO ENTRANCE ANIMATION (Scene 2)
     ======================================================== */
  function initHeroEntrance() {
    if (!window.gsap) return;

    gsap.from('.hero-tag-simple, .hero-tag-badge', {
      opacity: 0,
      y: 20,
      duration: 0.8,
      ease: 'power3.out'
    });

    gsap.from('.hero-heading .hero-line', {
      opacity: 0,
      y: 40,
      duration: 1,
      stagger: 0.12,
      ease: 'power4.out',
      delay: 0.1
    });

    gsap.from('.hero-description', {
      opacity: 0,
      y: 20,
      duration: 0.8,
      ease: 'power3.out',
      delay: 0.4
    });

    gsap.from('.hero-cta-group, .hero-metrics-pill', {
      opacity: 0,
      y: 25,
      duration: 0.8,
      stagger: 0.15,
      ease: 'power3.out',
      delay: 0.55
    });

    gsap.from('.cutout-wrapper', {
      opacity: 0,
      y: 40,
      duration: 1.2,
      ease: 'power3.out',
      delay: 0.2
    });
  }

  /* ========================================================
     4. HERO CUTOUT PORTRAIT INTERACTIVE SPOTLIGHT TRACKING
     ======================================================== */
  const heroSection = document.getElementById('hero');
  const cutoutWrapper = document.querySelector('.cutout-wrapper');
  const cutoutSpotlight = document.getElementById('cutoutSpotlight');

  if (heroSection && cutoutWrapper && cutoutSpotlight) {
    heroSection.addEventListener('mousemove', (e) => {
      const rect = cutoutWrapper.getBoundingClientRect();
      const spotX = e.clientX - rect.left;
      const spotY = e.clientY - rect.top;

      // Update CSS variables for radial flashlight mask on cutout
      cutoutSpotlight.style.setProperty('--spot-x', `${spotX}px`);
      cutoutSpotlight.style.setProperty('--spot-y', `${spotY}px`);

      // Dynamic red radial glow shifting with cursor across the hero background
      const heroRect = heroSection.getBoundingClientRect();
      const heroX = Math.round(((e.clientX - heroRect.left) / heroRect.width) * 100);
      const heroY = Math.round(((e.clientY - heroRect.top) / heroRect.height) * 100);
      heroSection.style.setProperty('--hero-x', `${heroX}%`);
      heroSection.style.setProperty('--hero-y', `${heroY}%`);
    });

    heroSection.addEventListener('mouseleave', () => {
      heroSection.style.setProperty('--hero-x', `52%`);
      heroSection.style.setProperty('--hero-y', `42%`);
    });
  }

  /* ========================================================
     5. PHILOSOPHY SCROLL SCRUB TEXT REVEAL (Scene 3)
     ======================================================== */
  const manifesto = document.getElementById('manifestoText');
  if (manifesto && window.gsap && window.ScrollTrigger) {
    const rawHTML = manifesto.innerHTML;
    // Split into individual words while preserving inner spans/accents
    const words = rawHTML.trim().split(/\s+/);
    
    // Process words into spans
    manifesto.innerHTML = words.map(word => {
      if (word.includes('italic-highlight')) {
        return `<span class="word"><span class="italic-highlight">${word.replace(/<\/?span[^>]*>/g, '')}</span></span>`;
      }
      return `<span class="word">${word}</span>`;
    }).join(' ');

    const wordSpans = manifesto.querySelectorAll('.word');

    gsap.to(wordSpans, {
      scrollTrigger: {
        trigger: '#philosophy',
        start: 'top 75%',
        end: 'bottom 45%',
        scrub: 0.6,
      },
      opacity: 1,
      color: '#ffffff',
      stagger: 0.05,
      ease: 'none'
    });
  }

  /* ========================================================
     6. SERVICES FLOATING PILLS PHYSICS / BOUNCE (Scene 5)
     ======================================================== */
  const floatingPills = document.querySelectorAll('.floating-item');
  floatingPills.forEach((pill, idx) => {
    // Add floating ambient hover animation
    const speed = parseFloat(pill.getAttribute('data-speed')) || 1;
    const yOffset = 10 * speed;
    const rotOffset = (idx % 2 === 0 ? 1 : -1) * 3;

    if (window.gsap) {
      gsap.to(pill, {
        y: yOffset,
        rotation: `+=${rotOffset}`,
        duration: 2.5 / speed,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        delay: idx * 0.15
      });
    }

    // Interactive mouse push
    pill.addEventListener('mouseenter', () => {
      if (window.gsap) {
        gsap.to(pill, {
          scale: 1.15,
          duration: 0.3,
          ease: 'back.out(2)'
        });
      }
    });

    pill.addEventListener('mouseleave', () => {
      if (window.gsap) {
        gsap.to(pill, {
          scale: 1,
          duration: 0.4,
          ease: 'power2.out'
        });
      }
    });
  });

  /* ========================================================
     7. SELECTED WORK CAROUSEL SCROLL (Scene 6)
     ======================================================== */
  const wrapper = document.getElementById('projectsWrapper');
  const prevBtn = document.getElementById('carouselPrev');
  const nextBtn = document.getElementById('carouselNext');

  if (wrapper && prevBtn && nextBtn) {
    prevBtn.addEventListener('click', () => {
      wrapper.scrollBy({ left: -460, behavior: 'smooth' });
    });

    nextBtn.addEventListener('click', () => {
      wrapper.scrollBy({ left: 460, behavior: 'smooth' });
    });

    // Touch & mouse drag support
    let isDown = false;
    let startX;
    let scrollLeft;

    wrapper.addEventListener('mousedown', (e) => {
      isDown = true;
      startX = e.pageX - wrapper.offsetLeft;
      scrollLeft = wrapper.scrollLeft;
      wrapper.style.cursor = 'grabbing';
    });

    window.addEventListener('mouseup', () => {
      isDown = false;
      if (wrapper) wrapper.style.cursor = 'default';
    });

    wrapper.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - wrapper.offsetLeft;
      const walk = (x - startX) * 1.6;
      wrapper.scrollLeft = scrollLeft - walk;
    });
  }

  /* ========================================================
     8. EXPERIENCE TIMELINE ILLUMINATION (Scene 7)
     ======================================================== */
  const timelineGlow = document.getElementById('timelineGlow');
  if (timelineGlow && window.gsap && window.ScrollTrigger) {
    ScrollTrigger.create({
      trigger: '#experience',
      start: 'top 65%',
      end: 'bottom 50%',
      onUpdate: (self) => {
        timelineGlow.style.height = `${self.progress * 100}%`;
      }
    });
  }

  /* ========================================================
     9. EMAIL 1-CLICK CLIPBOARD COPY (Scene 9)
     ======================================================== */
  const emailPill = document.getElementById('emailPill');
  const copyToast = document.getElementById('copyToast');
  const emailAddress = 'umarxgamer04@gmail.com';

  if (emailPill && copyToast) {
    emailPill.addEventListener('click', () => {
      navigator.clipboard.writeText(emailAddress).then(() => {
        copyToast.classList.add('show');
        if (window.lucide) {
          const icon = document.getElementById('copyIcon');
          if (icon) {
            icon.setAttribute('data-lucide', 'check');
            lucide.createIcons();
          }
        }

        setTimeout(() => {
          copyToast.classList.remove('show');
          if (window.lucide) {
            const icon = document.getElementById('copyIcon');
            if (icon) {
              icon.setAttribute('data-lucide', 'copy');
              lucide.createIcons();
            }
          }
        }, 2200);
      }).catch(err => {
        console.error('Failed to copy: ', err);
      });
    });
  }

  /* ========================================================
     10. DYNAMIC HEADER FROST ON SCROLL
     ======================================================== */
  const siteHeader = document.querySelector('.site-header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 80) {
      siteHeader?.classList.add('scrolled');
    } else {
      siteHeader?.classList.remove('scrolled');
    }
  });
});


/* ========================================================
   PROJECT CASE STUDY & INTERACTIVE FEEDBACK SYSTEM
   ======================================================== */
const PROJECT_DATA = {
  scentory: {
    index: '[ 01 / CASE STUDY ]',
    status: 'COMMERCIAL BUILD (SOLD)',
    title: 'Scentory.lk Luxury Fragrance Platform',
    role: 'Lead Full-Stack Developer & UI/UX Designer',
    tech: 'Next.js, React, Tailwind CSS, Vercel Edge',
    statusVal: 'Client Commercial Build (Sold)',
    liveLink: 'https://scentory-lk.vercel.app',
    liveLabel: 'scentory-lk.vercel.app',
    github: 'https://github.com/umarpsycho3-source',
    img: 'scentory-preview.jpg',
    overview: 'Engineered as a high-ticket e-commerce storefront for artisan extrait de parfum and custom decanted fragrances. Designed from concept to launch with smooth mobile checkout and verified direct bank transfer verification pipeline.',
    theme: 'Dark brutalist luxury palette: deep obsidian (#09090b) with warm gold (#d4af37) typography and tactile perfume decant volume selectors (10ml, 30ml, 50ml, 100ml).',
    architecture: 'Built with Next.js App Router for optimal SEO and rapid page loads on Vercel Edge. Custom state management for decant atomizers and seamless automated WhatsApp customer support routing.'
  },
  foodflow: {
    index: '[ 02 / CASE STUDY ]',
    status: 'FULL-STACK TERMINAL',
    title: 'FoodFlow POS & Kitchen System',
    role: 'Full-Stack Architecture & Engine',
    tech: 'React, Node.js, Express, Socket.io, MongoDB',
    statusVal: 'Production Ready Architecture',
    liveLink: '#contact',
    liveLabel: 'Demo on Request',
    github: 'https://github.com/umarpsycho3-source',
    img: 'scentory-preview.jpg',
    overview: 'High-throughput touchscreen POS engine built for busy restaurant environments with zero-latency order ticket routing directly to kitchen display systems (KDS).',
    theme: 'High-contrast ergonomic dark UI designed for low eye-strain in dim kitchen and bar lighting with vibrant order-status color coding.',
    architecture: 'Full MERN stack with bidirectional Socket.io event streaming, atomic MongoDB transactions for bill settlements, and offline-first IndexedDB ticket caching.'
  },
  booking: {
    index: '[ 03 / CASE STUDY ]',
    status: 'ALGORITHMIC SAAS',
    title: 'Smart Booking & Scheduling Engine',
    role: 'System Architect & Frontend Engineer',
    tech: 'React, TypeScript, Express, PostgreSQL',
    statusVal: 'Active SaaS Engine',
    liveLink: '#contact',
    liveLabel: 'Demo on Request',
    github: 'https://github.com/umarpsycho3-source',
    img: 'scentory-preview.jpg',
    overview: 'Autonomous appointment scheduler preventing double-bookings with dynamic slot allocation and automated SMS/email reminder triggers.',
    theme: 'Minimalist SaaS aesthetic with clean time-grid cards, smooth modal datepicker, and accessible color-coded availability states.',
    architecture: 'PostgreSQL database with locking concurrency handling for slot claims, JWT authentication, and administrative dashboard metrics.'
  }
};

let currentModalProject = 'scentory';
let selectedStarRating = 5;

function openProjectModal(projectId) {
  const data = PROJECT_DATA[projectId] || PROJECT_DATA.scentory;
  currentModalProject = projectId;

  document.getElementById('modalIndexPill').textContent = data.index;
  document.getElementById('modalStatusBadge').textContent = data.status;
  document.getElementById('modalRole').textContent = data.role;
  document.getElementById('modalTech').textContent = data.tech;
  document.getElementById('modalStatus').textContent = data.statusVal;
  document.getElementById('modalLiveLink').href = data.liveLink;
  document.getElementById('modalLiveLabel').textContent = data.liveLabel;
  document.getElementById('modalOverview').textContent = data.overview;
  document.getElementById('modalTheme').textContent = data.theme;
  document.getElementById('modalArchitecture').textContent = data.architecture;
  document.getElementById('modalPrimaryBtn').href = data.liveLink;
  document.getElementById('modalGithubBtn').href = data.github;

  renderFeedbacks(projectId);

  const backdrop = document.getElementById('projectModalBackdrop');
  if (backdrop) {
    backdrop.classList.add('active');
    document.body.style.overflow = 'hidden';
    if (window.lucide) lucide.createIcons();
  }
}

function closeProjectModal(e) {
  if (e && e.target !== document.getElementById('projectModalBackdrop') && !e.target.closest('.btn-close-modal')) {
    return;
  }
  const backdrop = document.getElementById('projectModalBackdrop');
  if (backdrop) {
    backdrop.classList.remove('active');
    document.body.style.overflow = '';
  }
}

// Close on Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeProjectModal();
  }
});

// Interactive Star Rating Picker
document.addEventListener('DOMContentLoaded', () => {
  const stars = document.querySelectorAll('#starPicker .star');
  stars.forEach(star => {
    star.addEventListener('click', () => {
      selectedStarRating = parseInt(star.getAttribute('data-star'));
      stars.forEach(s => {
        const val = parseInt(s.getAttribute('data-star'));
        if (val <= selectedStarRating) {
          s.classList.add('selected');
        } else {
          s.classList.remove('selected');
        }
      });
    });
  });
});

// Sample verified feedbacks stored per project
const DEFAULT_FEEDBACKS = {
  scentory: [
    { name: 'Kavinda R.', role: 'Brand Director', stars: 5, text: 'Umar engineered our luxury perfume website with world-class polish. The bank transfer checkout flow increased conversions immediately.' },
    { name: 'Shane M.', role: 'UI/UX Critic', stars: 5, text: 'Incredible typography and dark mode luxury feel. Decant volume selection works seamlessly on mobile.' }
  ],
  foodflow: [
    { name: 'Chef Tariq', role: 'Kitchen Head', stars: 5, text: 'Ticket routing is zero latency. Fast, dependable, and intuitive under rush hours.' }
  ],
  booking: [
    { name: 'Elena V.', role: 'Studio Manager', stars: 5, text: 'Completely eliminated double bookings. The automated notifications are a lifesaver.' }
  ]
};

function renderFeedbacks(projectId) {
  const stream = document.getElementById('feedbackStream');
  if (!stream) return;

  const key = `feedbacks_${projectId}`;
  let stored = [];
  try {
    stored = JSON.parse(localStorage.getItem(key)) || [];
  } catch(e) { stored = []; }

  const all = [...stored, ...(DEFAULT_FEEDBACKS[projectId] || [])];
  document.getElementById('feedbackCount').textContent = `${all.length} Verified Reviews`;

  stream.innerHTML = all.map(fb => `
    <div class="feedback-card-item">
      <div class="fb-card-top">
        <div>
          <span class="fb-card-author">${escapeHtml(fb.name)}</span>
          <span class="fb-card-role">• ${escapeHtml(fb.role)}</span>
        </div>
        <div class="fb-card-stars">${'★'.repeat(fb.stars || 5)}</div>
      </div>
      <p class="fb-card-text">"${escapeHtml(fb.text)}"</p>
    </div>
  `).join('');
}

function submitProjectFeedback(e) {
  e.preventDefault();
  const nameInput = document.getElementById('fbName');
  const roleInput = document.getElementById('fbRole');
  const commentInput = document.getElementById('fbComment');

  const newFeedback = {
    name: nameInput.value.trim(),
    role: roleInput.value.trim() || 'Client / Reviewer',
    stars: selectedStarRating,
    text: commentInput.value.trim()
  };

  const key = `feedbacks_${currentModalProject}`;
  let list = [];
  try {
    list = JSON.parse(localStorage.getItem(key)) || [];
  } catch(err) { list = []; }

  list.unshift(newFeedback);
  localStorage.setItem(key, JSON.stringify(list));

  nameInput.value = '';
  roleInput.value = '';
  commentInput.value = '';

  renderFeedbacks(currentModalProject);

  const btn = e.target.querySelector('button[type="submit"]');
  if (btn) {
    const orig = btn.innerHTML;
    btn.innerHTML = '<span>Feedback Posted! ✓</span>';
    btn.style.background = '#22c55e';
    setTimeout(() => {
      btn.innerHTML = orig;
      btn.style.background = '';
      if (window.lucide) lucide.createIcons();
    }, 2000);
  }
}

function escapeHtml(str) {
  return (str || '').replace(/[&<>"']/g, function(m) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
  });
}


/* ==========================================================================
   ACADEMIC CERTIFICATES SELECTION MODAL HANDLER
   ========================================================================== */
function openCertModal() {
  const modal = document.getElementById('certModalBackdrop');
  if (modal) {
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    if (window.lucide) lucide.createIcons();
  }
}

function closeCertModal(e) {
  if (e && e.target && e.target.id !== 'certModalBackdrop' && !e.target.closest('.btn-close-modal')) {
    return;
  }
  const modal = document.getElementById('certModalBackdrop');
  if (modal) {
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
  }
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeCertModal();
  }
});


/* ========================================================
   11. CREATIVE SCROLL MOTIONS, WHILE-SCROLLING & TEXT REVEALS
   ======================================================== */
document.addEventListener('DOMContentLoaded', () => {

  // A. Top Global Scroll Progress Bar
  const progressBar = document.getElementById('scrollProgressBar');
  function updateScrollProgress() {
    if (!progressBar) return;
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBar.style.width = `${scrollPercent}%`;
  }
  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  updateScrollProgress();

  // B. Universal Scroll-Reveal Intersection Observer
  // Automatically attaches to titles, badges, project cards, certificates, and timeline items
  const autoRevealSelectors = [
    '.section-badge',
    '.section-title',
    '.work-sub-lead',
    '.compact-project-card',
    '.about-profile-card',
    '.about-bio-card',
    '.cert-card',
    '.timeline-item',
    '.contact-card',
    '.scroll-reveal',
    '.scroll-reveal-left',
    '.scroll-reveal-right',
    '.scroll-scale-up'
  ];

  const revealElements = document.querySelectorAll(autoRevealSelectors.join(', '));
  revealElements.forEach((el, index) => {
    // If element doesn't have an explicit reveal class, add default
    if (!el.classList.contains('scroll-reveal') && 
        !el.classList.contains('scroll-reveal-left') && 
        !el.classList.contains('scroll-reveal-right') &&
        !el.classList.contains('scroll-scale-up')) {
      el.classList.add('scroll-reveal');
    }
    // Add staggered delay for grid siblings
    if (el.classList.contains('compact-project-card') || el.classList.contains('cert-card')) {
      const colIndex = (index % 2) + 1;
      el.classList.add(`delay-${colIndex}`);
    }
  });

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          // If it's a section title, trigger kinetic underline
          if (entry.target.classList.contains('section-title')) {
            entry.target.classList.add('is-revealed');
          }
          observer.unobserve(entry.target);
        }
      });
    }, {
      root: null,
      threshold: 0.12,
      rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));
  } else {
    revealElements.forEach(el => el.classList.add('is-revealed'));
  }

  // C. Interactive 3D Card Tilt with Specular Lighting
  const tiltableCards = document.querySelectorAll('.compact-project-card, .cert-card, .about-profile-card');
  tiltableCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      
      const rotateX = ((y - centerY) / centerY) * -5;
      const rotateY = ((x - centerX) / centerX) * 5;

      card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
    });
  });

  // D. While-Scrolling Background Parallax & Light Flow
  let lastScrollY = window.scrollY;
  window.addEventListener('scroll', () => {
    const currentScrollY = window.scrollY;
    const scrollDelta = currentScrollY - lastScrollY;
    lastScrollY = currentScrollY;

    // Ambient orbs parallax drift
    const ambientOrbs = document.querySelectorAll('.hero-ambient, .cs-hero-ambient');
    ambientOrbs.forEach(orb => {
      orb.style.transform = `translate3d(0, ${currentScrollY * 0.12}px, 0)`;
    });
  }, { passive: true });

  // E. Kinetic Text Shimmer on Section Badges & Key Subtitles
  const badges = document.querySelectorAll('.section-badge');
  badges.forEach(b => {
    b.classList.add('text-shimmer-anim');
  });

});


/* ========================================================
   12. INTERACTIVE FOOTER WATERMARK: RED LIGHTS, BUBBLES & TEXT COLOR SHIFT
   ======================================================== */
document.addEventListener('DOMContentLoaded', () => {
  const wmWrap = document.getElementById('footerWatermarkWrap');
  const wmLimelight = document.getElementById('watermarkAmbientLight');
  const wmBubbles = document.getElementById('watermarkBubbles');
  const wmChars = document.querySelectorAll('.wm-char');

  if (!wmWrap) return;

  let lastBubbleTime = 0;

  wmWrap.addEventListener('mousemove', (e) => {
    const rect = wmWrap.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // 1. Position the ambient red light directly at cursor
    if (wmLimelight) {
      wmLimelight.style.left = `${x}px`;
      wmLimelight.style.top = `${y}px`;
    }

    // 2. Check distance to each character for kinetic color changing & lift
    wmChars.forEach(char => {
      const charRect = char.getBoundingClientRect();
      const charCenterX = charRect.left + charRect.width / 2;
      const charCenterY = charRect.top + charRect.height / 2;
      const dist = Math.hypot(e.clientX - charCenterX, e.clientY - charCenterY);

      if (dist < 50) {
        char.classList.add('is-hovered');
        char.classList.remove('is-neighbor');
      } else if (dist < 110) {
        char.classList.add('is-neighbor');
        char.classList.remove('is-hovered');
      } else {
        char.classList.remove('is-hovered', 'is-neighbor');
      }
    });

    // 3. Spawn floating glowing bioluminescent red bubbles
    const now = performance.now();
    if (now - lastBubbleTime > 35 && wmBubbles) {
      lastBubbleTime = now;
      spawnBubble(x, y);
    }
  });

  wmWrap.addEventListener('mouseleave', () => {
    wmChars.forEach(char => char.classList.remove('is-hovered', 'is-neighbor'));
  });

  function spawnBubble(x, y) {
    const bubble = document.createElement('div');
    bubble.className = 'wm-bubble';
    
    // Randomize bubble size from 8px to 28px
    const size = Math.floor(Math.random() * 20) + 8;
    const driftX = (Math.random() - 0.5) * 70; // -35px to +35px lateral drift
    
    bubble.style.width = `${size}px`;
    bubble.style.height = `${size}px`;
    bubble.style.left = `${x - size / 2}px`;
    bubble.style.top = `${y - size / 2}px`;
    bubble.style.setProperty('--drift-x', `${driftX}px`);

    wmBubbles.appendChild(bubble);

    // Auto-remove after float animation completes
    setTimeout(() => {
      bubble.remove();
    }, 1350);
  }
});


/* ========================================================
   13. 4 UNIQUE INTERACTIVE SECTION HEADINGS (SPARKS, LASER, SONAR, QUANTUM)
   ======================================================== */
document.addEventListener('DOMContentLoaded', () => {
  const interactiveWraps = document.querySelectorAll('.interactive-heading-wrap');

  interactiveWraps.forEach(wrap => {
    const heading = wrap.querySelector('.interactive-fx-heading');
    const light = wrap.querySelector('.heading-ambient-light');
    const container = wrap.querySelector('.heading-particles-container');
    const fxType = wrap.dataset.fx || 'sparks';

    if (!heading) return;

    // 1. Wrap each letter in a span, preserving spaces and words
    const rawText = heading.textContent.trim();
    heading.setAttribute('aria-label', rawText);
    heading.innerHTML = '';

    const words = rawText.split(' ');
    words.forEach((word, wIdx) => {
      const wordSpan = document.createElement('span');
      wordSpan.style.display = 'inline-block';
      wordSpan.style.whiteSpace = 'nowrap';

      for (let i = 0; i < word.length; i++) {
        const charSpan = document.createElement('span');
        charSpan.className = 'heading-char';
        charSpan.textContent = word[i];
        wordSpan.appendChild(charSpan);
      }
      heading.appendChild(wordSpan);

      // Append space between words except last
      if (wIdx < words.length - 1) {
        const spaceSpan = document.createElement('span');
        spaceSpan.className = 'heading-space';
        spaceSpan.innerHTML = '&nbsp;';
        heading.appendChild(spaceSpan);
      }
    });

    const chars = heading.querySelectorAll('.heading-char');
    let lastEmit = 0;

    // 2. Mousemove event listener for tracking & particles
    wrap.addEventListener('mousemove', (e) => {
      const rect = wrap.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // Update ambient glow position
      if (light) {
        light.style.left = `${x}px`;
        light.style.top = `${y}px`;
      }

      // Check distance to each character for kinetic color shifting
      chars.forEach(ch => {
        const cRect = ch.getBoundingClientRect();
        const cx = cRect.left + cRect.width / 2;
        const cy = cRect.top + cRect.height / 2;
        const dist = Math.hypot(e.clientX - cx, e.clientY - cy);

        if (dist < 42) {
          ch.classList.add('is-hovered');
          ch.classList.remove('is-neighbor');
        } else if (dist < 88) {
          ch.classList.add('is-neighbor');
          ch.classList.remove('is-hovered');
        } else {
          ch.classList.remove('is-hovered', 'is-neighbor');
        }
      });

      // Throttle particle emission
      const now = performance.now();
      if (now - lastEmit > 32 && container) {
        lastEmit = now;
        spawnHeadingParticle(fxType, container, x, y);
      }
    });

    // 3. Mouseleave cleanup
    wrap.addEventListener('mouseleave', () => {
      chars.forEach(ch => ch.classList.remove('is-hovered', 'is-neighbor'));
    });
  });

  function spawnHeadingParticle(type, container, x, y) {
    if (type === 'sparks') {
      // 2 electric sparks bursting outward
      for (let i = 0; i < 2; i++) {
        const spark = document.createElement('div');
        spark.className = 'fx-spark';
        const angle = Math.random() * Math.PI * 2;
        const dist = Math.random() * 32 + 12;
        const tx = Math.cos(angle) * dist;
        const ty = Math.sin(angle) * dist;

        spark.style.left = `${x}px`;
        spark.style.top = `${y}px`;
        spark.style.setProperty('--tx', `${tx}px`);
        spark.style.setProperty('--ty', `${ty}px`);
        container.appendChild(spark);
        setTimeout(() => spark.remove(), 450);
      }
    } else if (type === 'laser') {
      // ✦ Diamond Star Glint
      const star = document.createElement('div');
      star.className = 'fx-laser-star';
      star.textContent = '✦';
      const tx = (Math.random() - 0.5) * 36;
      const ty = (Math.random() - 0.5) * 32;

      star.style.left = `${x - 7}px`;
      star.style.top = `${y - 7}px`;
      star.style.setProperty('--tx', `${tx}px`);
      star.style.setProperty('--ty', `${ty}px`);
      container.appendChild(star);
      setTimeout(() => star.remove(), 750);
    } else if (type === 'sonar') {
      // ◎ Expanding Sonar Radar Ring
      const ring = document.createElement('div');
      ring.className = 'fx-sonar-ring';
      ring.style.left = `${x}px`;
      ring.style.top = `${y}px`;
      container.appendChild(ring);
      setTimeout(() => ring.remove(), 850);
    } else if (type === 'quantum') {
      // ◆ Quantum Crystal Shard
      const shard = document.createElement('div');
      shard.className = 'fx-quantum-shard';
      shard.textContent = '◆';
      const tx = (Math.random() - 0.5) * 44;

      shard.style.left = `${x - 7}px`;
      shard.style.top = `${y - 7}px`;
      shard.style.setProperty('--tx', `${tx}px`);
      container.appendChild(shard);
      setTimeout(() => shard.remove(), 850);
    } else if (type === 'hearts') {
      // ♥ Luminous Rose Heart Glint
      const heart = document.createElement('div');
      heart.className = 'fx-heart-glint';
      heart.textContent = Math.random() > 0.4 ? '♥' : '♡';
      const tx = (Math.random() - 0.5) * 46;

      heart.style.left = `${x - 7}px`;
      heart.style.top = `${y - 7}px`;
      heart.style.setProperty('--tx', `${tx}px`);
      container.appendChild(heart);
      setTimeout(() => heart.remove(), 850);
    } else if (type === 'flame') {
      // Volcanic Rising Molten Ember
      const ember = document.createElement('div');
      ember.className = 'fx-flame-ember';
      const tx = (Math.random() - 0.5) * 36;

      ember.style.left = `${x}px`;
      ember.style.top = `${y}px`;
      ember.style.setProperty('--tx', `${tx}px`);
      container.appendChild(ember);
      setTimeout(() => ember.remove(), 650);
    }
  }
});


/* ========================================================
   14. MOBILE NAVIGATION DRAWER (LEFT-SIDED)
   ======================================================== */
function toggleMobileNav() {
  const drawer = document.getElementById('mobileNavDrawer');
  const backdrop = document.getElementById('mobileNavBackdrop');
  if (!drawer || !backdrop) return;

  const isOpen = drawer.classList.contains('is-open');
  if (isOpen) {
    closeMobileNav();
  } else {
    openMobileNav();
  }
}

function openMobileNav() {
  const drawer = document.getElementById('mobileNavDrawer');
  const backdrop = document.getElementById('mobileNavBackdrop');
  if (drawer && backdrop) {
    drawer.classList.add('is-open');
    backdrop.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }
}

function closeMobileNav() {
  const drawer = document.getElementById('mobileNavDrawer');
  const backdrop = document.getElementById('mobileNavBackdrop');
  if (drawer && backdrop) {
    drawer.classList.remove('is-open');
    backdrop.classList.remove('is-open');
    document.body.style.overflow = '';
  }
}

// Close on escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeMobileNav();
});


/* ========================================================
   15. 3D SIDED-WISE PROJECT CAROUSEL CONTROLLER (4 PROJECTS)
   ======================================================== */
let activeProjectIndex = 1; // Default to Center card (Tactile POS System)

function getTotalProjects() {
  const cards = document.querySelectorAll('.sided-project-card');
  return cards.length || 4;
}

function updateProjectCarouselUI() {
  const cards = document.querySelectorAll('.sided-project-card');
  const dots = document.querySelectorAll('.sided-dot');
  if (!cards.length) return;
  const total = cards.length;

  // Active indices: center, left neighbor, right neighbor
  const leftIdx = (activeProjectIndex - 1 + total) % total;
  const rightIdx = (activeProjectIndex + 1) % total;

  cards.forEach((card, idx) => {
    // Clear all positioning and hidden classes
    card.classList.remove('is-center', 'is-left', 'is-right', 'is-hidden');

    if (idx === activeProjectIndex) {
      card.classList.add('is-center');
      card.setAttribute('aria-hidden', 'false');
      card.style.display = 'block';
      card.style.visibility = 'visible';
      card.style.opacity = '1';
      card.style.pointerEvents = 'auto';
    } else if (idx === leftIdx) {
      card.classList.add('is-left');
      card.setAttribute('aria-hidden', 'true');
      card.style.display = 'block';
      card.style.visibility = 'visible';
      card.style.opacity = '0.65';
      card.style.pointerEvents = 'auto';
    } else if (idx === rightIdx) {
      card.classList.add('is-right');
      card.setAttribute('aria-hidden', 'true');
      card.style.display = 'block';
      card.style.visibility = 'visible';
      card.style.opacity = '0.65';
      card.style.pointerEvents = 'auto';
    } else {
      // 4th (and any other) background card MUST be completely hidden to prevent bleeding/overlap!
      card.classList.add('is-hidden');
      card.setAttribute('aria-hidden', 'true');
      card.style.display = 'none';
      card.style.visibility = 'hidden';
      card.style.opacity = '0';
      card.style.pointerEvents = 'none';
    }
  });

  // Update dots indicator
  dots.forEach((dot, idx) => {
    if (idx === activeProjectIndex) {
      dot.classList.add('active');
    } else {
      dot.classList.remove('active');
    }
  });

  // Re-run lucide icons if needed
  if (typeof lucide !== 'undefined' && lucide.createIcons) {
    lucide.createIcons();
  }
}

function stepProjectCarousel(direction) {
  const total = getTotalProjects();
  activeProjectIndex = (activeProjectIndex + direction + total) % total;
  updateProjectCarouselUI();
}

function setProjectCard(index) {
  const total = getTotalProjects();
  if (index >= 0 && index < total) {
    activeProjectIndex = index;
    updateProjectCarouselUI();
  }
}

// Global card click handler for index.html onclick="handleCardClick(idx)"
window.handleCardClick = function(index) {
  if (index !== activeProjectIndex) {
    setProjectCard(index);
  }
};

// Allow clicking left or right card directly to bring it to center
document.addEventListener('DOMContentLoaded', () => {
  const cards = document.querySelectorAll('.sided-project-card');
  cards.forEach((card, idx) => {
    card.addEventListener('click', (e) => {
      // If clicking inside an action link/button, do not intercept navigation
      if (e.target.closest('a') || e.target.closest('button')) return;
      if (idx !== activeProjectIndex) {
        e.preventDefault();
        setProjectCard(idx);
      }
    });
  });

  // Touch Swipe for Mobile
  const carouselTrack = document.querySelector('.sided-wise-carousel-wrapper');
  if (carouselTrack) {
    let touchStartX = 0;
    let touchEndX = 0;

    carouselTrack.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    carouselTrack.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      handleProjectSwipe();
    }, { passive: true });

    function handleProjectSwipe() {
      const swipeThreshold = 40;
      if (touchEndX < touchStartX - swipeThreshold) {
        stepProjectCarousel(1); // Swipe left -> next project
      }
      if (touchEndX > touchStartX + swipeThreshold) {
        stepProjectCarousel(-1); // Swipe right -> prev project
      }
    }
  }

  // Keyboard navigation when focused inside carousel
  document.addEventListener('keydown', (e) => {
    const activeEl = document.activeElement;
    if (activeEl && activeEl.closest('.sided-wise-carousel-wrapper')) {
      if (e.key === 'ArrowLeft') stepProjectCarousel(-1);
      if (e.key === 'ArrowRight') stepProjectCarousel(1);
    }
  });

  // Initial check
  updateProjectCarouselUI();
});
