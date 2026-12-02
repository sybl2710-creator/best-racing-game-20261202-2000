// Sirkuit Teluk Senja track definition and geometry

// Crescent-shaped bay circuit waypoints (smooth closed loop)
export const TRACK_POINTS = [
  { x: 260, y: 560, type: 'straight' }, // Beach Start/Finish straight (West end)
  { x: 500, y: 560, type: 'boost', boostDir: 1 }, // Boost pad 1
  { x: 740, y: 560, type: 'straight' }, // Start/finish line area
  { x: 980, y: 560, type: 'boost', boostDir: 1 }, // Boost pad 2
  { x: 1100, y: 520, type: 'turn' },   // Approach to Tanjung Hairpin
  { x: 1150, y: 400, type: 'hairpin' }, // Tanjung Hairpin apex (East headland)
  { x: 1100, y: 280, type: 'turn' },   // Exit Tanjung Hairpin
  { x: 960, y: 210, type: 'market' },  // Pasar S-curves entry (North night market)
  { x: 820, y: 190, type: 'oil' },     // Oil slick 1
  { x: 680, y: 230, type: 'market' },  // Pasar S-curves middle
  { x: 540, y: 190, type: 'oil' },     // Oil slick 2
  { x: 420, y: 210, type: 'market' },  // Pasar S-curves exit
  { x: 280, y: 270, type: 'carousel' },// Mercusuar Carousel entry (West lighthouse)
  { x: 180, y: 380, type: 'carousel' },// Mercusuar Carousel apex
  { x: 200, y: 480, type: 'carousel' },// Mercusuar Carousel exit
];

export const TRACK_WIDTH = 130;

export const START_FINISH = {
  x: 740,
  y: 560,
  angle: 0, // Facing right
  lineLength: TRACK_WIDTH
};

// Hazards / features
export const BOOST_PADS = [
  { x: 500, y: 560, radius: 45, boost: 1.35 },
  { x: 980, y: 560, radius: 45, boost: 1.35 }
];

export const OIL_SLICKS = [
  { x: 820, y: 190, radius: 32 },
  { x: 540, y: 190, radius: 32 }
];

export const SAND_ZONES = [
  { x: 1150, y: 400, radius: 70 }, // Hairpin outer run-off
  { x: 180, y: 380, radius: 65 }   // Carousel outer run-off
];

// Helper to check if point (x,y) is on asphalt track
export function getTrackDistanceAndProgress(x, y) {
  // Find closest segment on TRACK_POINTS
  let minDist = Infinity;
  let bestIdx = 0;
  for (let i = 0; i < TRACK_POINTS.length; i++) {
    const p = TRACK_POINTS[i];
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < minDist) {
      minDist = d;
      bestIdx = i;
    }
  }
  return { distFromCenter: minDist, waypointIndex: bestIdx };
}
