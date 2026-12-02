import { TRACK_POINTS } from './track.js';

export function updateAI(aiCar, playerCar, raceStarted) {
  if (!raceStarted || aiCar.finished) return TRACK_POINTS[aiCar.waypointIndex];

  // Target current waypoint
  const wp = TRACK_POINTS[aiCar.waypointIndex];
  const dist = Math.hypot(wp.x - aiCar.x, wp.y - aiCar.y);

  // If close to waypoint, advance target
  if (dist < 180) {
    aiCar.waypointIndex = (aiCar.waypointIndex + 1) % TRACK_POINTS.length;
  }

  // Mild rubber-banding: if player is ahead, AI speeds up slightly; if player is behind, AI eases off
  let rubberBand = 1.0;
  if (aiCar.passedCheckpoints < playerCar.passedCheckpoints) {
    rubberBand = 1.06; // AI catches up
  } else if (aiCar.passedCheckpoints > playerCar.passedCheckpoints + 2) {
    rubberBand = 0.94; // AI slows down so player can compete
  }

  return {
    x: TRACK_POINTS[aiCar.waypointIndex].x,
    y: TRACK_POINTS[aiCar.waypointIndex].y,
    speedMultiplier: rubberBand
  };
}
