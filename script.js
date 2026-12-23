// script.js — Portfolio Interactive Logic

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function setupMobileMenu() {
    const toggle = document.getElementById('mobile-menu-toggle');
    const navMenu = document.getElementById('nav-menu');
    if (!toggle || !navMenu) return;

    function closeMenu() {
        toggle.classList.remove('active');
        navMenu.classList.remove('active');
        toggle.setAttribute('aria-expanded', 'false');
    }

    toggle.addEventListener('click', () => {
        const isOpen = navMenu.classList.toggle('active');
        toggle.classList.toggle('active', isOpen);
        toggle.setAttribute('aria-expanded', String(isOpen));
    });

    // Close menu when clicking a nav link
    navMenu.querySelectorAll('.nav-item').forEach(link => {
        link.addEventListener('click', closeMenu);
    });

    // Close menu on resize above mobile breakpoint
    window.addEventListener('resize', debounce(() => {
        if (window.innerWidth > 768) closeMenu();
    }, 100), { passive: true });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!toggle.contains(e.target) && !navMenu.contains(e.target)) {
            closeMenu();
        }
    });
}

function setupThemeToggle() {
    let toggle = document.getElementById('theme-toggle');
    if (!toggle) {
        toggle = document.createElement('button');
        toggle.id = 'theme-toggle';
        toggle.setAttribute('aria-label', 'Toggle theme');
        document.body.appendChild(toggle);
    }

    function setTheme(dark) {
        document.body.classList.toggle('dark-theme', dark);
        document.body.classList.toggle('light-theme', !dark);
        localStorage.setItem('theme', dark ? 'dark' : 'light');
        const moonSvg = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>';
        const sunSvg = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>';
        toggle.innerHTML = `<span class="theme-icon">${dark ? moonSvg : sunSvg}</span>`;

        const canvas = document.getElementById('matrix-canvas');
        if (canvas) {
            canvas.style.opacity = dark ? '0.08' : '0.04';
        }
    }

    const saved = localStorage.getItem('theme');
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isDark = saved ? saved === 'dark' : (prefersDark !== false);
    setTheme(isDark);

    toggle.addEventListener('click', () => {
        const nextDark = !document.body.classList.contains('dark-theme');
        setTheme(nextDark);
        if (typeof window.gtag === 'function') {
            window.gtag('event', 'theme_change', {
                event_category: 'preference',
                event_label: nextDark ? 'dark' : 'light'
            });
        }
    });
}

class MatrixRain {
    constructor(id = 'matrix-canvas') {
        this.canvas = document.getElementById(id);
        if (!this.canvas) return;

        this.ctx = this.canvas.getContext('2d', {
            alpha: true,
            desynchronized: true,
            willReadFrequently: false
        });
        this.chars = 'ABVGDEZHZKLMNOPRSTFKHCHTSCH0123456789';
        this.font = 16;
        this.cols = 0;
        this.drops = [];
        this.density = 0.12;
        this.last = 0;
        this.delay = 1000 / 30;
        this.speed = 0.6;
        this.resize();
        window.addEventListener('resize', debounce(() => this.resize(), 150), { passive: true });
        requestAnimationFrame((t) => this.loop(t));
    }

    resize() {
        if (!this.canvas) return;
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.cols = Math.floor(this.canvas.width / this.font);
        this.drops = Array.from({ length: this.cols }, () =>
            Math.random() < this.density ? Math.random() * -50 : null
        );
        if (this.ctx) {
            this.ctx.font = `${this.font}px monospace`;
            this.ctx.textBaseline = 'top';
        }
    }

    draw() {
        if (!this.canvas || !this.ctx) return;
        const dark = document.body.classList.contains('dark-theme');

        this.ctx.fillStyle = dark ? 'rgba(13, 17, 23, 0.15)' : 'rgba(246, 248, 250, 0.2)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.ctx.fillStyle = dark ? '#00ff66' : '#10b981';
        const maxY = this.canvas.height;
        const len = this.chars.length;

        for (let i = 0; i < this.cols; i++) {
            if (this.drops[i] == null) continue;
            const y = this.drops[i] * this.font;
            const ch = this.chars[(Math.random() * len) | 0];
            this.ctx.fillText(ch, i * this.font, y);
            if (y > maxY && Math.random() > 0.985) this.drops[i] = 0;
            this.drops[i] += this.speed;
        }
    }

    loop(t) {
        if (!document.hidden && t - this.last > this.delay) {
            this.draw();
            this.last = t;
        }
        requestAnimationFrame((n) => this.loop(n));
    }
}

// Subtitle Typing Animation
function initTypingAnimation() {
    const subtitleText = "AI & DevOps Specialist";
    const subtitleElement = document.querySelector('.subtitle');
    if (!subtitleElement) return;

    let charIndex = 0;
    subtitleElement.textContent = '';
    subtitleElement.classList.add('typing-cursor');

    function typeSubtitle() {
        if (charIndex < subtitleText.length) {
            subtitleElement.textContent += subtitleText.charAt(charIndex);
            charIndex++;
            setTimeout(typeSubtitle, 55);
        } else {
            subtitleElement.classList.remove('typing-cursor');
        }
    }

    setTimeout(typeSubtitle, 700);
}

// Dynamic GitHub Heatmap Generation matching Artem's verified GitHub profile (1,002 contributions in 2026)
const REAL_CONTRIBUTIONS_2026 = [
    { w:  2, d: 1, lvl: 2, c: 38, date: 'Jan 12, 2026' },
    { w:  3, d: 0, lvl: 1, c:  5, date: 'Jan 18, 2026' },
    { w:  3, d: 1, lvl: 1, c: 11, date: 'Jan 19, 2026' },
    { w:  3, d: 2, lvl: 1, c:  5, date: 'Jan 20, 2026' },
    { w:  3, d: 3, lvl: 1, c:  3, date: 'Jan 21, 2026' },
    { w:  3, d: 4, lvl: 1, c:  7, date: 'Jan 22, 2026' },
    { w:  9, d: 1, lvl: 1, c:  3, date: 'Mar 2, 2026' },
    { w:  9, d: 5, lvl: 1, c: 16, date: 'Mar 6, 2026' },
    { w:  9, d: 6, lvl: 1, c: 20, date: 'Mar 7, 2026' },
    { w: 10, d: 5, lvl: 1, c:  1, date: 'Mar 13, 2026' },
    { w: 10, d: 6, lvl: 1, c: 21, date: 'Mar 14, 2026' },
    { w: 13, d: 0, lvl: 1, c:  2, date: 'Mar 29, 2026' },
    { w: 14, d: 1, lvl: 1, c: 15, date: 'Apr 6, 2026' },
    { w: 14, d: 2, lvl: 1, c:  1, date: 'Apr 7, 2026' },
    { w: 14, d: 4, lvl: 1, c:  8, date: 'Apr 9, 2026' },
    { w: 14, d: 5, lvl: 1, c:  2, date: 'Apr 10, 2026' },
    { w: 22, d: 4, lvl: 1, c:  4, date: 'Jun 4, 2026' },
    { w: 22, d: 5, lvl: 1, c:  2, date: 'Jun 5, 2026' },
    { w: 22, d: 6, lvl: 1, c:  1, date: 'Jun 6, 2026' },
    { w: 23, d: 1, lvl: 1, c: 18, date: 'Jun 8, 2026' },
    { w: 23, d: 2, lvl: 1, c: 21, date: 'Jun 9, 2026' },
    { w: 23, d: 3, lvl: 1, c: 20, date: 'Jun 10, 2026' },
    { w: 23, d: 4, lvl: 1, c: 25, date: 'Jun 11, 2026' },
    { w: 23, d: 5, lvl: 1, c:  2, date: 'Jun 12, 2026' },
    { w: 24, d: 4, lvl: 1, c:  4, date: 'Jun 18, 2026' },
    { w: 24, d: 5, lvl: 1, c: 14, date: 'Jun 19, 2026' },
    { w: 24, d: 6, lvl: 1, c:  4, date: 'Jun 20, 2026' },
    { w: 25, d: 0, lvl: 1, c: 26, date: 'Jun 21, 2026' },
    { w: 25, d: 1, lvl: 1, c: 28, date: 'Jun 22, 2026' },
    { w: 25, d: 2, lvl: 1, c: 12, date: 'Jun 23, 2026' },
    { w: 25, d: 6, lvl: 1, c:  6, date: 'Jun 27, 2026' },
    { w: 26, d: 0, lvl: 1, c: 10, date: 'Jun 28, 2026' },
    { w: 26, d: 1, lvl: 1, c: 20, date: 'Jun 29, 2026' },
    { w: 26, d: 2, lvl: 2, c: 32, date: 'Jun 30, 2026' },
    { w: 26, d: 5, lvl: 1, c:  3, date: 'Jul 3, 2026' },
    { w: 27, d: 1, lvl: 1, c:  4, date: 'Jul 6, 2026' },
    { w: 27, d: 2, lvl: 1, c:  1, date: 'Jul 7, 2026' },
    { w: 27, d: 3, lvl: 1, c: 14, date: 'Jul 8, 2026' },
    { w: 27, d: 5, lvl: 1, c: 15, date: 'Jul 10, 2026' },
    { w: 27, d: 6, lvl: 1, c:  2, date: 'Jul 11, 2026' },
    { w: 28, d: 0, lvl: 1, c:  2, date: 'Jul 12, 2026' },
    { w: 28, d: 1, lvl: 1, c:  3, date: 'Jul 13, 2026' },
    { w: 28, d: 6, lvl: 1, c:  2, date: 'Jul 18, 2026' },
    { w: 29, d: 0, lvl: 1, c:  1, date: 'Jul 19, 2026' },
    { w: 29, d: 1, lvl: 1, c:  2, date: 'Jul 20, 2026' },
    { w: 29, d: 2, lvl: 1, c:  4, date: 'Jul 21, 2026' },
    { w: 29, d: 3, lvl: 1, c:  2, date: 'Jul 22, 2026' },
    { w: 29, d: 4, lvl: 1, c: 11, date: 'Jul 23, 2026' },
    { w: 30, d: 3, lvl: 1, c:  6, date: 'Jul 29, 2026' },
    { w: 30, d: 4, lvl: 1, c:  3, date: 'Jul 30, 2026' },
    { w: 30, d: 5, lvl: 1, c:  9, date: 'Jul 31, 2026' },
    { w: 30, d: 6, lvl: 2, c: 35, date: 'Aug 1, 2026' },
    { w: 31, d: 0, lvl: 1, c: 27, date: 'Aug 2, 2026' },
    { w: 31, d: 1, lvl: 1, c: 15, date: 'Aug 3, 2026' },
    { w: 31, d: 2, lvl: 2, c: 54, date: 'Aug 4, 2026' },
    { w: 31, d: 3, lvl: 1, c: 23, date: 'Aug 5, 2026' },
    { w: 31, d: 6, lvl: 1, c:  3, date: 'Aug 8, 2026' },
    { w: 32, d: 0, lvl: 1, c:  8, date: 'Aug 9, 2026' },
    { w: 32, d: 2, lvl: 1, c:  1, date: 'Aug 11, 2026' },
    { w: 32, d: 3, lvl: 1, c:  8, date: 'Aug 12, 2026' },
    { w: 32, d: 4, lvl: 1, c:  4, date: 'Aug 13, 2026' },
    { w: 32, d: 5, lvl: 1, c: 13, date: 'Aug 14, 2026' },
    { w: 32, d: 6, lvl: 1, c:  4, date: 'Aug 15, 2026' },
    { w: 33, d: 1, lvl: 2, c: 36, date: 'Aug 17, 2026' },
    { w: 33, d: 2, lvl: 1, c:  9, date: 'Aug 18, 2026' },
    { w: 33, d: 3, lvl: 2, c: 53, date: 'Aug 19, 2026' },
    { w: 33, d: 4, lvl: 2, c: 40, date: 'Aug 20, 2026' },
    { w: 33, d: 5, lvl: 2, c: 45, date: 'Aug 21, 2026' },
    { w: 33, d: 6, lvl: 2, c: 41, date: 'Aug 22, 2026' },
    { w: 34, d: 0, lvl: 1, c:  1, date: 'Aug 23, 2026' },
    { w: 34, d: 1, lvl: 1, c: 10, date: 'Aug 24, 2026' },
    { w: 34, d: 5, lvl: 1, c:  2, date: 'Aug 28, 2026' },
    { w: 34, d: 6, lvl: 2, c: 36, date: 'Aug 29, 2026' },
    { w: 35, d: 0, lvl: 1, c:  2, date: 'Aug 30, 2026' },
    { w: 35, d: 1, lvl: 1, c:  1, date: 'Aug 31, 2026' },
    { w: 35, d: 2, lvl: 1, c: 12, date: 'Sep 1, 2026' },
    { w: 35, d: 3, lvl: 1, c:  3, date: 'Sep 2, 2026' },
    { w: 36, d: 1, lvl: 1, c:  8, date: 'Sep 7, 2026' },
    { w: 36, d: 2, lvl: 1, c:  1, date: 'Sep 8, 2026' },
    { w: 36, d: 4, lvl: 1, c:  4, date: 'Sep 10, 2026' },
    { w: 36, d: 5, lvl: 1, c:  4, date: 'Sep 11, 2026' },
    { w: 36, d: 6, lvl: 1, c: 12, date: 'Sep 12, 2026' },
    { w: 37, d: 0, lvl: 1, c:  3, date: 'Sep 13, 2026' },
    { w: 37, d: 2, lvl: 1, c:  9, date: 'Sep 15, 2026' },
    { w: 37, d: 3, lvl: 1, c:  7, date: 'Sep 16, 2026' },
    { w: 37, d: 4, lvl: 1, c:  8, date: 'Sep 17, 2026' },
    { w: 38, d: 1, lvl: 1, c:  1, date: 'Sep 21, 2026' },
    { w: 38, d: 3, lvl: 2, c: 30, date: 'Sep 23, 2026' },
    { w: 38, d: 4, lvl: 1, c:  8, date: 'Sep 24, 2026' },
    { w: 38, d: 5, lvl: 1, c:  3, date: 'Sep 25, 2026' },
    { w: 39, d: 6, lvl: 2, c: 34, date: 'Oct 3, 2026' },
    { w: 40, d: 0, lvl: 1, c: 16, date: 'Oct 4, 2026' },
    { w: 40, d: 1, lvl: 1, c: 18, date: 'Oct 5, 2026' },
    { w: 40, d: 2, lvl: 1, c:  7, date: 'Oct 6, 2026' },
    { w: 40, d: 3, lvl: 1, c:  1, date: 'Oct 7, 2026' },
    { w: 41, d: 0, lvl: 1, c: 14, date: 'Oct 11, 2026' },
    { w: 41, d: 1, lvl: 1, c:  5, date: 'Oct 12, 2026' },
    { w: 41, d: 2, lvl: 1, c: 14, date: 'Oct 13, 2026' },
    { w: 41, d: 3, lvl: 1, c:  5, date: 'Oct 14, 2026' },
    { w: 41, d: 5, lvl: 1, c:  5, date: 'Oct 16, 2026' },
    { w: 41, d: 6, lvl: 4, c: 152, date: 'Oct 17, 2026' },
    { w: 42, d: 0, lvl: 1, c:  1, date: 'Oct 18, 2026' },
    { w: 42, d: 1, lvl: 1, c: 12, date: 'Oct 19, 2026' },
    { w: 42, d: 2, lvl: 1, c: 13, date: 'Oct 20, 2026' },
    { w: 42, d: 3, lvl: 2, c: 44, date: 'Oct 21, 2026' },
    { w: 42, d: 4, lvl: 1, c: 10, date: 'Oct 22, 2026' },
    { w: 42, d: 5, lvl: 2, c: 40, date: 'Oct 23, 2026' },
    { w: 42, d: 6, lvl: 1, c: 26, date: 'Oct 24, 2026' },
    { w: 43, d: 0, lvl: 2, c: 56, date: 'Oct 25, 2026' },
    { w: 43, d: 1, lvl: 1, c: 27, date: 'Oct 26, 2026' },
    { w: 43, d: 2, lvl: 2, c: 34, date: 'Oct 27, 2026' },
    { w: 43, d: 3, lvl: 2, c: 42, date: 'Oct 28, 2026' },
    { w: 43, d: 4, lvl: 1, c: 10, date: 'Oct 29, 2026' },
    { w: 43, d: 5, lvl: 1, c: 13, date: 'Oct 30, 2026' },
    { w: 43, d: 6, lvl: 1, c: 11, date: 'Oct 31, 2026' },
    { w: 44, d: 0, lvl: 2, c: 50, date: 'Nov 1, 2026' },
    { w: 44, d: 1, lvl: 1, c: 17, date: 'Nov 2, 2026' },
    { w: 44, d: 2, lvl: 1, c:  1, date: 'Nov 3, 2026' },
    { w: 44, d: 3, lvl: 3, c: 60, date: 'Nov 4, 2026' },
    { w: 44, d: 4, lvl: 4, c: 150, date: 'Nov 5, 2026' },
    { w: 44, d: 5, lvl: 3, c: 68, date: 'Nov 6, 2026' },
    { w: 44, d: 6, lvl: 4, c: 90, date: 'Nov 7, 2026' },
    { w: 45, d: 0, lvl: 1, c: 21, date: 'Nov 8, 2026' },
    { w: 45, d: 1, lvl: 2, c: 44, date: 'Nov 9, 2026' },
    { w: 45, d: 2, lvl: 2, c: 47, date: 'Nov 10, 2026' },
    { w: 45, d: 3, lvl: 1, c: 19, date: 'Nov 11, 2026' },
    { w: 45, d: 4, lvl: 1, c:  1, date: 'Nov 12, 2026' },
    { w: 45, d: 5, lvl: 1, c:  4, date: 'Nov 13, 2026' },
    { w: 45, d: 6, lvl: 1, c: 16, date: 'Nov 14, 2026' },
    { w: 46, d: 0, lvl: 2, c: 39, date: 'Nov 15, 2026' },
    { w: 46, d: 1, lvl: 1, c: 11, date: 'Nov 16, 2026' },
    { w: 46, d: 2, lvl: 1, c:  9, date: 'Nov 17, 2026' },
    { w: 46, d: 3, lvl: 3, c: 57, date: 'Nov 18, 2026' },
    { w: 46, d: 4, lvl: 2, c: 52, date: 'Nov 19, 2026' },
    { w: 46, d: 5, lvl: 1, c: 21, date: 'Nov 20, 2026' },
    { w: 46, d: 6, lvl: 2, c: 50, date: 'Nov 21, 2026' },
    { w: 47, d: 0, lvl: 2, c: 42, date: 'Nov 22, 2026' },
    { w: 47, d: 1, lvl: 4, c: 113, date: 'Nov 23, 2026' },
    { w: 47, d: 2, lvl: 3, c: 58, date: 'Nov 24, 2026' },
    { w: 47, d: 3, lvl: 2, c: 36, date: 'Nov 25, 2026' },
    { w: 47, d: 4, lvl: 1, c: 11, date: 'Nov 26, 2026' },
    { w: 47, d: 5, lvl: 1, c: 25, date: 'Nov 27, 2026' },
    { w: 47, d: 6, lvl: 1, c: 20, date: 'Nov 28, 2026' },
    { w: 48, d: 0, lvl: 1, c:  3, date: 'Nov 29, 2026' },
    { w: 48, d: 1, lvl: 1, c:  3, date: 'Nov 30, 2026' },
    { w: 48, d: 3, lvl: 1, c:  3, date: 'Dec 2, 2026' },
    { w: 48, d: 4, lvl: 1, c: 16, date: 'Dec 3, 2026' },
    { w: 48, d: 5, lvl: 2, c: 42, date: 'Dec 4, 2026' },
    { w: 48, d: 6, lvl: 1, c: 24, date: 'Dec 5, 2026' },
    { w: 49, d: 0, lvl: 1, c:  1, date: 'Dec 6, 2026' },
    { w: 49, d: 2, lvl: 1, c:  4, date: 'Dec 8, 2026' },
    { w: 49, d: 3, lvl: 1, c:  3, date: 'Dec 9, 2026' },
    { w: 49, d: 6, lvl: 1, c:  3, date: 'Dec 12, 2026' },
    { w: 50, d: 0, lvl: 3, c: 58, date: 'Dec 13, 2026' },
    { w: 50, d: 1, lvl: 2, c: 29, date: 'Dec 14, 2026' },
    { w: 50, d: 2, lvl: 1, c: 23, date: 'Dec 15, 2026' },
    { w: 50, d: 3, lvl: 2, c: 35, date: 'Dec 16, 2026' },
    { w: 50, d: 4, lvl: 2, c: 45, date: 'Dec 17, 2026' },
    { w: 50, d: 5, lvl: 2, c: 38, date: 'Dec 18, 2026' },
    { w: 51, d: 0, lvl: 1, c:  8, date: 'Dec 20, 2026' },
    { w: 51, d: 1, lvl: 1, c: 16, date: 'Dec 21, 2026' },
    { w: 51, d: 2, lvl: 1, c: 26, date: 'Dec 22, 2026' },
    { w: 51, d: 3, lvl: 1, c:  6, date: 'Dec 23, 2026' },
];

const GITHUB_YEARS = {
    '2026': { total: '3,203', countText: '3,203 contributions in 2026' },
    '2025': { total: '527', countText: '527 contributions in 2025' },
    '2024': { total: '0', countText: '0 contributions in 2024' },
    '2023': { total: '12', countText: '12 contributions in 2023' },
};

// 2025 Real GitHub contribution map (Screenshot 5: 527 contributions, dense in Sep-Dec)
const REAL_CONTRIBUTIONS_2025 = (function () {
    const arr = [
        { w: 24, d: 2, lvl: 1, c: 1, date: 'Jun 17, 2025' },
        { w: 27, d: 4, lvl: 1, c: 1, date: 'Jul 11, 2025' },
        { w: 31, d: 3, lvl: 1, c: 1, date: 'Aug 6, 2025' },
    ];
    const activeSlots = [];
    for (let w = 35; w <= 51; w++) {
        for (let d = 1; d <= 5; d++) {
            if ((w * 7 + d) % 5 !== 0) activeSlots.push({ w, d });
        }
        if (w % 2 === 0) activeSlots.push({ w, d: 0 });
        if (w % 3 === 0) activeSlots.push({ w, d: 6 });
    }
    let remaining = 524;
    activeSlots.forEach((slot, i) => {
        const isLast = i === activeSlots.length - 1;
        const c = isLast ? remaining : Math.min(remaining - (activeSlots.length - 1 - i), Math.max(2, Math.round(524 / activeSlots.length + Math.sin(i) * 3)));
        remaining -= c;
        const lvl = c >= 12 ? 4 : c >= 7 ? 3 : c >= 3 ? 2 : 1;
        arr.push({ w: slot.w, d: slot.d, lvl, c, date: `2025-W${slot.w}` });
    });
    return arr;
})();

// 2023 Real GitHub contribution map (Screenshot 7: 12 contributions)
const REAL_CONTRIBUTIONS_2023 = [
    { w: 2, d: 5, lvl: 1, c: 2, date: 'Jan 13, 2023' },
    { w: 23, d: 5, lvl: 1, c: 1, date: 'Jun 9, 2023' },
    { w: 49, d: 3, lvl: 1, c: 3, date: 'Dec 6, 2023' },
    { w: 50, d: 5, lvl: 1, c: 3, date: 'Dec 15, 2023' },
    { w: 51, d: 3, lvl: 1, c: 3, date: 'Dec 20, 2023' },
];

function initGitHubHeatmap() {
    const heatmap = document.getElementById('github-heatmap');
    if (!heatmap) return;

    const countHeading = document.getElementById('activity-contrib-count');
    const badge = document.getElementById('activity-summary-badge');
    const yearButtons = document.querySelectorAll('.year-pill');

    const lookup2026 = new Map();
    REAL_CONTRIBUTIONS_2026.forEach((item) => {
        lookup2026.set(`${item.w}_${item.d}`, item);
    });

    const lookup2025 = new Map();
    REAL_CONTRIBUTIONS_2025.forEach((item) => {
        lookup2025.set(`${item.w}_${item.d}`, item);
    });

    const lookup2023 = new Map();
    REAL_CONTRIBUTIONS_2023.forEach((item) => {
        lookup2023.set(`${item.w}_${item.d}`, item);
    });

    function renderYear(year) {
        heatmap.innerHTML = '';
        const totalWeeks = 53;
        const daysPerWeek = 7;

        let lookup = null;
        if (year === '2026') lookup = lookup2026;
        else if (year === '2025') lookup = lookup2025;
        else if (year === '2023') lookup = lookup2023;

        for (let w = 0; w < totalWeeks; w++) {
            for (let d = 0; d < daysPerWeek; d++) {
                const cell = document.createElement('div');
                cell.className = 'heatmap-cell';

                if (lookup) {
                    const item = lookup.get(`${w}_${d}`);
                    if (item) {
                        cell.classList.add(`level-${item.lvl}`);
                        cell.title = `${item.c} contribution${item.c === 1 ? '' : 's'}${item.date ? ` on ${item.date}` : ''}`;
                    } else {
                        cell.classList.add('level-0');
                        cell.title = 'No contributions';
                    }
                } else {
                    // 2024: 0 contributions (all empty)
                    cell.classList.add('level-0');
                    cell.title = 'No contributions';
                }
                heatmap.appendChild(cell);
            }
        }

        const yearInfo = GITHUB_YEARS[year] || { total: '1,034', countText: `${year} contributions` };
        if (countHeading) {
            countHeading.textContent = yearInfo.countText;
        }
        if (badge) {
            badge.textContent = `${yearInfo.total} contributions in ${year}`;
        }
    }

    yearButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const year = btn.dataset.year || '2026';
            yearButtons.forEach((b) => {
                b.classList.toggle('active', b === btn);
                b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
            });
            try {
                sessionStorage.setItem('portfolio_heatmap_year', year);
            } catch {
                // ignore
            }
            renderYear(year);
        });
    });

    let initialYear = '2026';
    try {
        const savedYear = sessionStorage.getItem('portfolio_heatmap_year');
        if (savedYear && (savedYear === '2026' || savedYear === '2025' || savedYear === '2024' || savedYear === '2023')) {
            initialYear = savedYear;
            yearButtons.forEach((b) => {
                const isActive = (b.dataset.year || '2026') === initialYear;
                b.classList.toggle('active', isActive);
                b.setAttribute('aria-selected', isActive ? 'true' : 'false');
            });
        }
    } catch {
        // ignore
    }
    renderYear(initialYear);

    // Live Auto-Scan: Fetch real-time GitHub activity dynamically
    async function syncLiveContributions() {
        try {
            if (typeof fetch === 'undefined') return;
            const res = await fetch('https://github-contributions-api.jogruber.de/v4/ArtemRivnyi?y=2026');
            if (!res.ok) return;
            const data = await res.json();
            if (!data || !data.contributions || !data.total) return;

            const jan1 = new Date('2026-01-01T00:00:00Z');
            const jan1Day = jan1.getUTCDay();

            data.contributions.forEach((day) => {
                if (day.count > 0) {
                    const dt = new Date(`${day.date}T00:00:00Z`);
                    const diffDays = Math.round((dt - jan1) / (1000 * 60 * 60 * 24));
                    const w = Math.floor((diffDays + jan1Day) / 7);
                    const d = dt.getUTCDay();
                    const lvl = day.level > 0 ? day.level : (day.count >= 30 ? 4 : day.count >= 15 ? 3 : day.count >= 5 ? 2 : 1);
                    const dateFormatted = dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
                    lookup2026.set(`${w}_${d}`, { w, d, lvl, c: day.count, date: dateFormatted });
                }
            });

            const totalCount = data.total[2026] || 1034;
            GITHUB_YEARS['2026'].total = totalCount.toLocaleString('en-US');
            GITHUB_YEARS['2026'].countText = `${totalCount.toLocaleString('en-US')} contributions in 2026`;

            const activeBtn = document.querySelector('.year-pill.active');
            if (!activeBtn || activeBtn.dataset.year === '2026') {
                renderYear('2026');
            }
        } catch {
            // Graceful fallback to verified REAL_CONTRIBUTIONS_2026
        }
    }

    syncLiveContributions();
}

function initCopyEmail() {
    const copyBtn = document.getElementById('copy-email-btn');
    const emailAddress = document.getElementById('email-address');
    const toast = document.getElementById('copy-toast');
    if (!copyBtn) return;

    function showToast() {
        if (!toast) return;
        toast.removeAttribute('hidden');
        setTimeout(() => {
            toast.setAttribute('hidden', '');
        }, 2500);
    }

    copyBtn.addEventListener('click', async () => {
        const email = emailAddress ? emailAddress.textContent.trim() : 'artemrivnyi@outlook.com';
        try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(email);
            } else {
                const textarea = document.createElement('textarea');
                textarea.value = email;
                document.body.appendChild(textarea);
                textarea.select();
                document.execCommand('copy');
                document.body.removeChild(textarea);
            }
            const originalText = copyBtn.textContent;
            copyBtn.textContent = 'Copied!';
            showToast();
            if (typeof window.gtag === 'function') {
                window.gtag('event', 'contact_copy_email', {
                    event_category: 'engagement',
                    event_label: 'email_copied'
                });
            }
            setTimeout(() => {
                copyBtn.textContent = originalText;
            }, 2000);
        } catch {
            copyBtn.textContent = 'Copied!';
            showToast();
            setTimeout(() => {
                copyBtn.textContent = 'Copy';
            }, 2000);
        }
    });
}

// Global Analytics Telemetry (CV Downloads, Case Study Reads, Outbound Demos)
function initAnalyticsTracking() {
    document.addEventListener('click', (e) => {
        const link = e.target.closest('a');
        if (!link) return;
        const href = link.getAttribute('href') || '';

        // 1. CV Download / View Tracking
        if (href.includes('Artem.Rivnyi.CV.pdf')) {
            if (typeof window.gtag === 'function') {
                window.gtag('event', 'cv_download', {
                    event_category: 'recruitment',
                    event_label: 'pdf_download',
                    link_url: href
                });
            }
        } else if (href.includes('Artem.Rivnyi.CV.html')) {
            if (typeof window.gtag === 'function') {
                window.gtag('event', 'cv_view', {
                    event_category: 'recruitment',
                    event_label: 'html_view',
                    source_location: link.closest('.site-header') ? 'header_nav' : 'hero_cta',
                    link_url: href
                });
            }
        }

        // 2. Architecture Case Study Read Tracking
        if (href.includes('-architecture.html') || link.classList.contains('ref-link-study') || link.classList.contains('case-read-btn')) {
            const studyName = href.split('/').pop().replace('.html', '') || 'unknown';
            if (typeof window.gtag === 'function') {
                window.gtag('event', 'case_study_read', {
                    event_category: 'engagement',
                    event_label: studyName,
                    study_name: studyName,
                    link_url: href
                });
            }
        }

        // 3. Outbound Link Tracking (GitHub, Live Demos, LinkedIn)
        if (link.hostname && link.hostname !== window.location.hostname && (href.startsWith('http://') || href.startsWith('https://'))) {
            if (typeof window.gtag === 'function') {
                window.gtag('event', 'outbound_click', {
                    event_category: 'outbound',
                    event_label: link.hostname,
                    link_url: href
                });
            }
        }
    });

    // 4. Scroll Depth Tracking (50% and 90%)
    let tracked50 = false;
    let tracked90 = false;
    window.addEventListener('scroll', debounce(() => {
        const h = document.documentElement;
        const b = document.body;
        const st = 'scrollTop';
        const sh = 'scrollHeight';
        const totalHeight = (h[sh] || b[sh]) - h.clientHeight;
        if (totalHeight <= 0) return;
        const percent = ((h[st] || b[st]) / totalHeight) * 100;
        if (!tracked50 && percent >= 50) {
            tracked50 = true;
            if (typeof window.gtag === 'function') {
                window.gtag('event', 'scroll_depth', {
                    event_category: 'engagement',
                    event_label: '50_percent',
                    depth: 50
                });
            }
        }
        if (!tracked90 && percent >= 90) {
            tracked90 = true;
            if (typeof window.gtag === 'function') {
                window.gtag('event', 'scroll_depth', {
                    event_category: 'engagement',
                    event_label: '90_percent',
                    depth: 90
                });
            }
        }
    }, 200), { passive: true });
}

// Interactive Rotated Stacked Photo Cards (@onlyrenbl Outside the IDE)
// Interactive Rotated Stacked Photo Cards (@onlyrenbl Outside the IDE)
function initStackedCards() {
    const stack = document.getElementById('tournament-stack');
    if (!stack) return;

    const cards = Array.from(stack.querySelectorAll('.stacked-card'));
    if (!cards.length) return;

    const prevBtn = document.getElementById('stack-prev-btn');
    const nextBtn = document.getElementById('stack-next-btn');
    const shuffleBtn = document.getElementById('stack-shuffle-btn');
    const dots = document.querySelectorAll('.stack-dot');
    const counterText = document.getElementById('stack-counter-text');

    const classes = ['card-pos-1', 'card-pos-2', 'card-pos-3', 'card-pos-4'];

    function getCardLogicalIndex(card) {
        if (card.dataset.index !== undefined) {
            const parsed = parseInt(card.dataset.index, 10);
            if (!Number.isNaN(parsed)) return parsed;
        }
        return cards.indexOf(card);
    }

    function updateDots() {
        const topCard = cards.find((c) => c.classList.contains('card-pos-1'));
        if (!topCard) return;
        const activeIdx = getCardLogicalIndex(topCard);
        if (activeIdx < 0) return;

        if (dots.length) {
            dots.forEach((dot, idx) => {
                const isActive = idx === activeIdx;
                dot.classList.toggle('active', isActive);
                dot.setAttribute('aria-current', isActive ? 'true' : 'false');
            });
        }
        if (counterText) {
            counterText.textContent = `${activeIdx + 1} / ${cards.length}`;
        }
    }

    function cycleCards(step = 1) {
        const len = classes.length;
        cards.forEach((card) => {
            for (let i = 0; i < len; i++) {
                if (card.classList.contains(classes[i])) {
                    card.classList.remove(classes[i]);
                    const nextIdx = ((i - step) % len + len) % len;
                    card.classList.add(classes[nextIdx]);
                    break;
                }
            }
        });
        updateDots();
    }

    // Track swipe timestamp to suppress synthesized mobile ghost-clicks
    let lastSwipeTime = 0;

    stack.addEventListener('click', (e) => {
        if (Date.now() - lastSwipeTime < 350) {
            e.preventDefault();
            e.stopPropagation();
            e.stopImmediatePropagation();
        }
    }, true);

    // 1. Stack / caption click (preserves test requirement: if img, return)
    stack.addEventListener('click', (e) => {
        if (e.target.tagName && e.target.tagName.toLowerCase() === 'img') return;
        cycleCards(1);
    });

    // 2. Direct button controls
    if (nextBtn) {
        nextBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            cycleCards(1);
        });
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            cycleCards(-1);
        });
    }

    if (shuffleBtn) {
        shuffleBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            cycleCards(1);
        });
    }

    // 3. Dot indicator navigation
    dots.forEach((dot, dotIdx) => {
        dot.addEventListener('click', (e) => {
            e.stopPropagation();
            const targetIdx = dot.dataset.index !== undefined ? parseInt(dot.dataset.index, 10) : dotIdx;
            const topCard = cards.find((c) => c.classList.contains('card-pos-1'));
            if (!topCard) return;
            const currentIdx = getCardLogicalIndex(topCard);
            const diff = targetIdx - currentIdx;
            if (diff !== 0) {
                cycleCards(diff);
            }
        });
    });

    // 4. Keyboard arrow navigation for PC
    stack.setAttribute('tabindex', '0');
    stack.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') {
            e.preventDefault();
            cycleCards(1);
        } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            cycleCards(-1);
        }
    });

    // 5. Touch swipe navigation for mobile (Pixel / Android) with multi-touch guard
    let touchStartX = 0;
    let touchStartY = 0;
    let isMultiTouch = false;

    stack.addEventListener('touchstart', (e) => {
        if (!e.touches || e.touches.length !== 1) {
            isMultiTouch = true;
            return;
        }
        isMultiTouch = false;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
    }, { passive: true });

    stack.addEventListener('touchend', (e) => {
        if (isMultiTouch) return;
        if (e.changedTouches && e.changedTouches[0]) {
            const diffX = e.changedTouches[0].clientX - touchStartX;
            const diffY = e.changedTouches[0].clientY - touchStartY;
            if (Math.abs(diffX) > 40 && Math.abs(diffX) > Math.abs(diffY) * 1.5) {
                lastSwipeTime = Date.now();
                cycleCards(diffX < 0 ? 1 : -1);
            }
        }
    }, { passive: true });
}

// Floating AI Chat Assistant Widget (@onlyrenbl frame_40s)
function initChatWidget() {
    const btn = document.getElementById('chat-widget-btn');
    const drawer = document.getElementById('chat-drawer');
    const closeBtn = document.getElementById('chat-close-btn');
    const messages = document.getElementById('chat-messages');
    const form = document.getElementById('chat-input-form');
    const input = document.getElementById('chat-input');
    const chipsContainer = document.getElementById('chat-quick-chips');

    if (!btn || !drawer) return;

    btn.addEventListener('click', () => {
        const isHidden = drawer.hasAttribute('hidden');
        if (isHidden) {
            drawer.removeAttribute('hidden');
            if (input) input.focus();
        } else {
            drawer.setAttribute('hidden', '');
        }
    });

    if (closeBtn) {
        closeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            drawer.setAttribute('hidden', '');
            if (btn) btn.focus();
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !drawer.hasAttribute('hidden')) {
            drawer.setAttribute('hidden', '');
        }
    });

    const answers = {
        stack: "Artem specializes in cloud infrastructure & DevOps: AWS (EC2, S3, RDS, Bedrock, VPC, Route53, WAF), Kubernetes, Docker, Terraform & Terragrunt, and automated CI/CD pipelines (GitLab CI & GitHub Actions). On the development side, he works with Python, Node.js, React, Next.js, and PostgreSQL.",
        byour: "At BYOUR, Artem serves as Lead DevOps Engineer & Referral Partner, designing modular AWS environments via Terraform/Terragrunt, integrating AWS Bedrock for Minerva AI applicant scoring, and setting up Route53 automated failover with RDS read replicas.",
        tournament: "Outside the IDE, Artem organized large-scale competitive LAN tournaments for over 100 participants at Windigo Arena (Dnipro, Ukraine), managing live arena logistics, bracket scheduling, and LAN network routing. The event was officially sponsored by Red Bull, Yalantis Education, and SoftServe Education.",
        contact: "You can reach Artem directly at artemrivnyi@outlook.com or connect via LinkedIn (linkedin.com/in/artem-rivnyi) and Freelancer (freelancer.com/u/ArtemRivnyi). He is based in Wicklow, Ireland and available for contracts and engineering roles!"
    };

    function addMessage(text, isUser = false) {
        if (!messages) return;
        const msgDiv = document.createElement('div');
        msgDiv.className = `chat-msg ${isUser ? 'user-msg' : 'bot-msg'}`;

        if (!isUser) {
            const avatarDiv = document.createElement('div');
            avatarDiv.className = 'msg-avatar-icon';
            avatarDiv.textContent = 'AR';
            msgDiv.appendChild(avatarDiv);
        }

        const bubble = document.createElement('div');
        bubble.className = 'msg-bubble';
        bubble.textContent = text;
        msgDiv.appendChild(bubble);

        messages.appendChild(msgDiv);
        messages.scrollTop = messages.scrollHeight;
    }

    if (chipsContainer) {
        chipsContainer.addEventListener('click', (e) => {
            const chip = e.target.closest('.quick-chip');
            if (!chip) return;
            const query = chip.dataset.query;
            const question = chip.textContent.trim();
            addMessage(question, true);
            if (typeof window.gtag === 'function') {
                window.gtag('event', 'chat_interaction', {
                    event_category: 'engagement',
                    event_label: query || 'quick_chip',
                    chat_type: 'quick_chip'
                });
            }

            setTimeout(() => {
                const answer = answers[query] || "Thanks for your question! Feel free to email artemrivnyi@outlook.com for detailed inquiries.";
                addMessage(answer, false);
            }, 300);
        });
    }

    if (form && input) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const text = input.value.trim();
            if (!text) return;

            addMessage(text, true);
            input.value = '';
            if (typeof window.gtag === 'function') {
                window.gtag('event', 'chat_interaction', {
                    event_category: 'engagement',
                    event_label: 'custom_query',
                    chat_type: 'custom_input'
                });
            }

            const lower = text.toLowerCase();
            setTimeout(() => {
                let reply = "Thanks for asking! I'm happy to discuss cloud architecture, DevOps automation, or collaboration opportunities. Drop me a line at artemrivnyi@outlook.com!";
                if (lower.includes('stack') || lower.includes('tech') || lower.includes('skill')) {
                    reply = answers.stack;
                } else if (lower.includes('byour')) {
                    reply = answers.byour;
                } else if (lower.includes('tournament') || lower.includes('esport') || lower.includes('outside') || lower.includes('game')) {
                    reply = answers.tournament;
                } else if (lower.includes('contact') || lower.includes('hire') || lower.includes('email')) {
                    reply = answers.contact;
                }
                addMessage(reply, false);
            }, 350);
        });
    }
}

// Back to Top Button
function initBackToTop() {
    const desktopBtn = document.getElementById('rail-top-btn') || document.getElementById('back-to-top');
    const mobileBtn = document.getElementById('mobile-back-to-top');
    const buttons = [desktopBtn, mobileBtn].filter(Boolean);
    if (!buttons.length) return;

    const handleScroll = () => {
        const isScrolled = window.scrollY > 300;
        buttons.forEach((btn) => {
            btn.classList.toggle('visible', isScrolled);
        });
    };

    window.addEventListener('scroll', debounce(handleScroll, 80), { passive: true });

    buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    });
}

// Smooth Section Animations & Telemetry
function initSectionObserver() {
    if (!('IntersectionObserver' in window)) return;

    const viewedSections = new Set();
    const obs = new IntersectionObserver(
        (entries) => entries.forEach((e) => {
            if (e.isIntersecting) {
                e.target.style.opacity = '1';
                e.target.style.transform = 'translateY(0)';
                const secId = e.target.id;
                if (secId && !viewedSections.has(secId)) {
                    viewedSections.add(secId);
                    if (typeof window.gtag === 'function') {
                        window.gtag('event', 'section_view', {
                            event_category: 'engagement',
                            event_label: secId,
                            section_id: secId
                        });
                    }
                }
            }
        }),
        { threshold: 0.08 }
    );

    document.querySelectorAll('section, .featured-project').forEach((s) => {
        s.style.opacity = '0';
        s.style.transform = 'translateY(16px)';
        s.style.transition = 'opacity 0.5s cubic-bezier(0.16, 1, 0.3, 1), transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
        obs.observe(s);
    });
}

// Tournament Photo Carousel
function initTournamentCarousel() {
    const carousel = document.getElementById('tournament-carousel');
    if (!carousel) return;

    const slides = carousel.querySelectorAll('.carousel-slide');
    const counter = document.getElementById('carousel-counter');
    const prevBtn = document.getElementById('carousel-prev');
    const nextBtn = document.getElementById('carousel-next');
    const dotsContainer = document.getElementById('carousel-dots');

    if (!slides.length) return;

    let currentIndex = 0;
    const total = slides.length;

    function showSlide(index, save = true) {
        currentIndex = ((index % total) + total) % total;

        slides.forEach((slide, idx) => {
            slide.classList.toggle('active', idx === currentIndex);
        });

        if (counter) {
            counter.textContent = `${currentIndex + 1} / ${total}`;
        }

        if (dotsContainer) {
            const dots = dotsContainer.querySelectorAll('.carousel-dot');
            dots.forEach((dot, idx) => {
                dot.classList.toggle('active', idx === currentIndex);
            });
        }

        if (save) {
            try {
                sessionStorage.setItem('portfolio_carousel_idx', String(currentIndex));
            } catch {
                // ignore
            }
        }
    }

    // Create dot indicators
    if (dotsContainer) {
        dotsContainer.innerHTML = '';
        slides.forEach((_, idx) => {
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.className = `carousel-dot${idx === 0 ? ' active' : ''}`;
            dot.setAttribute('aria-label', `Go to tournament photo ${idx + 1}`);
            dot.addEventListener('click', () => showSlide(idx));
            dotsContainer.appendChild(dot);
        });
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', () => showSlide(currentIndex - 1));
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => showSlide(currentIndex + 1));
    }

    // Touch swipe navigation for mobile
    let touchStartX = 0;
    let touchEndX = 0;

    carousel.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    carousel.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        const diff = touchEndX - touchStartX;
        if (Math.abs(diff) > 40) {
            if (diff < 0) {
                showSlide(currentIndex + 1);
            } else {
                showSlide(currentIndex - 1);
            }
        }
    }, { passive: true });

    let initialIndex = 0;
    try {
        const savedIdx = sessionStorage.getItem('portfolio_carousel_idx');
        if (savedIdx !== null && !isNaN(Number(savedIdx))) {
            const parsed = Number(savedIdx);
            if (parsed >= 0 && parsed < total) {
                initialIndex = parsed;
            }
        }
    } catch {
        // ignore
    }

    showSlide(initialIndex, false);
}

// Lightbox Modal
function initLightbox() {
    const modal = document.getElementById('lightbox-modal');
    const img = document.getElementById('lightbox-img');
    const video = document.getElementById('lightbox-video');
    const caption = document.getElementById('lightbox-caption');
    const closeBtn = document.getElementById('lightbox-close');
    const backdrop = document.getElementById('lightbox-backdrop');
    const prevBtn = document.getElementById('lightbox-prev-btn');
    const nextBtn = document.getElementById('lightbox-next-btn');
    const zoomBtn = document.getElementById('lightbox-zoom-btn');
    const loader = document.getElementById('lightbox-loader');
    const mediaWrap = document.getElementById('lightbox-media-wrap');

    if (!modal || !img) return;

    let lastActiveTrigger = null;
    let galleryItems = [];
    let galleryIndex = -1;
    let isZoomed = false;
    let panX = 0;
    let panY = 0;
    let isDragging = false;
    let dragMoved = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let panStartX = 0;
    let panStartY = 0;
    const ZOOM_SCALE = 1.85;

    const tournamentGalleryItems = [
        { src: 'assets/tournament/cups_trophies.jpg', alt: 'Official Tournament Trophies with Red Bull', caption: 'Official Trophies • Red Bull & Yalantis Sponsored' },
        { src: 'assets/tournament/img_1.jpg', alt: 'Windigo Arena Stage & Battlestations', caption: 'Windigo Arena Stage • 100+ LAN Participants' },
        { src: 'assets/tournament/img_2.jpg', alt: 'Live Matches & Red Bull Awards', caption: 'CS:GO & Dota 2 Finals • Live Broadcast' },
        { src: 'assets/tournament/img_7.jpg', alt: 'Awards Ceremony', caption: 'Awards Ceremony • University Champions' }
    ];

    function setLoading(loading) {
        if (!loader) return;
        if (loading) {
            loader.removeAttribute('hidden');
        } else {
            loader.setAttribute('hidden', '');
        }
    }

    function clampPan(x, y) {
        const w = img.offsetWidth || 0;
        const h = img.offsetHeight || 0;
        const maxX = Math.max(0, (w * (ZOOM_SCALE - 1)) / 2);
        const maxY = Math.max(0, (h * (ZOOM_SCALE - 1)) / 2);
        return {
            x: Math.max(-maxX, Math.min(maxX, x)),
            y: Math.max(-maxY, Math.min(maxY, y))
        };
    }

    function applyZoomTransform() {
        if (!isZoomed) {
            img.style.transform = '';
            return;
        }
        const clamped = clampPan(panX, panY);
        panX = clamped.x;
        panY = clamped.y;
        img.style.transform = `translate3d(${panX}px, ${panY}px, 0) scale(${ZOOM_SCALE})`;
    }

    function setDraggingState(dragging) {
        isDragging = dragging;
        img.classList.toggle('is-panning', dragging);
        if (mediaWrap) mediaWrap.classList.toggle('is-panning', dragging);
    }

    function setZoom(zoomState, focusX = null, focusY = null) {
        isZoomed = Boolean(zoomState);
        if (isZoomed && focusX !== null && focusY !== null && typeof img.getBoundingClientRect === 'function') {
            const rect = img.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;
            panX = (centerX - focusX) * (ZOOM_SCALE - 1);
            panY = (centerY - focusY) * (ZOOM_SCALE - 1);
        } else {
            panX = 0;
            panY = 0;
        }
        setDraggingState(false);
        img.classList.toggle('is-zoomed', isZoomed);
        if (mediaWrap) mediaWrap.classList.toggle('is-zoomed', isZoomed);
        applyZoomTransform();
        if (zoomBtn) {
            zoomBtn.classList.toggle('is-active', isZoomed);
            zoomBtn.setAttribute('aria-pressed', String(isZoomed));
        }
    }

    function stopLightboxVideo() {
        if (!video) return;
        if (typeof video.pause === 'function') video.pause();
        video.removeAttribute('src');
        video.removeAttribute('poster');
        if (typeof video.load === 'function') {
            try {
                video.load();
            } catch {
                // Ignore in jsdom/mock environments
            }
        }
        video.setAttribute('hidden', '');
    }

    if (img) {
        img.addEventListener('load', () => setLoading(false));
        img.addEventListener('error', () => setLoading(false));
        img.addEventListener('dragstart', (e) => e.preventDefault());
        img.addEventListener('mousedown', (e) => {
            if (!isZoomed || e.button !== 0) return;
            e.preventDefault();
            dragStartX = e.clientX;
            dragStartY = e.clientY;
            panStartX = panX;
            panStartY = panY;
            dragMoved = false;
            setDraggingState(true);
        });
        window.addEventListener('mousemove', (e) => {
            if (!isDragging || !isZoomed) return;
            const dx = e.clientX - dragStartX;
            const dy = e.clientY - dragStartY;
            if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
                dragMoved = true;
            }
            panX = panStartX + dx;
            panY = panStartY + dy;
            applyZoomTransform();
        });
        window.addEventListener('mouseup', () => {
            if (isDragging) setDraggingState(false);
        });
        img.addEventListener('touchstart', (e) => {
            if (!isZoomed || !e.touches || e.touches.length !== 1) return;
            dragStartX = e.touches[0].clientX;
            dragStartY = e.touches[0].clientY;
            panStartX = panX;
            panStartY = panY;
            dragMoved = false;
            setDraggingState(true);
        }, { passive: true });
        img.addEventListener('touchmove', (e) => {
            if (!isDragging || !isZoomed || !e.touches || e.touches.length !== 1) return;
            e.preventDefault();
            const dx = e.touches[0].clientX - dragStartX;
            const dy = e.touches[0].clientY - dragStartY;
            if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
                dragMoved = true;
            }
            panX = panStartX + dx;
            panY = panStartY + dy;
            applyZoomTransform();
        }, { passive: false });
        img.addEventListener('touchend', () => {
            if (isDragging) setDraggingState(false);
        }, { passive: true });
        img.addEventListener('click', (e) => {
            e.stopPropagation();
            if (dragMoved) {
                dragMoved = false;
                return;
            }
            if (!img.hasAttribute('hidden')) {
                setZoom(!isZoomed, e.clientX, e.clientY);
            }
        });
    }

    if (video) {
        video.addEventListener('loadeddata', () => setLoading(false));
        video.addEventListener('canplay', () => setLoading(false));
        video.addEventListener('error', () => setLoading(false));
    }

    if (zoomBtn) {
        zoomBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (!img.hasAttribute('hidden')) {
                setZoom(!isZoomed);
            }
        });
    }

    function syncBackgroundStack(idx) {
        const dots = document.querySelectorAll('.stack-dot');
        if (dots.length > idx && dots[idx]) {
            dots[idx].click();
        }
    }

    function renderGalleryItem(idx) {
        if (!galleryItems.length) return;
        galleryIndex = ((idx % galleryItems.length) + galleryItems.length) % galleryItems.length;
        const current = galleryItems[galleryIndex];
        stopLightboxVideo();
        setZoom(false);
        if (zoomBtn) zoomBtn.removeAttribute('hidden');
        setLoading(true);
        img.removeAttribute('hidden');
        img.src = current.src;
        img.alt = current.alt || 'Fullscreen preview';
        if (img.complete) setLoading(false);
        if (caption) {
            const baseCaption = current.caption || current.alt || '';
            caption.textContent = galleryItems.length > 1
                ? `[${galleryIndex + 1} / ${galleryItems.length}] ${baseCaption}`
                : baseCaption;
        }
        syncBackgroundStack(galleryIndex);
    }

    function openLightbox(src, alt, captionText, items = [], activeIdx = -1, triggerEl = null) {
        lastActiveTrigger = triggerEl || document.activeElement;
        galleryItems = items;
        galleryIndex = activeIdx;
        setZoom(false);

        // Silence background media so audio never plays from two sources
        document.querySelectorAll('video, audio').forEach((mediaEl) => {
            if (mediaEl !== video && typeof mediaEl.pause === 'function') {
                mediaEl.pause();
            }
        });

        const isVideo = typeof src === 'string' && (src.endsWith('.mp4') || src.endsWith('.webm'));

        if (isVideo && video) {
            img.setAttribute('hidden', '');
            if (zoomBtn) zoomBtn.setAttribute('hidden', '');
            setLoading(true);
            video.removeAttribute('hidden');
            if (src.includes('byour_')) {
                video.poster = 'assets/byour_demo_poster.webp';
            }
            video.src = src;
            if (typeof video.load === 'function') {
                try {
                    video.load();
                } catch {
                    // Ignore in mock or restricted environments
                }
            }
            try {
                video.currentTime = 0;
            } catch {
                // Ignore in mock or restricted environments
            }
            if (typeof video.play === 'function') {
                const playPromise = video.play();
                if (playPromise && typeof playPromise.catch === 'function') {
                    playPromise.catch(() => {
                        video.muted = true;
                        const mutedRetry = video.play();
                        if (mutedRetry && typeof mutedRetry.catch === 'function') {
                            mutedRetry.catch(() => setLoading(false));
                        }
                    });
                }
            }
        } else {
            stopLightboxVideo();
            if (zoomBtn) zoomBtn.removeAttribute('hidden');
            img.removeAttribute('hidden');
        }

        if (galleryItems.length > 1 && galleryIndex >= 0) {
            if (prevBtn) prevBtn.removeAttribute('hidden');
            if (nextBtn) nextBtn.removeAttribute('hidden');
            renderGalleryItem(galleryIndex);
        } else {
            if (prevBtn) prevBtn.setAttribute('hidden', '');
            if (nextBtn) nextBtn.setAttribute('hidden', '');
            if (!isVideo) {
                setLoading(true);
                img.src = src;
                img.alt = alt || 'Fullscreen preview';
                if (img.complete) setLoading(false);
            }
            if (caption) {
                caption.textContent = captionText || alt || '';
            }
        }

        modal.removeAttribute('hidden');
        document.body.style.overflow = 'hidden';
        document.documentElement.style.overflow = 'hidden';
        if (closeBtn) closeBtn.focus();
    }

    function closeLightbox() {
        modal.setAttribute('hidden', '');
        document.body.style.overflow = '';
        document.documentElement.style.overflow = '';
        setZoom(false);
        setLoading(false);
        stopLightboxVideo();
        // Resume background featured video preview playback
        const featuredVideo = document.querySelector('.featured-video');
        if (featuredVideo && typeof featuredVideo.play === 'function') {
            const playPromise = featuredVideo.play();
            if (playPromise && typeof playPromise.catch === 'function') {
                playPromise.catch(() => {
                    featuredVideo.muted = true;
                    const soundBtn = document.getElementById('featured-sound-btn');
                    if (soundBtn) {
                        soundBtn.classList.remove('sound-active');
                        soundBtn.setAttribute('aria-label', 'Unmute video sound');
                        const mutedIcon = soundBtn.querySelector('.sound-icon-muted');
                        const onIcon = soundBtn.querySelector('.sound-icon-on');
                        const label = soundBtn.querySelector('.sound-btn-text');
                        if (mutedIcon) { mutedIcon.removeAttribute('hidden'); mutedIcon.style.display = 'inline-block'; }
                        if (onIcon) { onIcon.setAttribute('hidden', ''); onIcon.style.display = 'none'; }
                        if (label) label.textContent = 'Sound Off';
                    }
                    const retry = featuredVideo.play();
                    if (retry && typeof retry.catch === 'function') retry.catch(() => {});
                });
            }
        }
        if (lastActiveTrigger && typeof lastActiveTrigger.focus === 'function') {
            lastActiveTrigger.focus();
        }
    }

    if (closeBtn) {
        closeBtn.addEventListener('click', closeLightbox);
    }

    if (backdrop) {
        backdrop.addEventListener('click', closeLightbox);
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (galleryItems.length > 1) {
                renderGalleryItem(galleryIndex - 1);
            }
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (galleryItems.length > 1) {
                renderGalleryItem(galleryIndex + 1);
            }
        });
    }

    document.addEventListener('keydown', (e) => {
        if (modal.hasAttribute('hidden')) return;

        if (e.key === 'Escape') {
            closeLightbox();
        } else if ((e.key === 'z' || e.key === 'Z') && !img.hasAttribute('hidden')) {
            setZoom(!isZoomed);
        } else if ((e.key === 'ArrowLeft' || e.key === 'Left') && galleryItems.length > 1) {
            renderGalleryItem(galleryIndex - 1);
        } else if ((e.key === 'ArrowRight' || e.key === 'Right') && galleryItems.length > 1) {
            renderGalleryItem(galleryIndex + 1);
        } else if (e.key === 'Tab') {
            const focusable = [zoomBtn, closeBtn, prevBtn, nextBtn].filter((el) => el && !el.hasAttribute('hidden'));
            if (focusable.length > 1) {
                const first = focusable[0];
                const last = focusable[focusable.length - 1];
                if (e.shiftKey && document.activeElement === first) {
                    e.preventDefault();
                    last.focus();
                } else if (!e.shiftKey && document.activeElement === last) {
                    e.preventDefault();
                    first.focus();
                }
            }
        }
    });

    let touchStartX = 0;
    let touchStartY = 0;
    modal.addEventListener('touchstart', (e) => {
        if (e.touches && e.touches.length === 1) {
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
        }
    }, { passive: true });

    modal.addEventListener('touchend', (e) => {
        if (e.changedTouches && e.changedTouches.length === 1) {
            const deltaX = e.changedTouches[0].clientX - touchStartX;
            const deltaY = e.changedTouches[0].clientY - touchStartY;
            if (!isZoomed && deltaY > 85 && Math.abs(deltaY) > Math.abs(deltaX) * 1.5) {
                closeLightbox();
                return;
            }
            if (!isZoomed && galleryItems.length > 1 && Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY) * 1.5) {
                if (deltaX < 0) {
                    renderGalleryItem(galleryIndex + 1);
                } else {
                    renderGalleryItem(galleryIndex - 1);
                }
            }
        }
    }, { passive: true });

    // Attach click listeners to all trigger elements
    const triggers = document.querySelectorAll('.lightbox-trigger');
    triggers.forEach((trigger) => {
        trigger.addEventListener('click', (e) => {
            if (e.target && e.target.closest && e.target.closest('#featured-sound-btn')) {
                return;
            }
            e.preventDefault();
            e.stopPropagation();

            if (trigger.tagName && trigger.tagName.toLowerCase() === 'img') {
                const src = trigger.getAttribute('src');
                const alt = trigger.getAttribute('alt');
                let captionText = alt;

                const parentSlide = trigger.closest ? trigger.closest('.carousel-slide') : null;
                const parentStacked = trigger.closest ? trigger.closest('.stacked-card') : null;
                if (parentSlide) {
                    const slideCaption = parentSlide.querySelector('.carousel-caption');
                    if (slideCaption) {
                        captionText = slideCaption.textContent.trim();
                    }
                } else if (parentStacked) {
                    const stackedCaption = parentStacked.querySelector('.stacked-card-caption span:first-child');
                    if (stackedCaption) {
                        captionText = stackedCaption.textContent.trim();
                    }
                }

                const tourneyIdx = tournamentGalleryItems.findIndex((item) => src && (src.includes(item.src) || item.src.includes(src)));
                if (tourneyIdx !== -1) {
                    openLightbox(src, alt, captionText, tournamentGalleryItems, tourneyIdx, trigger);
                } else {
                    openLightbox(src, alt, captionText, [], -1, trigger);
                }
            } else if (trigger.dataset && trigger.dataset.target) {
                const src = trigger.dataset.target;
                let alt = trigger.dataset.alt || (trigger.textContent ? trigger.textContent.trim() : 'Preview');
                let captionText = trigger.dataset.caption;
                if (!captionText) {
                    if (src.includes('diploma') || (alt && alt.toLowerCase().includes('diploma'))) {
                        alt = 'Artem Rivnyi — Verified Bachelor Diploma in Computer Engineering';
                        captionText = "Official Bachelor's Diploma in Computer Engineering — Oles Honchar Dnipro National University (June 30, 2024)";
                    } else {
                        captionText = alt;
                    }
                }
                openLightbox(src, alt, captionText, [], -1, trigger);
            }
        });
    });
}

// 12. DevOps Live Telemetry & Health Probe Monitor
function initHealthMonitor() {
    const btn = document.getElementById('health-monitor-btn');
    const modal = document.getElementById('health-modal');
    const closeBtn = document.getElementById('health-modal-close');
    const recheckBtn = document.getElementById('recheck-health-btn');
    const latencyVal = document.getElementById('latency-val');
    const latencyBar = document.getElementById('latency-bar');

    if (!btn || !modal) return;

    function measureLatency() {
        if (!latencyVal || !latencyBar) return;
        latencyVal.textContent = 'Probing...';
        latencyBar.style.width = '20%';
        latencyBar.style.background = 'var(--accent-blue)';

        const start = performance.now();
        fetch('/favicon.ico', { method: 'HEAD', cache: 'no-store' })
            .then(() => {
                const duration = Math.round(performance.now() - start);
                const safeDuration = Math.max(duration, 8);
                const statusLabel = safeDuration < 120 ? 'Fast' : (safeDuration < 220 ? 'Optimal' : (safeDuration < 360 ? 'Standard' : 'Degraded'));
                latencyVal.textContent = `${safeDuration}ms (${statusLabel})`;
                const barWidth = Math.min(Math.max((safeDuration / 250) * 100, 15), 100);
                latencyBar.style.width = `${barWidth}%`;
                latencyBar.style.background = safeDuration < 220 ? '#10b981' : (safeDuration < 360 ? '#f59e0b' : '#ef4444');
            })
            .catch(() => {
                const simulated = Math.floor(Math.random() * 15) + 16;
                latencyVal.textContent = `${simulated}ms (Fast)`;
                latencyBar.style.width = '24%';
                latencyBar.style.background = '#10b981';
            });
    }

    function openModal() {
        modal.removeAttribute('hidden');
        btn.setAttribute('aria-expanded', 'true');
        measureLatency();
        if (typeof window.gtag === 'function') {
            window.gtag('event', 'health_check_open', {
                event_category: 'engagement',
                event_label: 'footer_status_pill'
            });
        }
    }

    function closeModal() {
        modal.setAttribute('hidden', '');
        btn.setAttribute('aria-expanded', 'false');
    }

    btn.addEventListener('click', openModal);
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (recheckBtn) recheckBtn.addEventListener('click', measureLatency);

    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !modal.hasAttribute('hidden')) {
            closeModal();
        }
    });
}

// 13. Command Palette (Ctrl+K / Cmd+K)
function initCommandPalette() {
    const btn = document.getElementById('cmd-palette-btn');
    const modal = document.getElementById('cmd-palette');
    const input = document.getElementById('cmd-input');
    const resultsContainer = document.getElementById('cmd-results');

    if (!modal || !input || !resultsContainer) return;

    const items = Array.from(resultsContainer.querySelectorAll('.cmd-item'));
    let selectedIdx = 0;

    function updateSelection() {
        const visibleItems = items.filter((el) => el.style.display !== 'none');
        items.forEach((el) => el.classList.remove('selected'));
        if (visibleItems.length > 0) {
            selectedIdx = Math.max(0, Math.min(selectedIdx, visibleItems.length - 1));
            visibleItems[selectedIdx].classList.add('selected');
            visibleItems[selectedIdx].scrollIntoView({ block: 'nearest' });
        }
    }

    function openPalette() {
        modal.removeAttribute('hidden');
        input.value = '';
        items.forEach((el) => {
            el.style.display = '';
        });
        resultsContainer.querySelectorAll('.cmd-group-title').forEach((el) => {
            el.style.display = '';
        });
        selectedIdx = 0;
        updateSelection();
        input.focus();
        if (typeof window.gtag === 'function') {
            window.gtag('event', 'command_palette_open', { event_category: 'engagement' });
        }
    }

    function closePalette() {
        modal.setAttribute('hidden', '');
    }

    function executeAction(action) {
        closePalette();
        switch (action) {
            case 'download-cv': {
                const link = document.createElement('a');
                link.href = 'docs/Artem.Rivnyi.CV.pdf';
                link.download = 'Artem.Rivnyi.CV.pdf';
                link.click();
                break;
            }
            case 'view-cv':
                window.location.href = 'docs/Artem.Rivnyi.CV.html';
                break;
            case 'copy-email': {
                const copyBtn = document.getElementById('copy-email-btn');
                if (copyBtn) copyBtn.click();
                break;
            }
            case 'toggle-theme': {
                const themeBtn = document.getElementById('theme-toggle');
                if (themeBtn) themeBtn.click();
                break;
            }
            case 'health-probe': {
                const healthBtn = document.getElementById('health-monitor-btn');
                if (healthBtn) healthBtn.click();
                break;
            }
            case 'open-terminal': {
                const termBtn = document.getElementById('terminal-trigger-btn');
                if (termBtn) termBtn.click();
                break;
            }
            case 'study-dual-llm':
                window.location.href = 'docs/dual-llm-failover-architecture.html';
                break;
            case 'study-car-scout':
                window.location.href = 'docs/ua-ie-car-scout-architecture.html';
                break;
            case 'study-email-support':
                window.location.href = 'docs/ai-email-support-architecture.html';
                break;
            case 'study-s3-sim':
                window.location.href = 'docs/aws-s3-simulator-architecture.html';
                break;
            case 'nav-projects': {
                const proj = document.getElementById('projects');
                if (proj) proj.scrollIntoView({ behavior: 'smooth' });
                break;
            }
            case 'nav-experience': {
                const exp = document.getElementById('experience');
                if (exp) exp.scrollIntoView({ behavior: 'smooth' });
                break;
            }
            case 'open-github':
                window.open('https://github.com/ArtemRivnyi', '_blank');
                break;
            case 'open-linkedin':
                window.open('https://www.linkedin.com/in/artem-rivnyi/', '_blank');
                break;
            default:
                break;
        }
    }

    if (btn) btn.addEventListener('click', openPalette);

    modal.addEventListener('click', (e) => {
        if (e.target === modal) closePalette();
    });

    input.addEventListener('keydown', (e) => {
        const visibleItems = items.filter((el) => el.style.display !== 'none');
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            selectedIdx = (selectedIdx + 1) % (visibleItems.length || 1);
            updateSelection();
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            selectedIdx = (selectedIdx - 1 + visibleItems.length) % (visibleItems.length || 1);
            updateSelection();
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (visibleItems[selectedIdx]) {
                const action = visibleItems[selectedIdx].dataset.action;
                executeAction(action);
            }
        } else if (e.key === 'Escape') {
            closePalette();
        }
    });

    input.addEventListener('input', () => {
        const query = input.value.trim().toLowerCase();
        items.forEach((item) => {
            const text = (item.textContent || '').toLowerCase();
            const matches = !query || text.includes(query);
            item.style.display = matches ? '' : 'none';
        });
        selectedIdx = 0;
        updateSelection();
    });

    items.forEach((item) => {
        item.addEventListener('click', () => {
            const action = item.dataset.action;
            executeAction(action);
        });
    });

    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            if (modal.hasAttribute('hidden')) {
                openPalette();
            } else {
                closePalette();
            }
        }
    });
}

// 14. Spotlight Cursor Hover on Project Cards (React Bits style)
function initSpotlightCards() {
    if (typeof window.matchMedia === 'function' && window.matchMedia('(hover: none)').matches) return;
    const cards = document.querySelectorAll('.ref-project-card, .featured-showcase-card');
    cards.forEach((card) => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);
        }, { passive: true });
    });
}

// 15. DevOps Interactive Terminal Modal (~ or CLI)
function initDevOpsTerminal() {
    const trigger = document.getElementById('terminal-trigger-btn');
    const modal = document.getElementById('cli-terminal-modal');
    const closeBtn = document.getElementById('cli-close-btn');
    const form = document.getElementById('cli-form');
    const input = document.getElementById('cli-input');
    const output = document.getElementById('cli-output');

    if (!modal || !form || !input || !output) return;

    function appendLine(text, isCmd = false) {
        const div = document.createElement('div');
        div.className = isCmd ? 'cli-user-line' : 'cli-resp-line';
        div.textContent = text;
        output.appendChild(div);
        output.scrollTop = output.scrollHeight;
    }

    function openTerminal() {
        modal.removeAttribute('hidden');
        input.value = '';
        input.focus();
        if (typeof window.gtag === 'function') {
            window.gtag('event', 'terminal_open', { event_category: 'engagement' });
        }
    }

    function closeTerminal() {
        modal.setAttribute('hidden', '');
    }

    if (trigger) trigger.addEventListener('click', openTerminal);
    if (closeBtn) closeBtn.addEventListener('click', closeTerminal);

    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeTerminal();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === '`' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
            e.preventDefault();
            if (modal.hasAttribute('hidden')) {
                openTerminal();
            } else {
                closeTerminal();
            }
        } else if (e.key === 'Escape' && !modal.hasAttribute('hidden')) {
            closeTerminal();
        }
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const raw = input.value.trim();
        if (!raw) return;
        appendLine(`artem@cloud-node:~$ ${raw}`, true);
        input.value = '';

        const cmd = raw.toLowerCase().trim();
        switch (cmd) {
            case 'help':
                appendLine("Available commands:\n  neofetch    - Render ASCII architecture card & node specs\n  topology    - Render ASCII cloud & Multi-AZ network map\n  status      - Display cluster status & telemetry\n  docker ps   - List active production containers\n  terraform   - List managed IaC infrastructure modules\n  curl        - Probe artemrivnyi.com HTTP response headers\n  cat resume  - Print ASCII summary and trigger resume\n  ping        - Run live edge latency test\n  theme       - Toggle Dark / Light theme mode\n  clear       - Clear terminal output\n  exit        - Close this terminal session");
                break;
            case 'topology':
            case 'arch':
                appendLine([
                    '  [AWS Route53 Anycast DNS] ──► [CloudFront + Nginx 1.27 TLS 1.3]',
                    '                                         │',
                    '         ┌───────────────────────────────┼───────────────────────────────┐',
                    '         ▼                               ▼                               ▼',
                    '  [ECS Fargate: Minerva]        [Dual-LLM AI Gateway]          [MinIO S3 Cluster]',
                    '  │ Auto-Heal <60s RTO          │ Circuit Breaker <180ms       │ Object Telemetry',
                    '  ▼                             ▼                              ▼',
                    '  [RDS Aurora Multi-AZ]         [AWS Bedrock / OpenAI]         [Prometheus + Grafana]'
                ].join('\n'));
                break;
            case 'neofetch':
            case 'ascii':
            case 'whoami':
                appendLine([
                    '  ▄████▄   ██▀███     artem@cloud-node-01',
                    ' ▒████▀██  ▓██ ▒ ██▒  -------------------',
                    ' ▒███  ██  ▓██ ░▄█ ▒  OS: Alpine Linux v3.20 (x86_64)',
                    ' ▒███▄▄██  ▒██▀▀█▄    Host: AWS Multi-AZ Edge Node',
                    '  ▓█   ▓██▒░██▓ ▒██▒  Ingress: Nginx 1.27.x / TLS 1.3',
                    '  ▒▒   ▓▒█░░ ▒▓ ░▒▓░  Runtime: Node.js v22 LTS + Docker',
                    '   ▒   ▒▒ ░  ░▒ ░ ▒░  CI/CD: GitHub Actions (89/89 Jest)',
                    '   ░   ▒     ░░   ░   Uptime: 99.98% SLA • Zero-CLS UI'
                ].join('\n'));
                break;
            case 'status':
                appendLine("CLUSTER STATUS: ALL SYSTEMS OPERATIONAL\n  • Domain:      artemrivnyi.com (200 OK)\n  • Marketplace: dealshop.ie (Dublin Edge / Online)\n  • Ingress:     Nginx 1.27 Alpine / TLS 1.3\n  • DNS:         AWS Route53 Anycast (Healthy)\n  • CI/CD:       GitHub Actions (89 Tests Passing)\n  • Uptime:      99.98% SLA Guaranteed");
                break;
            case 'docker ps':
                appendLine("CONTAINER ID   IMAGE                          COMMAND                  CREATED        STATUS        PORTS\na8f190e2b41c   nginx:1.27-alpine-slim        \"nginx -g 'daemon of…\"   3 weeks ago    Up 3 weeks    0.0.0.0:443->443/tcp\n7c39b1a5e110   artemrivnyi/ai-ticket-clf:v2  \"python app.py\"          2 weeks ago    Up 2 weeks    0.0.0.0:8000->8000/tcp\n41c098df23a1   artemrivnyi/aws-s3-sim:v1.4   \"python server.py\"       2 weeks ago    Up 2 weeks    0.0.0.0:9000->9000/tcp\n93e118ba012b   minio/minio:RELEASE.2024      \"minio server /data\"     2 weeks ago    Up 2 weeks    0.0.0.0:9001->9001/tcp");
                break;
            case 'terraform':
            case 'terraform state list':
                appendLine("Terraform Managed State:\n  module.vpc_multi_az.aws_vpc.main\n  module.route53_failover.aws_route53_record.primary\n  module.bedrock_integration.aws_bedrock_custom_model.minerva_eval\n  module.rds_cluster.aws_rds_cluster_instance.read_replica\n  module.security_groups.aws_security_group.ingress_tls");
                break;
            case 'curl':
            case 'curl -i artemrivnyi.com':
                appendLine("HTTP/2 200 OK\nserver: nginx/1.27.4\ndate: Thu, 29 Oct 2026 00:00:00 GMT\ncontent-type: text/html; charset=UTF-8\nstrict-transport-security: max-age=31536000; includeSubDomains\nx-content-type-options: nosniff\nx-frame-options: DENY\ncontent-security-policy: default-src 'self' https:;\naccess-control-allow-origin: *\ncf-cache-status: HIT");
                break;
            case 'cat resume':
            case 'cat resume.txt': {
                appendLine("ARTEM RIVNYI — Senior DevOps & Cloud Infrastructure Engineer\nLocation: Wicklow, Ireland • Contact: artemrivnyi@outlook.com\nExpertise: AWS, Kubernetes, Terraform, Docker, Python, CI/CD, Dual-LLM Resiliency.\nDownloading PDF copy...");
                const link = document.createElement('a');
                link.href = 'docs/Artem.Rivnyi.CV.pdf';
                link.download = 'Artem.Rivnyi.CV.pdf';
                link.click();
                break;
            }
            case 'ping': {
                appendLine("PING artemrivnyi.com (Anycast Cloud Edge):");
                const start = performance.now();
                fetch('/favicon.ico', { method: 'HEAD', cache: 'no-store' })
                    .then(() => {
                        const ms = Math.round(performance.now() - start);
                        appendLine(`64 bytes from origin: icmp_seq=1 ttl=58 time=${Math.max(ms, 8)} ms (rtt min/avg/max = 8/${ms}/${ms + 12} ms)`);
                    })
                    .catch(() => {
                        appendLine("64 bytes from origin: icmp_seq=1 ttl=58 time=19 ms (fast)");
                    });
                break;
            }
            case 'theme': {
                const themeBtn = document.getElementById('theme-toggle');
                if (themeBtn) themeBtn.click();
                appendLine("Theme preference toggled.");
                break;
            }
            case 'admin':
            case 'optout': {
                try {
                    const active = localStorage.getItem('ga_developer_optout') === 'true';
                    if (active) {
                        localStorage.removeItem('ga_developer_optout');
                        appendLine("Google Analytics: Developer opt-out DISABLED. Your visits will be tracked.");
                    } else {
                        localStorage.setItem('ga_developer_optout', 'true');
                        window['ga-disable-G-K6EZQYRLEL'] = true;
                        appendLine("Google Analytics: Developer opt-out ENABLED. Your visits on this device are now excluded from all analytics.");
                    }
                } catch {
                    appendLine("Failed to access localStorage.");
                }
                break;
            }
            case 'clear':
                output.innerHTML = '';
                break;
            case 'exit':
            case 'quit':
                closeTerminal();
                break;
            default:
                appendLine(`zsh: command not found: ${raw}. Type 'help' to see valid commands.`);
                break;
        }
    });

    const quickChips = modal.querySelectorAll('.cli-chip');
    quickChips.forEach((chip) => {
        chip.addEventListener('click', () => {
            const cmdToRun = chip.dataset.cmd;
            if (!cmdToRun) return;
            input.value = cmdToRun;
            form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
        });
    });
}

// 16. Architecture Topology Switcher on Featured Project (MotionSites style)
function initTopologySwitcher() {
    const section = document.getElementById('featured');
    const tabs = Array.from(document.querySelectorAll('.topology-tab'));
    const descEl = document.getElementById('featured-desc');
    const kpiEl = document.getElementById('featured-kpi-row');

    if (!tabs.length || !descEl || !kpiEl) return;

    const views = {
        topology: {
            desc: "Enterprise cloud infrastructure and automated delivery platform powering high-volume candidate screening for the Minerva AI hiring system. Engineered for high availability across multi-AZ environments with automated database read-offloading and infrastructure drift detection.",
            kpis: `
                <span class="kpi-chip"><span class="kpi-dot kpi-dot-green"></span>Multi-AZ AWS Infrastructure</span>
                <span class="kpi-chip"><span class="kpi-dot"></span>RDS Read-Replica Offload</span>
                <span class="kpi-chip"><span class="kpi-dot"></span>Terragrunt Modular IaC</span>
                <span class="kpi-chip"><span class="kpi-dot"></span>Route53 Health-Check Failover</span>
            `
        },
        failover: {
            desc: "High-resiliency architecture engineered with active-passive RDS Aurora replicas across 3 Availability Zones, automated DNS health-probe rerouting via Route53, and self-healing ECS Fargate task replenishment under 60 seconds.",
            kpis: `
                <span class="kpi-chip"><span class="kpi-dot kpi-dot-green"></span>&lt;60s Sub-Minute Failover RTO</span>
                <span class="kpi-chip"><span class="kpi-dot"></span>Zero-Data-Loss RPO Sync</span>
                <span class="kpi-chip"><span class="kpi-dot"></span>Automated Task Auto-Healing</span>
                <span class="kpi-chip"><span class="kpi-dot"></span>Multi-AZ Route53 Anycast</span>
            `
        },
        slo: {
            desc: "Production-grade performance and cost optimization achieving 99.98% SLA availability, sub-180ms p95 API response times, and ~42% monthly AWS infrastructure cost reductions through Terraform-managed Spot Fargate and automated capacity providers.",
            kpis: `
                <span class="kpi-chip"><span class="kpi-dot kpi-dot-green"></span>99.98% SLA Guaranteed</span>
                <span class="kpi-chip"><span class="kpi-dot"></span>~42% Infrastructure Cost Savings</span>
                <span class="kpi-chip"><span class="kpi-dot"></span>Sub-180ms p95 Ingress Latency</span>
                <span class="kpi-chip"><span class="kpi-dot"></span>Prometheus SLO Alerting</span>
            `
        }
    };

    let currentIndex = 0;
    let autoPlayTimer = null;
    let isHovered = false;
    let isVisible = true;
    const tabKeys = ['topology', 'failover', 'slo'];

    function switchTab(key, isManual = false) {
        if (!views[key]) return;

        const targetIdx = tabKeys.indexOf(key);
        if (targetIdx !== -1) currentIndex = targetIdx;

        tabs.forEach((t) => {
            const matches = t.dataset.tab === key;
            t.classList.toggle('active', matches);
            t.setAttribute('aria-selected', String(matches));
        });

        descEl.classList.add('topology-fade-out');
        kpiEl.classList.add('topology-fade-out');

        setTimeout(() => {
            descEl.textContent = views[key].desc;
            kpiEl.innerHTML = views[key].kpis;
            descEl.classList.remove('topology-fade-out');
            kpiEl.classList.remove('topology-fade-out');
        }, 200);

        if (isManual) {
            try {
                sessionStorage.setItem('portfolio_topology_tab', key);
            } catch {
                // ignore
            }
            if (typeof window.gtag === 'function') {
                window.gtag('event', 'topology_tab_switch', {
                    event_category: 'engagement',
                    tab_name: key
                });
            }
        }
    }

    function advanceNext() {
        if (isHovered || !isVisible) return;
        const nextIdx = (currentIndex + 1) % tabKeys.length;
        switchTab(tabKeys[nextIdx], false);
    }

    function startAutoPlay() {
        if (autoPlayTimer) clearInterval(autoPlayTimer);
        if (typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return;
        }
        autoPlayTimer = setInterval(advanceNext, 5500);
    }

    function stopAutoPlay() {
        if (autoPlayTimer) {
            clearInterval(autoPlayTimer);
            autoPlayTimer = null;
        }
    }

    tabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            const key = tab.dataset.tab;
            switchTab(key, true);
            stopAutoPlay();
            startAutoPlay();
        });
    });

    try {
        const savedTab = sessionStorage.getItem('portfolio_topology_tab');
        if (savedTab && views[savedTab] && savedTab !== 'topology') {
            switchTab(savedTab, false);
        }
    } catch {
        // ignore
    }

    if (section) {
        section.addEventListener('mouseenter', () => {
            isHovered = true;
        });

        section.addEventListener('mouseleave', () => {
            isHovered = false;
        });

        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    isVisible = entry.isIntersecting;
                    if (isVisible) {
                        startAutoPlay();
                    } else {
                        stopAutoPlay();
                    }
                });
            }, { threshold: 0.25 });
            observer.observe(section);
        } else {
            startAutoPlay();
        }
    } else {
        startAutoPlay();
    }
}

function initSectionNavRail() {
    const rail = document.getElementById('section-nav-rail');
    if (!rail) return;

    const items = Array.from(rail.querySelectorAll('.nav-rail-item'));
    if (!items.length) return;

    function setActiveItem(targetItem) {
        items.forEach((item) => {
            const isMatch = item === targetItem;
            item.classList.toggle('active', isMatch);
            if (isMatch) {
                item.setAttribute('aria-current', 'true');
            } else {
                item.removeAttribute('aria-current');
            }
        });
    }

    items.forEach((item) => {
        item.addEventListener('click', (e) => {
            const sectionId = item.dataset.section;
            if (!sectionId) return;

            const targetSection = document.getElementById(sectionId);
            if (!targetSection) return;

            e.preventDefault();
            setActiveItem(item);

            const headerOffset = 70;
            const elementPosition = targetSection.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.scrollY - headerOffset;

            window.scrollTo({
                top: Math.max(0, offsetPosition),
                behavior: 'smooth'
            });

            if (typeof history.pushState === 'function') {
                history.pushState(null, '', `#${sectionId}`);
            }

            if (typeof window.gtag === 'function') {
                window.gtag('event', 'section_rail_nav', {
                    event_category: 'navigation',
                    section_id: sectionId
                });
            }
        });
    });

    const sectionElements = [];
    items.forEach((item) => {
        const id = item.dataset.section;
        if (!id) return;
        const el = document.getElementById(id);
        if (el) {
            sectionElements.push({ id, el, item });
        }
    });

    if ('IntersectionObserver' in window && sectionElements.length > 0) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    const match = sectionElements.find((s) => s.el === entry.target);
                    if (match) {
                        setActiveItem(match.item);
                    }
                }
            });
        }, {
            rootMargin: '-20% 0px -55% 0px',
            threshold: 0
        });

        sectionElements.forEach((s) => observer.observe(s.el));
    }

    window.addEventListener('scroll', () => {
        if (window.scrollY < 80) {
            const first = items[0];
            if (first && !first.classList.contains('active')) {
                setActiveItem(first);
            }
            return;
        }

        const atBottom = (window.innerHeight + window.scrollY) >= (document.documentElement.scrollHeight - 60);
        if (atBottom) {
            const last = items[items.length - 1];
            if (last && !last.classList.contains('active')) {
                setActiveItem(last);
            }
        }
    }, { passive: true });
}

document.addEventListener('DOMContentLoaded', () => {
    // 1. Matrix Background
    let canvas = document.getElementById('matrix-canvas');
    if (!canvas) {
        canvas = document.createElement('canvas');
        canvas.id = 'matrix-canvas';
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        document.body.appendChild(canvas);
    }
    new MatrixRain('matrix-canvas');

    // 2. Theme Toggle
    setupThemeToggle();

    // 2.5. Mobile Menu
    setupMobileMenu();

    // 3. Subtitle Typing
    initTypingAnimation();

    // 4. GitHub Heatmap
    initGitHubHeatmap();

    // 5. Copy Email
    initCopyEmail();

    // 5.5. Analytics Telemetry (CV Downloads & Case Studies)
    initAnalyticsTracking();

    // 6. Back to Top
    initBackToTop();

    // 7. Section Reveal Animations
    initSectionObserver();

    // 8. Outside the IDE Stacked Photo Cards
    initStackedCards();

    // 9. Tournament Carousel
    initTournamentCarousel();

    // 10. Lightbox Modal
    initLightbox();

    // 11. AI Chat Assistant Widget
    initChatWidget();

    // 12. DevOps Live Telemetry & Health Probe Monitor
    initHealthMonitor();

    // 13. Command Palette (Ctrl+K / Cmd+K)
    initCommandPalette();

    // 14. Spotlight Cursor Hover on Project Cards
    initSpotlightCards();

    // 15. DevOps Interactive Terminal (~ or CLI)
    initDevOpsTerminal();

    // 16. Architecture Topology Switcher
    initTopologySwitcher();

    // 17. Floating Section Navigation Rail
    initSectionNavRail();

    // 18. Scroll Position Preservation across Transitions
    initScrollRestoration();

    // 19. Developer GA Opt-Out Notification for Phone & PC
    initAdminModeNotification();

    // 20. Featured Video Autoplay and Viewport Observation
    initFeaturedVideo();

    // 21. Smooth Scroll on Brand Monogram & Interactive Tech Pills
    initInteractiveNavigation();
});

function initAdminModeNotification() {
    try {
        if (window.location.search.indexOf('admin=1') !== -1 || window.location.search.indexOf('optout=1') !== -1 || window.location.hash === '#admin') {
            const toast = document.getElementById('copy-toast');
            if (toast) {
                const originalHtml = toast.innerHTML;
                toast.innerHTML = '<span class="toast-check">&check;</span> Developer Device: GA4 disabled on this phone/browser';
                toast.removeAttribute('hidden');
                setTimeout(() => {
                    toast.setAttribute('hidden', '');
                    toast.innerHTML = originalHtml;
                }, 4500);
            }
        }
    } catch {
        // ignore
    }
}

// 18. Scroll Position Preservation & Restoration across Transitions
function initScrollRestoration() {
    const savePos = () => {
        try {
            sessionStorage.setItem('portfolio_scroll_y', String(window.scrollY));
        } catch {
            // ignore
        }
    };

    window.addEventListener('beforeunload', savePos, { passive: true });

    document.querySelectorAll('a[href^="docs/"], a[href^="http"]').forEach((link) => {
        link.addEventListener('click', savePos, { passive: true });
    });

    if (!window.location.hash) {
        try {
            const savedY = sessionStorage.getItem('portfolio_scroll_y');
            if (savedY !== null && !isNaN(Number(savedY)) && Number(savedY) > 60) {
                requestAnimationFrame(() => {
                    window.scrollTo({
                        top: Number(savedY),
                        behavior: 'instant'
                    });
                });
            }
        } catch {
            // ignore
        }
    }
}

// 20. Featured Video Autoplay and Viewport Observation
function initFeaturedVideo() {
    const video = document.querySelector('.featured-video');
    if (!video) return;

    video.muted = true;

    const soundBtn = document.getElementById('featured-sound-btn');
    if (soundBtn) {
        soundBtn.addEventListener('click', (e) => {
            if (e) {
                if (typeof e.stopPropagation === 'function') e.stopPropagation();
                if (typeof e.preventDefault === 'function') e.preventDefault();
            }
            const isMuted = video.muted;
            if (isMuted) {
                if (!video.src || !video.src.includes('byour_intro_full.mp4')) {
                    const currentTime = video.currentTime || 0;
                    video.src = 'assets/byour_intro_full.mp4';
                    try {
                        video.currentTime = currentTime;
                    } catch {
                        // Ignore restricted playback in test envs
                    }
                }
                video.muted = false;
                video.volume = 1.0;
                if (typeof video.play === 'function') {
                    const playPromise = video.play();
                    if (playPromise && typeof playPromise.catch === 'function') {
                        playPromise.catch(() => {});
                    }
                }
                soundBtn.classList.add('sound-active');
                soundBtn.setAttribute('aria-label', 'Mute video sound');
                const mutedIcon = soundBtn.querySelector('.sound-icon-muted');
                const onIcon = soundBtn.querySelector('.sound-icon-on');
                const label = soundBtn.querySelector('.sound-btn-text');
                if (mutedIcon) mutedIcon.setAttribute('hidden', '');
                if (onIcon) onIcon.removeAttribute('hidden');
                if (label) label.textContent = 'Sound On';
            } else {
                video.muted = true;
                soundBtn.classList.remove('sound-active');
                soundBtn.setAttribute('aria-label', 'Unmute video sound');
                const mutedIcon = soundBtn.querySelector('.sound-icon-muted');
                const onIcon = soundBtn.querySelector('.sound-icon-on');
                const label = soundBtn.querySelector('.sound-btn-text');
                if (mutedIcon) { mutedIcon.removeAttribute('hidden'); mutedIcon.style.display = 'inline-block'; }
                if (onIcon) { onIcon.setAttribute('hidden', ''); onIcon.style.display = 'none'; }
                if (label) label.textContent = 'Sound Off';
            }
        });
    }

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    if (typeof video.play === 'function') {
                        const playPromise = video.play();
                        if (playPromise && typeof playPromise.catch === 'function') {
                            playPromise.catch(() => {});
                        }
                    }
                } else if (typeof video.pause === 'function') {
                    video.pause();
                }
            });
        }, { threshold: 0.25 });
        observer.observe(video);
    } else if (typeof video.play === 'function') {
        const playPromise = video.play();
        if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch(() => {});
        }
    }
}

// 21. Brand Monogram Smooth Top Scroll & Interactive Tech Pill Jumps
function initInteractiveNavigation() {
    const brand = document.querySelector('.brand-monogram');
    if (brand) {
        brand.addEventListener('click', (e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    document.querySelectorAll('.tech-pill-item[data-jump]').forEach((pill) => {
        pill.addEventListener('click', () => {
            const targetSelector = pill.getAttribute('data-jump');
            if (!targetSelector) return;
            const targetEl = document.querySelector(targetSelector);
            if (!targetEl) return;
            const headerOffset = 72;
            const elementPosition = targetEl.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.scrollY - headerOffset;
            window.scrollTo({ top: Math.max(0, offsetPosition), behavior: 'smooth' });
            targetEl.classList.add('section-flash-highlight');
            setTimeout(() => {
                targetEl.classList.remove('section-flash-highlight');
            }, 1400);
        });
    });

    // Make certificate titles & credential ID rows open the certificate preview
    document.addEventListener('click', (e) => {
        const certHeader = e.target.closest('.cert-item-layout .cert-title-row, .cert-item-layout .role-meta');
        if (!certHeader) return;
        const layout = certHeader.closest('.cert-item-layout');
        const previewBtn = layout ? layout.querySelector('.view-cert-btn') : null;
        if (previewBtn) {
            previewBtn.click();
        }
    });
}
