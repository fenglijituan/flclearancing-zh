// 生成风力清新狂扩展图标（PNG）
// 使用纯 Node.js + zlib，无依赖
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

// CRC32 表
const crcTable = (() => {
  const t = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = ((c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1));
    }
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let crc = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) {
    crc = crcTable[(crc ^ buf[i]) & 0xFF] ^ (crc >>> 8);
  }
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

function makeChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

// 创建 PNG（8bit RGBA）
function createPNG(width, height, pixelFn) {
  const signature = Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]);

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;   // 位深
  ihdr[9] = 6;   // 颜色类型 RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const rowSize = width * 4 + 1;
  const rawData = Buffer.alloc(rowSize * height);
  for (let y = 0; y < height; y++) {
    rawData[y * rowSize] = 0; // 过滤器：无
    for (let x = 0; x < width; x++) {
      const [r, g, b, a] = pixelFn(x, y);
      const offset = y * rowSize + 1 + x * 4;
      rawData[offset]     = r;
      rawData[offset + 1] = g;
      rawData[offset + 2] = b;
      rawData[offset + 3] = a;
    }
  }

  const compressed = zlib.deflateSync(rawData);
  return Buffer.concat([
    signature,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', compressed),
    makeChunk('IEND', Buffer.alloc(0))
  ]);
}

// 风力图标：圆形渐变背景 + 风螺旋纹路
function makeIcon(size) {
  return createPNG(size, size, (x, y) => {
    const cx = size / 2, cy = size / 2;
    const dx = x - cx, dy = y - cy;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const radius = size * 0.46;

    if (dist > radius) return [0, 0, 0, 0]; // 圆外透明

    // 圆内：薄荷绿 -> 深青 渐变
    const t = dist / radius;
    let r = Math.round(168 + (26 - 168) * t);
    let g = Math.round(230 + (64 - 230) * t);
    let b = Math.round(207 + (96 - 207) * t);

    // 风螺旋：基于角度 + 半径的 sin 波纹
    const angle = Math.atan2(dy, dx);
    const swirl1 = Math.sin(angle * 3 + dist * 0.35);
    const swirl2 = Math.sin(angle * 2 - dist * 0.22 + 1.5);

    if (dist < radius * 0.88 && dist > radius * 0.18) {
      // 第一条风线（白色亮纹）
      if (swirl1 > 0.78) {
        const intensity = (swirl1 - 0.78) / 0.22;
        r = Math.round(r + (255 - r) * intensity * 0.75);
        g = Math.round(g + (255 - g) * intensity * 0.75);
        b = Math.round(b + (255 - b) * intensity * 0.75);
      }
      // 第二条风线（较暗）
      if (swirl2 > 0.85) {
        const intensity = (swirl2 - 0.85) / 0.15;
        r = Math.round(r * (1 - intensity * 0.4));
        g = Math.round(g * (1 - intensity * 0.4));
        b = Math.round(b * (1 - intensity * 0.4));
      }
    }

    return [r, g, b, 255];
  });
}

const outDir = path.join(__dirname, 'assets', 'icons');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'icon16.png'),  makeIcon(16));
fs.writeFileSync(path.join(outDir, 'icon48.png'),  makeIcon(48));
fs.writeFileSync(path.join(outDir, 'icon128.png'), makeIcon(128));
console.log('图标生成完成:', outDir);
