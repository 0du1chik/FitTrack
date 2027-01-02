import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { buildPolicy, hashInlineScripts } from '../../csp-plugin.js';

describe('csp-plugin', () => {
  it('hashes inline script content with sha256 base64', () => {
    const scriptBody = 'console.log("theme");';
    const expectedDigest = createHash('sha256')
      .update(scriptBody)
      .digest('base64');
    const html = `<!doctype html><html><head><script>${scriptBody}</script></head></html>`;

    expect(hashInlineScripts(html)).toEqual([`'sha256-${expectedDigest}'`]);
  });

  it('returns empty array when page has no inline scripts', () => {
    const html =
      '<!doctype html><html><head><script type="module" src="/src/main.ts"></script></head></html>';

    expect(hashInlineScripts(html)).toEqual([]);
  });

  it('builds policy with all required directives and without unsafe-inline or unsafe-eval', () => {
    const hash = "'sha256-abc123'";
    const apiOrigin = 'http://localhost:3000';
    const policy = buildPolicy([hash], apiOrigin);

    expect(policy).toContain("default-src 'self'");
    expect(policy).toContain(`script-src 'self' ${hash}`);
    expect(policy).toContain("style-src 'self'");
    expect(policy).toContain("img-src 'self' data:");
    expect(policy).toContain("media-src 'self'");
    expect(policy).toContain("font-src 'self'");
    expect(policy).toContain(`connect-src 'self' ${apiOrigin}`);
    expect(policy).toContain("object-src 'none'");
    expect(policy).toContain("base-uri 'self'");
    expect(policy).toContain("form-action 'self'");
    expect(policy).not.toContain("'unsafe-inline'");
    expect(policy).not.toContain("'unsafe-eval'");
  });
});
