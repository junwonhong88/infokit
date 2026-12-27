/**
 * Minimal, dependency-free PKZIP (STORE method 0, UTF-8 filenames) archive builder.
 * Runs 100% locally in browser memory with standard CRC-32 checksums.
 *
 * NOTE ON COMPRESSION:
 * Currently implements uncompressed PKZIP STORE (method 0) only, keeping memory
 * usage low and packaging fast for already-compressed formats (PDF/JPG/PNG/WebP/XLSX).
 * The ZipCompressionMethod type reserves space for an optional future 'deflate'
 * strategy (e.g. browser CompressionStream('deflate-raw')) without adding packages.
 */

export type ZipCompressionMethod = 'store';

export interface ZipFileEntry {
  name: string;
  data: Uint8Array;
}

const MAX_ZIP32_ENTRIES = 65535;
const MAX_ZIP32_OFFSET = 0xffffffff;

const CRC_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let j = 0; j < 8; j++) {
    c = (c & 1) ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[i] = c >>> 0;
}

export function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

export function sanitizeZipEntryName(raw: string, fallbackIdx: number): string {
  const normalized = raw
    .replace(/\\/g, '/')
    .replace(/[\u0000-\u001f\u007f]/g, '_')
    .replace(/^[A-Za-z]:/, '')
    .trim();
  const safeSegments = normalized
    .split('/')
    .map((seg) => seg.trim())
    .filter((seg) => seg.length > 0 && seg !== '.' && seg !== '..');
  const cleaned = safeSegments.join('/');
  return cleaned || `file-${fallbackIdx + 1}.bin`;
}

function toDosTimeDate(date: Date): {dosTime: number; dosDate: number} {
  const year = Math.max(1980, date.getFullYear());
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const seconds = Math.floor(date.getSeconds() / 2);
  const dosTime = ((hours & 0x1f) << 11) | ((minutes & 0x3f) << 5) | (seconds & 0x1f);
  const dosDate = (((year - 1980) & 0x7f) << 9) | ((month & 0x0f) << 5) | (day & 0x1f);
  return {dosTime, dosDate};
}

interface ZipSections {
  localParts: Uint8Array[];
  centralParts: Uint8Array[];
  eocd: Uint8Array;
  totalLength: number;
}

function buildZipSections(entries: ZipFileEntry[]): ZipSections {
  if (entries.length > MAX_ZIP32_ENTRIES) {
    throw new RangeError(`ZIP32 entry limit (${MAX_ZIP32_ENTRIES}) exceeded.`);
  }

  const encoder = new TextEncoder();
  const {dosTime, dosDate} = toDosTimeDate(new Date());
  const usedNamesLower = new Set<string>();

  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  entries.forEach((entry, idx) => {
    let safeName = sanitizeZipEntryName(entry.name, idx);
    if (usedNamesLower.has(safeName.toLowerCase())) {
      const dot = safeName.lastIndexOf('.');
      const slash = safeName.lastIndexOf('/');
      const hasExt = dot > slash + 1;
      const stem = hasExt ? safeName.slice(0, dot) : safeName;
      const ext = hasExt ? safeName.slice(dot) : '';
      let counter = 2;
      while (usedNamesLower.has(`${stem}-${counter}${ext}`.toLowerCase())) {
        counter += 1;
      }
      safeName = `${stem}-${counter}${ext}`;
    }
    usedNamesLower.add(safeName.toLowerCase());

    const nameBytes = encoder.encode(safeName);
    const data = entry.data;
    const checksum = crc32(data);
    const size = data.byteLength;

    if (offset + 30 + nameBytes.byteLength + size > MAX_ZIP32_OFFSET) {
      throw new RangeError('ZIP32 4GB archive offset limit exceeded.');
    }

    // Local File Header (30 bytes + UTF-8 filename)
    const lfh = new Uint8Array(30 + nameBytes.byteLength);
    const ldv = new DataView(lfh.buffer);
    ldv.setUint32(0, 0x04034b50, true); // Local file header signature
    ldv.setUint16(4, 20, true); // Version needed (2.0)
    ldv.setUint16(6, 0x0800, true); // General purpose bit 11: UTF-8 filename
    ldv.setUint16(8, 0, true); // Compression method 0: STORE (uncompressed)
    ldv.setUint16(10, dosTime, true);
    ldv.setUint16(12, dosDate, true);
    ldv.setUint32(14, checksum, true);
    ldv.setUint32(18, size, true); // Compressed size == uncompressed size (STORE)
    ldv.setUint32(22, size, true);
    ldv.setUint16(26, nameBytes.byteLength, true);
    ldv.setUint16(28, 0, true); // Extra field length
    lfh.set(nameBytes, 30);

    localParts.push(lfh, data);

    // Central Directory Header (46 bytes + UTF-8 filename)
    const cdh = new Uint8Array(46 + nameBytes.byteLength);
    const cdv = new DataView(cdh.buffer);
    cdv.setUint32(0, 0x02014b50, true); // Central directory signature
    cdv.setUint16(4, 20, true); // Version made by
    cdv.setUint16(6, 20, true); // Version needed
    cdv.setUint16(8, 0x0800, true); // Bit 11: UTF-8 filename
    cdv.setUint16(10, 0, true); // Method 0: STORE (uncompressed)
    cdv.setUint16(12, dosTime, true);
    cdv.setUint16(14, dosDate, true);
    cdv.setUint32(16, checksum, true);
    cdv.setUint32(20, size, true);
    cdv.setUint32(24, size, true);
    cdv.setUint16(28, nameBytes.byteLength, true);
    cdv.setUint16(30, 0, true); // Extra length
    cdv.setUint16(32, 0, true); // Comment length
    cdv.setUint16(34, 0, true); // Disk number start
    cdv.setUint16(36, 0, true); // Internal attributes
    cdv.setUint32(38, 0, true); // External attributes
    cdv.setUint32(42, offset, true); // Relative offset of local header
    cdh.set(nameBytes, 46);

    centralParts.push(cdh);
    offset += lfh.byteLength + size;
  });

  const centralSize = centralParts.reduce((s, p) => s + p.byteLength, 0);
  const eocd = new Uint8Array(22);
  const edv = new DataView(eocd.buffer);
  edv.setUint32(0, 0x06054b50, true); // End of central directory signature
  edv.setUint16(4, 0, true);
  edv.setUint16(6, 0, true);
  edv.setUint16(8, entries.length, true);
  edv.setUint16(10, entries.length, true);
  edv.setUint32(12, centralSize, true);
  edv.setUint32(16, offset, true);
  edv.setUint16(20, 0, true);

  return {
    localParts,
    centralParts,
    eocd,
    totalLength: offset + centralSize + eocd.byteLength,
  };
}

export function buildZipUint8Array(entries: ZipFileEntry[]): Uint8Array {
  const {localParts, centralParts, eocd, totalLength} = buildZipSections(entries);
  const out = new Uint8Array(totalLength);
  let pos = 0;
  for (const part of localParts) {
    out.set(part, pos);
    pos += part.byteLength;
  }
  for (const part of centralParts) {
    out.set(part, pos);
    pos += part.byteLength;
  }
  out.set(eocd, pos);
  return out;
}

/**
 * Memory-efficient Blob builder: streams header and payload slices straight into
 * `new Blob(parts)` instead of allocating two extra full-size contiguous copies.
 */
export function createZipBlob(entries: ZipFileEntry[]): Blob {
  const {localParts, centralParts, eocd} = buildZipSections(entries);
  const parts: BlobPart[] = [];
  for (const part of localParts) {
    parts.push(part as unknown as BlobPart);
  }
  for (const part of centralParts) {
    parts.push(part as unknown as BlobPart);
  }
  parts.push(eocd as unknown as BlobPart);
  return new Blob(parts, {type: 'application/zip'});
}
