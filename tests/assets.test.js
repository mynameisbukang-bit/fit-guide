import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');

function readPngDimensions(filePath) {
  const buf = fs.readFileSync(filePath);
  assert.equal(buf.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', `${filePath} must be a PNG`);
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  return { width, height };
}

test('manifest.webmanifest defines Fit Guide standalone PWA metadata and icons', () => {
  const manifestPath = path.join(ROOT, 'manifest.webmanifest');
  assert.ok(fs.existsSync(manifestPath), 'manifest.webmanifest should exist');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  assert.equal(manifest.name, 'Fit Guide');
  assert.equal(manifest.short_name, 'Fit Guide');
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.background_color, '#0a0a0d');
  assert.equal(manifest.theme_color, '#0a0a0d');
  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 2);
  const sizes = manifest.icons.map((i) => i.sizes);
  assert.ok(sizes.includes('192x192'));
  assert.ok(sizes.includes('512x512'));
});

test('iOS and PWA app icon files exist with exact square dimensions', () => {
  const expected = [
    ['icons/icon-180.png', 180],
    ['icons/icon-192.png', 192],
    ['icons/icon-512.png', 512],
    ['icons/icon-1024.png', 1024],
  ];
  for (const [rel, size] of expected) {
    const full = path.join(ROOT, rel);
    assert.ok(fs.existsSync(full), `${rel} should exist`);
    const dims = readPngDimensions(full);
    assert.deepEqual(dims, { width: size, height: size }, `${rel} should be ${size}x${size}`);
  }
  const svgPath = path.join(ROOT, 'icons/favicon.svg');
  assert.ok(fs.existsSync(svgPath), 'icons/favicon.svg should exist');
  const svg = fs.readFileSync(svgPath, 'utf8');
  assert.ok(svg.includes('#0a0a0d') && svg.includes('#e2ff32'), 'favicon.svg must use brand palette');
});

test('iOS apple-touch-startup-image PNGs exist with exact dimensions and are linked in index.html', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const expected = [
    [1320, 2868],
    [1206, 2622],
    [1290, 2796],
    [1179, 2556],
    [1284, 2778],
    [1170, 2532],
    [1125, 2436],
    [828, 1792],
    [750, 1334],
  ];
  for (const [w, h] of expected) {
    const rel = `icons/splash/splash-${w}x${h}.png`;
    const full = path.join(ROOT, rel);
    assert.ok(fs.existsSync(full), `${rel} should exist`);
    const dims = readPngDimensions(full);
    assert.deepEqual(dims, { width: w, height: h }, `${rel} should be ${w}x${h}`);
    assert.ok(html.includes(rel), `index.html should link ${rel}`);
    assert.ok(sw.includes(rel), `sw.js should cache ${rel}`);
  }
});

test('index.html includes configurable launch splash animation and session skip guard', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.ok(html.includes('id="splash"'), 'index.html should include #splash overlay');
  assert.ok(html.includes('--splash-speed: 1.3'), 'index.html should configure --splash-speed: 1.3');
  assert.ok(html.includes('fitguide-splash-seen'), 'index.html should check sessionStorage before first paint');
  assert.ok(html.includes('@keyframes splashSpark'), 'index.html should define splashSpark keyframes');
  assert.ok(html.includes('@keyframes splashWipe'), 'index.html should define splashWipe keyframes');
  assert.ok(html.includes('@keyframes splashZoom'), 'index.html should define splashZoom keyframes');
  assert.ok(html.includes('@keyframes splashOut'), 'index.html should define splashOut keyframes');
});

