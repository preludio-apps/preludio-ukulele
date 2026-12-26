const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const C = require('../js/curriculum.js');
const G = require('../js/graphics.js');
const Progress = require('../js/progress.js');

const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const appJs = read('js/app.js');
const practiceJs = read('js/practice.js');
const sw = read('sw.js');

test('songs unlock in lesson order without requiring later-chord drills', () => {
  global.CURRICULUM = C; // progress.js reads the global when no window is present
  Progress.reset();
  const firstSong = C.flatLessons.find(l => l.type === 'song');
  const prev = C.flatLessons[firstSong.index - 1];
  assert.equal(Progress.coreDrillsDone(), false);
  assert.equal(Progress.isUnlocked(firstSong.id), false);
  Progress.completeLesson(prev.id, 3);
  assert.equal(Progress.isUnlocked(firstSong.id), true);
  Progress.reset();
});

test('fretboard and chord diagrams label strings and frets', () => {
  const note = G.fretboard(2, 1, 'D');
  const chord = G.chordDiagram(C.chords.C);
  for (const html of [note, chord]) {
    assert.match(html, /diagram-string-label[^>]*>G</);
    assert.match(html, /diagram-string-label[^>]*>C</);
    assert.match(html, /diagram-string-label[^>]*>E</);
    assert.match(html, /diagram-string-label[^>]*>A</);
    assert.match(html, /diagram-fret-label/);
  }
});

test('tuner offers reference tones for all four strings', () => {
  assert.match(practiceJs, /class="tuner-string-btn" data-action="tuner-ref"/);
  assert.match(practiceJs, /action === 'tuner-ref'/);
  assert.match(read('css/styles.css'), /\.tuner-string-btn\.active/);
});

test('strum pattern demo and arrow explanation exist', () => {
  assert.match(appJs, /function playStrumPattern\(lesson\)/);
  assert.match(appJs, /data-action="hear-song-strum"/);
  assert.match(read('js/i18n.js'), /"Down arrow = strum toward the floor/);
});

test('ready guide has no dev placeholder or other instruments', () => {
  assert.ok(!appJs.includes('No external links for now'));
  assert.match(appJs, /var READY_CHAPTERS = \{\s*\n\s*"ukulele":/);
  for (const other of ['soprano-recorder', 'trombone', 'snare-drum', 'bassoon']) {
    assert.ok(!appJs.includes(other));
  }
});

test('onboarding is not forced and the name prompt can be skipped', () => {
  assert.match(appJs, /function startOnboardingTour\(\) \{[\s\S]*?goMap\(\);/);
  assert.match(appJs, /class="name-skip"/);
  assert.match(appJs, /NAME_SKIP_KEY/);
  assert.match(sw, /preludio-ukulele-v23/);
});
