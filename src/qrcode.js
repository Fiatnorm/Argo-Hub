/**
 * Zero-dependency pure JavaScript QR Code generator outputting crisp inline SVG.
 * Implements ISO/IEC 18004 Byte Mode, Error Correction Level L, Versions 1..15
 * (up to 520 UTF-8 bytes capacity), Reed-Solomon GF(256), alignment patterns,
 * format/version BCH info, and penalty-based optimal mask selection.
 */

// GF(256) log / exp tables with primitive polynomial 0x11D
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

function gfMul(a, b) {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

const RS_GEN_CACHE = new Map();

function rsGeneratorPoly(ecLen) {
  if (RS_GEN_CACHE.has(ecLen)) return RS_GEN_CACHE.get(ecLen);
  let poly = [1];
  for (let i = 0; i < ecLen; i++) {
    const next = new Array(poly.length + 1).fill(0);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  RS_GEN_CACHE.set(ecLen, poly);
  return poly;
}

function rsComputeEC(data, ecLen) {
  const gen = rsGeneratorPoly(ecLen);
  const res = new Uint8Array(data.length + ecLen);
  res.set(data, 0);
  for (let i = 0; i < data.length; i++) {
    const coef = res[i];
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j++) {
        res[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return res.slice(data.length);
}

// Version specs for EC Level L: [totalCodewords, ecPerBlock, g1Blocks, g1Data, g2Blocks, g2Data]
const VERSION_L_SPECS = [
  null,
  [26, 7, 1, 19, 0, 0],     // V1:  17 bytes max
  [44, 10, 1, 34, 0, 0],    // V2:  32 bytes max
  [70, 15, 1, 55, 0, 0],    // V3:  53 bytes max
  [100, 20, 1, 80, 0, 0],   // V4:  78 bytes max
  [134, 26, 1, 108, 0, 0],  // V5:  106 bytes max
  [172, 18, 2, 68, 0, 0],   // V6:  134 bytes max
  [196, 20, 2, 78, 0, 0],   // V7:  154 bytes max
  [242, 24, 2, 97, 0, 0],   // V8:  192 bytes max
  [292, 30, 2, 116, 0, 0],  // V9:  230 bytes max
  [346, 18, 2, 68, 2, 69],  // V10: 271 bytes max
  [404, 20, 4, 81, 0, 0],   // V11: 321 bytes max
  [466, 24, 2, 92, 2, 93],  // V12: 367 bytes max
  [532, 26, 4, 107, 0, 0],  // V13: 425 bytes max
  [581, 30, 3, 115, 1, 116],// V14: 458 bytes max
  [655, 22, 5, 87, 1, 88],  // V15: 520 bytes max
];

const ALIGNMENT_POS = [
  [],
  [],
  [6, 18],
  [6, 22],
  [6, 26],
  [6, 30],
  [6, 34],
  [6, 22, 38],
  [6, 24, 42],
  [6, 26, 46],
  [6, 28, 50],
  [6, 30, 54],
  [6, 32, 58],
  [6, 34, 62],
  [6, 26, 46, 66],
  [6, 26, 48, 70],
];

function chooseVersion(byteLen) {
  for (let v = 1; v < VERSION_L_SPECS.length; v++) {
    const [, , g1b, g1d, g2b, g2d] = VERSION_L_SPECS[v];
    const totalData = g1b * g1d + g2b * g2d;
    const countBits = v <= 9 ? 8 : 16;
    const capacityBytes = Math.floor((totalData * 8 - 4 - countBits) / 8);
    if (byteLen <= capacityBytes) return v;
  }
  throw new Error('QR 内容过长（超过 520 字节），请缩短域名或 KEY 长度');
}

function buildDataCodewords(bytes, version) {
  const [, , g1b, g1d, g2b, g2d] = VERSION_L_SPECS[version];
  const totalData = g1b * g1d + g2b * g2d;
  const bits = [];

  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i--) {
      bits.push((val >>> i) & 1);
    }
  };

  // Byte mode indicator: 0100
  pushBits(0b0100, 4);
  // Character count indicator
  pushBits(bytes.length, version <= 9 ? 8 : 16);
  // Payload bytes
  for (const b of bytes) {
    pushBits(b, 8);
  }
  // Terminator (up to 4 zero bits)
  const remaining = totalData * 8 - bits.length;
  for (let i = 0; i < Math.min(4, remaining); i++) bits.push(0);
  // Byte alignment
  while (bits.length % 8 !== 0) bits.push(0);

  const codewords = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let j = 0; j < 8; j++) {
      byte = (byte << 1) | bits[i + j];
    }
    codewords.push(byte);
  }

  // Pad codewords alternating 0xEC, 0x11
  let toggle = true;
  while (codewords.length < totalData) {
    codewords.push(toggle ? 0xec : 0x11);
    toggle = !toggle;
  }

  return codewords;
}

function interleaveBlocks(dataCodewords, version) {
  const [, ecLen, g1b, g1d, g2b, g2d] = VERSION_L_SPECS[version];
  const dataBlocks = [];
  const ecBlocks = [];
  let offset = 0;

  for (let i = 0; i < g1b; i++) {
    const block = dataCodewords.slice(offset, offset + g1d);
    offset += g1d;
    dataBlocks.push(block);
    ecBlocks.push(Array.from(rsComputeEC(block, ecLen)));
  }
  for (let i = 0; i < g2b; i++) {
    const block = dataCodewords.slice(offset, offset + g2d);
    offset += g2d;
    dataBlocks.push(block);
    ecBlocks.push(Array.from(rsComputeEC(block, ecLen)));
  }

  const out = [];
  const maxDataLen = Math.max(g1d, g2d);
  for (let i = 0; i < maxDataLen; i++) {
    for (const blk of dataBlocks) {
      if (i < blk.length) out.push(blk[i]);
    }
  }
  for (let i = 0; i < ecLen; i++) {
    for (const blk of ecBlocks) {
      out.push(blk[i]);
    }
  }
  return out;
}

function bchFormatInfo(ecFormatBits, maskPattern) {
  const data = (ecFormatBits << 3) | maskPattern;
  let rem = data << 10;
  const poly = 0x537;
  for (let i = 14; i >= 10; i--) {
    if ((rem >>> i) & 1) {
      rem ^= poly << (i - 10);
    }
  }
  return ((data << 10) | rem) ^ 0x5412;
}

function bchVersionInfo(version) {
  let rem = version << 12;
  const poly = 0x1f25;
  for (let i = 17; i >= 12; i--) {
    if ((rem >>> i) & 1) {
      rem ^= poly << (i - 12);
    }
  }
  return (version << 12) | rem;
}

function createEmptyMatrix(size) {
  return Array.from({ length: size }, () => new Int8Array(size).fill(-1));
}

function setFinder(mat, row, col) {
  const size = mat.length;
  for (let r = -1; r <= 7; r++) {
    for (let c = -1; c <= 7; c++) {
      const rr = row + r;
      const cc = col + c;
      if (rr < 0 || cc < 0 || rr >= size || cc >= size) continue;
      const inOuter = r >= 0 && r <= 6 && c >= 0 && c <= 6;
      const onBorder = r === 0 || r === 6 || c === 0 || c === 6;
      const inCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
      mat[rr][cc] = inOuter && (onBorder || inCenter) ? 1 : 0;
    }
  }
}

function setAlignment(mat, row, col) {
  for (let r = -2; r <= 2; r++) {
    for (let c = -2; c <= 2; c++) {
      const dark = Math.max(Math.abs(r), Math.abs(c)) !== 1;
      mat[row + r][col + c] = dark ? 1 : 0;
    }
  }
}

function buildBaseMatrix(version) {
  const size = version * 4 + 17;
  const mat = createEmptyMatrix(size);

  // Finder patterns
  setFinder(mat, 0, 0);
  setFinder(mat, 0, size - 7);
  setFinder(mat, size - 7, 0);

  // Alignment patterns
  const pos = ALIGNMENT_POS[version];
  for (let i = 0; i < pos.length; i++) {
    for (let j = 0; j < pos.length; j++) {
      if (
        (i === 0 && j === 0) ||
        (i === 0 && j === pos.length - 1) ||
        (i === pos.length - 1 && j === 0)
      ) {
        continue;
      }
      setAlignment(mat, pos[i], pos[j]);
    }
  }

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    const bit = i % 2 === 0 ? 1 : 0;
    if (mat[6][i] === -1) mat[6][i] = bit;
    if (mat[i][6] === -1) mat[i][6] = bit;
  }

  // Dark module
  mat[size - 8][8] = 1;

  // Reserve format info areas (value -2 = reserved function module)
  for (let i = 0; i <= 8; i++) {
    if (mat[8][i] === -1) mat[8][i] = -2;
    if (mat[i][8] === -1) mat[i][8] = -2;
  }
  for (let i = size - 8; i < size; i++) {
    if (mat[8][i] === -1) mat[8][i] = -2;
    if (mat[i][8] === -1) mat[i][8] = -2;
  }

  // Version info for V >= 7
  if (version >= 7) {
    const vInfo = bchVersionInfo(version);
    for (let i = 0; i < 18; i++) {
      const bit = (vInfo >>> i) & 1;
      const a = size - 11 + (i % 3);
      const b = Math.floor(i / 3);
      mat[b][a] = bit;
      mat[a][b] = bit;
    }
  }

  return mat;
}

function applyFormatInfo(mat, maskPattern) {
  const size = mat.length;
  // EC Level L indicator = 01
  const info = bchFormatInfo(0b01, maskPattern);

  for (let i = 0; i < 15; i++) {
    const bit = (info >>> i) & 1;
    // Vertical around top-left & bottom-left
    if (i < 6) mat[i][8] = bit;
    else if (i < 8) mat[i + 1][8] = bit;
    else mat[size - 15 + i][8] = bit;

    // Horizontal around top-left & top-right
    if (i < 8) mat[8][size - 1 - i] = bit;
    else if (i < 9) mat[8][15 - i] = bit;
    else mat[8][14 - i] = bit;
  }
}

function maskBit(mask, r, c) {
  switch (mask) {
    case 0: return (r + c) % 2 === 0;
    case 1: return r % 2 === 0;
    case 2: return c % 3 === 0;
    case 3: return (r + c) % 3 === 0;
    case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
    case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
    case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
    default: return false;
  }
}

function placeDataAndMask(base, bits, maskPattern) {
  const size = base.length;
  const mat = base.map((row) => Int8Array.from(row));

  let bitIdx = 0;
  let upward = true;
  for (let col = size - 1; col >= 1; col -= 2) {
    if (col === 6) col--; // skip vertical timing column
    for (let step = 0; step < size; step++) {
      const r = upward ? size - 1 - step : step;
      for (let dc = 0; dc < 2; dc++) {
        const c = col - dc;
        if (mat[r][c] !== -1) continue;
        let dark = bitIdx < bits.length ? bits[bitIdx++] : 0;
        if (maskBit(maskPattern, r, c)) dark ^= 1;
        mat[r][c] = dark;
      }
    }
    upward = !upward;
  }

  applyFormatInfo(mat, maskPattern);
  return mat;
}

function computePenalty(mat) {
  const size = mat.length;
  let score = 0;

  // Rule 1: consecutive modules in rows and columns
  for (let r = 0; r < size; r++) {
    let run = 1;
    for (let c = 1; c < size; c++) {
      if (mat[r][c] === mat[r][c - 1]) {
        run++;
      } else {
        if (run >= 5) score += 3 + (run - 5);
        run = 1;
      }
    }
    if (run >= 5) score += 3 + (run - 5);
  }
  for (let c = 0; c < size; c++) {
    let run = 1;
    for (let r = 1; r < size; r++) {
      if (mat[r][c] === mat[r - 1][c]) {
        run++;
      } else {
        if (run >= 5) score += 3 + (run - 5);
        run = 1;
      }
    }
    if (run >= 5) score += 3 + (run - 5);
  }

  // Rule 2: 2x2 blocks
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const v = mat[r][c];
      if (v === mat[r][c + 1] && v === mat[r + 1][c] && v === mat[r + 1][c + 1]) {
        score += 3;
      }
    }
  }

  // Rule 4: dark ratio balance
  let darkCount = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) darkCount += mat[r][c];
  }
  const pct = (darkCount * 100) / (size * size);
  score += Math.floor(Math.abs(pct - 50) / 5) * 10;

  return score;
}

const QR_TEXT_ENCODER = new TextEncoder();

/**
 * Generate a QR code boolean matrix (array of Int8Array of 0/1).
 */
export function generateQRMatrix(text) {
  const bytes = QR_TEXT_ENCODER.encode(String(text || ''));
  const version = chooseVersion(bytes.length);
  const dataCodewords = buildDataCodewords(bytes, version);
  const finalCodewords = interleaveBlocks(dataCodewords, version);
  const base = buildBaseMatrix(version);
  const bits = [];
  for (const cw of finalCodewords) {
    for (let i = 7; i >= 0; i--) bits.push((cw >>> i) & 1);
  }

  let bestMat = null;
  let bestScore = Infinity;

  for (let mask = 0; mask < 8; mask++) {
    const candidate = placeDataAndMask(base, bits, mask);
    const score = computePenalty(candidate);
    if (score < bestScore) {
      bestScore = score;
      bestMat = candidate;
    }
  }

  return bestMat;
}

const QR_SVG_CACHE = new Map();
const QR_SVG_CACHE_MAX = 32;

/**
 * Render a QR code SVG string with quiet zone margin.
 * Caches recent identical renders (bounded LRU-style eviction) for instant reuse.
 */
export function generateQRSvg(text, { margin = 2, dark = '#1c1b1d', light = '#ffffff' } = {}) {
  const key = `${margin}|${dark}|${light}|${text}`;
  const cached = QR_SVG_CACHE.get(key);
  if (cached) {
    return cached;
  }

  const mat = generateQRMatrix(text);
  const size = mat.length;
  const total = size + margin * 2;
  const parts = [];

  for (let r = 0; r < size; r++) {
    let c = 0;
    while (c < size) {
      if (mat[r][c] === 1) {
        const start = c;
        while (c < size && mat[r][c] === 1) c++;
        parts.push(`M${start + margin},${r + margin}h${c - start}v1h-${c - start}z`);
      } else {
        c++;
      }
    }
  }

  const svg = `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges"><rect width="${total}" height="${total}" fill="${light}"/><path d="${parts.join('')}" fill="${dark}"/></svg>`;
  if (QR_SVG_CACHE.size >= QR_SVG_CACHE_MAX) {
    const oldest = QR_SVG_CACHE.keys().next().value;
    if (oldest !== undefined) QR_SVG_CACHE.delete(oldest);
  }
  QR_SVG_CACHE.set(key, svg);
  return svg;
}
