'use strict';
/* Składa pliki PNG w jeden plik ICO (wpisy PNG są obsługiwane przez
   Windows Vista+ i electron-builder). Używane przez tools/make-icons.ps1. */

const fs = require('fs');
const path = require('path');

const inputDir = process.argv[2];
const outputFile = process.argv[3];
const sizes = [16, 24, 32, 48, 64, 128, 256];

if (!inputDir || !outputFile) {
  console.error('Użycie: node tools/make-ico.js <folder-png> <wyjściowy.ico>');
  process.exit(1);
}

const images = sizes.map((size) => {
  const file = path.join(inputDir, `icon-${size}.png`);
  if (!fs.existsSync(file)) throw new Error('Brak pliku: ' + file);
  return { size, data: fs.readFileSync(file) };
});

const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(images.length, 4);

const entries = [];
let offset = 6 + images.length * 16;

for (const image of images) {
  const entry = Buffer.alloc(16);
  entry.writeUInt8(image.size >= 256 ? 0 : image.size, 0);
  entry.writeUInt8(image.size >= 256 ? 0 : image.size, 1);
  entry.writeUInt8(0, 2);
  entry.writeUInt8(0, 3);
  entry.writeUInt16LE(1, 4);
  entry.writeUInt16LE(32, 6);
  entry.writeUInt32LE(image.data.length, 8);
  entry.writeUInt32LE(offset, 12);
  entries.push(entry);
  offset += image.data.length;
}

fs.writeFileSync(outputFile, Buffer.concat([header, ...entries, ...images.map((i) => i.data)]));
console.log('Zapisano ' + outputFile);
