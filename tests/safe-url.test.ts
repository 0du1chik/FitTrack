import { describe, expect, it } from 'vitest';
import { toSafeUrl } from '../src/safe-url.js';

const BASE = 'https://0du1chik.github.io/FitTrack/';

describe('toSafeUrl', () => {
  it.each([
    'javascript:alert(1)',
    'JavaScript:alert(1)',
    ' javascript:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    'vbscript:msgbox(1)',
    'http://[invalid',
  ])('rejects unsafe or invalid URL: %s', (badUrl) => {
    expect(toSafeUrl(badUrl, BASE)).toBeNull();
  });

  it.each([
    ['https://example.com/page', 'https://example.com/page'],
    ['http://localhost:3000/api', 'http://localhost:3000/api'],
    [
      'details.html?id=ex-1',
      'https://0du1chik.github.io/FitTrack/details.html?id=ex-1',
    ],
  ])('accepts safe URL: %s', (input, expected) => {
    expect(toSafeUrl(input, BASE)).toBe(expected);
  });
});
