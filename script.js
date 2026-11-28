/**
 * Eventify — Interactive Client Script (Vanilla ES6+ JavaScript)
 * Features:
 *  - Sticky animated navbar & active section scrollspy
 *  - Mobile navigation drawer with animated hamburger & keyboard support
 *  - Scroll-triggered fade-in / slide-in animations (IntersectionObserver)
 *  - Animated hero counters
 *  - Category quick-booking prefill & live production scope estimator
 *  - Validated Event Booking Form & Confirmation Receipt
 *  - Filterable Image Gallery & Accessible Lightbox Modal
 *  - Testimonials Carousel Slider with auto-play, dots & touch swipe
 *  - Validated General Contact Form
 */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  /* ========================================================================
     1. Footer Year & Date Input Minimum Constraint
     ======================================================================== */
  const footerYearEl = document.getElementById('footer-year');
  if (footerYearEl) {
    footerYearEl.textContent = String(new Date().getFullYear());
  }

  const bookingDateInput = document.getElementById('book-date');
  if (bookingDateInput) {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    const minDate = `${yyyy}-${mm}-${dd}`;
    bookingDateInput.setAttribute('min', minDate);

    // Pre-populate a sensible default date 45 days out for instant clarity
    const defaultDate = new Date(today.getTime() + 45 * 24 * 60 * 60 * 1000);
    const dY = defaultDate.getFullYear();
    const dM = String(defaultDate.getMonth() + 1).padStart(2, '0');
    const dD = String(defaultDate.getDate()).padStart(2, '0');
    bookingDateInput.value = `${dY}-${dM}-${dD}`;
  }

  /* ========================================================================
     2. Sticky Animated Navbar & Active Link Scrollspy
     ======================================================================== */
  const siteHeader = document.getElementById('site-header');
  const navLinks = Array.from(document.querySelectorAll('.desktop-nav .nav-link'));
  const observedSections = navLinks
    .map((link) => {
      const targetId = link.getAttribute('href')?.replace('#', '');
      return targetId ? document.getElementById(targetId) : null;
    })
    .filter(Boolean);

  function updateHeaderScrollState() {
    if (!siteHeader) return;
    if (window.scrollY > 28) {
      siteHeader.classList.add('is-scrolled');
    } else {
      siteHeader.classList.remove('is-scrolled');
    }

    // Highlight currently visible section in desktop navigation
    const scrollMarker = window.scrollY + 140;
    let activeId = '';

    for (const section of observedSections) {
      if (section.offsetTop <= scrollMarker) {
        activeId = section.id;
      }
    }

    navLinks.forEach((link) => {
      const matches = link.getAttribute('href') === `#${activeId}`;
      link.classList.toggle('is-active', matches);
    });
  }

  window.addEventListener('scroll', updateHeaderScrollState, { passive: true });
  updateHeaderScrollState();

  /* ========================================================================
     3. Mobile Navigation Drawer & Animated Hamburger
     ======================================================================== */
  const mobileToggle = document.getElementById('mobile-menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const mobileBackdrop = document.getElementById('mobile-backdrop');
  const mobileNavLinks = Array.from(document.querySelectorAll('.mobile-nav-link, .mobile-drawer-cta a'));

  function setMobileMenuOpen(isOpen) {
    if (!mobileToggle || !mobileDrawer || !mobileBackdrop) return;
    mobileToggle.classList.toggle('is-open', isOpen);
    mobileToggle.setAttribute('aria-expanded', String(isOpen));
    mobileToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');

    mobileDrawer.classList.toggle('is-open', isOpen);
    mobileDrawer.setAttribute('aria-hidden', String(!isOpen));

    if (isOpen) {
      mobileBackdrop.hidden = false;
      requestAnimationFrame(() => mobileBackdrop.classList.add('is-open'));
      document.body.style.overflow = 'hidden';
    } else {
      mobileBackdrop.classList.remove('is-open');
      document.body.style.overflow = '';
      setTimeout(() => {
        if (!mobileDrawer.classList.contains('is-open')) {
          mobileBackdrop.hidden = true;
        }
      }, 260);
    }
  }

  mobileToggle?.addEventListener('click', () => {
    const isCurrentlyOpen = mobileDrawer?.classList.contains('is-open');
    setMobileMenuOpen(!isCurrentlyOpen);
  });

  mobileBackdrop?.addEventListener('click', () => setMobileMenuOpen(false));

  mobileNavLinks.forEach((link) => {
    link.addEventListener('click', () => setMobileMenuOpen(false));
  });

  /* ========================================================================
     4. Smooth Back-to-Top Action
     ======================================================================== */
  const backToTopBtn = document.getElementById('back-to-top');
  backToTopBtn?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ========================================================================
     5. Scroll Reveal Animations (Fade-In & Slide-In)
     ======================================================================== */
  const revealElements = Array.from(
    document.querySelectorAll('.reveal-fade-up, .reveal-slide-left, .reveal-slide-right')
  );

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  }

  /* ========================================================================
     6. Animated Hero Counters
     ======================================================================== */
  const counterElements = Array.from(document.querySelectorAll('[data-counter]'));

  function animateCounter(el) {
    const target = Number(el.dataset.counter || 0);
    const suffix = el.dataset.suffix || '';

    if (prefersReducedMotion) {
      el.textContent = `${target.toLocaleString()}${suffix}`;
      return;
    }

    const duration = 1400;
    const startTime = performance.now();

    function step(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic curve
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);
      el.textContent = `${current.toLocaleString()}${suffix}`;

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = `${target.toLocaleString()}${suffix}`;
      }
    }

    requestAnimationFrame(step);
  }

  if ('IntersectionObserver' in window) {
    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );

    counterElements.forEach((el) => counterObserver.observe(el));
  } else {
    counterElements.forEach(animateCounter);
  }

  /* ========================================================================
     7. Live Production Scope Estimator & Event Category Pre-Fill
     ======================================================================== */
  const CATEGORY_PROFILES = {
    Weddings: {
      desc: 'Architectural floral direction, multi-day guest concierge, ceremony choreography, and warm candlelit hospitality.',
      baseCost: 14000,
      perGuest: 95,
      baseCrew: 8,
      leadWeeks: '10–24 Weeks',
    },
    Birthdays: {
      desc: 'Private venue curation, custom tasting menus, live musical ensembles, and tailored lighting design.',
      baseCost: 5500,
      perGuest: 70,
      baseCrew: 5,
      leadWeeks: '3–6 Weeks',
    },
    'Corporate Events': {
      desc: 'Keynote staging, audio-visual engineering, delegate check-in, and executive hospitality logistics.',
      baseCost: 11000,
      perGuest: 85,
      baseCrew: 10,
      leadWeeks: '6–10 Weeks',
    },
    Concerts: {
      desc: 'Touring truss rigging, FOH line-array acoustics, timecoded stage lighting, and high-throughput crowd management.',
      baseCost: 24000,
      perGuest: 32,
      baseCrew: 18,
      leadWeeks: '8–16 Weeks',
    },
    'College Festivals': {
      desc: 'Multi-stage campus production, sponsor pavilions, RFID ticketing gates, and headliner technical riders.',
      baseCost: 18000,
      perGuest: 24,
      baseCrew: 16,
      leadWeeks: '8–14 Weeks',
    },
    Sports: {
      desc: 'Championship arena operations, broadcast lighting calibration, VIP hospitality suites, and athlete credentialing.',
      baseCost: 22000,
      perGuest: 28,
      baseCrew: 20,
      leadWeeks: '8–18 Weeks',
    },
  };

  const TIER_MULTIPLIER = {
    'Essential Coordination': 0.75,
    'Signature Full-Service': 1.0,
    'Flagship Turnkey Production': 1.45,
  };

  const categorySelect = document.getElementById('book-category');
  const guestsInput = document.getElementById('book-guests');
  const tierSelect = document.getElementById('book-tier');

  const summaryCategoryEl = document.getElementById('summary-category');
  const summaryDescEl = document.getElementById('summary-description');
  const summaryTierEl = document.getElementById('summary-tier');
  const summaryGuestsEl = document.getElementById('summary-guests');
  const summaryCrewEl = document.getElementById('summary-crew');
  const summaryLeadEl = document.getElementById('summary-lead');
  const summaryBudgetEl = document.getElementById('summary-budget');

  function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(Math.round(amount / 500) * 500);
  }

  function updateProductionSummary() {
    if (!categorySelect || !guestsInput || !tierSelect) return;

    const category = categorySelect.value || 'Corporate Events';
    const profile = CATEGORY_PROFILES[category] || CATEGORY_PROFILES['Corporate Events'];
    const tier = tierSelect.value || 'Signature Full-Service';
    const multiplier = TIER_MULTIPLIER[tier] || 1.0;

    const rawGuests = parseInt(guestsInput.value, 10);
    const guests = Number.isFinite(rawGuests) ? Math.min(Math.max(rawGuests, 20), 50000) : 250;

    const estimatedMid = (profile.baseCost + guests * profile.perGuest) * multiplier;
    const minBudget = estimatedMid * 0.85;
    const maxBudget = estimatedMid * 1.25;
    const crewCount = Math.max(
      profile.baseCrew,
      Math.round((profile.baseCrew + Math.sqrt(guests) * 0.45) * multiplier)
    );

    if (summaryCategoryEl) summaryCategoryEl.textContent = category;
    if (summaryDescEl) summaryDescEl.textContent = profile.desc;
    if (summaryTierEl) summaryTierEl.textContent = tier;
    if (summaryGuestsEl) summaryGuestsEl.textContent = `${guests.toLocaleString()} Guests`;
    if (summaryCrewEl) summaryCrewEl.textContent = `${crewCount} Specialists`;
    if (summaryLeadEl) summaryLeadEl.textContent = profile.leadWeeks;
    if (summaryBudgetEl) {
      summaryBudgetEl.textContent = `${formatCurrency(minBudget)} – ${formatCurrency(maxBudget)}`;
    }
  }

  [categorySelect, guestsInput, tierSelect].forEach((control) => {
    control?.addEventListener('input', updateProductionSummary);
    control?.addEventListener('change', updateProductionSummary);
  });

  updateProductionSummary();

  // Event Category Cards & Footer Links -> Jump to Booking Form & Pre-select
  const categoryTriggers = Array.from(
    document.querySelectorAll('[data-book-category], [data-footer-book]')
  );

  categoryTriggers.forEach((btn) => {
    btn.addEventListener('click', (event) => {
      const selectedCategory =
        btn.getAttribute('data-book-category') || btn.getAttribute('data-footer-book');
      if (!selectedCategory || !categorySelect) return;

      event.preventDefault();
      categorySelect.value = selectedCategory;

      // Adjust suggested default guest count when switching categories via card click
      if (guestsInput) {
        const defaultCounts = {
          Weddings: 180,
          Birthdays: 60,
          'Corporate Events': 350,
          Concerts: 2500,
          'College Festivals': 4000,
          Sports: 3000,
        };
        guestsInput.value = String(defaultCounts[selectedCategory] || 250);
      }

      updateProductionSummary();

      // Ensure form is visible if confirmation was previously shown
      const bookingForm = document.getElementById('booking-form');
      const bookingConf = document.getElementById('booking-confirmation');
      if (bookingForm && bookingConf) {
        bookingForm.hidden = false;
        bookingConf.hidden = true;
      }

      const bookingSection = document.getElementById('booking');
      bookingSection?.scrollIntoView({ behavior: 'smooth', block: 'start' });

      // Focus the Full Name field after smooth scroll settles
      setTimeout(() => {
        document.getElementById('book-name')?.focus({ preventScroll: true });
      }, 450);
    });
  });

  /* ========================================================================
     8. Shared Validation Helpers & Booking Form Validation
     ======================================================================== */
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function setFieldError(inputEl, errorEl, message) {
    if (!inputEl || !errorEl) return;
    if (message) {
      inputEl.classList.add('is-invalid');
      inputEl.setAttribute('aria-invalid', 'true');
      errorEl.textContent = message;
    } else {
      inputEl.classList.remove('is-invalid');
      inputEl.removeAttribute('aria-invalid');
      errorEl.textContent = '';
    }
  }

  function validateBookingField(fieldId) {
    const el = document.getElementById(fieldId);
    const errEl = document.getElementById(`error-${fieldId}`);
    if (!el || !errEl) return true;

    const val = el.value.trim();

    switch (fieldId) {
      case 'book-name': {
        if (val.length < 2) {
          setFieldError(el, errEl, 'Please enter your full name (at least 2 characters).');
          return false;
        }
        setFieldError(el, errEl, '');
        return true;
      }
      case 'book-email': {
        if (!EMAIL_REGEX.test(val)) {
          setFieldError(el, errEl, 'Enter a valid email address (e.g. name@company.com).');
          return false;
        }
        setFieldError(el, errEl, '');
        return true;
      }
      case 'book-phone': {
        const digits = val.replace(/\D/g, '');
        if (digits.length < 10 || digits.length > 15) {
          setFieldError(el, errEl, 'Enter a valid phone number (10–15 digits).');
          return false;
        }
        setFieldError(el, errEl, '');
        return true;
      }
      case 'book-date': {
        if (!val) {
          setFieldError(el, errEl, 'Please select your target event date.');
          return false;
        }
        const selected = new Date(`${val}T00:00:00`);
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        if (selected < todayStart) {
          setFieldError(el, errEl, 'Event date must be today or in the future.');
          return false;
        }
        setFieldError(el, errEl, '');
        return true;
      }
      case 'book-guests': {
        const count = Number(val);
        if (!Number.isInteger(count) || count < 20 || count > 50000) {
          setFieldError(el, errEl, 'Guest count must be between 20 and 50,000.');
          return false;
        }
        setFieldError(el, errEl, '');
        return true;
      }
      case 'book-city': {
        if (val.length < 2) {
          setFieldError(el, errEl, 'Enter the target city or venue.');
          return false;
        }
        setFieldError(el, errEl, '');
        return true;
      }
      default:
        setFieldError(el, errEl, '');
        return true;
    }
  }

  const bookingForm = document.getElementById('booking-form');
  const bookingConfirmation = document.getElementById('booking-confirmation');
  const confRefEl = document.getElementById('conf-ref');
  const confDetailsEl = document.getElementById('conf-details');
  const bookAnotherBtn = document.getElementById('book-another-btn');

  const bookingFieldIds = [
    'book-name',
    'book-email',
    'book-phone',
    'book-date',
    'book-guests',
    'book-city',
  ];

  bookingFieldIds.forEach((id) => {
    const field = document.getElementById(id);
    field?.addEventListener('blur', () => validateBookingField(id));
    field?.addEventListener('input', () => {
      if (field.classList.contains('is-invalid')) {
        validateBookingField(id);
      }
    });
  });

  bookingForm?.addEventListener('submit', (event) => {
    event.preventDefault();

    let firstInvalidEl = null;
    let isValid = true;

    bookingFieldIds.forEach((id) => {
      const ok = validateBookingField(id);
      if (!ok) {
        isValid = false;
        if (!firstInvalidEl) {
          firstInvalidEl = document.getElementById(id);
        }
      }
    });

    if (!isValid) {
      firstInvalidEl?.focus();
      return;
    }

    // Build confirmation summary safely using DOM nodes
    const fullName = document.getElementById('book-name').value.trim();
    const email = document.getElementById('book-email').value.trim();
    const category = categorySelect.value;
    const eventDate = bookingDateInput.value;
    const guests = Number(guestsInput.value).toLocaleString();
    const city = document.getElementById('book-city').value.trim();
    const tier = tierSelect.value;
    const estimate = summaryBudgetEl?.textContent || 'Custom Quote';

    const refCode = `EVF-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    if (confRefEl) confRefEl.textContent = refCode;

    if (confDetailsEl) {
      confDetailsEl.innerHTML = '';
      const rows = [
        ['Client', fullName],
        ['Confirmation Email', email],
        ['Event Category', category],
        ['Target Date', eventDate],
        ['Scale & Location', `${guests} Guests · ${city}`],
        ['Estimated Scope', `${tier} (${estimate})`],
      ];

      rows.forEach(([label, value]) => {
        const wrapper = document.createElement('div');
        const dt = document.createElement('dt');
        dt.textContent = label;
        const dd = document.createElement('dd');
        dd.textContent = value;
        wrapper.appendChild(dt);
        wrapper.appendChild(dd);
        confDetailsEl.appendChild(wrapper);
      });
    }

    bookingForm.hidden = true;
    if (bookingConfirmation) bookingConfirmation.hidden = false;
  });

  bookAnotherBtn?.addEventListener('click', () => {
    bookingForm?.reset();
    if (guestsInput) guestsInput.value = '250';
    if (categorySelect) categorySelect.value = 'Corporate Events';
    if (tierSelect) tierSelect.value = 'Signature Full-Service';
    updateProductionSummary();

    if (bookingForm && bookingConfirmation) {
      bookingConfirmation.hidden = true;
      bookingForm.hidden = false;
    }
  });

  /* ========================================================================
     9. Image Gallery Filter Tabs & Interactive Lightbox Modal
     ======================================================================== */
  const filterTabs = Array.from(document.querySelectorAll('.filter-tab'));
  const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const filter = tab.dataset.filter || 'all';

      filterTabs.forEach((btn) => {
        const active = btn === tab;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });

      galleryItems.forEach((item) => {
        const matches = filter === 'all' || item.dataset.category === filter;
        item.classList.toggle('is-hidden', !matches);
      });
    });
  });

  // Lightbox Modal Controls
  const lightbox = document.getElementById('gallery-lightbox');
  const lightboxBackdrop = document.getElementById('lightbox-backdrop');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxMeta = document.getElementById('lightbox-meta');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');

  let currentLightboxIndex = 0;
  let lastFocusedTrigger = null;

  function getVisibleGalleryItems() {
    return galleryItems.filter((item) => !item.classList.contains('is-hidden'));
  }

  function renderLightboxItem(index) {
    const visibleItems = getVisibleGalleryItems();
    if (!visibleItems.length || !lightboxImg || !lightboxTitle || !lightboxMeta) return;

    currentLightboxIndex = (index + visibleItems.length) % visibleItems.length;
    const item = visibleItems[currentLightboxIndex];
    const img = item.querySelector('img');

    lightboxImg.src = img?.currentSrc || img?.getAttribute('src') || '';
    lightboxImg.alt = img?.getAttribute('alt') || '';
    lightboxTitle.textContent = item.dataset.title || '';
    lightboxMeta.textContent = item.dataset.meta || '';
  }

  function openLightbox(triggerItem) {
    const visibleItems = getVisibleGalleryItems();
    const idx = visibleItems.indexOf(triggerItem);
    if (idx === -1 || !lightbox) return;

    lastFocusedTrigger = triggerItem;
    renderLightboxItem(idx);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lightboxClose?.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    lastFocusedTrigger?.focus();
  }

  galleryItems.forEach((item) => {
    item.addEventListener('click', () => openLightbox(item));
    item.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openLightbox(item);
      }
    });
  });

  lightboxClose?.addEventListener('click', closeLightbox);
  lightboxBackdrop?.addEventListener('click', closeLightbox);
  lightboxPrev?.addEventListener('click', () => renderLightboxItem(currentLightboxIndex - 1));
  lightboxNext?.addEventListener('click', () => renderLightboxItem(currentLightboxIndex + 1));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (mobileDrawer?.classList.contains('is-open')) {
        setMobileMenuOpen(false);
      }
      if (lightbox && !lightbox.hidden) {
        closeLightbox();
      }
    } else if (lightbox && !lightbox.hidden) {
      if (event.key === 'ArrowLeft') renderLightboxItem(currentLightboxIndex - 1);
      if (event.key === 'ArrowRight') renderLightboxItem(currentLightboxIndex + 1);
    }
  });

  /* ========================================================================
     10. Testimonials Carousel Slider
     ======================================================================== */
  const track = document.getElementById('testimonial-track');
  const viewport = document.getElementById('testimonial-viewport');
  const prevBtn = document.getElementById('testimonial-prev');
  const nextBtn = document.getElementById('testimonial-next');
  const dotButtons = Array.from(document.querySelectorAll('.slider-dot'));
  const totalSlides = dotButtons.length;

  let activeSlide = 0;
  let sliderTimer = null;

  function goToSlide(index) {
    if (!track || !totalSlides) return;
    activeSlide = (index + totalSlides) % totalSlides;
    track.style.transform = `translateX(-${activeSlide * 100}%)`;

    dotButtons.forEach((dot, idx) => {
      const isCurrent = idx === activeSlide;
      dot.classList.toggle('is-active', isCurrent);
      dot.setAttribute('aria-selected', String(isCurrent));
    });
  }

  function startSliderAutoPlay() {
    if (prefersReducedMotion || sliderTimer) return;
    sliderTimer = setInterval(() => {
      goToSlide(activeSlide + 1);
    }, 6500);
  }

  function stopSliderAutoPlay() {
    if (sliderTimer) {
      clearInterval(sliderTimer);
      sliderTimer = null;
    }
  }

  prevBtn?.addEventListener('click', () => {
    stopSliderAutoPlay();
    goToSlide(activeSlide - 1);
  });

  nextBtn?.addEventListener('click', () => {
    stopSliderAutoPlay();
    goToSlide(activeSlide + 1);
  });

  dotButtons.forEach((dot) => {
    dot.addEventListener('click', () => {
      stopSliderAutoPlay();
      goToSlide(Number(dot.dataset.slide || 0));
    });
  });

  viewport?.addEventListener('mouseenter', stopSliderAutoPlay);
  viewport?.addEventListener('mouseleave', startSliderAutoPlay);

  // Touch swipe support for mobile testimonial slider
  let touchStartX = 0;
  viewport?.addEventListener(
    'touchstart',
    (e) => {
      touchStartX = e.changedTouches[0].screenX;
      stopSliderAutoPlay();
    },
    { passive: true }
  );

  viewport?.addEventListener(
    'touchend',
    (e) => {
      const deltaX = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(deltaX) > 45) {
        goToSlide(deltaX < 0 ? activeSlide + 1 : activeSlide - 1);
      }
      startSliderAutoPlay();
    },
    { passive: true }
  );

  startSliderAutoPlay();

  /* ========================================================================
     11. Contact Form Validation & Submission
     ======================================================================== */
  const contactForm = document.getElementById('contact-form');
  const contactSuccess = document.getElementById('contact-success');
  const contactSuccessText = document.getElementById('contact-success-text');
  const contactResetBtn = document.getElementById('contact-reset-btn');
  const contactFieldIds = ['contact-name', 'contact-email', 'contact-subject', 'contact-message'];

  function validateContactField(fieldId) {
    const el = document.getElementById(fieldId);
    const errEl = document.getElementById(`error-${fieldId}`);
    if (!el || !errEl) return true;

    const val = el.value.trim();

    switch (fieldId) {
      case 'contact-name':
        if (val.length < 2) {
          setFieldError(el, errEl, 'Please enter your name.');
          return false;
        }
        setFieldError(el, errEl, '');
        return true;
      case 'contact-email':
        if (!EMAIL_REGEX.test(val)) {
          setFieldError(el, errEl, 'Please enter a valid email address.');
          return false;
        }
        setFieldError(el, errEl, '');
        return true;
      case 'contact-subject':
        if (!val) {
          setFieldError(el, errEl, 'Please choose an inquiry topic.');
          return false;
        }
        setFieldError(el, errEl, '');
        return true;
      case 'contact-message':
        if (val.length < 10) {
          setFieldError(el, errEl, 'Please enter a message of at least 10 characters.');
          return false;
        }
        setFieldError(el, errEl, '');
        return true;
      default:
        return true;
    }
  }

  contactFieldIds.forEach((id) => {
    const field = document.getElementById(id);
    field?.addEventListener('blur', () => validateContactField(id));
    field?.addEventListener('input', () => {
      if (field.classList.contains('is-invalid')) {
        validateContactField(id);
      }
    });
  });

  contactForm?.addEventListener('submit', (event) => {
    event.preventDefault();

    let firstInvalid = null;
    let valid = true;

    contactFieldIds.forEach((id) => {
      const ok = validateContactField(id);
      if (!ok) {
        valid = false;
        if (!firstInvalid) firstInvalid = document.getElementById(id);
      }
    });

    if (!valid) {
      firstInvalid?.focus();
      return;
    }

    const senderName = document.getElementById('contact-name').value.trim();
    const topic = document.getElementById('contact-subject').value;

    if (contactSuccessText) {
      contactSuccessText.textContent = `Thank you, ${senderName}. Your "${topic}" inquiry has been routed to our studio desk and a producer will reply within one business day.`;
    }

    contactForm.hidden = true;
    if (contactSuccess) contactSuccess.hidden = false;
  });

  contactResetBtn?.addEventListener('click', () => {
    contactForm?.reset();
    if (contactForm && contactSuccess) {
      contactSuccess.hidden = true;
      contactForm.hidden = false;
    }
  });
});
