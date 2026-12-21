export interface JsonResult {
  ok: boolean;
  output: string;
  error?: string;
  line?: number;
  column?: number;
}

function locateJsonError(input: string, errMsg: string): {line?: number; column?: number} {
  const posMatch = errMsg.match(/position\s+(\d+)/i);
  if (posMatch) {
    const pos = Math.min(input.length, Number(posMatch[1]));
    const before = input.slice(0, pos);
    const lines = before.split('\n');
    return {line: lines.length, column: lines[lines.length - 1].length + 1};
  }
  const lcMatch = errMsg.match(/line\s+(\d+)\s+column\s+(\d+)/i);
  if (lcMatch) {
    return {line: Number(lcMatch[1]), column: Number(lcMatch[2])};
  }
  return {};
}

export function processJson(
  input: string,
  mode: 'format' | 'minify' | 'validate',
  indent = 2
): JsonResult {
  if (!input.trim()) {
    return {ok: false, output: '', error: 'Input is empty.'};
  }
  try {
    const parsed = JSON.parse(input);
    if (mode === 'validate') {
      const typeLabel = Array.isArray(parsed) ? `Array (${parsed.length} items)` : typeof parsed;
      return {ok: true, output: `Valid JSON — root type: ${typeLabel}`};
    }
    const output = mode === 'minify' ? JSON.stringify(parsed) : JSON.stringify(parsed, null, indent);
    return {ok: true, output};
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Invalid JSON';
    const loc = locateJsonError(input, msg);
    return {ok: false, output: '', error: msg, ...loc};
  }
}

export function jsonEscape(input: string): string {
  return JSON.stringify(input);
}

export function jsonUnescape(input: string): {ok: boolean; output: string; error?: string} {
  const trimmed = input.trim();
  if (!trimmed) return {ok: true, output: ''};
  try {
    const candidate = trimmed.startsWith('"') && trimmed.endsWith('"') ? trimmed : `"${trimmed}"`;
    const parsed = JSON.parse(candidate);
    if (typeof parsed !== 'string') {
      return {ok: false, output: '', error: 'Input does not represent an escaped JSON string.'};
    }
    return {ok: true, output: parsed};
  } catch (err) {
    return {ok: false, output: '', error: err instanceof Error ? err.message : 'Invalid escaped string'};
  }
}

export function utf8ToBase64(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function base64ToUtf8(input: string): {ok: boolean; output: string; error?: string} {
  try {
    const cleaned = input.replace(/\s+/g, '');
    const binary = atob(cleaned);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return {ok: true, output: new TextDecoder('utf-8', {fatal: true}).decode(bytes)};
  } catch (err) {
    return {ok: false, output: '', error: err instanceof Error ? err.message : 'Invalid Base64 input'};
  }
}

export function generateUuidV4List(count: number, uppercase = false): string[] {
  const n = Math.max(1, Math.min(100, Math.round(count)));
  const out: string[] = [];
  for (let i = 0; i < n; i++) {
    let id: string;
    if (typeof globalThis.crypto.randomUUID === 'function') {
      id = globalThis.crypto.randomUUID();
    } else {
      const bytes = new Uint8Array(16);
      globalThis.crypto.getRandomValues(bytes);
      bytes[6] = (bytes[6] & 0x0f) | 0x40;
      bytes[8] = (bytes[8] & 0x3f) | 0x80;
      const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
      id = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
    }
    out.push(uppercase ? id.toUpperCase() : id);
  }
  return out;
}

export function hexToRgb(hex: string): {r: number; g: number; b: number} | null {
  const cleaned = hex.trim().replace(/^#/, '');
  const full =
    cleaned.length === 3
      ? cleaned
          .split('')
          .map((c) => c + c)
          .join('')
      : cleaned;
  if (!/^[0-9a-f]{6}$/i.test(full)) return null;
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((n) => n.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

export function rgbToHsl(r: number, g: number, b: number): {h: number; s: number; l: number} {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }
  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function hslToRgb(h: number, s: number, l: number): {r: number; g: number; b: number} {
  const hn = (((h % 360) + 360) % 360) / 360;
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const ln = Math.max(0, Math.min(100, l)) / 100;
  if (sn === 0) {
    const v = Math.round(ln * 255);
    return {r: v, g: v, b: v};
  }
  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;
  return {
    r: Math.round(hue2rgb(p, q, hn + 1 / 3) * 255),
    g: Math.round(hue2rgb(p, q, hn) * 255),
    b: Math.round(hue2rgb(p, q, hn - 1 / 3) * 255),
  };
}

export function generatePaletteFromHex(
  baseHex: string,
  harmony: 'analogous' | 'complementary' | 'triadic' | 'monochrome'
): string[] {
  const rgb = hexToRgb(baseHex);
  if (!rgb) return [];
  const {h, s, l} = rgbToHsl(rgb.r, rgb.g, rgb.b);
  const toHex = (hh: number, ss: number, ll: number) => {
    const c = hslToRgb(hh, ss, ll);
    return rgbToHex(c.r, c.g, c.b);
  };
  if (harmony === 'complementary') {
    return [toHex(h, s, Math.max(15, l - 15)), toHex(h, s, l), toHex(h, Math.max(20, s - 15), Math.min(90, l + 22)), toHex(h + 180, s, l), toHex(h + 180, s, Math.max(18, l - 15))];
  }
  if (harmony === 'triadic') {
    return [toHex(h, s, l), toHex(h, s, Math.min(88, l + 18)), toHex(h + 120, s, l), toHex(h + 240, s, l), toHex(h + 240, s, Math.max(18, l - 15))];
  }
  if (harmony === 'monochrome') {
    return [toHex(h, s, 90), toHex(h, s, 72), toHex(h, s, 52), toHex(h, s, 35), toHex(h, s, 18)];
  }
  return [toHex(h - 30, s, l), toHex(h - 15, s, Math.min(85, l + 8)), toHex(h, s, l), toHex(h + 15, s, Math.max(20, l - 8)), toHex(h + 30, s, l)];
}

/** Pure text HTML formatter — never executes markup. */
export function formatHtml(raw: string, indentSize = 2): string {
  const voidTags = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
  const tokens = raw.replace(/>\s+</g, '><').replace(/(<[^>]+>)/g, '\n$1\n').split('\n').map((t) => t.trim()).filter(Boolean);
  let level = 0;
  const pad = () => ' '.repeat(level * indentSize);
  const out: string[] = [];

  for (const tok of tokens) {
    if (/^<\//.test(tok)) {
      level = Math.max(0, level - 1);
      out.push(pad() + tok);
    } else if (/^<([a-zA-Z0-9-]+)/.test(tok) && !tok.startsWith('<!') && !tok.startsWith('<?')) {
      const tag = tok.match(/^<([a-zA-Z0-9-]+)/)?.[1]?.toLowerCase() ?? '';
      out.push(pad() + tok);
      if (!tok.endsWith('/>') && !voidTags.has(tag)) {
        level++;
      }
    } else {
      out.push(pad() + tok);
    }
  }
  return out.join('\n');
}

/** Pure text CSS formatter — never executes styles. */
export function formatCss(raw: string, indentSize = 2): string {
  const ind = ' '.repeat(indentSize);
  let text = raw
    .replace(/\r?\n/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\s*\{\s*/g, ' {\n')
    .replace(/\s*;\s*/g, ';\n')
    .replace(/\s*\}\s*/g, '\n}\n')
    .trim();

  let level = 0;
  return text
    .split('\n')
    .map((line) => {
      const t = line.trim();
      if (!t) return '';
      if (t.startsWith('}')) level = Math.max(0, level - 1);
      const formatted = ind.repeat(level) + t;
      if (t.endsWith('{')) level++;
      return formatted;
    })
    .filter(Boolean)
    .join('\n');
}

/** Pure text JS formatter (basic brace/semicolon indentation) — never uses eval or Function. */
export function formatJavaScript(raw: string, indentSize = 2): string {
  const ind = ' '.repeat(indentSize);
  let inSingle = false;
  let inDouble = false;
  let inTemplate = false;
  let escaped = false;
  let out = '';
  let level = 0;

  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (escaped) {
      out += ch;
      escaped = false;
      continue;
    }
    if ((inSingle || inDouble || inTemplate) && ch === '\\') {
      out += ch;
      escaped = true;
      continue;
    }
    if (!inDouble && !inTemplate && ch === "'") {
      inSingle = !inSingle;
      out += ch;
      continue;
    }
    if (!inSingle && !inTemplate && ch === '"') {
      inDouble = !inDouble;
      out += ch;
      continue;
    }
    if (!inSingle && !inDouble && ch === '`') {
      inTemplate = !inTemplate;
      out += ch;
      continue;
    }
    if (inSingle || inDouble || inTemplate) {
      out += ch;
      continue;
    }
    if (ch === '{') {
      level++;
      out += ' {\n' + ind.repeat(level);
    } else if (ch === '}') {
      level = Math.max(0, level - 1);
      out = out.trimEnd() + '\n' + ind.repeat(level) + '}\n' + ind.repeat(level);
    } else if (ch === ';') {
      out += ';\n' + ind.repeat(level);
    } else {
      out += ch;
    }
  }
  return out
    .split('\n')
    .map((l) => l.replace(/\s+$/, ''))
    .filter((l, idx, arr) => l.length > 0 || (idx > 0 && arr[idx - 1].length > 0))
    .join('\n')
    .trim();
}

export async function computeWebCryptoHash(
  text: string,
  algorithm: 'SHA-256' | 'SHA-384' | 'SHA-512' | 'SHA-1'
): Promise<string> {
  const data = new TextEncoder().encode(text);
  const hashBuffer = await globalThis.crypto.subtle.digest(algorithm, data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function generateSecurePassword(options: {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  digits: boolean;
  symbols: boolean;
  excludeAmbiguous?: boolean;
}): {password: string; entropyBits: number; error?: string} {
  let upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let lower = 'abcdefghijklmnopqrstuvwxyz';
  let nums = '0123456789';
  const syms = '!@#$%^&*()-_=+[]{}|;:,.<>?';
  if (options.excludeAmbiguous) {
    upper = upper.replace(/[IO]/g, '');
    lower = lower.replace(/[lo]/g, '');
    nums = nums.replace(/[01]/g, '');
  }
  let pool = '';
  const required: string[] = [];
  if (options.uppercase) { pool += upper; required.push(upper); }
  if (options.lowercase) { pool += lower; required.push(lower); }
  if (options.digits) { pool += nums; required.push(nums); }
  if (options.symbols) { pool += syms; required.push(syms); }
  if (!pool) return {password: '', entropyBits: 0, error: 'Select at least one character type.'};

  const len = Math.max(4, Math.min(128, Math.round(options.length)));
  const rand = new Uint32Array(len + required.length);
  globalThis.crypto.getRandomValues(rand);

  const chars: string[] = [];
  for (let i = 0; i < Math.min(required.length, len); i++) {
    chars.push(required[i][rand[i] % required[i].length]);
  }
  for (let i = chars.length; i < len; i++) {
    chars.push(pool[rand[i] % pool.length]);
  }
  // Fisher-Yates shuffle using CSPRNG
  const shuf = new Uint32Array(chars.length);
  globalThis.crypto.getRandomValues(shuf);
  for (let i = chars.length - 1; i > 0; i--) {
    const j = shuf[i] % (i + 1);
    const tmp = chars[i];
    chars[i] = chars[j];
    chars[j] = tmp;
  }
  const entropyBits = Math.round(len * Math.log2(pool.length));
  return {password: chars.join(''), entropyBits};
}

export function testRegexSafe(
  pattern: string,
  flags: string,
  sampleText: string
): {ok: boolean; matches: Array<{index: number; match: string; groups: string[]}>; truncated: boolean; error?: string} {
  if (!pattern) return {ok: true, matches: [], truncated: false};
  try {
    const allowedFlags = Array.from(new Set(flags.split('').filter((c) => 'gimsuy'.includes(c)))).join('');
    const re = new RegExp(pattern, allowedFlags);
    const matches: Array<{index: number; match: string; groups: string[]}> = [];
    const MAX = 200;
    let truncated = false;

    if (re.global || re.sticky) {
      let m: RegExpExecArray | null;
      let guard = 0;
      while ((m = re.exec(sampleText)) !== null && guard < 1000) {
        guard++;
        if (matches.length >= MAX) {
          truncated = true;
          break;
        }
        matches.push({index: m.index, match: m[0], groups: m.slice(1).map((g) => g ?? '')});
        if (m[0].length === 0) re.lastIndex++;
      }
    } else {
      const m = re.exec(sampleText);
      if (m) matches.push({index: m.index, match: m[0], groups: m.slice(1).map((g) => g ?? '')});
    }
    return {ok: true, matches, truncated};
  } catch (err) {
    return {ok: false, matches: [], truncated: false, error: err instanceof Error ? err.message : 'Invalid regex'};
  }
}

export function pickRandomItems<T>(
  items: T[],
  count: number,
  allowDuplicates: boolean
): T[] {
  if (items.length === 0) return [];
  const n = Math.max(1, allowDuplicates ? Math.min(count, 200) : Math.min(count, items.length));
  const out: T[] = [];
  if (allowDuplicates) {
    const r = new Uint32Array(n);
    globalThis.crypto.getRandomValues(r);
    for (let i = 0; i < n; i++) out.push(items[r[i] % items.length]);
    return out;
  }
  const pool = [...items];
  const r = new Uint32Array(pool.length);
  globalThis.crypto.getRandomValues(r);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = r[i] % (i + 1);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, n);
}

export function generateRandomTeams(members: string[], teamCount: number): string[][] {
  if (members.length === 0) return [];
  const k = Math.max(2, Math.min(Math.max(2, members.length), Math.round(teamCount)));
  const shuffled = pickRandomItems(members, members.length, false);
  const teams: string[][] = Array.from({length: k}, () => []);
  shuffled.forEach((m, i) => {
    teams[i % k].push(m);
  });
  return teams.filter((t) => t.length > 0);
}
