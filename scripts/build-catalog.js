#!/usr/bin/env node
/* ------------------------------------------------------------------
   build-catalog.js
   Scans assets/img/ for image files and regenerates catalog.json
   automatically. Runs on every deploy, so any photo you drop into
   assets/img/ shows up on the site with zero manual editing.

   - Titles/categories you set in the Studio are PRESERVED (matched by
     filename). New, never-seen images get sensible auto values you can
     refine later in the Studio.
   - Remove a file from assets/img/ and it drops off the site.
------------------------------------------------------------------ */
const fs = require('fs');
const path = require('path');

const IMG_DIR = path.join(__dirname, '..', 'assets', 'img');
const OUT = path.join(IMG_DIR, 'catalog.json');
const EXT = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif']);
const CATS = ['football', 'lacrosse', 'baseball', 'portrait', 'edit'];

const titleFrom = (f) =>
  f.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

function guessCat(name) {
  const n = name.toLowerCase();
  if (/lacrosse|lax|faceoff|midfield|crosse|huddle/.test(n)) return 'lacrosse';
  if (/base|bat|pitch|diamond|dugout|jikki|inning/.test(n)) return 'baseball';
  if (/portrait|senior|walk|captain|grind|tunnel/.test(n)) return 'portrait';
  if (/edit|graphic|card|cover|hour|storm/.test(n)) return 'edit';
  return 'football';
}

// previous metadata (so Studio-set titles/tags survive a rebuild)
let prev = {};
try {
  const old = JSON.parse(fs.readFileSync(OUT, 'utf8'));
  if (Array.isArray(old)) old.forEach((it) => { if (it && it.src) prev[it.src] = it; });
} catch { /* no existing catalog yet */ }

const files = fs
  .readdirSync(IMG_DIR)
  .filter((f) => EXT.has(path.extname(f).toLowerCase()))
  .sort();

// No real photos yet → leave the demo catalog (branded placeholders) in place.
if (files.length === 0) {
  console.log('No images in assets/img/ yet — keeping existing demo catalog. Drop photos to go live.');
  process.exit(0);
}

const catalog = files.map((file) => {
  const src = `assets/img/${file}`;
  const p = prev[src] || {};
  const cat = CATS.includes(p.cat) ? p.cat : guessCat(file);
  return {
    src,
    cat,
    title: p.title || titleFrom(file),
    tag: p.tag || 'shotbynatz',
    h: Number.isFinite(p.h) ? p.h : 380,
  };
});

fs.writeFileSync(OUT, JSON.stringify(catalog, null, 2) + '\n');
console.log(`catalog.json rebuilt — ${catalog.length} photo(s) found in assets/img/`);
