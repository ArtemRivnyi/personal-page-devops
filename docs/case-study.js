// Synchronize theme state before render to avoid FOUC
(function syncInitialTheme() {
    try {
        const saved = localStorage.getItem('theme');
        const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        const isDark = saved ? saved === 'dark' : (prefersDark !== false);
        if (isDark) {
            document.documentElement.classList.add('dark-theme');
            if (document.body) document.body.classList.add('dark-theme');
        } else {
            document.documentElement.classList.add('light-theme');
            if (document.body) document.body.classList.add('light-theme');
        }
    } catch {
        // ignore
    }
})();

// Case Study Interactive Navigation, Smart Dock & Top Scroll Handling
document.addEventListener('DOMContentLoaded', () => {
    // 0. Theme Toggle Handler
    const initCaseStudyTheme = () => {
        const saved = localStorage.getItem('theme');
        const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        const isDark = saved ? saved === 'dark' : (prefersDark !== false);

        const moonSvg = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>';
        const sunSvg = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>';

        function setTheme(dark) {
            document.body.classList.toggle('dark-theme', dark);
            document.body.classList.toggle('light-theme', !dark);
            document.documentElement.classList.toggle('dark-theme', dark);
            document.documentElement.classList.toggle('light-theme', !dark);
            localStorage.setItem('theme', dark ? 'dark' : 'light');

            document.querySelectorAll('.cs-theme-toggle-btn').forEach((btn) => {
                btn.innerHTML = dark ? moonSvg : sunSvg;
                btn.setAttribute('aria-label', dark ? 'Switch to Light Theme' : 'Switch to Dark Theme');
                btn.setAttribute('title', dark ? 'Switch to Light Theme' : 'Switch to Dark Theme');
            });
        }

        setTheme(isDark);

        document.querySelectorAll('.cs-theme-toggle-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                const nextDark = !document.body.classList.contains('dark-theme');
                setTheme(nextDark);
                if (typeof window.gtag === 'function') {
                    window.gtag('event', 'theme_change', {
                        event_category: 'preference',
                        event_label: nextDark ? 'dark' : 'light'
                    });
                }
            });
        });
    };

    initCaseStudyTheme();

    // 1. Intelligent Back Navigation (guarantees direct return to Portfolio)
    const handleBackNavigation = (e) => {
        if (e && e.preventDefault) {
            e.preventDefault();
        }
        const referrer = document.referrer ? document.referrer.toLowerCase() : '';
        const currentHost = window.location.host.toLowerCase();
        // ONLY use history.back() if the direct previous page was the portfolio root (NOT another case study in /docs/)
        const isDirectFromPortfolioRoot = referrer.includes(currentHost) && !referrer.includes('/docs/');

        if (window.history.length > 1 && isDirectFromPortfolioRoot) {
            window.history.back();
        } else {
            window.location.href = '../index.html#case-study';
        }
    };

    document.querySelectorAll('.back-link, .bottom-back-link, .cs-back-trigger').forEach((btn) => {
        btn.addEventListener('click', handleBackNavigation);
    });

    // 2. Smooth Back to Top
    const handleScrollToTop = (e) => {
        if (e && e.preventDefault) {
            e.preventDefault();
        }
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };

    document.querySelectorAll('.back-to-top-text-btn, .cs-top-trigger').forEach((btn) => {
        btn.addEventListener('click', handleScrollToTop);
    });

    // 3. Floating Quick-Exit & Top Dock with Smart Footer Hiding
    let floatingDock = document.querySelector('.floating-case-dock');
    if (!floatingDock) {
        floatingDock = document.createElement('nav');
        floatingDock.className = 'floating-case-dock';
        floatingDock.setAttribute('aria-label', 'Floating quick navigation');
        floatingDock.innerHTML = `
            <button type="button" class="floating-case-btn floating-case-back" aria-label="Back to Portfolio" title="Back to Portfolio">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
                <span>Back</span>
            </button>
            <div class="floating-case-divider" aria-hidden="true"></div>
            <button type="button" class="floating-case-btn floating-case-top" aria-label="Scroll to top" title="Scroll to top">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="19" x2="12" y2="5"></line><polyline points="5 12 12 5 19 12"></polyline></svg>
                <span>Top</span>
            </button>
        `;
        document.body.appendChild(floatingDock);
    }

    const floatingBackBtn = floatingDock.querySelector('.floating-case-back');
    if (floatingBackBtn) {
        floatingBackBtn.addEventListener('click', handleBackNavigation);
    }

    const floatingTopBtn = floatingDock.querySelector('.floating-case-top');
    if (floatingTopBtn) {
        floatingTopBtn.addEventListener('click', handleScrollToTop);
    }

    const footerElement = document.querySelector('.case-study-footer-actions') || document.querySelector('.author-card');
    let isFooterVisible = false;

    const updateFloatingDock = () => {
        if (window.scrollY > 280 && !isFooterVisible) {
            floatingDock.classList.add('visible');
        } else {
            floatingDock.classList.remove('visible');
        }
    };

    if (footerElement && 'IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                isFooterVisible = entry.isIntersecting;
                updateFloatingDock();
            });
        }, { threshold: 0.1 });
        observer.observe(footerElement);
    }

    window.addEventListener('scroll', updateFloatingDock, { passive: true });
    updateFloatingDock();

    // 4. Ensure fresh case study articles always start from the top
    try {
        // Clear any old/stale case study scroll keys from previous sessions
        Object.keys(sessionStorage).forEach((key) => {
            if (key.startsWith('cs_scroll_')) {
                sessionStorage.removeItem(key);
            }
        });
    } catch {
        // ignore
    }

    if (!window.location.hash) {
        window.scrollTo(0, 0);
    }

    // 5. Code Window Interactive Clipboard Copy
    document.querySelectorAll('.code-copy-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
            const codeWindow = btn.closest('.code-window');
            if (!codeWindow) return;
            const codeEl = codeWindow.querySelector('pre code') || codeWindow.querySelector('pre');
            if (!codeEl) return;

            const textToCopy = codeEl.innerText || codeEl.textContent;
            try {
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    await navigator.clipboard.writeText(textToCopy);
                } else {
                    const textarea = document.createElement('textarea');
                    textarea.value = textToCopy;
                    textarea.style.position = 'fixed';
                    textarea.style.opacity = '0';
                    document.body.appendChild(textarea);
                    textarea.select();
                    document.execCommand('copy');
                    document.body.removeChild(textarea);
                }

                btn.classList.add('copied');
                const copyText = btn.querySelector('.copy-text');
                const origText = copyText ? copyText.textContent : 'Copy';
                if (copyText) copyText.textContent = 'Copied!';

                setTimeout(() => {
                    btn.classList.remove('copied');
                    if (copyText) copyText.textContent = origText;
                }, 2000);
            } catch {
                // Clipboard copy failed silently
            }
        });
    });
});
