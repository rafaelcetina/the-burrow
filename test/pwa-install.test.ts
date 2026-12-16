/**
 * Kitchen-wall PWA installability: manifest, icons, and the minimal service
 * worker Chrome on Android needs for "Install app" (not only "Add shortcut").
 */
import { describe, expect, test } from 'bun:test';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { staticFile } from '../server/app.ts';

const ROOT = join(import.meta.dir, '..');
const PUBLIC = join(ROOT, 'client/public');
const INDEX = join(ROOT, 'client/index.html');

const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

describe('PWA install assets', () => {
  test('index.html links the web manifest and registers the service worker', () => {
    const html = readFileSync(INDEX, 'utf8');
    expect(html).toContain('rel="manifest"');
    expect(html).toContain('href="/manifest.webmanifest"');
    expect(html).toContain("navigator.serviceWorker.register('/sw.js')");
    expect(html).toContain('name="theme-color" content="#0d3b39"');
  });

  test('manifest names The Burrow, opens /panel fullscreen-capable, and lists 192/512/maskable icons', () => {
    const raw = readFileSync(join(PUBLIC, 'manifest.webmanifest'), 'utf8');
    const manifest = JSON.parse(raw) as {
      name: string;
      short_name: string;
      start_url: string;
      scope: string;
      display: string;
      display_override?: string[];
      orientation?: string;
      theme_color: string;
      background_color: string;
      icons: { src: string; sizes: string; type: string; purpose?: string }[];
    };

    expect(manifest.name).toBe('The Burrow');
    expect(manifest.short_name.length).toBeGreaterThan(0);
    expect(manifest.short_name.length).toBeLessThanOrEqual(12);
    expect(manifest.start_url).toBe('/panel');
    expect(manifest.scope).toBe('/');
    expect(manifest.display).toBe('standalone');
    expect(manifest.display_override).toEqual(['fullscreen', 'standalone']);
    expect(manifest.orientation).toBe('landscape');
    expect(manifest.theme_color).toBe('#0d3b39');
    expect(manifest.background_color).toBe('#0d3b39');

    const bySize = Object.fromEntries(manifest.icons.map((i) => [i.sizes + ':' + (i.purpose ?? 'any'), i]));
    expect(bySize['192x192:any']?.src).toBe('/icons/icon-192.png');
    expect(bySize['512x512:any']?.src).toBe('/icons/icon-512.png');
    expect(bySize['512x512:maskable']?.src).toBe('/icons/icon-maskable-512.png');
    for (const icon of manifest.icons) {
      expect(icon.type).toBe('image/png');
      const file = join(PUBLIC, icon.src.replace(/^\//, ''));
      const bytes = readFileSync(file);
      expect(bytes.subarray(0, 8).equals(PNG_SIG)).toBe(true);
    }
  });

  test('service worker has a fetch handler, is network-only, and never caches /api/*', () => {
    const sw = readFileSync(join(PUBLIC, 'sw.js'), 'utf8');
    expect(sw).toMatch(/addEventListener\(\s*['"]fetch['"]/);
    expect(sw).toContain("pathname.startsWith('/api/')");
    expect(sw).toContain('respondWith(fetch(event.request))');
    expect(sw).not.toMatch(/caches\.(open|put|match)/);
  });
});

describe('PWA static serving', () => {
  test('Bun staticFile serves the manifest and icons with the right content types', () => {
    const root = mkdtempSync(join(tmpdir(), 'burrow-pwa-'));
    writeFileSync(
      join(root, 'index.html'),
      '<!doctype html><html data-theme="base"><head></head><body></body></html>\n',
    );
    writeFileSync(join(root, 'manifest.webmanifest'), readFileSync(join(PUBLIC, 'manifest.webmanifest')));
    writeFileSync(join(root, 'sw.js'), readFileSync(join(PUBLIC, 'sw.js')));
    mkdirSync(join(root, 'icons'));
    for (const name of ['icon-192.png', 'icon-512.png', 'icon-maskable-512.png']) {
      writeFileSync(join(root, 'icons', name), readFileSync(join(PUBLIC, 'icons', name)));
    }

    const manifest = staticFile('/manifest.webmanifest', root);
    expect(manifest.status).toBe(200);
    expect(manifest.headers.get('content-type')).toBe('application/manifest+json');

    const icon = staticFile('/icons/icon-192.png', root);
    expect(icon.status).toBe(200);
    expect(icon.headers.get('content-type')).toBe('image/png');

    const sw = staticFile('/sw.js', root);
    expect(sw.status).toBe(200);
    expect(sw.headers.get('content-type')).toBe('text/javascript; charset=utf-8');
  });
});
