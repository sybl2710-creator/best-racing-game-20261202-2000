import { CONFIG } from './config.js';
import { Car } from './car.js';
import { updateAI } from './ai.js';
import { InputHandler } from './input.js';
import { renderGame } from './render.js';
import { initAudio, playSound, toggleMute } from './audio.js';
import { handleShotMode } from './shots.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const input = new InputHandler(canvas);

const TOTAL_LAPS = 3;

let selectedCarIdx = 0;
let cars = [];
let playerCar = null;
let state = 'TITLE'; // TITLE, COUNTDOWN, RACING, FINISHED
let countdownTimer = 3.0;
let raceTimer = 0.0;
let bestLapTime = 0;
let currentLapStartTime = 0;
let lastPlayerLap = 1;

function initRace() {
  const chosenConfig = CONFIG.CARS[selectedCarIdx];
  playerCar = new Car(chosenConfig, true, 0);

  const aiConfigs = [
    CONFIG.CARS[0],
    CONFIG.CARS[1],
    CONFIG.CARS[2],
    CONFIG.CARS[0]
  ];
  const aiNames = ['Lumba', 'Bangau', 'Kancil', 'Badak'];

  cars = [
    playerCar,
    ...aiConfigs.map((cfg, idx) => {
      const c = new Car(cfg, false, idx + 1);
      c.name = aiNames[idx];
      return c;
    })
  ];

  raceTimer = 0.0;
  countdownTimer = 3.0;
  bestLapTime = 0;
  currentLapStartTime = 0;
  lastPlayerLap = 1;
  state = 'COUNTDOWN';
  initAudio();
  playSound('beep', 440, 0.2);
}

// Check shot mode for deterministic screenshot capture
if (!handleShotMode(canvas, ctx)) {
  let lastTime = performance.now();

  function gameLoop(time) {
    const dt = Math.min(0.1, (time - lastTime) / 1000);
    lastTime = time;

    input.update();

    if (input.mute) {
      toggleMute();
    }

    if (state === 'TITLE') {
      if (input.keys['Digit1']) selectedCarIdx = 0;
      if (input.keys['Digit2']) selectedCarIdx = 1;
      if (input.keys['Digit3']) selectedCarIdx = 2;

      // Mouse click handling for car selection and start button
      const click = input.consumeClick();
      if (click) {
        const { x, y } = click;
        if (y >= 310 && y <= 420) {
          if (x >= 340 && x <= 520) selectedCarIdx = 0;
          else if (x >= 550 && x <= 730) selectedCarIdx = 1;
          else if (x >= 760 && x <= 940) selectedCarIdx = 2;
        }
        if (x >= 340 && x <= 940 && y >= 460 && y <= 525) {
          initRace();
        }
      }

      if (input.enter) {
        initRace();
      }
    } else if (state === 'COUNTDOWN') {
      countdownTimer -= dt;
      if (countdownTimer <= 0) {
        state = 'RACING';
        currentLapStartTime = 0;
        playSound('boost', 880, 0.4);
      }
    } else if (state === 'RACING') {
      raceTimer += dt;

      // Update player
      playerCar.update(dt, input, null, true);
      playerCar.checkLapProgress(TOTAL_LAPS);

      // Track lap times
      if (playerCar.lap > lastPlayerLap) {
        const lapDuration = raceTimer - currentLapStartTime;
        if (lapDuration > 3.0 && (bestLapTime === 0 || lapDuration < bestLapTime)) {
          bestLapTime = lapDuration;
        }
        currentLapStartTime = raceTimer;
        lastPlayerLap = playerCar.lap;
      }

      // Update AI
      for (let i = 1; i < cars.length; i++) {
        const ai = cars[i];
        const target = updateAI(ai, playerCar, true);
        ai.update(dt, {}, target, true);
        ai.checkLapProgress(TOTAL_LAPS);
      }

      // Check if player finished
      if (playerCar.finished) {
        state = 'FINISHED';
        playSound('boost', 600, 0.6);
      }
    } else if (state === 'FINISHED') {
      const click = input.consumeClick();
      if (input.enter || input.restart || click) {
        state = 'TITLE';
      }
    }

    renderGame(ctx, { cars, playerCar, state, countdownTimer, raceTimer, selectedCarIdx, totalLaps: TOTAL_LAPS, bestLapTime });

    requestAnimationFrame(gameLoop);
  }

  requestAnimationFrame(gameLoop);
}
