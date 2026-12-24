// Loads Google Analytics and Microsoft Clarity only after the visitor accepts.
(function () {
    'use strict';

    const GA_ID = 'G-K6EZQYRLEL';
    const CLARITY_ID = 'z1zxtyqzmu';
    const KEY = 'analytics_consent';
    const BASE = new URL('../', document.currentScript.src).href;
    const { clarity: useClarity, event: pageEvent, label: pageLabel } = document.currentScript.dataset;
    let loaded = false;

    function read(key) {
        try {
            return localStorage.getItem(key);
        } catch {
            return null;
        }
    }

    function write(key, value) {
        try {
            localStorage.setItem(key, value);
        } catch {
            // Storage is blocked, so the choice lasts for this page only.
        }
    }

    function addScript(src) {
        const script = document.createElement('script');
        script.async = true;
        script.src = src;
        document.head.appendChild(script);
    }

    function campaign() {
        if (window.location.search.includes('utm_source')) return {};
        const ua = navigator.userAgent || '';
        const ref = document.referrer || '';
        const from = (app, hosts) => ua.includes(app) || hosts.some((host) => ref.includes(host));
        if (from('Instagram', ['instagram.com', 'com.instagram.android'])) return { campaign_source: 'instagram', campaign_medium: 'social' };
        if (from('LinkedInApp', ['linkedin.com', 'lnkd.in', 'com.linkedin.android'])) return { campaign_source: 'linkedin', campaign_medium: 'social' };
        if (from('Telegram', ['//t.me', 'telegram.org', 'org.telegram.messenger'])) return { campaign_source: 'telegram', campaign_medium: 'messenger' };
        return {};
    }

    function loadAnalytics() {
        if (loaded || read('ga_developer_optout') === 'true') return;
        loaded = true;
        window.dataLayer = window.dataLayer || [];
        window.gtag = function () {
            window.dataLayer.push(arguments);
        };
        window.gtag('js', new Date());
        window.gtag('config', GA_ID, campaign());
        if (pageEvent) window.gtag('event', pageEvent, { event_label: pageLabel, study_name: pageLabel });
        addScript(`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`);

        if (useClarity) {
            window.clarity = window.clarity || function () {
                (window.clarity.q = window.clarity.q || []).push(arguments);
            };
            window.clarity('consent');
            addScript(`https://www.clarity.ms/tag/${CLARITY_ID}`);
        }
    }

    function clearCookies() {
        document.cookie.split(';').forEach((pair) => {
            const name = pair.split('=')[0].trim();
            if (!/^(_ga|_cl)/.test(name)) return;
            ['', `; domain=${window.location.hostname}`, `; domain=.${window.location.hostname}`].forEach((domain) => {
                document.cookie = `${name}=; Max-Age=0; path=/${domain}`;
            });
        });
    }

    function choose(value, banner) {
        write(KEY, value);
        banner.remove();
        if (value === 'granted') {
            loadAnalytics();
            return;
        }
        clearCookies();
        // Scripts that are already running can only be stopped by a reload.
        if (loaded) window.location.reload();
    }

    function showBanner() {
        if (document.getElementById('consent-banner')) return;
        const css = document.createElement('link');
        css.rel = 'stylesheet';
        css.href = `${BASE}assets/consent.css`;
        const banner = document.createElement('section');
        banner.id = 'consent-banner';
        banner.className = 'consent-banner';
        banner.setAttribute('aria-label', 'Analytics consent');

        const text = document.createElement('p');
        text.textContent = 'May I use Google Analytics and Microsoft Clarity to see how this site is used? ';
        const link = document.createElement('a');
        link.href = `${BASE}privacy.html`;
        link.textContent = 'Privacy';
        text.appendChild(link);

        const actions = document.createElement('div');
        [['Decline', 'denied'], ['Accept', 'granted']].forEach(([label, value]) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = label;
            button.addEventListener('click', () => choose(value, banner));
            actions.appendChild(button);
        });

        banner.append(text, actions);
        // Hidden until its styles arrive, otherwise the page jumps
        banner.hidden = true;
        const reveal = () => {
            banner.hidden = false;
        };
        css.addEventListener('load', reveal);
        css.addEventListener('error', reveal);
        document.head.appendChild(css);
        document.body.appendChild(banner);
    }

    function init() {
        const params = window.location.search;
        if (params.includes('admin=1') || params.includes('optout=1') || window.location.hash === '#admin') {
            write('ga_developer_optout', 'true');
        }
        document.querySelectorAll('[data-consent-open]').forEach((button) => {
            button.addEventListener('click', showBanner);
        });
        if (read('ga_developer_optout') === 'true') return;
        const choice = read(KEY);
        if (choice === 'granted') loadAnalytics();
        else if (choice !== 'denied') showBanner();
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
}());
