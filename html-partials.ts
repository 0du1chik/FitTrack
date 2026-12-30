import { readFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import type { Plugin } from 'vite';

const INCLUDE = /<!--\s*include:\s*([\w-]+\.html)\s*-->/g;

export function readPartial(directory: string, name: string): string {
  return readFileSync(resolve(directory, name), 'utf-8').trim();
}

export function markCurrentPage(html: string, page: string): string {
  return html.replaceAll(
    `href="${page}"`,
    `href="${page}" aria-current="page"`,
  );
}

export function includePartials(
  html: string,
  page: string,
  load: (name: string) => string,
): string {
  const withPartials = html.replace(INCLUDE, (_directive, name: string) =>
    load(name),
  );
  return markCurrentPage(withPartials, page);
}

export function htmlPartials(directory: string): Plugin {
  return {
    name: 'html-partials',
    transformIndexHtml: {
      order: 'pre',
      handler(html, context) {
        const page = basename(context.filename);
        return includePartials(html, page, (name) =>
          readPartial(directory, name),
        );
      },
    },
    configureServer(server) {
      server.watcher.add(directory);
      server.watcher.on('change', (file) => {
        if (file.startsWith(directory)) {
          server.hot.send({ type: 'full-reload' });
        }
      });
    },
  };
}
