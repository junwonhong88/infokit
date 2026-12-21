export interface TextStats {
  characters: number;
  charactersNoSpaces: number;
  graphemes: number;
  words: number;
  sentences: number;
  paragraphs: number;
  lines: number;
  bytesUtf8: number;
  readingTimeMin: number;
  methodUsed: 'Intl.Segmenter' | 'Unicode fallback';
}

function getSegmenter(locale: string, granularity: 'grapheme' | 'word' | 'sentence') {
  try {
    const IntlWithSeg = Intl as unknown as {
      Segmenter?: new (
        loc: string,
        opts: {granularity: 'grapheme' | 'word' | 'sentence'}
      ) => {segment: (input: string) => Iterable<{segment: string; isWordLike?: boolean}>};
    };
    if (typeof IntlWithSeg.Segmenter === 'function') {
      return new IntlWithSeg.Segmenter(locale, {granularity});
    }
  } catch {
    // ignore unsupported locale
  }
  return null;
}

const CJK_CHAR_RE = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;

export function countWordsMultilingual(text: string, locale = 'en-US'): {
  words: number;
  methodUsed: 'Intl.Segmenter' | 'Unicode fallback';
} {
  const trimmed = text.trim();
  if (!trimmed) return {words: 0, methodUsed: getSegmenter(locale, 'word') ? 'Intl.Segmenter' : 'Unicode fallback'};

  const seg = getSegmenter(locale, 'word');
  if (seg) {
    let count = 0;
    for (const part of seg.segment(trimmed)) {
      if (part.isWordLike) count++;
    }
    return {words: count, methodUsed: 'Intl.Segmenter'};
  }

  // Fallback: count non-CJK whitespace-delimited words + individual CJK characters
  let cjkCount = 0;
  let stripped = '';
  for (const ch of trimmed) {
    if (CJK_CHAR_RE.test(ch)) {
      cjkCount++;
      stripped += ' ';
    } else {
      stripped += ch;
    }
  }
  const spaceWords = stripped
    .trim()
    .split(/\s+/)
    .filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  return {words: spaceWords + cjkCount, methodUsed: 'Unicode fallback'};
}

export function analyzeText(text: string, locale = 'en-US'): TextStats {
  const characters = text.length;
  const charactersNoSpaces = text.replace(/\s/g, '').length;
  const bytesUtf8 = new TextEncoder().encode(text).byteLength;

  const graphemeSeg = getSegmenter(locale, 'grapheme');
  let graphemes = 0;
  if (graphemeSeg) {
    for (const _ of graphemeSeg.segment(text)) graphemes++;
  } else {
    graphemes = Array.from(text).length;
  }

  const {words, methodUsed} = countWordsMultilingual(text, locale);

  const trimmed = text.trim();
  let sentences = 0;
  if (trimmed) {
    const sentenceSeg = getSegmenter(locale, 'sentence');
    if (sentenceSeg) {
      for (const s of sentenceSeg.segment(trimmed)) {
        if (s.segment.trim().length > 0 && /[\p{L}\p{N}]/u.test(s.segment)) {
          sentences++;
        }
      }
    } else {
      sentences = trimmed
        .split(/[.!?。！？]+/)
        .map((s) => s.trim())
        .filter(Boolean).length;
    }
  }

  const paragraphs = trimmed
    ? trimmed.split(/\r?\n\s*\r?\n/).filter((p) => p.trim().length > 0).length
    : 0;
  const lines = text ? text.split(/\r?\n/).length : 0;
  const readingTimeMin = words > 0 ? Math.max(0.1, Math.round((words / 220) * 10) / 10) : 0;

  return {
    characters,
    charactersNoSpaces,
    graphemes,
    words,
    sentences,
    paragraphs,
    lines,
    bytesUtf8,
    readingTimeMin,
    methodUsed,
  };
}

export function removeExtraSpaces(text: string, preserveLines = true): string {
  if (preserveLines) {
    return text
      .split(/\r?\n/)
      .map((line) => line.replace(/[ \t]+/g, ' ').trim())
      .join('\n');
  }
  return text.replace(/\s+/g, ' ').trim();
}

export function removeDuplicateLines(
  text: string,
  options: {caseSensitive?: boolean; trimLines?: boolean} = {}
): {result: string; removedCount: number} {
  const {caseSensitive = true, trimLines = false} = options;
  const lines = text.split(/\r?\n/);
  const seen = new Set<string>();
  const kept: string[] = [];
  let removedCount = 0;

  for (const raw of lines) {
    const candidate = trimLines ? raw.trim() : raw;
    const key = caseSensitive ? candidate : candidate.toLowerCase();
    if (seen.has(key)) {
      removedCount++;
    } else {
      seen.add(key);
      kept.push(candidate);
    }
  }
  return {result: kept.join('\n'), removedCount};
}

export function removeEmptyLines(text: string): {result: string; removedCount: number} {
  const lines = text.split(/\r?\n/);
  const kept = lines.filter((line) => line.trim().length > 0);
  return {result: kept.join('\n'), removedCount: lines.length - kept.length};
}

export function removeLineBreaks(text: string, joiner = ' '): string {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0)
    .join(joiner);
}

export function addLineBreaks(
  text: string,
  mode: 'sentence' | 'chars' | 'delimiter',
  options: {maxChars?: number; delimiter?: string} = {}
): string {
  if (mode === 'sentence') {
    return text.replace(/([.!?。！？])\s+/g, '$1\n');
  }
  if (mode === 'delimiter') {
    const delim = options.delimiter ?? ',';
    if (!delim) return text;
    return text.split(delim).map((p) => p.trim()).join(`${delim}\n`);
  }
  const max = Math.max(5, Math.min(500, Math.round(options.maxChars ?? 60)));
  const out: string[] = [];
  for (const para of text.split(/\r?\n/)) {
    if (para.length <= max) {
      out.push(para);
      continue;
    }
    let idx = 0;
    while (idx < para.length) {
      out.push(para.slice(idx, idx + max));
      idx += max;
    }
  }
  return out.join('\n');
}

const SMALL_WORDS = new Set([
  'a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'in', 'nor', 'of', 'on', 'or', 'per', 'so', 'the', 'to', 'up', 'via', 'yet',
]);

export function toTitleCase(text: string): string {
  return text
    .toLowerCase()
    .replace(/\b([a-z\u00C0-\u024F]+)/gi, (word, _g, offset: number, full: string) => {
      const prev = full.slice(Math.max(0, offset - 2), offset);
      const isStart = offset === 0 || /[\n.!?:]\s*$/.test(prev);
      if (!isStart && SMALL_WORDS.has(word.toLowerCase())) {
        return word.toLowerCase();
      }
      return word.charAt(0).toUpperCase() + word.slice(1);
    });
}

export function sortLines(
  text: string,
  mode: 'az' | 'za' | 'length-asc' | 'length-desc' | 'numeric' | 'reverse'
): string {
  const lines = text.split(/\r?\n/);
  const copy = [...lines];
  switch (mode) {
    case 'az':
      copy.sort((a, b) => a.localeCompare(b));
      break;
    case 'za':
      copy.sort((a, b) => b.localeCompare(a));
      break;
    case 'length-asc':
      copy.sort((a, b) => a.length - b.length);
      break;
    case 'length-desc':
      copy.sort((a, b) => b.length - a.length);
      break;
    case 'numeric':
      copy.sort((a, b) => parseFloat(a) - parseFloat(b));
      break;
    case 'reverse':
      copy.reverse();
      break;
  }
  return copy.join('\n');
}

export function reverseText(text: string, mode: 'chars' | 'lines' | 'words'): string {
  if (mode === 'lines') {
    return text.split(/\r?\n/).reverse().join('\n');
  }
  if (mode === 'words') {
    return text
      .split(/\r?\n/)
      .map((line) => line.split(/(\s+)/).reverse().join(''))
      .join('\n');
  }
  return Array.from(text).reverse().join('');
}

export interface DiffLine {
  type: 'same' | 'added' | 'removed';
  text: string;
  lineA?: number;
  lineB?: number;
}

export function diffLines(textA: string, textB: string, ignoreWhitespace = false): {
  lines: DiffLine[];
  added: number;
  removed: number;
  same: number;
  truncated: boolean;
} {
  const aLines = textA.split(/\r?\n/);
  const bLines = textB.split(/\r?\n/);
  const MAX_LINES = 800;
  const truncated = aLines.length > MAX_LINES || bLines.length > MAX_LINES;
  const A = aLines.slice(0, MAX_LINES);
  const B = bLines.slice(0, MAX_LINES);
  const norm = (s: string) => (ignoreWhitespace ? s.trim().replace(/\s+/g, ' ') : s);

  const m = A.length;
  const n = B.length;
  // LCS DP table (capped cleanly at 800×800 max)
  const dp: Uint16Array[] = Array.from({length: m + 1}, () => new Uint16Array(n + 1));
  for (let i = m - 1; i >= 0; i--) {
    const ai = norm(A[i]);
    for (let j = n - 1; j >= 0; j--) {
      if (ai === norm(B[j])) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1];
      }
    }
  }

  const lines: DiffLine[] = [];
  let i = 0;
  let j = 0;
  let added = 0;
  let removed = 0;
  let same = 0;
  while (i < m && j < n) {
    if (norm(A[i]) === norm(B[j])) {
      lines.push({type: 'same', text: A[i], lineA: i + 1, lineB: j + 1});
      same++;
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      lines.push({type: 'removed', text: A[i], lineA: i + 1});
      removed++;
      i++;
    } else {
      lines.push({type: 'added', text: B[j], lineB: j + 1});
      added++;
      j++;
    }
  }
  while (i < m) {
    lines.push({type: 'removed', text: A[i], lineA: i + 1});
    removed++;
    i++;
  }
  while (j < n) {
    lines.push({type: 'added', text: B[j], lineB: j + 1});
    added++;
    j++;
  }
  return {lines, added, removed, same, truncated};
}

export function findDuplicateWords(
  text: string,
  options: {locale?: string; caseSensitive?: boolean; minLength?: number} = {}
): Array<{word: string; count: number}> {
  const {locale = 'en-US', caseSensitive = false, minLength = 2} = options;
  const counts = new Map<string, number>();
  const seg = getSegmenter(locale, 'word');

  const pushWord = (w: string) => {
    const cleaned = caseSensitive ? w : w.toLowerCase();
    if (cleaned.length < minLength) return;
    counts.set(cleaned, (counts.get(cleaned) ?? 0) + 1);
  };

  if (seg) {
    for (const part of seg.segment(text)) {
      if (part.isWordLike) pushWord(part.segment);
    }
  } else {
    const matches = text.match(/[\p{L}\p{N}]+/gu) ?? [];
    for (const m of matches) pushWord(m);
  }

  return Array.from(counts.entries())
    .filter(([, count]) => count > 1)
    .map(([word, count]) => ({word, count}))
    .sort((a, b) => b.count - a.count || a.word.localeCompare(b.word));
}

export function generateRandomString(options: {
  length: number;
  count: number;
  uppercase: boolean;
  lowercase: boolean;
  digits: boolean;
  symbols: boolean;
}): {items: string[]; error?: string} {
  let alphabet = '';
  if (options.uppercase) alphabet += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if (options.lowercase) alphabet += 'abcdefghijklmnopqrstuvwxyz';
  if (options.digits) alphabet += '0123456789';
  if (options.symbols) alphabet += '!@#$%^&*()-_=+[]{}|;:,.<>?';
  if (!alphabet) return {items: [], error: 'Select at least one character set.'};

  const len = Math.max(1, Math.min(256, Math.round(options.length)));
  const count = Math.max(1, Math.min(100, Math.round(options.count)));
  const items: string[] = [];

  for (let n = 0; n < count; n++) {
    const bytes = new Uint32Array(len);
    globalThis.crypto.getRandomValues(bytes);
    let str = '';
    for (let i = 0; i < len; i++) {
      str += alphabet[bytes[i] % alphabet.length];
    }
    items.push(str);
  }
  return {items};
}

const LOREM_WORDS = [
  'lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit', 'sed', 'do',
  'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et', 'dolore', 'magna', 'aliqua', 'enim',
  'ad', 'minim', 'veniam', 'quis', 'nostrud', 'exercitation', 'ullamco', 'laboris', 'nisi',
  'aliquip', 'ex', 'ea', 'commodo', 'consequat', 'duis', 'aute', 'irure', 'in', 'reprehenderit',
  'voluptate', 'velit', 'esse', 'cillum', 'fugiat', 'nulla', 'pariatur', 'excepteur', 'sint',
  'occaecat', 'cupidatat', 'non', 'proident', 'sunt', 'culpa', 'qui', 'officia', 'deserunt',
  'mollit', 'anim', 'id', 'est', 'laborum',
];

export function generateLoremIpsum(
  mode: 'paragraphs' | 'sentences' | 'words',
  amount: number
): string {
  const n = Math.max(1, Math.min(500, Math.round(amount)));
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  if (mode === 'words') {
    return Array.from({length: n}, (_, i) => LOREM_WORDS[i % LOREM_WORDS.length]).join(' ');
  }
  const makeSentence = (seed: number) => {
    const len = 8 + (seed % 8);
    const words = Array.from(
      {length: len},
      (_, i) => LOREM_WORDS[(seed * 7 + i * 3) % LOREM_WORDS.length]
    );
    return `${cap(words.join(' '))}.`;
  };
  if (mode === 'sentences') {
    return Array.from({length: Math.min(n, 100)}, (_, i) => makeSentence(i)).join(' ');
  }
  const paras = Math.min(n, 30);
  return Array.from({length: paras}, (_, p) =>
    Array.from({length: 4}, (__, s) => makeSentence(p * 5 + s)).join(' ')
  ).join('\n\n');
}

export function replaceText(
  input: string,
  find: string,
  replace: string,
  options: {useRegex: boolean; caseSensitive: boolean; replaceAll: boolean}
): {result: string; replacements: number; error?: string} {
  if (!find) return {result: input, replacements: 0};
  try {
    let flags = '';
    if (options.replaceAll) flags += 'g';
    if (!options.caseSensitive) flags += 'i';
    const escaped = options.useRegex
      ? find
      : find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(escaped, flags);
    let count = 0;
    const result = input.replace(re, () => {
      count++;
      return replace;
    });
    return {result, replacements: count};
  } catch (err) {
    return {
      result: input,
      replacements: 0,
      error: err instanceof Error ? err.message : 'Invalid pattern',
    };
  }
}

export function safeUrlHref(rawUrl: string): string | null {
  try {
    const trimmed = rawUrl.trim();
    if (trimmed.startsWith('#') || trimmed.startsWith('/')) return trimmed;
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:' || parsed.protocol === 'mailto:') {
      return parsed.href;
    }
  } catch {
    // reject invalid or unsafe schemes (javascript:, data:, vbscript:)
  }
  return null;
}

export type MarkdownBlock =
  | {type: 'heading'; level: 1 | 2 | 3 | 4 | 5 | 6; text: string}
  | {type: 'paragraph'; text: string}
  | {type: 'code'; lang: string; text: string}
  | {type: 'blockquote'; text: string}
  | {type: 'ul'; items: string[]}
  | {type: 'ol'; items: string[]}
  | {type: 'hr'};

/** Pure structural Markdown block parser for XSS-safe React rendering (zero innerHTML). */
export function parseMarkdownBlocks(md: string): MarkdownBlock[] {
  const lines = md.split(/\r?\n/);
  const blocks: MarkdownBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    const fenceMatch = line.match(/^```([\w-]*)\s*$/);
    if (fenceMatch) {
      const lang = fenceMatch[1] || '';
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !/^```\s*$/.test(lines[i])) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing fence
      blocks.push({type: 'code', lang, text: codeLines.join('\n')});
      continue;
    }

    if (!line.trim()) {
      i++;
      continue;
    }

    if (/^(\*{3,}|-{3,}|_{3,})\s*$/.test(line.trim())) {
      blocks.push({type: 'hr'});
      i++;
      continue;
    }

    const headingMatch = line.match(/^(#{1,6})\s+(.*)$/);
    if (headingMatch) {
      blocks.push({
        type: 'heading',
        level: headingMatch[1].length as 1 | 2 | 3 | 4 | 5 | 6,
        text: headingMatch[2],
      });
      i++;
      continue;
    }

    if (line.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].startsWith('>')) {
        quoteLines.push(lines[i].replace(/^>\s?/, ''));
        i++;
      }
      blocks.push({type: 'blockquote', text: quoteLines.join(' ')});
      continue;
    }

    if (/^[-*+]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*+]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^[-*+]\s+/, ''));
        i++;
      }
      blocks.push({type: 'ul', items});
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\d+\.\s+/, ''));
        i++;
      }
      blocks.push({type: 'ol', items});
      continue;
    }

    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^```/.test(lines[i]) &&
      !/^#{1,6}\s+/.test(lines[i]) &&
      !lines[i].startsWith('>') &&
      !/^[-*+]\s+/.test(lines[i]) &&
      !/^\d+\.\s+/.test(lines[i]) &&
      !/^(\*{3,}|-{3,}|_{3,})\s*$/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i]);
      i++;
    }
    blocks.push({type: 'paragraph', text: paraLines.join(' ')});
  }

  return blocks;
}

export function formatBytes(bytes: number, binary = true): {
  bytes: number;
  kb: number;
  mb: number;
  gb: number;
  tb: number;
  label: string;
} {
  const step = binary ? 1024 : 1000;
  const units = binary ? ['B', 'KiB', 'MiB', 'GiB', 'TiB'] : ['B', 'KB', 'MB', 'GB', 'TB'];
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return {bytes: 0, kb: 0, mb: 0, gb: 0, tb: 0, label: '0 B'};
  }
  const exp = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(step)));
  const val = bytes / Math.pow(step, exp);
  return {
    bytes,
    kb: bytes / step,
    mb: bytes / step ** 2,
    gb: bytes / step ** 3,
    tb: bytes / step ** 4,
    label: `${val >= 100 ? val.toFixed(0) : val >= 10 ? val.toFixed(1) : val.toFixed(2)} ${units[exp]}`,
  };
}
