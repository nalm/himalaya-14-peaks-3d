import { PEAKS_DATA, type Peak } from '../data/peaksData';

export interface DemGridResult {
  elevations: Float32Array;
  gridSize: number;
  spanMeters: number;
  minElevation: number;
  maxElevation: number;
  centerLng: number;
  centerLat: number;
}

export interface BeltDemResult {
  elevations: Float32Array;
  cols: number;
  rows: number;
  minLng: number;
  maxLng: number;
  minLat: number;
  maxLat: number;
  worldWidth: number;
  worldDepth: number;
}

// Geographic Bounds covering the entire Himalaya & Karakoram 14-Peaks Belt
export const BELT_BOUNDS = {
  minLng: 73.2, // West of Nanga Parbat (74.58°E)
  maxLng: 89.4, // East of Kangchenjunga (88.14°E)
  minLat: 26.6, // South of Kangchenjunga/Everest (27.70°N)
  maxLat: 36.8, // North of K2 (35.88°N)
  worldWidth: 960, // Three.js X span (-480 to +480)
  worldDepth: 600, // Three.js Z span (-300 to +300)
};

/**
 * Converts actual geographic [lng, lat] to Three.js World [X, Z] on the Himalaya-Karakoram 3D Belt
 */
export function beltLngLatToWorldXZ(lng: number, lat: number): [number, number] {
  const u = (lng - BELT_BOUNDS.minLng) / (BELT_BOUNDS.maxLng - BELT_BOUNDS.minLng);
  const v = (lat - BELT_BOUNDS.minLat) / (BELT_BOUNDS.maxLat - BELT_BOUNDS.minLat);

  const x = (u - 0.5) * BELT_BOUNDS.worldWidth;
  // North is -Z, South is +Z
  const z = (0.5 - v) * BELT_BOUNDS.worldDepth;
  return [x, z];
}

/**
 * Inverse conversion from Three.js World [X, Z] back to geographic [lng, lat]
 */
export function beltWorldXZToLngLat(x: number, z: number): [number, number] {
  const u = x / BELT_BOUNDS.worldWidth + 0.5;
  const v = 0.5 - z / BELT_BOUNDS.worldDepth;

  const lng = BELT_BOUNDS.minLng + u * (BELT_BOUNDS.maxLng - BELT_BOUNDS.minLng);
  const lat = BELT_BOUNDS.minLat + v * (BELT_BOUNDS.maxLat - BELT_BOUNDS.minLat);
  return [lng, lat];
}

const tileCache = new Map<string, ImageData>();

function lngToTileX(lng: number, z: number): number {
  return ((lng + 180) / 360) * Math.pow(2, z);
}

function latToTileY(lat: number, z: number): number {
  const rad = (lat * Math.PI) / 180;
  return (
    ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) *
    Math.pow(2, z)
  );
}

async function fetchTerrariumTile(z: number, x: number, y: number): Promise<ImageData | null> {
  const key = `${z}/${x}/${y}`;
  if (tileCache.has(key)) {
    return tileCache.get(key)!;
  }

  const url = `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`;
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 256;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(null);
        return;
      }
      ctx.drawImage(img, 0, 0);
      const data = ctx.getImageData(0, 0, 256, 256);
      tileCache.set(key, data);
      resolve(data);
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

function sampleElevationFromTiles(
  lng: number,
  lat: number,
  z: number,
  tileMap: Map<string, ImageData>
): number | null {
  const tx = lngToTileX(lng, z);
  const ty = latToTileY(lat, z);

  const tileX = Math.floor(tx);
  const tileY = Math.floor(ty);
  const key = `${z}/${tileX}/${tileY}`;
  const imgData = tileMap.get(key);
  if (!imgData) return null;

  const px = Math.min(255, Math.max(0, Math.floor((tx - tileX) * 256)));
  const py = Math.min(255, Math.max(0, Math.floor((ty - tileY) * 256)));
  const idx = (py * 256 + px) * 4;

  const r = imgData.data[idx];
  const g = imgData.data[idx + 1];
  const b = imgData.data[idx + 2];

  return r * 256 + g + b / 256 - 32768;
}

/**
 * Loads the REAL Geographic Himalaya-Karakoram Belt DEM (73.2°E ~ 89.4°E, 26.6°N ~ 36.8°N)
 * and injects high-resolution summit massifs at the exact [lng, lat] of all 14 peaks
 * so close-in peaks (K2/Broad Peak/G1/G2 in Baltoro, Everest/Lhotse/Makalu/Cho Oyu in Mahalangur,
 * Annapurna/Dhaulagiri/Manaslu in Central Nepal) naturally interlock in one continuous 3D world!
 */
export async function loadHimalayaBeltDem(
  cols = 360,
  rows = 225
): Promise<BeltDemResult> {
  const { minLng, maxLng, minLat, maxLat, worldWidth, worldDepth } = BELT_BOUNDS;
  const z = 6; // Continental terrain DEM resolution across the 1,600km belt

  const minTileX = Math.floor(lngToTileX(minLng, z));
  const maxTileX = Math.floor(lngToTileX(maxLng, z));
  const minTileY = Math.floor(latToTileY(maxLat, z));
  const maxTileY = Math.floor(latToTileY(minLat, z));

  const tilePromises: Promise<[string, ImageData | null]>[] = [];
  for (let tx = minTileX; tx <= maxTileX; tx++) {
    for (let ty = minTileY; ty <= maxTileY; ty++) {
      const key = `${z}/${tx}/${ty}`;
      tilePromises.push(
        fetchTerrariumTile(z, tx, ty).then((data) => [key, data])
      );
    }
  }

  const loadedEntries = await Promise.all(tilePromises);
  const tileMap = new Map<string, ImageData>();
  for (const [k, v] of loadedEntries) {
    if (v) tileMap.set(k, v);
  }

  const elevations = new Float32Array(cols * rows);

  for (let r = 0; r < rows; r++) {
    // r = 0 is North (maxLat), r = rows - 1 is South (minLat)
    const lat = maxLat - (r / (rows - 1)) * (maxLat - minLat);
    for (let c = 0; c < cols; c++) {
      const lng = minLng + (c / (cols - 1)) * (maxLng - minLng);

      // 1. Sample real continental DEM (Tibetan plateau, Himalayan arc, Indo-Gangetic plain, Karakoram)
      let realElev = sampleElevationFromTiles(lng, lat, z, tileMap);
      if (realElev === null || realElev < 100) {
        // Fallback procedural Tibetan plateau + Himalayan arc
        const arcLat = 28.0 + Math.pow(Math.max(0, (88.0 - lng) / 14.0), 1.4) * 7.5;
        const distFromArc = lat - arcLat;
        realElev = distFromArc > 0 ? 4500 : Math.max(400, 4500 + distFromArc * 1400);
      }

      // 2. Superimpose sharp, accurate 8,000m summit massifs at each of the 14 peaks' exact [lng, lat]
      // Because zoom-6 averages over several km, raw DEM smooths narrow 8,000m summits down to ~6,200m.
      // Injecting the true summit pyramids at their exact geographic coordinates preserves both the real
      // regional topography AND the exact 8,027m~8,848.86m peak heights & clusters!
      let peakBoost = 0;
      for (const peak of PEAKS_DATA) {
        const dLng = (lng - peak.coords[0]) * Math.cos((lat * Math.PI) / 180);
        const dLat = lat - peak.coords[1];
        const distDeg = Math.sqrt(dLng * dLng + dLat * dLat);

        // Massif influence radius (~0.38 degrees ≈ 40km around each peak, narrower for clustered peaks)
        const radius = 0.34;
        if (distDeg < radius) {
          const norm = 1 - distDeg / radius;
          const angle = Math.atan2(dLat, dLng);
          const seed = peak.rank * 1.9;
          const ridge =
            Math.pow(Math.abs(Math.cos(angle * 2.0 + seed)), 0.65) * 420 * norm;
          const targetSummit =
            realElev +
            Math.pow(norm, 1.55) * (peak.elevation - realElev) +
            ridge * (1 - norm * 0.5);
          peakBoost = Math.max(peakBoost, targetSummit - realElev);
        }
      }

      elevations[r * cols + c] = Math.min(8848.86, realElev + peakBoost);
    }
  }

  return {
    elevations,
    cols,
    rows,
    minLng,
    maxLng,
    minLat,
    maxLat,
    worldWidth,
    worldDepth,
  };
}

/**
 * Samples elevation from the loaded BeltDemResult at any [lng, lat]
 */
export function sampleBeltElevationAtLngLat(
  belt: BeltDemResult,
  lng: number,
  lat: number
): number {
  const u = (lng - belt.minLng) / (belt.maxLng - belt.minLng);
  const v = (belt.maxLat - lat) / (belt.maxLat - belt.minLat);

  const col = Math.min(belt.cols - 1, Math.max(0, Math.round(u * (belt.cols - 1))));
  const row = Math.min(belt.rows - 1, Math.max(0, Math.round(v * (belt.rows - 1))));
  return belt.elevations[row * belt.cols + col];
}

/**
 * Returns the 14 peaks sorted West-to-East by their actual longitude
 * (Nanga Parbat -> K2 -> Broad Peak -> G2 -> G1 -> Dhaulagiri -> Annapurna -> Manaslu -> Shishapangma -> Cho Oyu -> Everest -> Lhotse -> Makalu -> Kangchenjunga)
 */
export function getPeaksSortedWestToEast(): Peak[] {
  return [...PEAKS_DATA].sort((a, b) => a.coords[0] - b.coords[0]);
}

function generateProceduralFallback(
  centerLng: number,
  centerLat: number,
  summitElevation: number,
  gridSize: number,
  spanMeters: number
): DemGridResult {
  const elevations = new Float32Array(gridSize * gridSize);
  let minElev = Infinity;
  let maxElev = -Infinity;

  for (let row = 0; row < gridSize; row++) {
    for (let col = 0; col < gridSize; col++) {
      const nx = (col / (gridSize - 1) - 0.5) * 2;
      const ny = (row / (gridSize - 1) - 0.5) * 2;
      const dist = Math.sqrt(nx * nx + ny * ny);

      const angle = Math.atan2(ny, nx);
      const ridgeFactor = Math.pow(Math.abs(Math.cos(angle * 2.5)), 0.6) * 650;
      const noise =
        Math.sin(nx * 9 + centerLng) * 180 +
        Math.cos(ny * 9 + centerLat) * 180 +
        Math.sin((nx + ny) * 18) * 75;

      const baseProfile = Math.max(0, 1 - dist * 0.85);
      const elev =
        4300 +
        Math.pow(baseProfile, 1.55) * (summitElevation - 4300) +
        ridgeFactor * (1 - dist * 0.4) +
        noise;

      elevations[row * gridSize + col] = elev;
      if (elev < minElev) minElev = elev;
      if (elev > maxElev) maxElev = elev;
    }
  }

  return {
    elevations,
    gridSize,
    spanMeters,
    minElevation: minElev,
    maxElevation: maxElev,
    centerLng,
    centerLat,
  };
}

/**
 * Loads an actual 18km x 18km high-res DEM grid around [centerLng, centerLat] for Single-Peak Deep Dive
 */
export async function loadPeakDemGrid(
  centerLng: number,
  centerLat: number,
  summitElevation: number,
  gridSize = 192,
  spanMeters = 18000
): Promise<DemGridResult> {
  const z = 12;
  const metersPerDegLat = 111320;
  const metersPerDegLng = 111320 * Math.cos((centerLat * Math.PI) / 180);

  const halfSpanLng = spanMeters / 2 / metersPerDegLng;
  const halfSpanLat = spanMeters / 2 / metersPerDegLat;

  const minLng = centerLng - halfSpanLng;
  const maxLng = centerLng + halfSpanLng;
  const minLat = centerLat - halfSpanLat;
  const maxLat = centerLat + halfSpanLat;

  const minTileX = Math.floor(lngToTileX(minLng, z));
  const maxTileX = Math.floor(lngToTileX(maxLng, z));
  const minTileY = Math.floor(latToTileY(maxLat, z));
  const maxTileY = Math.floor(latToTileY(minLat, z));

  const tilePromises: Promise<[string, ImageData | null]>[] = [];
  for (let tx = minTileX; tx <= maxTileX; tx++) {
    for (let ty = minTileY; ty <= maxTileY; ty++) {
      const key = `${z}/${tx}/${ty}`;
      tilePromises.push(
        fetchTerrariumTile(z, tx, ty).then((data) => [key, data])
      );
    }
  }

  const loadedEntries = await Promise.all(tilePromises);
  const tileMap = new Map<string, ImageData>();
  for (const [k, v] of loadedEntries) {
    if (v) tileMap.set(k, v);
  }

  if (tileMap.size === 0) {
    return generateProceduralFallback(
      centerLng,
      centerLat,
      summitElevation,
      gridSize,
      spanMeters
    );
  }

  const rawElevations = new Float32Array(gridSize * gridSize);
  let rawMax = -Infinity;
  let rawMin = Infinity;

  for (let row = 0; row < gridSize; row++) {
    const lat = maxLat - (row / (gridSize - 1)) * (maxLat - minLat);
    for (let col = 0; col < gridSize; col++) {
      const lng = minLng + (col / (gridSize - 1)) * (maxLng - minLng);
      const val = sampleElevationFromTiles(lng, lat, z, tileMap) ?? 4800;
      rawElevations[row * gridSize + col] = val;
      if (val > rawMax) rawMax = val;
      if (val < rawMin) rawMin = val;
    }
  }

  const smoothed = new Float32Array(gridSize * gridSize);
  let minElevation = Infinity;
  let maxElevation = -Infinity;

  const summitBoost =
    rawMax > 5000 && rawMax < summitElevation
      ? (summitElevation - rawMin) / (rawMax - rawMin)
      : 1.0;

  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      let sum = 0;
      let weightSum = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = Math.min(gridSize - 1, Math.max(0, r + dr));
          const nc = Math.min(gridSize - 1, Math.max(0, c + dc));
          const w = dr === 0 && dc === 0 ? 4 : dr === 0 || dc === 0 ? 2 : 1;
          sum += rawElevations[nr * gridSize + nc] * w;
          weightSum += w;
        }
      }
      let val = sum / weightSum;
      val = rawMin + (val - rawMin) * summitBoost;

      smoothed[r * gridSize + c] = val;
      if (val < minElevation) minElevation = val;
      if (val > maxElevation) maxElevation = val;
    }
  }

  return {
    elevations: smoothed,
    gridSize,
    spanMeters,
    minElevation: minElevValue(minElevation),
    maxElevation,
    centerLng,
    centerLat,
  };
}

function minElevValue(v: number) {
  return isFinite(v) ? v : 4000;
}

export function sampleDemAtLngLat(
  dem: DemGridResult,
  lng: number,
  lat: number
): number {
  const metersPerDegLat = 111320;
  const metersPerDegLng = 111320 * Math.cos((dem.centerLat * Math.PI) / 180);

  const dxMeters = (lng - dem.centerLng) * metersPerDegLng;
  const dzMeters = -(lat - dem.centerLat) * metersPerDegLat;

  const u = dxMeters / dem.spanMeters + 0.5;
  const v = dzMeters / dem.spanMeters + 0.5;

  const colFloat = Math.min(dem.gridSize - 1.001, Math.max(0, u * (dem.gridSize - 1)));
  const rowFloat = Math.min(dem.gridSize - 1.001, Math.max(0, v * (dem.gridSize - 1)));

  const c0 = Math.floor(colFloat);
  const r0 = Math.floor(rowFloat);
  const c1 = Math.min(dem.gridSize - 1, c0 + 1);
  const r1 = Math.min(dem.gridSize - 1, r0 + 1);

  const tx = colFloat - c0;
  const ty = rowFloat - r0;

  const e00 = dem.elevations[r0 * dem.gridSize + c0];
  const e10 = dem.elevations[r0 * dem.gridSize + c1];
  const e01 = dem.elevations[r1 * dem.gridSize + c0];
  const e11 = dem.elevations[r1 * dem.gridSize + c1];

  const top = e00 * (1 - tx) + e10 * tx;
  const bottom = e01 * (1 - tx) + e11 * tx;
  return top * (1 - ty) + bottom * ty;
}

export function lngLatToWorldXYZ(
  dem: DemGridResult,
  lng: number,
  lat: number,
  elevationMeters: number,
  exaggeration: number,
  baseRefElevation = 3600
): [number, number, number] {
  const scale = 0.01;
  const metersPerDegLat = 111320;
  const metersPerDegLng = 111320 * Math.cos((dem.centerLat * Math.PI) / 180);

  const dxMeters = (lng - dem.centerLng) * metersPerDegLng;
  const dzMeters = -(lat - dem.centerLat) * metersPerDegLat;
  const dyMeters = Math.max(0, elevationMeters - baseRefElevation) * exaggeration;

  return [dxMeters * scale, dyMeters * scale, dzMeters * scale];
}
