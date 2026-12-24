const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

const appJs = read('js/app.js');
const startHere = read('docs/START-HERE.md');
const lessonPlan = read('docs/FIRST-10-MINUTES-LESSON-PLAN.md');

test('chord-change drill tips match the actual C, Am and F fingerings', () => {
  const cam = appJs.match(/id: 'c-am'[\s\S]*?chords: \['C', 'Am'\]/)[0];
  const cf = appJs.match(/id: 'c-f'[\s\S]*?chords: \['C', 'F'\]/)[0];
  assert.ok(!cam.includes('share a finger position'));
  assert.ok(!cam.includes('Keep your place on the G string'));
  assert.ok(cam.includes('A string, 3rd fret') && cam.includes('G string, 2nd fret'));
  assert.ok(!cf.includes('middle finger stays put'));
  assert.ok(cf.includes('Lift your ring finger') && cf.includes('G string, 2nd fret'));
});

test('count-in follows the song time signature', () => {
  assert.match(appJs, /function countInBeatsFor\(lesson\) \{[\s\S]*?lesson\.timeSig\.num/);
  assert.match(appJs, /function countInOverlayHtml\(lesson\) \{[\s\S]*?countInBeatsFor\(lesson\)/);
  assert.match(appJs, /var countInBeats = countInBeatsFor\(lesson\);/);
  assert.match(appJs, /var beats = countInBeatsFor\(lesson\);/);
  assert.match(appJs, /for \(var i = 0; i < beats; i\+\+\)/);
  assert.match(appJs, /if \(beat >= c\.beats\)/);
  assert.doesNotMatch(appJs, /var countInBeats = 4;/);
  assert.doesNotMatch(appJs, /Math\.min\(3, beat\)/);
});

test('teacher docs match the single-instrument ukulele app', () => {
  assert.ok(!startHere.includes('**Choose an instrument**'));
  assert.ok(!startHere.includes('**Get your instrument ready** chapter'));
  assert.match(startHere, /\*\*Get your instrument ready\*\* card on the home screen/);
  assert.ok(!lessonPlan.includes('found their instrument, ukulele'));
});
