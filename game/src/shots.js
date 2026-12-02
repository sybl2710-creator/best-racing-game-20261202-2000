import { CONFIG } from './config.js';
import { Car } from './car.js';
import { renderGame } from './render.js';
import { createRandomHelpers } from './random.js';

export function handleShotMode(canvas, ctx) {
  const urlParams = new URLSearchParams(window.location.search);
  const shot = urlParams.get('shot');
  if (!shot) return false;

  const seedParam = parseInt(urlParams.get('seed') || '1', 10);
  const rng = createRandomHelpers(seedParam);

  const selectedCarIdx = 0;
  const chosenConfig = CONFIG.CARS[selectedCarIdx];
  const playerCar = new Car(chosenConfig, true, 0);

  const aiConfigs = [CONFIG.CARS[0], CONFIG.CARS[1], CONFIG.CARS[2], CONFIG.CARS[0]];
  const aiNames = ['Lumba', 'Bangau', 'Kancil', 'Badak'];

  const cars = [
    playerCar,
    ...aiConfigs.map((cfg, idx) => {
      const c = new Car(cfg, false, idx + 1);
      c.name = aiNames[idx];
      return c;
    })
  ];

  let state = 'TITLE';
  let raceTimer = 0.0;
  let countdownTimer = 3.0;
  let bestLapTime = 14.25;

  if (shot === 'start') {
    state = 'TITLE';
  } else if (shot === 'lap1') {
    state = 'RACING';
    playerCar.lap = 1;
    playerCar.passedCheckpoints = 2;
    playerCar.speed = 132;
    playerCar.x = 1150;
    playerCar.y = 400; // Tanjung Hairpin apex
    playerCar.angle = -Math.PI / 2;
    // Bunched rival cars braking into hairpin
    cars[1].x = 1120; cars[1].y = 430; cars[1].speed = 128; cars[1].angle = -Math.PI / 2;
    cars[2].x = 1170; cars[2].y = 380; cars[2].speed = 135; cars[2].angle = -Math.PI / 1.8;
    cars[3].x = 1100; cars[3].y = 360; cars[3].speed = 122; cars[3].angle = -Math.PI / 2.2;
    cars[4].x = 1140; cars[4].y = 440; cars[4].speed = 119; cars[4].angle = -Math.PI / 1.9;
  } else if (shot === 'lap3') {
    state = 'RACING';
    playerCar.lap = 3;
    playerCar.passedCheckpoints = 13;
    playerCar.speed = 187;
    playerCar.x = 980;
    playerCar.y = 560; // Beach straight boost pad
    playerCar.angle = 0;
    playerCar.boostTimer = 1.2;
    // Rivals behind
    cars[1].x = 740; cars[1].y = 560; cars[1].speed = 175; cars[1].angle = 0;
    cars[2].x = 600; cars[2].y = 560; cars[2].speed = 165; cars[2].angle = 0;
    cars[3].x = 450; cars[3].y = 560; cars[3].speed = 160; cars[3].angle = 0;
    cars[4].x = 320; cars[4].y = 560; cars[4].speed = 150; cars[4].angle = 0;
  } else if (shot === 'end') {
    state = 'FINISHED';
    raceTimer = 44.82;
    playerCar.lap = 3;
    playerCar.finished = true;
    playerCar.passedCheckpoints = 45;
    cars[1].passedCheckpoints = 41;
    cars[2].passedCheckpoints = 39;
    cars[3].passedCheckpoints = 37;
    cars[4].passedCheckpoints = 35;
    cars.forEach((c, idx) => {
      c.finishTime = 44.82 + idx * 1.6;
    });
  }

  // Paint twice to ensure complete canvas render and set window.__shotReady = true
  renderGame(ctx, { cars, playerCar, state, countdownTimer, raceTimer, selectedCarIdx, totalLaps: 3, bestLapTime });
  requestAnimationFrame(() => {
    renderGame(ctx, { cars, playerCar, state, countdownTimer, raceTimer, selectedCarIdx, totalLaps: 3, bestLapTime });
    window.__shotReady = true;
  });

  return true;
}
