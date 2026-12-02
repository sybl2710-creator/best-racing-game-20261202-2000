import { TRACK_WIDTH, TRACK_POINTS, BOOST_PADS, OIL_SLICKS } from './track.js';

export class Car {
  constructor(config, isPlayer = false, gridIndex = 0) {
    this.id = config.id;
    this.name = config.name;
    this.color = config.color;
    this.bodyColor = config.bodyColor;
    this.roofColor = config.roofColor;
    this.topSpeed = config.topSpeed;
    this.accelRate = config.accel;
    this.grip = config.grip;
    this.driftGrip = config.driftGrip;
    this.isPlayer = isPlayer;

    // Starting grid position (staggered on beach straight x=200..320, y=540..580)
    const startX = 350 - (gridIndex * 35);
    const startY = 540 + ((gridIndex % 2) * 25);
    this.x = startX;
    this.y = startY;
    this.vx = 0;
    this.vy = 0;
    this.angle = 0; // Facing right (0 radians)
    this.speed = 0; // km/h (0 to topSpeed)

    this.lap = 1;
    this.waypointIndex = 0;
    this.passedCheckpoints = 0;
    this.totalDistance = 0;
    this.finished = false;
    this.finishTime = 0;

    // State flags
    this.isDrifting = false;
    this.driftTimer = 0;
    this.driftBoost = 0;
    this.boostTimer = 0;
    this.spinTimer = 0;
    this.slipTimer = 0;
    this.skidMarks = []; // Array of {x, y, alpha}
    this.lastX = this.x;
    this.lastY = this.y;
  }

  update(dt, input, aiTarget, raceStarted) {
    if (this.finished || !raceStarted) return;

    // Handle spin / oil slick
    if (this.spinTimer > 0) {
      this.spinTimer -= dt;
      this.angle += dt * 12;
      this.speed *= 0.92;
      this.x += Math.cos(this.angle) * this.speed * 0.2 * dt;
      this.y += Math.sin(this.angle) * this.speed * 0.2 * dt;
      return;
    }

    let throttle = 0;
    let steering = 0;
    let braking = false;
    let drifting = false;

    if (this.isPlayer) {
      if (input.up) throttle = 1;
      if (input.down) throttle = -0.6;
      if (input.left) steering = -1;
      if (input.right) steering = 1;
      braking = input.down;
      drifting = input.drift;
    } else {
      // AI handling
      const dx = aiTarget.x - this.x;
      const dy = aiTarget.y - this.y;
      const targetAngle = Math.atan2(dy, dx);
      let angleDiff = targetAngle - this.angle;
      while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
      while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;

      steering = Math.sign(angleDiff) * Math.min(1, Math.abs(angleDiff) * 3);
      throttle = 0.85;
      if (Math.abs(angleDiff) > 0.8) {
        throttle = 0.4;
        braking = true;
      }
    }

    // Boost timer decay
    if (this.boostTimer > 0) {
      this.boostTimer -= dt;
      throttle = 1.4;
    }
    if (this.driftBoost > 0) {
      this.driftBoost -= dt;
      throttle += 0.5;
    }

    // Drift mechanics
    if (drifting && Math.abs(this.speed) > 50) {
      if (!this.isDrifting) {
        this.isDrifting = true;
        this.driftTimer = 0;
      }
      this.driftTimer += dt;
    } else if (this.isDrifting) {
      // Released drift -> award drift boost if held long enough
      if (this.driftTimer > 0.6) {
        this.driftBoost = 1.2; // 1.2s boost
      }
      this.isDrifting = false;
      this.driftTimer = 0;
    }

    // Acceleration & Speed physics
    const maxSpd = this.topSpeed * (this.boostTimer > 0 ? 1.25 : 1.0) * (this.driftBoost > 0 ? 1.15 : 1.0);
    if (throttle > 0) {
      this.speed += this.accelRate * throttle * 60 * dt;
    } else if (throttle < 0) {
      this.speed += throttle * 80 * dt; // Braking / reverse
    } else {
      this.speed *= 0.98; // Natural coasting friction
    }

    // Clamp speed
    this.speed = Math.max(-40, Math.min(maxSpd, this.speed));

    // Steering responsiveness based on speed & grip
    const currentGrip = this.isDrifting ? this.driftGrip : this.grip;
    const turnRate = 3.2 * (Math.min(Math.abs(this.speed), 100) / 100) * (this.speed >= 0 ? 1 : -0.5);
    if (steering !== 0) {
      this.angle += steering * turnRate * dt * (this.isDrifting ? 1.3 : 1.0);
    }

    // Movement velocity vector with momentum & drift sliding
    const targetVx = Math.cos(this.angle) * this.speed;
    const targetVy = Math.sin(this.angle) * this.speed;
    const lerpFactor = currentGrip;
    this.vx = this.vx * lerpFactor + targetVx * (1 - lerpFactor);
    this.vy = this.vy * lerpFactor + targetVy * (1 - lerpFactor);

    this.lastX = this.x;
    this.lastY = this.y;
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Check track boundaries / surface conditions (sand run-off, oil slicks, boost pads)
    this.checkSurfaceConditions();

    // Add skid mark if drifting or hard cornering
    if ((this.isDrifting || Math.abs(steering) > 0.7 && Math.abs(this.speed) > 80) && Math.hypot(this.x - this.lastX, this.y - this.lastY) > 2) {
      this.skidMarks.push({ x: this.x, y: this.y, alpha: 0.7 });
      if (this.skidMarks.length > 30) this.skidMarks.shift();
    }
  }

  checkSurfaceConditions() {
    // Check boost pads
    for (const pad of BOOST_PADS) {
      if (Math.hypot(this.x - pad.x, this.y - pad.y) < pad.radius) {
        this.boostTimer = 1.5;
      }
    }

    // Check oil slicks (only if not already spinning)
    if (this.spinTimer <= 0) {
      for (const oil of OIL_SLICKS) {
        if (Math.hypot(this.x - oil.x, this.y - oil.y) < oil.radius) {
          this.spinTimer = 0.8; // spin out
        }
      }
    }

    // Check distance from track center (Sirkuit Teluk Senja width = 130)
    let minD = Infinity;
    for (const p of TRACK_POINTS) {
      const d = Math.hypot(p.x - this.x, p.y - this.y);
      if (d < minD) minD = d;
    }

    if (minD > TRACK_WIDTH * 0.55) {
      // Off track (sand/grass run-off) -> heavy slowdown
      this.speed *= 0.94;
    }
  }

  checkLapProgress(totalLaps) {
    if (this.finished) return;

    // Waypoint checkpoint tracking along TRACK_POINTS
    const targetWp = TRACK_POINTS[this.waypointIndex];
    const distToWp = Math.hypot(targetWp.x - this.x, targetWp.y - this.y);

    if (distToWp < 160) {
      this.waypointIndex = (this.waypointIndex + 1) % TRACK_POINTS.length;
      this.passedCheckpoints++;

      // Completed a full lap when waypointIndex loops past 0
      if (this.waypointIndex === 0) {
        this.lap++;
        if (this.lap > totalLaps) {
          this.finished = true;
          this.lap = totalLaps;
        }
      }
    }
  }
}
