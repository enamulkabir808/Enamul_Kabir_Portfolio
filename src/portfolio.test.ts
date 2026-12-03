import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const indexHtmlPath = path.resolve(process.cwd(), 'index.html');
const html = fs.readFileSync(indexHtmlPath, 'utf8');

test('1. Standalone single-file HTML structure & valid inline JavaScript', () => {
  assert.match(html, /^<!doctype html>/i);
  assert.doesNotMatch(html, /\/src\/main\.tsx/);

  const scriptMatches = Array.from(html.matchAll(/<script(?![^>]*src=)[^>]*>([\s\S]*?)<\/script>/gi));
  assert.ok(scriptMatches.length >= 1, 'Expected inline script block');
  for (const [, scriptBody] of scriptMatches) {
    assert.doesNotThrow(() => new Function(scriptBody), 'Inline JS should compile without syntax errors');
  }
});

test('2. Header has only About, Skills, Contact links, compact 34px header buttons, and Night watermark toggle at the end', () => {
  const navMatch = html.match(/<nav class="links" id="links"[^>]*>([\s\S]*?)<\/nav>/i);
  assert.ok(navMatch, 'Primary nav #links exists');
  const navContent = navMatch[1];

  assert.ok(navContent.includes('href="#about"'), 'Header includes About');
  assert.ok(navContent.includes('href="#skills"'), 'Header includes Skills');
  assert.ok(navContent.includes('href="#contact"'), 'Header includes Contact');
  assert.ok(!navContent.includes('href="#work"'), 'Header should not include Case Studies link');
  assert.ok(!navContent.includes('href="#experience"'), 'Header should not include Experience link');
  assert.ok(!navContent.includes('href="#education"'), 'Header should not include Education link');
  assert.ok(!navContent.includes('href="#references"'), 'Header should not include References link');

  const navRightMatch = html.match(/<div class="nav-r">([\s\S]*?)<\/div>/i);
  assert.ok(navRightMatch, 'Header right container .nav-r exists');
  const navRight = navRightMatch[1];
  const videoBtnPos = navRight.indexOf('open-video-cv');
  const cvBtnPos = navRight.indexOf('Enamul_Kabir_CV.pdf');
  const nightTogglePos = navRight.indexOf('id="theme"');
  assert.ok(videoBtnPos > 0 && cvBtnPos > videoBtnPos && nightTogglePos > cvBtnPos, 'Night mode toggle button must be placed after Video CV and Download CV buttons');
  assert.ok(navRight.includes('>Night<'), 'Night mode toggle includes "Night" watermark text');
});

test('3. Hero removes View Case Studies button and floating photo badges, keeps single-line meta', () => {
  const heroCtasMatch = html.match(/<div class="cta" id="hero-ctas">([\s\S]*?)<\/div>/i);
  assert.ok(heroCtasMatch, 'Hero CTAs container exists');
  assert.ok(!heroCtasMatch[1].includes('View Case Studies'), 'View Case Studies button must be removed from Hero');

  const photoBoxMatch = html.match(/<div class="photo-box">([\s\S]*?)<\/div>\s*<\/div>/i);
  assert.ok(photoBoxMatch, 'Hero photo-box exists');
  assert.ok(!photoBoxMatch[1].includes('8M+ transactions'), 'Floating 8M+ transactions badge removed from profile photo');
  assert.ok(!photoBoxMatch[1].includes('AI reporting agent'), 'Floating AI reporting agent badge removed from profile photo');

  assert.ok(html.includes('id="hero-meta"'), 'Single-line hero meta container exists');
});

test('4. Section ordering in body + Casual Photos section with 3 images & hover prompt + Dashboard images', () => {
  const aboutIdx = html.indexOf('id="about"');
  const skillsIdx = html.indexOf('id="skills"');
  const expIdx = html.indexOf('id="experience"');
  const workIdx = html.indexOf('id="work"');
  const casualIdx = html.indexOf('id="casual-photos"');
  const refIdx = html.indexOf('id="references"');
  const contactIdx = html.indexOf('id="contact"');

  assert.ok(aboutIdx > 0 && skillsIdx > aboutIdx && expIdx > skillsIdx && workIdx > expIdx, 'Body preserves About -> Skills -> Experience -> Case Studies order');
  assert.ok(casualIdx > workIdx && refIdx > casualIdx && contactIdx > refIdx, 'Casual Photos and References sections exist before Contact');

  assert.ok(html.includes('Click to view full photo'), 'Casual photos include hover prompt "Click to view full photo"');
  assert.ok(html.includes('casual-1.jpeg') && html.includes('casual-2.jpeg') && html.includes('casual-3.jpeg'), 'All 3 casual photos are wired up');
  assert.ok(html.includes('assets/finance-dashboard.png') && html.includes('assets/merchant-dashboard.png') && html.includes('assets/executive-dashboard.png'), 'All 3 dashboard images are wired up');
});

test('5. Fixed header with 10-20% opacity on scroll, full-width white glass box under hero meta, and single-line hero buttons', () => {
  assert.match(html, /header\s*\{[^}]*position:\s*fixed/i, 'Header uses position: fixed');
  assert.match(html, /header\.is-scrolled\s*\{[^}]*opacity:\s*0\.18/i, 'Header drops to 18% opacity (between 10% and 20%) when scrolled');
  assert.ok(html.includes("headerEl.classList.toggle('is-scrolled', window.scrollY > 24)"), 'Scroll handler toggles is-scrolled class on header');
  assert.match(html, /\.meta\s*\{[^}]*width:\s*max-content/i, 'Hero meta white glass box uses width: max-content so it spans to the very end of the text');
  assert.match(html, /#hero-ctas\s*\{[^}]*flex-wrap:\s*nowrap/i, 'Hero CTA buttons stay on a single line');
});
