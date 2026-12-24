/**
 * @jest-environment jsdom
 */

import { debounce, setupThemeToggle, MatrixRain, initTournamentCarousel, initLightbox, initGitHubHeatmap, REAL_CONTRIBUTIONS_2026, initStackedCards, initChatWidget, initCopyEmail, initHealthMonitor, initCommandPalette, initSpotlightCards, initDevOpsTerminal, initDialogKeyboard, initSectionNavRail, initScrollRestoration, initAdminModeNotification, initFeaturedVideo } from '../script.exports.js';

// Mock canvas getContext and HTMLMediaElement play/pause before any tests run (without jest.fn)
beforeAll(() => {
  HTMLCanvasElement.prototype.getContext = function() {
    return {
      fillStyle: '',
      fillRect: function() {},
      fillText: function() {},
      font: '',
      textBaseline: '',
    };
  };

  HTMLMediaElement.prototype.play = function() {
    return Promise.resolve();
  };
  HTMLMediaElement.prototype.pause = function() {};
});

describe('debounce function', () => {
  test('should exist and be a function', () => {
    expect(typeof debounce).toBe('function');
  });

  test('should return a function', () => {
    const debouncedFunc = debounce(() => {}, 100);
    expect(typeof debouncedFunc).toBe('function');
  });

  test('should delay execution', (done) => {
    let called = false;
    const testFunc = () => { called = true; };
    const debouncedFunc = debounce(testFunc, 50);

    debouncedFunc();
    expect(called).toBe(false);

    setTimeout(() => {
      expect(called).toBe(true);
      done();
    }, 100);
  });

  test('should pass arguments correctly', (done) => {
    let capturedArgs = null;
    const testFunc = (...args) => { capturedArgs = args; };
    const debouncedFunc = debounce(testFunc, 50);

    debouncedFunc('test', 123, { key: 'value' });

    setTimeout(() => {
      expect(capturedArgs).toEqual(['test', 123, { key: 'value' }]);
      done();
    }, 100);
  });

  test('should cancel previous call when called again', (done) => {
    let callCount = 0;
    const testFunc = () => { callCount++; };
    const debouncedFunc = debounce(testFunc, 100);

    debouncedFunc();
    setTimeout(() => debouncedFunc(), 50);
    setTimeout(() => debouncedFunc(), 80);

    setTimeout(() => {
      expect(callCount).toBe(1);
      done();
    }, 250);
  });
});

describe('setupThemeToggle', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    localStorage.clear();
  });

  afterEach(() => {
    document.body.innerHTML = '';
    localStorage.clear();
  });

  test('should create theme toggle button', () => {
    setupThemeToggle();
    const toggle = document.getElementById('theme-toggle');
    expect(toggle).toBeTruthy();
    expect(toggle.tagName).toBe('BUTTON');
  });

  test('should set aria-label on toggle button', () => {
    setupThemeToggle();
    const toggle = document.getElementById('theme-toggle');
    expect(toggle.getAttribute('aria-label')).toBe('Toggle theme');
  });

  test('should respect saved theme preference', () => {
    localStorage.setItem('theme', 'dark');
    setupThemeToggle();
    expect(document.body.classList.contains('dark-theme')).toBe(true);
  });

  test('should toggle theme on click', () => {
    setupThemeToggle();
    const toggle = document.getElementById('theme-toggle');
    const initialTheme = document.body.classList.contains('dark-theme');
    
    toggle.click();
    
    expect(document.body.classList.contains('dark-theme')).toBe(!initialTheme);
  });

  test('should save theme to localStorage', () => {
    setupThemeToggle();
    const toggle = document.getElementById('theme-toggle');
    
    toggle.click();
    
    const savedTheme = localStorage.getItem('theme');
    expect(savedTheme).toBeTruthy();
    expect(['light', 'dark']).toContain(savedTheme);
  });
});

describe('MatrixRain', () => {
  beforeEach(() => {
    document.body.innerHTML = '<canvas id="test-canvas"></canvas>';
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  test('should create MatrixRain instance', () => {
    const matrix = new MatrixRain('test-canvas');
    expect(matrix).toBeTruthy();
    expect(matrix.canvas).toBeTruthy();
  });

  test('should have correct initial properties', () => {
    const matrix = new MatrixRain('test-canvas');
    expect(matrix.font).toBe(16);
    expect(matrix.speed).toBe(0.6);
    expect(matrix.density).toBe(0.3);
  });

  test('should initialize canvas context', () => {
    const matrix = new MatrixRain('test-canvas');
    expect(matrix.ctx).toBeTruthy();
    expect(typeof matrix.ctx.fillRect).toBe('function');
  });

  test('should calculate columns based on canvas width', () => {
    const matrix = new MatrixRain('test-canvas');
    const expectedCols = Math.floor(matrix.canvas.width / matrix.font);
    expect(matrix.cols).toBe(expectedCols);
  });

  test('should initialize drops array', () => {
    const matrix = new MatrixRain('test-canvas');
    expect(Array.isArray(matrix.drops)).toBe(true);
    expect(matrix.drops.length).toBe(matrix.cols);
  });

  test('should have resize method', () => {
    const matrix = new MatrixRain('test-canvas');
    expect(typeof matrix.resize).toBe('function');
  });

  test('should have draw method', () => {
    const matrix = new MatrixRain('test-canvas');
    expect(typeof matrix.draw).toBe('function');
  });

  test('should have loop method', () => {
    const matrix = new MatrixRain('test-canvas');
    expect(typeof matrix.loop).toBe('function');
  });
});

describe('DOM interactions', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <nav>
        <a href="#section1">Section 1</a>
        <a href="#section2">Section 2</a>
      </nav>
      <section id="section1"></section>
      <section id="section2"></section>
      <div class="project"></div>
    `;
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  test('should handle navigation clicks', () => {
    const links = document.querySelectorAll('nav a');
    expect(links.length).toBe(2);
  });

  test('should find sections by id', () => {
    const section1 = document.querySelector('#section1');
    const section2 = document.querySelector('#section2');
    
    expect(section1).toBeTruthy();
    expect(section2).toBeTruthy();
  });

  test('should find project elements', () => {
    const projects = document.querySelectorAll('.project');
    expect(projects.length).toBeGreaterThan(0);
  });

  test('navigation links should have correct href attributes', () => {
    const links = document.querySelectorAll('nav a');
    const hrefs = Array.from(links).map(link => link.getAttribute('href'));
    
    expect(hrefs).toContain('#section1');
    expect(hrefs).toContain('#section2');
  });
});

describe('debounce edge cases', () => {
  test('should handle debounce with 0 wait time', (done) => {
    let called = false;
    const testFunc = () => { called = true; };
    const debouncedFunc = debounce(testFunc, 0);

    debouncedFunc();

    setTimeout(() => {
      expect(called).toBe(true);
      done();
    }, 10);
  });

  test('should handle multiple arguments', (done) => {
    let result = null;
    const testFunc = (a, b, c) => { result = a + b + c; };
    const debouncedFunc = debounce(testFunc, 50);

    debouncedFunc(1, 2, 3);

    setTimeout(() => {
      expect(result).toBe(6);
      done();
    }, 100);
  });
});

describe('initTournamentCarousel', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <div class="tournament-carousel" id="tournament-carousel">
        <div class="carousel-counter" id="carousel-counter">1 / 3</div>
        <div class="carousel-slides" id="carousel-slides">
          <div class="carousel-slide active" data-index="0">
            <img src="slide1.jpg" alt="Slide 1" class="carousel-img lightbox-trigger">
            <div class="carousel-caption">Caption 1</div>
          </div>
          <div class="carousel-slide" data-index="1">
            <img src="slide2.jpg" alt="Slide 2" class="carousel-img lightbox-trigger">
            <div class="carousel-caption">Caption 2</div>
          </div>
          <div class="carousel-slide" data-index="2">
            <img src="slide3.jpg" alt="Slide 3" class="carousel-img lightbox-trigger">
            <div class="carousel-caption">Caption 3</div>
          </div>
        </div>
        <button type="button" class="carousel-nav-btn prev-btn" id="carousel-prev">‹</button>
        <button type="button" class="carousel-nav-btn next-btn" id="carousel-next">›</button>
        <div class="carousel-dots" id="carousel-dots"></div>
      </div>
    `;
    sessionStorage.clear();
  });

  afterEach(() => {
    sessionStorage.clear();
    document.body.innerHTML = '';
  });

  test('should handle missing carousel gracefully', () => {
    document.body.innerHTML = '';
    expect(() => initTournamentCarousel()).not.toThrow();
  });

  test('should initialize dots and counter', () => {
    initTournamentCarousel();
    const dots = document.querySelectorAll('.carousel-dot');
    expect(dots.length).toBe(3);
    expect(dots[0].classList.contains('active')).toBe(true);
    const counter = document.getElementById('carousel-counter');
    expect(counter.textContent).toBe('1 / 3');
  });

  test('should navigate next and prev', () => {
    initTournamentCarousel();
    const nextBtn = document.getElementById('carousel-next');
    const prevBtn = document.getElementById('carousel-prev');
    const slides = document.querySelectorAll('.carousel-slide');
    const counter = document.getElementById('carousel-counter');

    nextBtn.click();
    expect(slides[1].classList.contains('active')).toBe(true);
    expect(counter.textContent).toBe('2 / 3');

    nextBtn.click();
    expect(slides[2].classList.contains('active')).toBe(true);
    expect(counter.textContent).toBe('3 / 3');

    // Wrap around to start
    nextBtn.click();
    expect(slides[0].classList.contains('active')).toBe(true);
    expect(counter.textContent).toBe('1 / 3');

    // Wrap around backward
    prevBtn.click();
    expect(slides[2].classList.contains('active')).toBe(true);
    expect(counter.textContent).toBe('3 / 3');
  });

  test('should navigate when clicking dots', () => {
    initTournamentCarousel();
    const dots = document.querySelectorAll('.carousel-dot');
    const slides = document.querySelectorAll('.carousel-slide');
    const counter = document.getElementById('carousel-counter');

    dots[2].click();
    expect(slides[2].classList.contains('active')).toBe(true);
    expect(dots[2].classList.contains('active')).toBe(true);
    expect(counter.textContent).toBe('3 / 3');
  });

  test('should handle touch swipe', () => {
    initTournamentCarousel();
    const carousel = document.getElementById('tournament-carousel');
    const slides = document.querySelectorAll('.carousel-slide');

    // Swipe left (next)
    carousel.dispatchEvent(new CustomEvent('touchstart', {
      bubbles: true,
      detail: {}
    }));
    // emulate changedTouches
    const touchStartEvent = new Event('touchstart');
    touchStartEvent.changedTouches = [{ screenX: 200 }];
    carousel.dispatchEvent(touchStartEvent);

    const touchEndEvent = new Event('touchend');
    touchEndEvent.changedTouches = [{ screenX: 100 }];
    carousel.dispatchEvent(touchEndEvent);

    expect(slides[1].classList.contains('active')).toBe(true);
  });
});

describe('initLightbox', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <div id="lightbox-modal" hidden role="dialog">
        <div id="lightbox-backdrop"></div>
        <button id="lightbox-close" type="button">×</button>
        <img id="lightbox-img" src="" alt="">
        <video id="lightbox-video" hidden></video>
        <div id="lightbox-caption"></div>
      </div>
      <div class="carousel-slide">
        <img src="tourney.jpg" alt="Trophy Cup" class="lightbox-trigger">
        <div class="carousel-caption">Trophy Cup Winner 2021</div>
      </div>
      <button id="lightbox-prev-btn" type="button" hidden>‹</button>
        <button id="lightbox-next-btn" type="button" hidden>›</button>
        <button type="button" class="lightbox-trigger view-diploma-btn" data-target="diploma.png">View Diploma</button>
        <div class="stacked-card">
          <img src="assets/tournament/cups_trophies.webp" alt="Cups" class="lightbox-trigger">
          <div class="stacked-card-caption"><span>Official Trophies</span></div>
        </div>
    `;
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  test('should handle missing modal gracefully', () => {
    document.body.innerHTML = '';
    expect(() => initLightbox()).not.toThrow();
  });

  test('should open image when image trigger clicked', () => {
    initLightbox();
    const imgTrigger = document.querySelector('img.lightbox-trigger');
    const modal = document.getElementById('lightbox-modal');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');

    imgTrigger.click();

    expect(modal.hasAttribute('hidden')).toBe(false);
    expect(lightboxImg.getAttribute('src')).toBe('tourney.jpg');
    expect(lightboxCaption.textContent).toBe('Trophy Cup Winner 2021');
    expect(document.body.style.overflow).toBe('hidden');
  });

  test('should open diploma when data-target button clicked', () => {
    initLightbox();
    const btnTrigger = document.querySelector('button.lightbox-trigger');
    const modal = document.getElementById('lightbox-modal');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');

    btnTrigger.click();

    expect(modal.hasAttribute('hidden')).toBe(false);
    expect(lightboxImg.getAttribute('src')).toBe('diploma.png');
    expect(lightboxCaption.textContent).toContain('Bachelor');
  });

  test('should close when close button clicked', () => {
    initLightbox();
    const imgTrigger = document.querySelector('img.lightbox-trigger');
    const modal = document.getElementById('lightbox-modal');
    const closeBtn = document.getElementById('lightbox-close');

    imgTrigger.click();
    expect(modal.hasAttribute('hidden')).toBe(false);

    closeBtn.click();
    expect(modal.hasAttribute('hidden')).toBe(true);
    expect(document.body.style.overflow).toBe('');
  });

  test('should close when backdrop clicked', () => {
    initLightbox();
    const imgTrigger = document.querySelector('img.lightbox-trigger');
    const modal = document.getElementById('lightbox-modal');
    const backdrop = document.getElementById('lightbox-backdrop');

    imgTrigger.click();
    expect(modal.hasAttribute('hidden')).toBe(false);

    backdrop.click();
    expect(modal.hasAttribute('hidden')).toBe(true);
  });

  test('should close on Escape keydown', () => {
    initLightbox();
    const imgTrigger = document.querySelector('img.lightbox-trigger');
    const modal = document.getElementById('lightbox-modal');

    imgTrigger.click();
    expect(modal.hasAttribute('hidden')).toBe(false);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(modal.hasAttribute('hidden')).toBe(true);
  });

  test('should restore focus to trigger button upon close', () => {
    initLightbox();
    const btnTrigger = document.querySelector('button.lightbox-trigger');
    const closeBtn = document.getElementById('lightbox-close');

    btnTrigger.focus();
    btnTrigger.click();
    expect(document.getElementById('lightbox-modal').hasAttribute('hidden')).toBe(false);

    closeBtn.click();
    expect(document.activeElement).toBe(btnTrigger);
  });

  test('should navigate gallery photos in lightbox via buttons, arrows, and touch swipes with focus trap', () => {
    initLightbox();
    const tourneyImg = document.querySelector('.stacked-card img.lightbox-trigger');
    const modal = document.getElementById('lightbox-modal');
    const prevBtn = document.getElementById('lightbox-prev-btn');
    const nextBtn = document.getElementById('lightbox-next-btn');
    const closeBtn = document.getElementById('lightbox-close');
    const lightboxImg = document.getElementById('lightbox-img');

    tourneyImg.click();
    expect(modal.hasAttribute('hidden')).toBe(false);
    expect(prevBtn.hasAttribute('hidden')).toBe(false);
    expect(nextBtn.hasAttribute('hidden')).toBe(false);
    expect(lightboxImg.src).toContain('cups_trophies.webp');

    // 1. Next button
    nextBtn.click();
    expect(lightboxImg.src).toContain('img_1.webp');

    // 2. Keyboard ArrowRight
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    expect(lightboxImg.src).toContain('img_2.webp');

    // 3. Keyboard ArrowLeft
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    expect(lightboxImg.src).toContain('img_1.webp');

    // 4. Touch swipe left (next)
    modal.dispatchEvent(new TouchEvent('touchstart', {
      touches: [{ clientX: 200, clientY: 100 }]
    }));
    modal.dispatchEvent(new TouchEvent('touchend', {
      changedTouches: [{ clientX: 100, clientY: 100 }]
    }));
    expect(lightboxImg.src).toContain('img_2.webp');

    // 5. Touch swipe right (prev)
    modal.dispatchEvent(new TouchEvent('touchstart', {
      touches: [{ clientX: 100, clientY: 100 }]
    }));
    modal.dispatchEvent(new TouchEvent('touchend', {
      changedTouches: [{ clientX: 200, clientY: 100 }]
    }));
    expect(lightboxImg.src).toContain('img_1.webp');

    // 6. Focus trap on Tab
    closeBtn.focus();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true }));
    expect(document.activeElement).toBe(nextBtn);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: false }));
    expect(document.activeElement).toBe(closeBtn);
    closeBtn.click();
  });

  test('should handle video target in lightbox and reset upon close', () => {
    const video = document.getElementById('lightbox-video');
    video.play = () => Promise.resolve();
    video.pause = () => {};

    const videoTrigger = document.createElement('button');
    videoTrigger.className = 'lightbox-trigger';
    videoTrigger.dataset.target = 'assets/byour_intro_full.mp4';
    videoTrigger.dataset.caption = 'BYOUR Walkthrough Video';
    document.body.appendChild(videoTrigger);

    initLightbox();

    videoTrigger.click();
    const modal = document.getElementById('lightbox-modal');
    const img = document.getElementById('lightbox-img');

    expect(modal.hasAttribute('hidden')).toBe(false);
    expect(video.hasAttribute('hidden')).toBe(false);
    expect(img.hasAttribute('hidden')).toBe(true);
    expect(video.src).toContain('byour_intro_full.mp4');

    const closeBtn = document.getElementById('lightbox-close');
    closeBtn.click();
    expect(modal.hasAttribute('hidden')).toBe(true);
    expect(video.hasAttribute('hidden')).toBe(true);
  });

  test('should pause background featured video when lightbox opens and resume on close without overlapping audio', () => {
    let backgroundPaused = false;
    let backgroundPlayed = false;

    const backgroundVideo = document.createElement('video');
    backgroundVideo.className = 'featured-video';
    backgroundVideo.pause = () => { backgroundPaused = true; };
    backgroundVideo.play = () => { backgroundPlayed = true; return Promise.resolve(); };
    document.body.appendChild(backgroundVideo);

    const videoTrigger = document.createElement('button');
    videoTrigger.className = 'lightbox-trigger';
    videoTrigger.dataset.target = 'assets/byour_intro_full.mp4';
    document.body.appendChild(videoTrigger);

    initLightbox();

    videoTrigger.click();
    expect(backgroundPaused).toBe(true);

    const closeBtn = document.getElementById('lightbox-close');
    closeBtn.click();
    expect(backgroundPlayed).toBe(true);
  });

  test('should ignore lightbox trigger if click originates on featured-sound-btn', () => {
    const previewBox = document.createElement('div');
    previewBox.className = 'featured-preview-box lightbox-trigger';
    previewBox.dataset.target = 'assets/byour_intro_full.mp4';

    const soundBtn = document.createElement('button');
    soundBtn.id = 'featured-sound-btn';
    previewBox.appendChild(soundBtn);
    document.body.appendChild(previewBox);

    initLightbox();

    const modal = document.getElementById('lightbox-modal');
    soundBtn.click();
    expect(modal.hasAttribute('hidden')).toBe(true);
  });
});

describe('initFeaturedVideo', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  test('should handle missing video element gracefully', () => {
    expect(() => initFeaturedVideo()).not.toThrow();
  });

  test('should set video to muted and observe via IntersectionObserver if present', () => {
    const video = document.createElement('video');
    video.className = 'featured-video';
    video.play = () => Promise.resolve();
    video.pause = () => {};
    document.body.appendChild(video);

    let observedElement = null;
    let observerCallback = null;
    window.IntersectionObserver = class {
      constructor(callback) {
        observerCallback = callback;
      }
      observe(el) {
        observedElement = el;
      }
    };

    initFeaturedVideo();

    expect(video.muted).toBe(true);
    expect(observedElement).toBe(video);

    // Test observer entry triggers
    observerCallback([{ isIntersecting: true }]);
    observerCallback([{ isIntersecting: false }]);
  });

  test('should toggle sound on and off when featured-sound-btn is clicked', () => {
    const video = document.createElement('video');
    video.className = 'featured-video';
    video.src = 'assets/byour_demo.mp4';
    video.play = () => Promise.resolve();
    video.pause = () => {};
    document.body.appendChild(video);

    const soundBtn = document.createElement('button');
    soundBtn.id = 'featured-sound-btn';
    soundBtn.innerHTML = `
      <svg class="sound-icon-muted"></svg>
      <svg class="sound-icon-on" hidden></svg>
      <span class="sound-btn-text">Sound Off</span>
    `;
    document.body.appendChild(soundBtn);

    initFeaturedVideo();

    expect(video.muted).toBe(true);

    // Click to unmute
    soundBtn.click();
    expect(video.muted).toBe(false);
    expect(video.src).toContain('byour_intro_full.mp4');
    expect(soundBtn.classList.contains('sound-active')).toBe(true);
    expect(soundBtn.querySelector('.sound-btn-text').textContent).toBe('Sound On');
    expect(soundBtn.querySelector('.sound-icon-muted').hasAttribute('hidden')).toBe(true);
    expect(soundBtn.querySelector('.sound-icon-on').hasAttribute('hidden')).toBe(false);

    // Click to mute again
    soundBtn.click();
    expect(video.muted).toBe(true);
    expect(soundBtn.classList.contains('sound-active')).toBe(false);
    expect(soundBtn.querySelector('.sound-btn-text').textContent).toBe('Sound Off');
    expect(soundBtn.querySelector('.sound-icon-muted').hasAttribute('hidden')).toBe(false);
    expect(soundBtn.querySelector('.sound-icon-on').hasAttribute('hidden')).toBe(true);
  });
});

describe('initGitHubHeatmap', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <div id="activity-summary-badge">1,002 contributions in 2026</div>
      <h3 id="activity-contrib-count">1,002 contributions in 2026</h3>
      <div id="github-heatmap"></div>
      <button type="button" class="year-pill active" data-year="2026">2026</button>
      <button type="button" class="year-pill" data-year="2025">2025</button>
    `;
    sessionStorage.clear();
  });

  afterEach(() => {
    sessionStorage.clear();
    document.body.innerHTML = '';
  });

  test('should handle missing heatmap container gracefully', () => {
    document.body.innerHTML = '';
    expect(() => initGitHubHeatmap()).not.toThrow();
  });

  test('should render 53 weeks x 7 days = 371 cells for 2026', () => {
    initGitHubHeatmap();
    const cells = document.querySelectorAll('.heatmap-cell');
    expect(cells.length).toBe(53 * 7);
  });

  test('should render active cells for known 2026 contribution dates matching live contributions', () => {
    initGitHubHeatmap();
    const activeCells = document.querySelectorAll('.heatmap-cell:not(.level-0)');
    expect(activeCells.length).toBe(REAL_CONTRIBUTIONS_2026.length);
    const totalCount = REAL_CONTRIBUTIONS_2026.reduce((acc, cur) => acc + cur.c, 0);
    expect(activeCells.length).toBeGreaterThanOrEqual(120);
    expect(totalCount).toBe(REAL_CONTRIBUTIONS_2026.reduce((acc, cur) => acc + cur.c, 0));
  });

  test('should switch years and update headings when clicking year buttons', () => {
    initGitHubHeatmap();
    const btn2025 = document.querySelector('.year-pill[data-year="2025"]');
    const btn2026 = document.querySelector('.year-pill[data-year="2026"]');
    const heading = document.getElementById('activity-contrib-count');
    const badge = document.getElementById('activity-summary-badge');

    btn2025.click();
    expect(btn2025.classList.contains('active')).toBe(true);
    expect(btn2026.classList.contains('active')).toBe(false);
    expect(heading.textContent).toContain('2025');
    expect(badge.textContent).toContain('2025');

    btn2026.click();
    expect(btn2026.classList.contains('active')).toBe(true);
    expect(heading.textContent).toMatch(/(\d+,\d+|\d+) contributions in 2026/);
    expect(badge.textContent).toMatch(/(\d+,\d+|\d+) contributions in 2026/);
  });
});

describe('initStackedCards', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <div id="tournament-stack">
        <div class="stacked-card card-pos-1"><img src="cups.jpg"></div>
        <div class="stacked-card card-pos-2"><img src="stage.jpg"></div>
        <div class="stacked-card card-pos-3"><img src="matches.jpg"></div>
        <div class="stacked-card card-pos-4"><img src="awards.jpg"></div>
      </div>
    `;
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  test('should handle missing stack gracefully', () => {
    document.body.innerHTML = '';
    expect(() => initStackedCards()).not.toThrow();
  });

  test('should cycle card position classes when stack clicked', () => {
    initStackedCards();
    const stack = document.getElementById('tournament-stack');
    const cards = stack.querySelectorAll('.stacked-card');

    expect(cards[0].classList.contains('card-pos-1')).toBe(true);
    expect(cards[1].classList.contains('card-pos-2')).toBe(true);

    // click stack background
    stack.click();

    expect(cards[1].classList.contains('card-pos-1')).toBe(true);
    expect(cards[0].classList.contains('card-pos-4')).toBe(true);
  });

  test('should not cycle stack if clicking directly on img (handled by lightbox)', () => {
    initStackedCards();
    const stack = document.getElementById('tournament-stack');
    const img = stack.querySelector('img');
    const card = stack.querySelector('.card-pos-1');

    img.click();
    expect(card.classList.contains('card-pos-1')).toBe(true);
  });

  test('should navigate forward and backward via buttons, dots, keyboard, and touch swipes with ghost-click suppression', () => {
    document.body.innerHTML = `
      <div id="tournament-stack">
        <div class="stacked-card card-pos-1" data-index="0"><img src="cups.jpg"></div>
        <div class="stacked-card card-pos-2" data-index="1"><img src="stage.jpg"></div>
        <div class="stacked-card card-pos-3" data-index="2"><img src="matches.jpg"></div>
        <div class="stacked-card card-pos-4" data-index="3"><img src="awards.jpg"></div>
      </div>
      <button type="button" id="stack-prev-btn">‹</button>
      <button type="button" id="stack-shuffle-btn"><span id="stack-counter-text">1 / 4</span></button>
      <button type="button" id="stack-next-btn">›</button>
      <div id="stack-dots">
        <button type="button" class="stack-dot active" data-index="0"></button>
        <button type="button" class="stack-dot" data-index="1"></button>
        <button type="button" class="stack-dot" data-index="2"></button>
        <button type="button" class="stack-dot" data-index="3"></button>
      </div>
    `;

    initStackedCards();
    const stack = document.getElementById('tournament-stack');
    const cards = stack.querySelectorAll('.stacked-card');
    const prevBtn = document.getElementById('stack-prev-btn');
    const nextBtn = document.getElementById('stack-next-btn');
    const shuffleBtn = document.getElementById('stack-shuffle-btn');
    const counter = document.getElementById('stack-counter-text');
    const dots = document.querySelectorAll('.stack-dot');

    // 1. Next button advances 0 -> 1
    nextBtn.click();
    expect(cards[1].classList.contains('card-pos-1')).toBe(true);
    expect(counter.textContent).toBe('2 / 4');
    expect(dots[1].classList.contains('active')).toBe(true);
    expect(dots[1].getAttribute('aria-current')).toBe('true');

    // 2. Prev button reverses 1 -> 0
    prevBtn.click();
    expect(cards[0].classList.contains('card-pos-1')).toBe(true);
    expect(counter.textContent).toBe('1 / 4');

    // 3. Shuffle / Counter button advances 0 -> 1
    shuffleBtn.click();
    expect(cards[1].classList.contains('card-pos-1')).toBe(true);
    expect(counter.textContent).toBe('2 / 4');

    // 4. Dot direct jump 1 -> 3
    dots[3].click();
    expect(cards[3].classList.contains('card-pos-1')).toBe(true);
    expect(counter.textContent).toBe('4 / 4');
    expect(dots[3].getAttribute('aria-current')).toBe('true');

    // 5. Keyboard ArrowRight (3 -> 0) and ArrowLeft (0 -> 3)
    stack.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(cards[0].classList.contains('card-pos-1')).toBe(true);
    expect(counter.textContent).toBe('1 / 4');

    stack.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    expect(cards[3].classList.contains('card-pos-1')).toBe(true);
    expect(counter.textContent).toBe('4 / 4');

    // 6. Multi-touch pinch is ignored
    const pinchStart = new Event('touchstart');
    pinchStart.touches = [{ clientX: 200, clientY: 100 }, { clientX: 250, clientY: 100 }];
    stack.dispatchEvent(pinchStart);
    const pinchEnd = new Event('touchend');
    pinchEnd.changedTouches = [{ clientX: 50, clientY: 100 }];
    stack.dispatchEvent(pinchEnd);
    expect(cards[3].classList.contains('card-pos-1')).toBe(true);

    // 7. Single-finger swipe left advances 3 -> 0 and suppresses immediate ghost click
    const swipeStart = new Event('touchstart');
    swipeStart.touches = [{ clientX: 250, clientY: 100 }];
    stack.dispatchEvent(swipeStart);
    const swipeEnd = new Event('touchend');
    swipeEnd.changedTouches = [{ clientX: 100, clientY: 105 }];
    stack.dispatchEvent(swipeEnd);
    expect(cards[0].classList.contains('card-pos-1')).toBe(true);
    expect(counter.textContent).toBe('1 / 4');

    // Immediate synthesized ghost click within 350ms is suppressed
    stack.click();
    expect(cards[0].classList.contains('card-pos-1')).toBe(true);
  });
});

describe('initChatWidget', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <button type="button" id="chat-widget-btn">Chat</button>
      <div id="chat-drawer" hidden>
        <button type="button" id="chat-close-btn">×</button>
        <div id="chat-messages"></div>
        <div id="chat-quick-chips">
          <button type="button" class="quick-chip" data-query="stack">What is Artem's stack?</button>
        </div>
        <form id="chat-input-form">
          <input type="text" id="chat-input" value="">
          <button type="submit">Send</button>
        </form>
      </div>
    `;
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  test('should handle missing chat widget gracefully', () => {
    document.body.innerHTML = '';
    expect(() => initChatWidget()).not.toThrow();
  });

  test('should toggle drawer hidden attribute when button clicked', () => {
    initChatWidget();
    const btn = document.getElementById('chat-widget-btn');
    const drawer = document.getElementById('chat-drawer');

    expect(drawer.hasAttribute('hidden')).toBe(true);
    btn.click();
    expect(drawer.hasAttribute('hidden')).toBe(false);
    btn.click();
    expect(drawer.hasAttribute('hidden')).toBe(true);
  });

  test('should close drawer when close button clicked', () => {
    initChatWidget();
    const btn = document.getElementById('chat-widget-btn');
    const drawer = document.getElementById('chat-drawer');
    const closeBtn = document.getElementById('chat-close-btn');

    btn.click();
    expect(drawer.hasAttribute('hidden')).toBe(false);
    closeBtn.click();
    expect(drawer.hasAttribute('hidden')).toBe(true);
  });

  test('should add messages when quick chip clicked', (done) => {
    initChatWidget();
    const chip = document.querySelector('.quick-chip');
    const messages = document.getElementById('chat-messages');

    chip.click();

    expect(messages.children.length).toBe(1);
    expect(messages.children[0].textContent).toContain("What is Artem's stack?");

    setTimeout(() => {
      expect(messages.children.length).toBe(2);
      expect(messages.children[1].textContent).toContain('AWS');
      done();
    }, 350);
  });

  test('should handle form submission with custom query', (done) => {
    initChatWidget();
    const form = document.getElementById('chat-input-form');
    const input = document.getElementById('chat-input');
    const messages = document.getElementById('chat-messages');

    input.value = 'Tell me about Byour infrastructure';
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));

    expect(messages.children.length).toBe(1);
    expect(input.value).toBe('');

    setTimeout(() => {
      expect(messages.children.length).toBe(2);
      expect(messages.children[1].textContent).toContain('BYOUR');
      done();
    }, 400);
  });
});

describe('initCopyEmail', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <span id="email-address">artemrivnyi@outlook.com</span>
      <button type="button" id="copy-email-btn">Copy</button>
      <div id="copy-toast" hidden>Copied</div>
    `;
    // Mock navigator.clipboard
    Object.assign(navigator, {
      clipboard: {
        writeText: (text) => Promise.resolve(text)
      }
    });
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  test('should handle missing copy button gracefully', () => {
    document.body.innerHTML = '';
    expect(() => initCopyEmail()).not.toThrow();
  });

  test('should copy email and show toast on click', async () => {
    initCopyEmail();
    const btn = document.getElementById('copy-email-btn');
    const toast = document.getElementById('copy-toast');

    await btn.click();
    expect(toast.hasAttribute('hidden')).toBe(false);
  });
});

describe('initHealthMonitor', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <button type="button" id="health-monitor-btn" aria-expanded="false">99.9% Uptime</button>
      <div id="health-modal" hidden>
        <button type="button" id="health-modal-close">Close</button>
        <span id="latency-val"></span>
        <div id="latency-bar"></div>
        <button type="button" id="recheck-health-btn">Re-check</button>
      </div>
    `;
    global.fetch = () => Promise.resolve({ ok: true });
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  test('should handle missing elements gracefully', () => {
    document.body.innerHTML = '';
    expect(() => initHealthMonitor()).not.toThrow();
  });

  test('should open health modal on button click', () => {
    initHealthMonitor();
    const btn = document.getElementById('health-monitor-btn');
    const modal = document.getElementById('health-modal');

    btn.click();
    expect(modal.hasAttribute('hidden')).toBe(false);
    expect(btn.getAttribute('aria-expanded')).toBe('true');
  });

  test('should close health modal when close button clicked', () => {
    initHealthMonitor();
    const btn = document.getElementById('health-monitor-btn');
    const modal = document.getElementById('health-modal');
    const closeBtn = document.getElementById('health-modal-close');

    btn.click();
    expect(modal.hasAttribute('hidden')).toBe(false);

    closeBtn.click();
    expect(modal.hasAttribute('hidden')).toBe(true);
    expect(btn.getAttribute('aria-expanded')).toBe('false');
  });

  test('should close modal on Escape keydown', () => {
    initHealthMonitor();
    const btn = document.getElementById('health-monitor-btn');
    const modal = document.getElementById('health-modal');

    btn.click();
    expect(modal.hasAttribute('hidden')).toBe(false);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(modal.hasAttribute('hidden')).toBe(true);
  });
});

describe('initCommandPalette', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <button type="button" id="cmd-palette-btn">⌘K</button>
      <div id="cmd-palette" hidden>
        <input type="text" id="cmd-input">
        <div id="cmd-results">
          <button type="button" class="cmd-item" data-action="toggle-theme">Toggle Theme</button>
          <button type="button" class="cmd-item" data-action="copy-email">Copy Email</button>
        </div>
      </div>
      <button type="button" id="theme-toggle"></button>
      <button type="button" id="copy-email-btn"></button>
    `;
    Element.prototype.scrollIntoView = () => {};
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  test('should handle missing elements gracefully', () => {
    document.body.innerHTML = '';
    expect(() => initCommandPalette()).not.toThrow();
  });

  test('should open palette on button click and close on Escape', () => {
    initCommandPalette();
    const btn = document.getElementById('cmd-palette-btn');
    const modal = document.getElementById('cmd-palette');
    const input = document.getElementById('cmd-input');

    btn.click();
    expect(modal.hasAttribute('hidden')).toBe(false);

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(modal.hasAttribute('hidden')).toBe(true);
  });

  test('should toggle palette with Ctrl+K shortcut', () => {
    initCommandPalette();
    const modal = document.getElementById('cmd-palette');

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }));
    expect(modal.hasAttribute('hidden')).toBe(false);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }));
    expect(modal.hasAttribute('hidden')).toBe(true);
  });

  test('should filter items as user types', () => {
    initCommandPalette();
    const btn = document.getElementById('cmd-palette-btn');
    const input = document.getElementById('cmd-input');
    const items = document.querySelectorAll('.cmd-item');

    btn.click();
    input.value = 'email';
    input.dispatchEvent(new Event('input'));

    expect(items[0].style.display).toBe('none');
    expect(items[1].style.display).toBe('');
  });

  test('should execute action when item clicked', () => {
    initCommandPalette();
    let themeClicked = false;
    document.getElementById('theme-toggle').addEventListener('click', () => {
      themeClicked = true;
    });

    const items = document.querySelectorAll('.cmd-item');
    items[0].click();
    expect(themeClicked).toBe(true);
  });
});

describe('initSpotlightCards', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <div class="ref-project-card"></div>
      <div class="featured-showcase-card"></div>
    `;
    window.matchMedia = () => ({ matches: false });
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  test('should update --mouse-x and --mouse-y properties on mousemove', () => {
    initSpotlightCards();
    const card = document.querySelector('.ref-project-card');
    card.getBoundingClientRect = () => ({ left: 50, top: 50, width: 200, height: 200 });

    card.dispatchEvent(new MouseEvent('mousemove', { clientX: 100, clientY: 120 }));
    expect(card.style.getPropertyValue('--mouse-x')).toBe('50px');
    expect(card.style.getPropertyValue('--mouse-y')).toBe('70px');
  });
});

describe('initDevOpsTerminal', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <button type="button" id="terminal-trigger-btn">&gt;_</button>
      <div id="cli-terminal-modal" hidden>
        <button type="button" id="cli-close-btn"></button>
        <div id="cli-output"></div>
        <form id="cli-form">
          <input type="text" id="cli-input">
          <button type="submit">Run</button>
        </form>
      </div>
    `;
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  test('should handle missing elements gracefully', () => {
    document.body.innerHTML = '';
    expect(() => initDevOpsTerminal()).not.toThrow();
  });

  test('should open terminal on button click and close on closeBtn', () => {
    initDevOpsTerminal();
    const btn = document.getElementById('terminal-trigger-btn');
    const modal = document.getElementById('cli-terminal-modal');
    const closeBtn = document.getElementById('cli-close-btn');

    btn.click();
    expect(modal.hasAttribute('hidden')).toBe(false);

    closeBtn.click();
    expect(modal.hasAttribute('hidden')).toBe(true);
  });

  test('should open and close terminal on backtick keydown', () => {
    initDevOpsTerminal();
    const modal = document.getElementById('cli-terminal-modal');

    document.dispatchEvent(new KeyboardEvent('keydown', { key: '`' }));
    expect(modal.hasAttribute('hidden')).toBe(false);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(modal.hasAttribute('hidden')).toBe(true);
  });

  test('should run help command and output available commands', () => {
    initDevOpsTerminal();
    const form = document.getElementById('cli-form');
    const input = document.getElementById('cli-input');
    const output = document.getElementById('cli-output');

    input.value = 'help';
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));

    expect(output.textContent).toContain('Available commands:');
    expect(output.textContent).toContain('topology');
  });

  test('should clear the output', () => {
    initDevOpsTerminal();
    const form = document.getElementById('cli-form');
    const input = document.getElementById('cli-input');
    const output = document.getElementById('cli-output');

    input.value = 'help';
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    expect(output.textContent).not.toBe('');

    input.value = 'clear';
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    expect(output.textContent).toBe('');
  });

  test('should run neofetch command and render ASCII telemetry badge', () => {
    initDevOpsTerminal();
    const form = document.getElementById('cli-form');
    const input = document.getElementById('cli-input');
    const output = document.getElementById('cli-output');

    input.value = 'neofetch';
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    expect(output.textContent).toContain('artemrivnyi.com');
    expect(output.textContent).toContain('Nginx 1.27.x');
  });

  test('should run topology command via quick chip click', () => {
    const modal = document.getElementById('cli-terminal-modal');
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'cli-chip';
    chip.dataset.cmd = 'topology';
    modal.appendChild(chip);

    initDevOpsTerminal();
    const output = document.getElementById('cli-output');
    chip.click();
    expect(output.textContent).toContain('AWS Route53 Anycast DNS');
    expect(output.textContent).toContain('Render (Frankfurt, EU)');
  });

  test('should close terminal on exit command', () => {
    initDevOpsTerminal();
    const modal = document.getElementById('cli-terminal-modal');
    const form = document.getElementById('cli-form');
    const input = document.getElementById('cli-input');

    modal.removeAttribute('hidden');
    input.value = 'exit';
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));

    expect(modal.hasAttribute('hidden')).toBe(true);
  });
});

describe('initSectionNavRail', () => {
  beforeEach(() => {
    Element.prototype.scrollIntoView = function() {};
    document.body.innerHTML = `
      <section id="about"></section>
      <section id="featured"></section>
      <section id="contact"></section>
      <nav class="section-nav-rail" id="section-nav-rail">
        <div class="nav-rail-track">
          <a href="#about" class="nav-rail-item active" data-section="about" aria-current="true">
            <span class="nav-rail-dot"></span>
            <span class="nav-rail-tooltip"><span class="nav-rail-num">01</span> Overview</span>
          </a>
          <a href="#featured" class="nav-rail-item" data-section="featured">
            <span class="nav-rail-dot"></span>
            <span class="nav-rail-tooltip"><span class="nav-rail-num">02</span> Featured</span>
          </a>
          <a href="#contact" class="nav-rail-item" data-section="contact">
            <span class="nav-rail-dot"></span>
            <span class="nav-rail-tooltip"><span class="nav-rail-num">03</span> Contact</span>
          </a>
        </div>
      </nav>
    `;
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  test('should handle missing rail gracefully', () => {
    document.body.innerHTML = '';
    expect(() => initSectionNavRail()).not.toThrow();
  });

  test('should switch active rail item and update aria-current on click', () => {
    initSectionNavRail();
    const items = document.querySelectorAll('.nav-rail-item');
    expect(items[0].classList.contains('active')).toBe(true);

    items[1].click();
    expect(items[1].classList.contains('active')).toBe(true);
    expect(items[1].getAttribute('aria-current')).toBe('true');
    expect(items[0].classList.contains('active')).toBe(false);
    expect(items[0].hasAttribute('aria-current')).toBe(false);
  });

  test('should handle scroll to top activating first item', () => {
    initSectionNavRail();
    const items = document.querySelectorAll('.nav-rail-item');
    items[2].click();
    expect(items[2].classList.contains('active')).toBe(true);

    window.scrollY = 20;
    window.dispatchEvent(new Event('scroll'));
    expect(items[0].classList.contains('active')).toBe(true);
  });
});

describe('initScrollRestoration', () => {
  let scrollCalls = [];

  beforeEach(() => {
    sessionStorage.clear();
    scrollCalls = [];
    window.scrollTo = (options) => {
      scrollCalls.push(options);
    };
    document.body.innerHTML = `
      <a id="link-doc" href="docs/case-study.html">Case Study</a>
      <a id="link-ext" href="https://example.com">External</a>
      <a id="link-hash" href="#about">About</a>
    `;
  });

  afterEach(() => {
    sessionStorage.clear();
    document.body.innerHTML = '';
  });

  test('should handle missing links gracefully and not throw', () => {
    document.body.innerHTML = '';
    expect(() => initScrollRestoration()).not.toThrow();
  });

  test('should save scroll position to sessionStorage on docs link click', () => {
    initScrollRestoration();
    window.scrollY = 850;
    const docLink = document.getElementById('link-doc');
    docLink.click();
    expect(sessionStorage.getItem('portfolio_scroll_y')).toBe('850');
  });

  test('should save scroll position on beforeunload', () => {
    initScrollRestoration();
    window.scrollY = 1200;
    window.dispatchEvent(new Event('beforeunload'));
    expect(sessionStorage.getItem('portfolio_scroll_y')).toBe('1200');
  });

  test('should restore scroll position when returning with savedY > 60', (done) => {
    window.location.hash = '';
    sessionStorage.setItem('portfolio_scroll_y', '720');
    initScrollRestoration();

    setTimeout(() => {
      expect(scrollCalls.length).toBe(1);
      expect(scrollCalls[0]).toEqual({
        top: 720,
        behavior: 'instant'
      });
      done();
    }, 50);
  });
});

describe('initAdminModeNotification', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <div id="copy-toast" hidden>Email copied</div>
    `;
    window.history.pushState({}, '', '/');
  });

  afterEach(() => {
    document.body.innerHTML = '';
    window.history.pushState({}, '', '/');
  });

  test('should handle missing toast gracefully', () => {
    document.body.innerHTML = '';
    window.history.pushState({}, '', '/?admin=1');
    expect(() => initAdminModeNotification()).not.toThrow();
  });

  test('should show toast when ?admin=1 is in URL search', () => {
    window.history.pushState({}, '', '/?admin=1');
    initAdminModeNotification();
    const toast = document.getElementById('copy-toast');
    expect(toast.hasAttribute('hidden')).toBe(false);
    expect(toast.textContent).toContain('Developer Device: GA4 disabled');
  });

  test('should not show toast when not admin', () => {
    window.history.pushState({}, '', '/');
    initAdminModeNotification();
    const toast = document.getElementById('copy-toast');
    expect(toast.hasAttribute('hidden')).toBe(true);
  });
});





describe('certificate rows', () => {
    test('a click on the text opens the preview once, a click on a link does not', () => {
        document.body.innerHTML = `
            <div class="cert-row">
                <p class="role-summary">Text</p>
                <a href="#verify">Verify</a>
                <button class="view-cert-btn">Preview</button>
            </div>
            <div class="cert-row"><p id="plain">No preview</p></div>
            <div id="lightbox-modal"><button class="lightbox-close"></button><img id="lightbox-img"><p id="lightbox-caption"></p></div>
        `;
        initLightbox();
        let opened = 0;
        document.querySelector('.view-cert-btn').addEventListener('click', () => { opened += 1; });

        document.querySelector('.role-summary').click();
        expect(opened).toBe(1);

        document.querySelector('a').click();
        document.getElementById('plain').click();
        expect(opened).toBe(1);
    });
});

describe('honest and keyboard-friendly controls', () => {
  const flush = () => new Promise((resolve) => { setTimeout(resolve, 0); });

  test('response time says there was no answer when the request fails', async () => {
    document.body.innerHTML = `
      <button id="health-monitor-btn"></button>
      <div id="health-modal" hidden><span id="latency-val"></span><div id="latency-bar"></div></div>`;
    const realFetch = global.fetch;
    global.fetch = () => Promise.reject(new Error('offline'));
    initHealthMonitor();
    document.getElementById('health-monitor-btn').click();
    await flush();
    global.fetch = realFetch;
    expect(document.getElementById('latency-val').textContent).toBe('No answer');
  });

  test('palette hides empty groups and says when nothing matches', () => {
    document.body.innerHTML = `
      <div id="cmd-palette"><input id="cmd-input"><div id="cmd-results">
        <div class="cmd-group-title">Links</div>
        <button class="cmd-item" data-action="open-github">GitHub profile</button>
        <p id="cmd-empty" hidden></p>
      </div></div>`;
    window.HTMLElement.prototype.scrollIntoView = () => {};
    initCommandPalette();
    const input = document.getElementById('cmd-input');
    input.value = 'zzz';
    input.dispatchEvent(new Event('input'));
    expect(document.querySelector('.cmd-group-title').style.display).toBe('none');
    expect(document.getElementById('cmd-empty').hasAttribute('hidden')).toBe(false);
    input.value = 'git';
    input.dispatchEvent(new Event('input'));
    expect(document.querySelector('.cmd-group-title').style.display).toBe('');
    expect(document.getElementById('cmd-empty').hasAttribute('hidden')).toBe(true);
  });

  test('dialogs keep Tab inside and give focus back on Escape', async () => {
    document.body.innerHTML = `
      <button id="opener"></button>
      <div id="health-modal" hidden><button id="health-modal-close"></button><button id="last"></button></div>`;
    const modal = document.getElementById('health-modal');
    const closeBtn = document.getElementById('health-modal-close');
    closeBtn.addEventListener('click', () => modal.setAttribute('hidden', ''));
    initDialogKeyboard();
    document.getElementById('opener').focus();
    modal.removeAttribute('hidden');
    await flush();
    expect(document.activeElement).toBe(closeBtn);
    document.getElementById('last').focus();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', cancelable: true }));
    expect(document.activeElement).toBe(closeBtn);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await flush();
    expect(modal.hasAttribute('hidden')).toBe(true);
    expect(document.activeElement.id).toBe('opener');
  });
});
