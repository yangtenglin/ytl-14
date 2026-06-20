import type { HexCoord } from '@/types/game';

export const HEX_SIZE = 38;

const SQRT3 = Math.sqrt(3);

export const tileKey = (q: number, r: number): string => `${q},${r}`;

export const parseTileKey = (key: string): HexCoord => {
  const [q, r] = key.split(',').map(Number);
  return { q, r };
};

export const hexToPixel = (q: number, r: number, size = HEX_SIZE) => {
  const x = size * SQRT3 * (q + r / 2);
  const y = size * (3 / 2) * r;
  return { x, y };
};

export const HEX_DIRECTIONS: HexCoord[] = [
  { q: 1, r: 0 },
  { q: 1, r: -1 },
  { q: 0, r: -1 },
  { q: -1, r: 0 },
  { q: -1, r: 1 },
  { q: 0, r: 1 },
];

export const hexNeighbors = (q: number, r: number): HexCoord[] => {
  return HEX_DIRECTIONS.map((d) => ({ q: q + d.q, r: r + d.r }));
};

export const hexDistance = (a: HexCoord, b: HexCoord): number => {
  const dq = a.q - b.q;
  const dr = a.r - b.r;
  return (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2;
};

export const hexCorners = (
  cx: number,
  cy: number,
  size = HEX_SIZE
): string => {
  const corners: string[] = [];
  for (let i = 0; i < 6; i++) {
    const angleDeg = 60 * i - 30;
    const angleRad = (Math.PI / 180) * angleDeg;
    const x = cx + size * Math.cos(angleRad);
    const y = cy + size * Math.sin(angleRad);
    corners.push(`${x.toFixed(2)},${y.toFixed(2)}`);
  }
  return corners.join(' ');
};

export const generateHexRing = (radius: number): HexCoord[] => {
  const results: HexCoord[] = [];
  if (radius === 0) {
    results.push({ q: 0, r: 0 });
    return results;
  }
  let q = radius;
  let r = 0;
  for (let i = 0; i < 6; i++) {
    for (let step = 0; step < radius; step++) {
      results.push({ q, r });
      const dir = HEX_DIRECTIONS[(i + 2) % 6];
      q += dir.q;
      r += dir.r;
    }
  }
  return results;
};

export const generateHexArea = (radius: number): HexCoord[] => {
  const results: HexCoord[] = [];
  for (let q = -radius; q <= radius; q++) {
    const r1 = Math.max(-radius, -q - radius);
    const r2 = Math.min(radius, -q + radius);
    for (let r = r1; r <= r2; r++) {
      results.push({ q, r });
    }
  }
  return results;
};

export const isAdjacent = (a: HexCoord, b: HexCoord): boolean => {
  return hexDistance(a, b) === 1;
};
