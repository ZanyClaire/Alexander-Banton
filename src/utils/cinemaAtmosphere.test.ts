import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CINEMA_LIGHT_BEAMS,
  computeBeamOpacity,
  createCinemaMotes,
  stepCinemaMote,
} from './cinemaAtmosphere';

test('createCinemaMotes generates reproducible depth-sorted bokeh and dust motes', () => {
  const a = createCinemaMotes(30, 12345);
  const b = createCinemaMotes(30, 12345);
  assert.equal(a.length, 30);
  assert.deepEqual(a, b);

  // Sorted from far to near depth
  for (let i = 1; i < a.length; i++) {
    assert.ok(a[i].depth >= a[i - 1].depth);
  }

  const bokehCount = a.filter((m) => m.isBokeh).length;
  assert.ok(bokehCount > 0 && bokehCount < a.length);
});

test('stepCinemaMote moves motes smoothly and wraps out-of-bounds coordinates', () => {
  const mote = {
    id: 1,
    x: 0.5,
    y: -0.075,
    depth: 0.8,
    radius: 2,
    vx: 0,
    vy: -0.2,
    phase: 0,
    alpha: 0.5,
    isBokeh: false,
  };

  const stepped = stepCinemaMote(mote, 0.05, 1.0);
  assert.equal(stepped.y, 1.08);
  assert.ok(stepped.x > -0.08 && stepped.x < 1.08);
});

test('computeBeamOpacity stays strictly within subtle cinema opacity bounds', () => {
  for (const beam of CINEMA_LIGHT_BEAMS) {
    for (let t = 0; t <= 20; t += 2.5) {
      const opacity = computeBeamOpacity(beam, t);
      assert.ok(opacity >= 0 && opacity <= beam.maxAlpha);
    }
  }
});
