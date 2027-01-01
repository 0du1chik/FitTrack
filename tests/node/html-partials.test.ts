import { describe, expect, it } from 'vitest';
import { includePartials, markCurrentPage } from '../../html-partials.js';

describe('html-partials', () => {
  it('marks only the link matching the current page', () => {
    const html = `
      <nav>
        <a href="index.html">Каталог</a>
        <a href="about.html">Про проєкт</a>
      </nav>
    `;
    const result = markCurrentPage(html, 'about.html');
    expect(result).toContain('<a href="about.html" aria-current="page">');
    expect(result).not.toContain('<a href="index.html" aria-current="page">');
  });

  it('replaces include directives and marks current page', () => {
    const partials: Record<string, string> = {
      'site-header.html':
        '<header><a href="index.html">Каталог</a><a href="about.html">Про проєкт</a></header>',
    };

    const load = (name: string): string => {
      const content = partials[name];
      if (content === undefined) {
        throw new Error(`ENOENT: ${name}`);
      }
      return content;
    };

    const page = '<body><!-- include: site-header.html --></body>';
    const result = includePartials(page, 'index.html', load);
    expect(result).toContain('<a href="index.html" aria-current="page">');
    expect(result).not.toContain('<!-- include:');
  });

  it('leaves page without directives unchanged', () => {
    const page = '<main><p>Привіт</p></main>';
    const result = includePartials(page, 'index.html', () => {
      throw new Error('Should not be called');
    });
    expect(result).toBe(page);
  });

  it('throws when referenced partial is missing', () => {
    const page = '<!-- include: missing.html -->';
    expect(() =>
      includePartials(page, 'index.html', () => {
        throw new Error('ENOENT: missing.html');
      }),
    ).toThrow(/missing\.html/);
  });

  it.each(['../secret.html', 'sub/header.html', '/etc/passwd'])(
    'does not include unsafe partial path %s',
    (badName) => {
      const page = `<!-- include: ${badName} -->`;
      const result = includePartials(page, 'index.html', () => 'INJECTED');
      expect(result).toBe(page);
    },
  );
});
