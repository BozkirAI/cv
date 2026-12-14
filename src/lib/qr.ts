/**
 * Lightweight, zero-dependency ISO/IEC 18004 QR Code encoder (Byte mode, ECC Level L/M, Versions 1–6)
 * Generates crisp vector SVG modules offline for GitHub / Portfolio links on A4 CV sheets.
 */

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);

(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(ecCount: number): Uint8Array {
  let poly = new Uint8Array([1]);
  for (let i = 0; i < ecCount; i++) {
    const next = new Uint8Array(poly.length + 1);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function rsRemainder(data: Uint8Array, ecCount: number): Uint8Array {
  const gen = rsGeneratorPoly(ecCount);
  const rem = new Uint8Array(ecCount);
  for (let i = 0; i < data.length; i++) {
    const factor = data[i] ^ rem[0];
    rem.copyWithin(0, 1);
    rem[ecCount - 1] = 0;
    if (factor !== 0) {
      for (let j = 0; j < ecCount; j++) {
        rem[j] ^= gfMul(gen[j + 1], factor);
      }
    }
  }
  return rem;
}

interface VersionSpec {
  version: number;
  size: number;
  totalCodewords: number;
  ecPerBlock: number;
  blocks: number;
  alignCenters: number[];
}

// ECC Level L specs (supports up to 134 UTF-8 bytes comfortably for any portfolio/GitHub URL)
const SPECS_L: VersionSpec[] = [
  { version: 1, size: 21, totalCodewords: 26, ecPerBlock: 7, blocks: 1, alignCenters: [] },
  { version: 2, size: 25, totalCodewords: 44, ecPerBlock: 10, blocks: 1, alignCenters: [6, 18] },
  { version: 3, size: 29, totalCodewords: 70, ecPerBlock: 15, blocks: 1, alignCenters: [6, 22] },
  { version: 4, size: 33, totalCodewords: 100, ecPerBlock: 20, blocks: 1, alignCenters: [6, 26] },
  { version: 5, size: 37, totalCodewords: 134, ecPerBlock: 26, blocks: 1, alignCenters: [6, 30] },
  { version: 6, size: 41, totalCodewords: 172, ecPerBlock: 18, blocks: 2, alignCenters: [6, 34] },
];

// Format info bits for ECC Level L (01) and Mask 0..7 (precomputed BCH 15,5 masked with 0x5412)
const FORMAT_BITS_L = [
  0x77c4, 0x72f3, 0x7daa, 0x789d, 0x662f, 0x6318, 0x6c41, 0x6976,
];

function encodeDataBytes(text: string): { spec: VersionSpec; codewords: Uint8Array } {
  const utf8 = new TextEncoder().encode(text.slice(0, 128));
  let chosen = SPECS_L[SPECS_L.length - 1];
  for (const spec of SPECS_L) {
    const dataCapacity = spec.totalCodewords - spec.ecPerBlock * spec.blocks;
    if (utf8.length + 2 <= dataCapacity) {
      chosen = spec;
      break;
    }
  }

  const dataCapacity = chosen.totalCodewords - chosen.ecPerBlock * chosen.blocks;
  const bits: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
  };

  // Mode: Byte (0100)
  pushBits(0b0100, 4);
  pushBits(utf8.length, 8);
  for (const b of utf8) pushBits(b, 8);

  // Terminator
  const maxBits = dataCapacity * 8;
  const term = Math.min(4, maxBits - bits.length);
  pushBits(0, term);
  while (bits.length % 8 !== 0) bits.push(0);

  const data = new Uint8Array(dataCapacity);
  for (let i = 0; i < bits.length / 8; i++) {
    let byte = 0;
    for (let b = 0; b < 8; b++) byte = (byte << 1) | bits[i * 8 + b];
    data[i] = byte;
  }

  let padIdx = bits.length / 8;
  const pads = [0xec, 0x11];
  let p = 0;
  while (padIdx < dataCapacity) {
    data[padIdx++] = pads[p++ % 2];
  }

  // Split into blocks & compute Reed-Solomon EC
  const blockDataLen = Math.floor(dataCapacity / chosen.blocks);
  const dataBlocks: Uint8Array[] = [];
  const ecBlocks: Uint8Array[] = [];
  for (let b = 0; b < chosen.blocks; b++) {
    const slice = data.slice(b * blockDataLen, (b + 1) * blockDataLen);
    dataBlocks.push(slice);
    ecBlocks.push(rsRemainder(slice, chosen.ecPerBlock));
  }

  const out = new Uint8Array(chosen.totalCodewords);
  let pos = 0;
  for (let i = 0; i < blockDataLen; i++) {
    for (let b = 0; b < chosen.blocks; b++) out[pos++] = dataBlocks[b][i];
  }
  for (let i = 0; i < chosen.ecPerBlock; i++) {
    for (let b = 0; b < chosen.blocks; b++) out[pos++] = ecBlocks[b][i];
  }

  return { spec: chosen, codewords: out };
}

export function generateQrMatrix(text: string): boolean[][] {
  const cleaned = text.trim() || "https://cv.bozkiredu.org";
  const { spec, codewords } = encodeDataBytes(cleaned);
  const size = spec.size;
  const modules: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));
  const isFunction: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

  const setFn = (r: number, c: number, dark: boolean) => {
    if (r < 0 || r >= size || c < 0 || c >= size) return;
    modules[r][c] = dark;
    isFunction[r][c] = true;
  };

  // Finder patterns + separators
  const drawFinder = (tr: number, tc: number) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = tr + dr;
        const c = tc + dc;
        if (r < 0 || r >= size || c < 0 || c >= size) continue;
        const dist = Math.max(Math.abs(dr - 3), Math.abs(dc - 3));
        const dark = dist !== 2 && dist !== 4;
        setFn(r, c, dark);
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    setFn(6, i, i % 2 === 0);
    setFn(i, 6, i % 2 === 0);
  }

  // Alignment patterns
  const centers = spec.alignCenters;
  for (let i = 0; i < centers.length; i++) {
    for (let j = 0; j < centers.length; j++) {
      const r = centers[i];
      const c = centers[j];
      if (isFunction[r][c]) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const dist = Math.max(Math.abs(dr), Math.abs(dc));
          setFn(r + dr, c + dc, dist !== 1);
        }
      }
    }
  }

  // Reserve format info + dark module
  for (let i = 0; i < 9; i++) {
    if (i !== 6) {
      isFunction[8][i] = true;
      isFunction[i][8] = true;
    }
  }
  for (let i = 0; i < 8; i++) {
    isFunction[8][size - 1 - i] = true;
    isFunction[size - 1 - i][8] = true;
  }
  setFn(size - 8, 8, true);

  // Place data bits (zigzag upwards/downwards)
  let bitIdx = 0;
  const totalBits = codewords.length * 8;
  let upward = true;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let step = 0; step < size; step++) {
      const r = upward ? size - 1 - step : step;
      for (let dx = 0; dx < 2; dx++) {
        const c = right - dx;
        if (!isFunction[r][c]) {
          let dark = false;
          if (bitIdx < totalBits) {
            dark = ((codewords[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1) === 1;
            bitIdx++;
          }
          // Mask 0: (r + c) % 2 === 0
          if ((r + c) % 2 === 0) dark = !dark;
          modules[r][c] = dark;
        }
      }
    }
    upward = !upward;
  }

  // Write format info for ECC L + Mask 0
  const fmt = FORMAT_BITS_L[0];
  for (let i = 0; i <= 5; i++) modules[8][i] = ((fmt >> (14 - i)) & 1) === 1;
  modules[8][7] = ((fmt >> 8) & 1) === 1;
  modules[8][8] = ((fmt >> 7) & 1) === 1;
  modules[7][8] = ((fmt >> 6) & 1) === 1;
  for (let i = 0; i < 6; i++) modules[5 - i][8] = ((fmt >> (5 - i)) & 1) === 1;

  for (let i = 0; i < 8; i++) modules[8][size - 1 - i] = ((fmt >> i) & 1) === 1;
  for (let i = 0; i < 7; i++) modules[size - 7 + i][8] = ((fmt >> (14 - i)) & 1) === 1;

  return modules;
}

export function qrMatrixToPath(matrix: boolean[][]): string {
  const parts: string[] = [];
  for (let r = 0; r < matrix.length; r++) {
    const row = matrix[r];
    for (let c = 0; c < row.length; c++) {
      if (row[c]) {
        parts.push(`M${c},${r}h1v1h-1z`);
      }
    }
  }
  return parts.join("");
}
