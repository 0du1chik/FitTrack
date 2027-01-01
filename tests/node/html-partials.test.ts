import { describe, expect, it } from 'vitest';
import { includePartials, markCurrentPage } from '../../html-partials.js';

describe('html-partials', () => {
  it('marks the current page link with aria-current="page"', () => {
    const html =
      '<a class="main-nav__link" href="index.html">Каталог</a>' +
      '<a class="main-nav__link" href="about.html">Про проєкт</a>';

    const result = markCurrentPage(html, 'about.html');

    expect(result).toContain('href="about.html" aria-current="page"');
    expect(result).not.toContain('href="index.html" aria-current="page"');
  });

  it('replaces include directives and marks current page', () => {
    const template = '<body><!-- include: site-header.html --></body>';
    const partial = '<nav><a href="index.html">Головна</a></nav>';

    const result = includePartials(template, 'index.html', (name) =>
      name === 'site-header.html' ? partial : '',
    );

    expect(result).toBe(
      '<body><nav><a href="index.html" aria-current="page">Головна</a></nav></body>',
    );
  });
});
