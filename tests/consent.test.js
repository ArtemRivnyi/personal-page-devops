import fs from 'node:fs';
import { beforeEach, describe, expect, test } from '@jest/globals';

const source = fs.readFileSync('assets/consent.js', 'utf8');

function run() {
  const script = document.createElement('script');
  script.src = 'http://localhost/assets/consent.js';
  Object.defineProperty(document, 'currentScript', { value: script, configurable: true });
  new Function(source)();
}

const trackers = () => document.querySelectorAll('script[src*="googletagmanager"], script[src*="clarity.ms"]');

describe('analytics consent', () => {
  beforeEach(() => {
    localStorage.clear();
    document.head.innerHTML = '';
    document.body.innerHTML = '';
  });

  test('asks first and loads nothing before a choice', () => {
    run();
    expect(document.getElementById('consent-banner')).not.toBeNull();
    expect(trackers()).toHaveLength(0);
  });

  test('declining loads nothing and is remembered', () => {
    run();
    document.querySelectorAll('#consent-banner button')[0].click();
    run();
    expect(document.getElementById('consent-banner')).toBeNull();
    expect(trackers()).toHaveLength(0);
  });

  test('accepting loads analytics', () => {
    run();
    document.querySelectorAll('#consent-banner button')[1].click();
    expect(trackers()).toHaveLength(1);
    expect(typeof window.gtag).toBe('function');
  });
});
