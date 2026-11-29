#!/usr/bin/env node
// Scans a built site for what a machine can catch. No dependencies.
//   node check.mjs <folder or file> [--json]
// FIX notes break the Floor or will misbehave, and exit with code 1. TASTE notes are for judging: some will be right for this client.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join, relative } from "node:path";

const args = process.argv.slice(2), json = args.includes("--json");
const target = args.find(a => !a.startsWith("--"));
if (!target) { console.error("usage: node check.mjs <folder or file> [--json]"); process.exit(2); }

const SKIP = new Set(["node_modules", ".git", ".claude", "vendor", "design", "tools", "assets", ".astro", ".svelte-kit", ".next"]);
const EXT = new Set([".html", ".htm", ".php", ".css", ".scss", ".js", ".mjs", ".ts", ".jsx", ".tsx", ".vue", ".svelte", ".astro"]);
const files = [];
(function walk(p) {
  const s = statSync(p);
  if (s.isFile()) { if (EXT.has(extname(p)) && !/\.min\.|\.bundle\.|-[A-Za-z0-9_-]{8}\.(js|css)$/.test(p)) files.push(p); return; }
  for (const f of readdirSync(p)) if (!SKIP.has(f)) walk(join(p, f));
})(target);
// a built copy in dist/ repeats the source, so only read it when there's nothing else
const src = files.filter(f => !/(^|\/)(dist|build|out)\//.test(f)), scan = src.length ? src : files;

const notes = [];
const note = (level, what, file, line, text) => notes.push({ level, what, file: relative(process.cwd(), file) || file, line, text: (text || "").trim().slice(0, 110) });
const isMarkup = f => /\.(html?|php|jsx|tsx|vue|svelte|astro)$/.test(f), isStyle = f => /\.(s?css)$/.test(f);

// hue of a colour, for spotting purple gradients and coloured glows
function rgbOf(c) {
  let m = c.match(/^#([0-9a-f]{3,8})$/i);
  if (m) { let h = m[1]; if (h.length <= 4) h = [...h].map(x => x + x).join(""); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); }
  m = c.match(/rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)/i);
  return m ? [+m[1], +m[2], +m[3]] : null;
}
function hsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const a = Math.max(r, g, b), i = Math.min(r, g, b), d = a - i, l = (a + i) / 2, s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  let h = 0;
  if (d) h = a === r ? ((g - b) / d) % 6 : a === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(h * 60 + 360) % 360, s, l];
}
const COLOR = /#[0-9a-f]{3,8}\b|rgba?\([^)]*\)/gi;
const huesIn = s => (s.match(COLOR) || []).map(rgbOf).filter(Boolean).map(hsl);

const DEFAULT_FONTS = /\b(Inter|Roboto|Poppins|Montserrat|Open Sans|Lato|DM Sans|Space Grotesk|Nunito|Raleway|Work Sans|Plus Jakarta Sans)\b/;
const OVERUSED_FONTS = /\b(Playfair Display|Cormorant Garamond|Fraunces|Instrument Serif|Bebas Neue|DM Serif Display)\b/;
const HYPE = /\b(seamless(ly)?|elevate[sd]?|unleash(es|ed)?|unlock(s|ed)?|supercharge[sd]?|empower(s|ed)?|world[- ]class|state[- ]of[- ]the[- ]art|cutting[- ]edge|game[- ]chang(er|ing)|revolutioni[sz]e|best[- ]in[- ]class|next[- ]level|tailored solutions?|your journey|unforgettable)\b/i;
const PLACEHOLDER = /lorem ipsum|\bjane doe\b|\bjohn doe\b|\bacme\b|example\.com|your (company|business) name|\bplaceholder text\b|\bTODO\b|\bXXX\b|555-\d{4}|\[your /i;
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
const families = new Set();
let anyAnimation = false, anyReduced = false, anyFocus = false, outlineOff = null, hasViewport = false, hasHtml = false, hasNoindex = false, htmlFile = null;

for (const f of scan) {
  let raw;
  try { raw = readFileSync(f, "utf8"); } catch { continue; }
  if (/<html[\s>]/i.test(raw)) { hasHtml = true; htmlFile = htmlFile || f; }
  if (/name=["']viewport["']/i.test(raw)) hasViewport = true;
  if (/noindex/i.test(raw)) hasNoindex = true;
  if (/@media[^{]*prefers-reduced-motion|matchMedia\([^)]*prefers-reduced-motion|motion-(safe|reduce):/.test(raw)) anyReduced = true;  // not a mention in a comment
  if (/:focus-visible|focus-visible:/.test(raw)) anyFocus = true;
  if (/transition\s*:|animation\s*:|@keyframes|gsap\.|ScrollTrigger|requestAnimationFrame|\.animate\(/.test(raw)) anyAnimation = true;

  raw.split("\n").forEach((line, idx) => {
    if (line.length > 2000) return;  // minified
    const n = idx + 1;
    if (PLACEHOLDER.test(line) && !/placeholder=|\/\/|^\s*\*/.test(line)) note("FIX", "Placeholder or sample content", f, n, line);
    if (/transition(-property)?\s*:\s*all\b|\btransition-all\b/.test(line)) note("FIX", "transition: all. Name the properties", f, n, line);
    if (/width\s*:\s*100vw/.test(line)) note("FIX", "100vw causes sideways scrolling", f, n, line);
    if (/outline\s*:\s*(none|0)\b/.test(line)) outlineOff = outlineOff || { f, n, line };
    if (/transition(-property)?\s*:[^;]*\b(width|height|top|left|margin|padding)\b/.test(line)) note("TASTE", "Animating layout stutters on phones. Use transform or opacity", f, n, line);

    if (/font-family|fontFamily|fonts\.googleapis|--font/.test(line)) {
      const fam = line.match(/font-family\s*:\s*["']?([^"',;]+)/);
      if (fam && !/var\(|inherit|initial|system-ui|sans-serif|serif|monospace/.test(fam[1])) families.add(fam[1].trim());
      if (DEFAULT_FONTS.test(line)) note("TASTE", `Default font (${line.match(DEFAULT_FONTS)[1]}). Use it only with a reason`, f, n, line);
      else if (OVERUSED_FONTS.test(line)) note("TASTE", `Overused font (${line.match(OVERUSED_FONTS)[1]}). Be sure it's the right one`, f, n, line);
    }
    if (/gradient\(/.test(line)) {
      const hs = huesIn(line).filter(h => h[1] > .25 && h[2] > .12 && h[2] < .9);
      if (hs.some(h => h[0] >= 245 && h[0] <= 320) && hs.some(h => (h[0] >= 190 && h[0] < 245) || h[0] > 320 || h[0] < 10)) note("TASTE", "Purple-blue or purple-pink gradient", f, n, line);
    }
    if (/background-clip\s*:\s*text|bg-clip-text/.test(line)) note("TASTE", "Gradient text", f, n, line);
    if (/(box-shadow|text-shadow|drop-shadow)[^;]*\b0(px)?\s+0(px)?\s+\d{2,}/.test(line)) {
      if (huesIn(line).some(h => h[1] > .4 && h[2] > .2 && h[2] < .85)) note("TASTE", "Coloured glow", f, n, line);
    }
    if (/backdrop-filter|backdrop-blur/.test(line)) note("TASTE", "Glass effect. Check it isn't decoration", f, n, line);
    if (/animate-(pulse|ping|bounce)\b/.test(line)) note("TASTE", "Looping animation. Is it actually live?", f, n, line);
    if (/hover:scale-|:hover[^{]*\{[^}]*scale\(/.test(line)) note("TASTE", "Hover scale. Is it on every card?", f, n, line);
    if (/\bh-screen\b|(min-)?height\s*:\s*100vh/.test(line)) note("TASTE", "100vh jumps on phones. Consider dvh or svh", f, n, line);
    if (/\b(indigo|violet)-(400|500|600|700)\b/.test(line)) note("TASTE", "Tailwind's default violet or indigo", f, n, line);

    if (isMarkup(f)) {
      const text = line.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ");
      if (HYPE.test(text)) note("TASTE", `Filler word ("${text.match(HYPE)[0]}")`, f, n, text);
      if (/<(h[1-3]|button|a)\b[^>]*>[^<]*!\s*</i.test(line)) note("TASTE", "Exclamation mark in a heading or button", f, n, line);
      if (/<(button|a)\b[^>]*>[^<]*(→|->)\s*</.test(line)) note("TASTE", "Arrow on a button or link", f, n, line);
      if (/[\p{L}\d] · [\p{L}\d]/u.test(text)) note("TASTE", "Text joined with middle dots", f, n, text);
      if (/<(h[1-6]|button|li|a|span)\b[^>]*>[^<]*/.test(line) && EMOJI.test(text) && !/[©®™→✓]/.test(text)) note("TASTE", "Emoji in the interface", f, n, text);
      if (/>\s*(Our Services|Why Choose Us|About Us|Our Story|Get Started|Learn More|Read More)\s*</i.test(line)) note("TASTE", "Stock wording. Could only this business say it?", f, n, line);
    }
  });

  // tracked capitals: uppercase with letter-spacing in one CSS rule at a small size
  if (isStyle(f) || /<style/.test(raw)) {
    for (const m of raw.matchAll(/([^{}]{1,120})\{([^{}]{0,700})\}/g)) {
      const b = m[2];
      if (/text-transform\s*:\s*uppercase/.test(b) && /letter-spacing\s*:\s*(0?\.\d+em|[1-9][\d.]*px|0?\.\d+rem)/.test(b)) {
        const size = b.match(/font-size\s*:\s*([\d.]+)(px|rem|em)/);
        const px = size ? +size[1] * (size[2] === "px" ? 1 : 16) : 12;
        if (px <= 16) note("TASTE", "Tiny tracked capitals", f, raw.slice(0, m.index).split("\n").length, m[1].trim());
      }
    }
  }
  if (/uppercase[^"']*tracking-|tracking-[^"']*uppercase/.test(raw)) note("TASTE", "Tiny tracked capitals (Tailwind)", f, 1, "uppercase with tracking");
}

const first = htmlFile || scan[0] || target;
if (hasHtml && !hasViewport) note("FIX", "No viewport meta tag, so phones get a zoomed-out page", first, 1, "");
if (anyAnimation && !anyReduced) note("FIX", "Has animation but never checks prefers-reduced-motion", first, 1, "");
if (outlineOff && !anyFocus) note("FIX", "Removes focus outlines with no :focus-visible style", outlineOff.f, outlineOff.n, outlineOff.line);
if (hasHtml && !hasNoindex) note("INFO", "No noindex tag. Add one while this is a preview", first, 1, "");
if (families.size > 3) note("TASTE", `${families.size} font families: ${[...families].slice(0, 6).join(", ")}`, first, 1, "");

if (json) console.log(JSON.stringify({ scanned: scan.length, notes }, null, 1));
else {
  const order = { FIX: 0, TASTE: 1, INFO: 2 };
  // repeats of one note collapse, so a real problem isn't buried
  const groups = new Map();
  for (const x of notes.sort((a, b) => order[a.level] - order[b.level])) {
    const k = x.level + x.what;
    if (!groups.has(k)) groups.set(k, { ...x, count: 0 });
    groups.get(k).count++;
  }
  console.log(`Scanned ${scan.length} file${scan.length === 1 ? "" : "s"}.`);
  if (!groups.size) console.log("Nothing found. Still check it with your eyes: this only sees the code.");
  for (const g of groups.values()) {
    console.log(`\n${g.level}  ${g.what}${g.count > 1 ? `  (${g.count} places)` : ""}\n      ${g.file}:${g.line}${g.text ? "  " + g.text : ""}`);
  }
  const fix = notes.filter(x => x.level === "FIX").length, taste = notes.filter(x => x.level === "TASTE").length;
  console.log(`\n${fix} to fix, ${taste} to judge. A scan can't see the page: render it and look.`);
}
process.exit(notes.some(x => x.level === "FIX") ? 1 : 0);
