import { TRACK_POINTS, TRACK_WIDTH, BOOST_PADS, OIL_SLICKS } from './track.js';

export function renderGame(ctx, gameState) {
  const { cars, playerCar, state, countdownTimer, raceTimer, selectedCarIdx, totalLaps, bestLapTime } = gameState;

  // 1. Background (Golden hour beach / tropical bay)
  const grad = ctx.createLinearGradient(0, 0, 0, 720);
  grad.addColorStop(0, '#e67e22'); // sunset orange top
  grad.addColorStop(0.35, '#f39c12'); // golden yellow
  grad.addColorStop(0.5, '#2980b9'); // sea blue bay
  grad.addColorStop(1, '#1b4f72'); // deep water
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 720);

  // Draw tropical beach sand areas
  ctx.fillStyle = '#f4d03f';
  ctx.beginPath();
  ctx.moveTo(0, 500);
  ctx.quadraticCurveTo(400, 450, 800, 520);
  ctx.lineTo(1280, 500);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.fill();

  // 2. Track Asphalt (Sirkuit Teluk Senja)
  ctx.strokeStyle = '#2c3e50';
  ctx.lineWidth = TRACK_WIDTH;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.beginPath();
  ctx.moveTo(TRACK_POINTS[0].x, TRACK_POINTS[0].y);
  for (let i = 1; i < TRACK_POINTS.length; i++) {
    ctx.lineTo(TRACK_POINTS[i].x, TRACK_POINTS[i].y);
  }
  ctx.closePath();
  ctx.stroke();

  // Track white outer borders & center dashed line
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.setLineDash([20, 15]);
  ctx.stroke();
  ctx.setLineDash([]);

  // 3. Hazards and Boost Pads
  for (const pad of BOOST_PADS) {
    ctx.fillStyle = '#00ffff';
    ctx.beginPath();
    ctx.arc(pad.x, pad.y, pad.radius * 0.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('⚡ BOOST', pad.x, pad.y + 5);
  }

  for (const oil of OIL_SLICKS) {
    ctx.fillStyle = '#111111';
    ctx.beginPath();
    ctx.ellipse(oil.x, oil.y, 30, 18, 0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Checkered Start/Finish line
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(720, 500, 40, 120);
  ctx.fillStyle = '#000000';
  for (let y = 500; y < 620; y += 20) {
    ctx.fillRect(720 + ((y / 20) % 2 === 0 ? 0 : 20), y, 20, 20);
  }

  // Lighthouse at Mercusuar Carousel (West)
  ctx.fillStyle = '#e74c3c';
  ctx.fillRect(250, 120, 40, 110);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(250, 150, 40, 20);
  ctx.fillRect(250, 200, 40, 20);
  ctx.fillStyle = '#f1c40f'; // Beacon light
  ctx.beginPath();
  ctx.arc(270, 115, 12, 0, Math.PI * 2);
  ctx.fill();

  // Night Market stalls (North)
  ctx.fillStyle = '#d35400';
  ctx.fillRect(700, 100, 160, 50);
  ctx.fillStyle = '#f39c12';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('🏮 PASAR TELUK SENJA', 780, 130);

  // 4. Skid marks & Cars
  for (const car of cars) {
    for (const sm of car.skidMarks) {
      ctx.fillStyle = `rgba(30, 30, 30, ${sm.alpha})`;
      ctx.fillRect(sm.x - 3, sm.y - 3, 6, 6);
    }
  }

  for (const car of cars) {
    ctx.save();
    ctx.translate(car.x, car.y);
    ctx.rotate(car.angle);

    // Car shadow
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(-22, -12, 44, 24);

    // Car body
    ctx.fillStyle = car.bodyColor;
    ctx.fillRect(-20, -11, 40, 22);

    // Roof / cockpit
    ctx.fillStyle = car.roofColor;
    ctx.fillRect(-8, -8, 18, 16);

    // Windshield & spoiler
    ctx.fillStyle = '#222222';
    ctx.fillRect(4, -8, 6, 16);
    ctx.fillRect(-20, -13, 6, 26);

    // Headlights
    ctx.fillStyle = '#ffff00';
    ctx.fillRect(18, -9, 3, 5);
    ctx.fillRect(18, 4, 3, 5);

    ctx.restore();

    // Car Name Tag
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(car.name, car.x, car.y - 20);
  }

  // 5. HUD (Corners, off road)
  if (state === 'RACING' || state === 'FINISHED') {
    // Top-Left: Lap, Position, Race Timer, Best Lap
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(20, 20, 240, 130);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`LAP ${playerCar.lap}/${totalLaps}`, 40, 52);

    const sortedCars = [...cars].sort((a, b) => b.passedCheckpoints - a.passedCheckpoints);
    const playerPos = sortedCars.findIndex(c => c.isPlayer) + 1;
    ctx.fillText(`POS ${playerPos}/${cars.length}`, 40, 86);

    ctx.font = '16px sans-serif';
    ctx.fillStyle = '#f1c40f';
    ctx.fillText(`Time: ${raceTimer.toFixed(1)}s`, 40, 114);
    ctx.fillText(`Best: ${(bestLapTime || 0).toFixed(2)}s`, 140, 114);

    // Bottom-Left: Speed Readout & Speed Bar
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(20, 605, 220, 95);
    ctx.fillStyle = '#f1c40f';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText(`${Math.round(Math.abs(playerCar.speed))} km/h`, 35, 648);

    const maxSpd = playerCar.topSpeed || 204;
    const speedRatio = Math.min(1, Math.abs(playerCar.speed) / maxSpd);
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.fillRect(35, 664, 190, 14);
    ctx.fillStyle = speedRatio > 0.85 ? '#e74c3c' : '#00ffff';
    ctx.fillRect(35, 664, 190 * speedRatio, 14);

    // Top-Right: Minimap
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(1040, 20, 220, 160);
    ctx.strokeStyle = '#f1c40f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    const scale = 0.16;
    const offsetX = 1040 + 30;
    const offsetY = 20 + 20;
    ctx.moveTo(TRACK_POINTS[0].x * scale + offsetX, TRACK_POINTS[0].y * scale + offsetY);
    for (let i = 1; i < TRACK_POINTS.length; i++) {
      ctx.lineTo(TRACK_POINTS[i].x * scale + offsetX, TRACK_POINTS[i].y * scale + offsetY);
    }
    ctx.closePath();
    ctx.stroke();

    for (const car of cars) {
      ctx.fillStyle = car.color;
      ctx.beginPath();
      ctx.arc(car.x * scale + offsetX, car.y * scale + offsetY, car.isPlayer ? 5 : 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 6. Overlays (Title with translucent panel behind text, Countdown, Finished)
  if (state === 'TITLE') {
    // Translucent panel behind text so track and cars remain clearly visible
    ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
    ctx.fillRect(200, 80, 880, 560);
    ctx.strokeStyle = '#f1c40f';
    ctx.lineWidth = 3;
    ctx.strokeRect(200, 80, 880, 560);

    ctx.fillStyle = '#f1c40f';
    ctx.font = 'bold 64px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SENJA SPRINT', 640, 160);

    ctx.fillStyle = '#ffffff';
    ctx.font = '22px sans-serif';
    ctx.fillText('Arcade Bay Racing at Sirkuit Teluk Senja', 640, 205);

    // Car select preview cards (clickable)
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('CHOOSE CAR (Use 1/2/3 keys or Click Card):', 640, 280);

    const carTypes = [
      { name: 'Kumbang (Balanced)', col: '#f1c40f' },
      { name: 'Komodo (Top Speed)', col: '#27ae60' },
      { name: 'Elang (Acceleration)', col: '#e74c3c' }
    ];
    for (let i = 0; i < carTypes.length; i++) {
      const isSelected = i === selectedCarIdx;
      ctx.fillStyle = isSelected ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.25)';
      ctx.fillRect(340 + i * 210, 310, 180, 110);
      if (isSelected) {
        ctx.strokeStyle = '#f1c40f';
        ctx.lineWidth = 4;
        ctx.strokeRect(340 + i * 210, 310, 180, 110);
      }
      ctx.fillStyle = carTypes[i].col;
      ctx.fillRect(360 + i * 210, 335, 40, 30);
      ctx.fillStyle = isSelected ? '#111111' : '#ffffff';
      ctx.font = 'bold 15px sans-serif';
      ctx.fillText(carTypes[i].name.split(' ')[0], 430 + i * 210, 355);
    }

    // Start Button area
    ctx.fillStyle = '#27ae60';
    ctx.fillRect(340, 460, 600, 65);
    ctx.strokeStyle = '#2ecc71';
    ctx.lineWidth = 2;
    ctx.strokeRect(340, 460, 600, 65);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('PRESS ENTER OR CLICK TO START RACE', 640, 502);
  } else if (state === 'COUNTDOWN') {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.fillRect(0, 0, 1280, 720);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 96px sans-serif';
    ctx.textAlign = 'center';
    const textVal = countdownTimer > 1 ? Math.ceil(countdownTimer) : 'GO!';
    ctx.fillText(textVal, 640, 380);
  } else if (state === 'FINISHED') {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
    ctx.fillRect(0, 0, 1280, 720);

    const sortedCars = [...cars].sort((a, b) => b.passedCheckpoints - a.passedCheckpoints);
    const playerPos = sortedCars.findIndex(c => c.isPlayer) + 1;
    const suffix = playerPos === 1 ? '1st PLACE 🏆' : playerPos === 2 ? '2nd PLACE' : `${playerPos}th PLACE`;

    ctx.fillStyle = '#f1c40f';
    ctx.font = 'bold 64px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`FINISH — ${suffix}`, 640, 160);

    ctx.fillStyle = '#ffffff';
    ctx.font = '24px sans-serif';
    ctx.fillText(`Total Time: ${raceTimer.toFixed(2)}s`, 640, 240);

    // Results table
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.fillRect(340, 290, 600, 240);

    ctx.fillStyle = '#f1c40f';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('POS   DRIVER           CAR', 640, 330);

    for (let i = 0; i < sortedCars.length; i++) {
      const c = sortedCars[i];
      ctx.fillStyle = c.isPlayer ? '#f1c40f' : '#ffffff';
      ctx.font = c.isPlayer ? 'bold 18px sans-serif' : '18px sans-serif';
      ctx.fillText(`${i + 1}.      ${c.name.padEnd(14, ' ')}  (${c.id.toUpperCase()})${c.isPlayer ? '  <-- YOU' : ''}`, 640, 370 + i * 36);
    }

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('PRESS ENTER TO RACE AGAIN', 640, 590);
  }
}
