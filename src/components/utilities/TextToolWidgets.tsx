import {useMemo, useState, type ReactNode} from 'react';
import {Check, Copy, Download, RotateCcw} from 'lucide-react';
import type {UtilityUiStrings} from '../../config/utilityI18n';
import {
  addLineBreaks,
  analyzeText,
  diffLines,
  findDuplicateWords,
  formatBytes,
  generateLoremIpsum,
  generateRandomString,
  parseMarkdownBlocks,
  removeDuplicateLines,
  removeEmptyLines,
  removeExtraSpaces,
  removeLineBreaks,
  replaceText,
  reverseText,
  safeUrlHref,
  sortLines,
  toTitleCase,
} from '../../utils/textUtilities';

const TEXTAREA_CLS =
  'mt-1.5 w-full rounded-xl border border-[#CBD5E1] bg-white p-3.5 text-sm leading-relaxed text-[#1E293B] focus:border-[#2B63B8] focus:outline-none focus:ring-2 focus:ring-[#2B63B8]/15';
const INPUT_CLS =
  'mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm font-medium text-[#1E293B] tabular-nums focus:border-[#2B63B8] focus:outline-none focus:ring-2 focus:ring-[#2B63B8]/15';

function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], {type: mime});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function inlineMarkdownToSafeHtml(text: string): string {
  const tokenRe = /(`[^`]+`|\*\*[^*]+\*\*|__[^_]+__|\*[^*]+\*|_[^_]+_|\[[^\]]+\]\([^)\s]+\))/g;
  let out = '';
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = tokenRe.exec(text)) !== null) {
    if (match.index > last) out += escapeHtml(text.slice(last, match.index));
    const tok = match[0];
    if (tok.startsWith('`') && tok.endsWith('`')) {
      out += `<code>${escapeHtml(tok.slice(1, -1))}</code>`;
    } else if ((tok.startsWith('**') && tok.endsWith('**')) || (tok.startsWith('__') && tok.endsWith('__'))) {
      out += `<strong>${escapeHtml(tok.slice(2, -2))}</strong>`;
    } else if ((tok.startsWith('*') && tok.endsWith('*')) || (tok.startsWith('_') && tok.endsWith('_'))) {
      out += `<em>${escapeHtml(tok.slice(1, -1))}</em>`;
    } else {
      const linkMatch = tok.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
      if (linkMatch) {
        const href = safeUrlHref(linkMatch[2]);
        out += href
          ? `<a href="${escapeHtml(href)}" rel="noopener noreferrer nofollow">${escapeHtml(linkMatch[1])}</a>`
          : escapeHtml(linkMatch[1]);
      } else {
        out += escapeHtml(tok);
      }
    }
    last = match.index + tok.length;
  }
  if (last < text.length) out += escapeHtml(text.slice(last));
  return out;
}

function markdownBlocksToSafeHtml(blocks: ReturnType<typeof parseMarkdownBlocks>): string {
  const body = blocks
    .map((block) => {
      if (block.type === 'heading') {
        const lvl = Math.max(1, Math.min(6, block.level));
        return `<h${lvl}>${inlineMarkdownToSafeHtml(block.text)}</h${lvl}>`;
      }
      if (block.type === 'code') return `<pre><code>${escapeHtml(block.text)}</code></pre>`;
      if (block.type === 'blockquote') return `<blockquote>${inlineMarkdownToSafeHtml(block.text)}</blockquote>`;
      if (block.type === 'ul') return `<ul>${block.items.map((it) => `<li>${inlineMarkdownToSafeHtml(it)}</li>`).join('')}</ul>`;
      if (block.type === 'ol') return `<ol>${block.items.map((it) => `<li>${inlineMarkdownToSafeHtml(it)}</li>`).join('')}</ol>`;
      if (block.type === 'hr') return '<hr />';
      return `<p>${inlineMarkdownToSafeHtml(block.text)}</p>`;
    })
    .join('\n');
  return `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8" />\n<title>Document</title>\n</head>\n<body>\n${body}\n</body>\n</html>\n`;
}

function toSentenceCase(text: string): string {
  const lower = text.toLowerCase();
  return lower.replace(/(^\s*|[.!?。！？]\s+|\n\s*)([a-z\u00c0-\u024f])/g, (_, prefix: string, ch: string) => prefix + ch.toUpperCase());
}

function convertDelimiters(raw: string, fromSep: string, toSep: string, stripQuotes: boolean): string {
  const resolveSep = (key: string) =>
    key === 'comma' ? ',' : key === 'tab' ? '\t' : key === 'semicolon' ? ';' : key === 'pipe' ? '|' : '\n';
  const from = resolveSep(fromSep);
  const to = resolveSep(toSep);
  const parts =
    from === '\n'
      ? raw.split(/\r?\n/)
      : raw.split(from);
  const cleaned = parts.map((p) => {
    let val = p.trim();
    if (stripQuotes && val.startsWith('"') && val.endsWith('"') && val.length >= 2) {
      val = val.slice(1, -1).replace(/""/g, '"');
    }
    return val;
  });
  return cleaned.join(to);
}

function ActionBar({
  copyValue,
  filename,
  onReset,
  ui,
}: {
  copyValue: string;
  filename?: string;
  onReset: () => void;
  ui: UtilityUiStrings;
}) {
  const [copied, setCopied] = useState(false);

  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        disabled={!copyValue}
        onClick={async () => {
          if (!copyValue) return;
          try {
            await navigator.clipboard.writeText(copyValue);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1800);
          } catch {
            // clipboard unavailable
          }
        }}
        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#2B63B8] bg-[#2B63B8] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1E4F96] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
        <span>{copied ? ui.copied : ui.copy}</span>
      </button>
      {filename && (
        <button
          type="button"
          disabled={!copyValue}
          onClick={() => downloadTextFile(filename, copyValue)}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#1E334A] hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Download className="h-3.5 w-3.5" />
          <span>{ui.download} (.txt)</span>
        </button>
      )}
      <button
        type="button"
        onClick={onReset}
        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC]"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        <span>{ui.reset}</span>
      </button>
    </div>
  );
}

function StatCard({label, value, highlight = false}: {label: string; value: string; highlight?: boolean}) {
  return (
    <div
      className={`rounded-xl border p-4 ${
        highlight ? 'border-[#2B63B8]/40 bg-[#EEF4FC]' : 'border-[#E2E8F0] bg-white'
      }`}
    >
      <p className="text-xs font-semibold text-[#64748B]">{label}</p>
      <p className="mt-1 font-mono-num text-2xl font-extrabold text-[#1E334A] tabular-nums">{value}</p>
    </div>
  );
}

/** XSS-safe inline Markdown tokenizer returning React nodes only (zero innerHTML). */
function renderInlineMarkdown(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const tokenRe = /(`[^`]+`|\*\*[^*]+\*\*|__[^_]+__|\*[^*]+\*|_[^_]+_|\[[^\]]+\]\([^)\s]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = tokenRe.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const tok = match[0];
    const k = `${keyPrefix}-${idx++}`;

    if (tok.startsWith('`') && tok.endsWith('`')) {
      nodes.push(
        <code
          key={k}
          className="rounded bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-[0.85em] text-[#1E334A]"
        >
          {tok.slice(1, -1)}
        </code>
      );
    } else if ((tok.startsWith('**') && tok.endsWith('**')) || (tok.startsWith('__') && tok.endsWith('__'))) {
      nodes.push(<strong key={k} className="font-bold text-[#1E334A]">{tok.slice(2, -2)}</strong>);
    } else if ((tok.startsWith('*') && tok.endsWith('*')) || (tok.startsWith('_') && tok.endsWith('_'))) {
      nodes.push(<em key={k} className="italic">{tok.slice(1, -1)}</em>);
    } else {
      const linkMatch = tok.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
      if (linkMatch) {
        const href = safeUrlHref(linkMatch[2]);
        if (href) {
          nodes.push(
            <a
              key={k}
              href={href}
              target={href.startsWith('http') ? '_blank' : undefined}
              rel={href.startsWith('http') ? 'noopener noreferrer nofollow' : undefined}
              className="font-semibold text-[#2B63B8] underline hover:text-[#1E4F96]"
            >
              {linkMatch[1]}
            </a>
          );
        } else {
          nodes.push(<span key={k}>{linkMatch[1]}</span>);
        }
      } else {
        nodes.push(tok);
      }
    }
    lastIndex = match.index + tok.length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }
  return nodes;
}

export function TextToolWidget({
  slug,
  locale,
  ui,
}: {
  slug: string;
  locale: string;
  ui: UtilityUiStrings;
}) {
  const [input, setInput] = useState(() => {
    if (slug === 'markdown-preview') {
      return `# infokit Markdown Preview\n\nWrite **bold**, *italic*, or \`inline code\` safely.\n\n- Zero raw HTML injection\n- [Safe HTTPS link](https://infokit.site)\n\n> Local browser rendering only.`;
    }
    if (slug === 'text-compare') return 'Line one\nLine two\nLine three\nLine four';
    if (slug === 'remove-duplicate-lines') return 'apple\nbanana\napple\norange\nbanana\ncherry';
    if (slug === 'remove-empty-lines') return 'First line\n\nSecond line\n   \nThird line';
    if (slug === 'text-sorter') return 'Delta\nAlpha\nCharlie\nBravo';
    if (slug === 'duplicate-word-finder') return 'The quick brown fox jumps over the lazy dog and the fox runs fast.';
    return '';
  });
  const [inputB, setInputB] = useState('Line one\nLine two updated\nLine three\nLine five');
  const [preserveLines, setPreserveLines] = useState(true);
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [trimLines, setTrimLines] = useState(true);
  const [joiner, setJoiner] = useState(' ');
  const [breakMode, setBreakMode] = useState<'sentence' | 'chars' | 'delimiter'>('sentence');
  const [maxChars, setMaxChars] = useState(60);
  const [delimiter, setDelimiter] = useState(',');
  const [sortMode, setSortMode] = useState<'az' | 'za' | 'length-asc' | 'length-desc' | 'numeric' | 'reverse'>('az');
  const [reverseMode, setReverseMode] = useState<'chars' | 'lines' | 'words'>('chars');
  const [ignoreWs, setIgnoreWs] = useState(false);
  const [minWordLen, setMinWordLen] = useState(2);

  // Random string generator state
  const [randLen, setRandLen] = useState(16);
  const [randCount, setRandCount] = useState(5);
  const [useUpper, setUseUpper] = useState(true);
  const [useLower, setUseLower] = useState(true);
  const [useDigits, setUseDigits] = useState(true);
  const [useSymbols, setUseSymbols] = useState(false);
  const [randSeed, setRandSeed] = useState(0);

  // Lorem Ipsum state
  const [loremMode, setLoremMode] = useState<'paragraphs' | 'sentences' | 'words'>('paragraphs');
  const [loremAmount, setLoremAmount] = useState(3);

  // Find & replace state
  const [findStr, setFindStr] = useState('');
  const [replaceStr, setReplaceStr] = useState('');
  const [useRegex, setUseRegex] = useState(false);
  const [replaceAll, setReplaceAll] = useState(true);

  // All-in-one text cleaner state
  const [cleanTrim, setCleanTrim] = useState(true);
  const [cleanSpaces, setCleanSpaces] = useState(true);
  const [cleanEmpty, setCleanEmpty] = useState(true);
  const [cleanDupes, setCleanDupes] = useState(false);
  const [cleanNormNl, setCleanNormNl] = useState(true);
  const [cleanSort, setCleanSort] = useState(false);
  const [cleanLineNums, setCleanLineNums] = useState(false);

  // Text delimiter converter state
  const [fromDelim, setFromDelim] = useState('comma');
  const [toDelim, setToDelim] = useState('newline');
  const [stripCsvQuotes, setStripCsvQuotes] = useState(true);

  // Case switcher mode (for title-case-converter enhanced tabs)
  const [caseTab, setCaseTab] = useState<'title' | 'sentence' | 'upper' | 'lower'>('title');

  const stats = useMemo(() => analyzeText(input, locale), [input, locale]);
  const generatedRandom = useMemo(
    () =>
      generateRandomString({
        length: randLen,
        count: randCount,
        uppercase: useUpper,
        lowercase: useLower,
        digits: useDigits,
        symbols: useSymbols,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [randLen, randCount, useUpper, useLower, useDigits, useSymbols, randSeed]
  );
  const loremOut = useMemo(() => generateLoremIpsum(loremMode, loremAmount), [loremMode, loremAmount]);
  const markdownBlocks = useMemo(() => parseMarkdownBlocks(input), [input]);

  // 1-4: Text Counters
  if (
    slug === 'character-counter' ||
    slug === 'word-counter' ||
    slug === 'sentence-counter' ||
    slug === 'paragraph-counter'
  ) {
    const summaryText = `Characters: ${stats.characters}\nWithout spaces: ${stats.charactersNoSpaces}\nGraphemes: ${stats.graphemes}\nWords: ${stats.words}\nSentences: ${stats.sentences}\nParagraphs: ${stats.paragraphs}\nLines: ${stats.lines}\nUTF-8 Bytes: ${stats.bytesUtf8}`;
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard label="Characters" value={String(stats.characters)} highlight={slug === 'character-counter'} />
          <StatCard label="Words" value={String(stats.words)} highlight={slug === 'word-counter'} />
          <StatCard label="Sentences" value={String(stats.sentences)} highlight={slug === 'sentence-counter'} />
          <StatCard label="Paragraphs" value={String(stats.paragraphs)} highlight={slug === 'paragraph-counter'} />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard label="No spaces" value={String(stats.charactersNoSpaces)} />
          <StatCard label="Graphemes" value={String(stats.graphemes)} />
          <StatCard label="Lines" value={String(stats.lines)} />
          <StatCard label="UTF-8 Size" value={formatBytes(stats.bytesUtf8, false).label} />
        </div>
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
          <label htmlFor="text-counter-input" className="block text-sm font-semibold text-[#1E334A]">
            {ui.inputLabel} ({stats.methodUsed}, locale: {locale})
          </label>
          <textarea
            id="text-counter-input"
            rows={8}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste or type multilingual text here (English, Korean, Japanese, Chinese, European languages)…"
            className={TEXTAREA_CLS}
          />
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[#64748B]">
              Estimated reading time: {stats.readingTimeMin} min (220 wpm)
            </span>
            <ActionBar copyValue={summaryText} onReset={() => setInput('')} ui={ui} />
          </div>
        </div>
      </div>
    );
  }

  // 15: Text Compare
  if (slug === 'text-compare') {
    const diff = diffLines(input, inputB, ignoreWs);
    const diffText = diff.lines
      .map((l) => `${l.type === 'added' ? '+' : l.type === 'removed' ? '-' : ' '} ${l.text}`)
      .join('\n');
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
            <label htmlFor="cmp-a" className="block text-sm font-semibold text-[#1E334A]">Original text (A)</label>
            <textarea id="cmp-a" rows={8} value={input} onChange={(e) => setInput(e.target.value)} className={`${TEXTAREA_CLS} font-mono text-xs`} />
          </div>
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
            <label htmlFor="cmp-b" className="block text-sm font-semibold text-[#1E334A]">Modified text (B)</label>
            <textarea id="cmp-b" rows={8} value={inputB} onChange={(e) => setInputB(e.target.value)} className={`${TEXTAREA_CLS} font-mono text-xs`} />
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4">
          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
            <span className="text-[#247A59]">+{diff.added} added</span>
            <span className="text-[#B64758]">−{diff.removed} removed</span>
            <span className="text-[#64748B]">{diff.same} unchanged</span>
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-[#334155]">
              <input type="checkbox" checked={ignoreWs} onChange={(e) => setIgnoreWs(e.target.checked)} />
              Ignore whitespace differences
            </label>
          </div>
          <ActionBar
            copyValue={diffText}
            filename="text-diff.txt"
            onReset={() => { setInput(''); setInputB(''); }}
            ui={ui}
          />
        </div>
        {diff.truncated && (
          <p className="rounded-lg border border-[#F5D0D6] bg-[#FFF5F6] p-3 text-xs text-[#B64758]">
            Comparison capped at the first 800 lines per input to keep your browser responsive.
          </p>
        )}
        <div className="max-h-[420px] overflow-auto rounded-2xl border border-[#E2E8F0] bg-white font-mono text-xs">
          {diff.lines.map((line, i) => (
            <div
              key={i}
              className={`flex gap-3 border-b border-[#F1F5F9] px-3 py-1.5 ${
                line.type === 'added'
                  ? 'bg-[#ECFDF5] text-[#065F46]'
                  : line.type === 'removed'
                    ? 'bg-[#FEF2F2] text-[#991B1B]'
                    : 'text-[#334155]'
              }`}
            >
              <span className="w-8 shrink-0 text-right opacity-50">{line.lineA ?? ''}</span>
              <span className="w-8 shrink-0 text-right opacity-50">{line.lineB ?? ''}</span>
              <span className="w-3 shrink-0 font-bold">{line.type === 'added' ? '+' : line.type === 'removed' ? '−' : ' '}</span>
              <span className="whitespace-pre-wrap break-all">{line.text || ' '}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 16: Duplicate Word Finder
  if (slug === 'duplicate-word-finder') {
    const dupes = findDuplicateWords(input, {locale, caseSensitive, minLength: minWordLen});
    const outText = dupes.map((d) => `${d.word}: ${d.count}`).join('\n');
    return (
      <div className="space-y-5">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#334155]">
            <label className="inline-flex cursor-pointer items-center gap-1.5">
              <input type="checkbox" checked={caseSensitive} onChange={(e) => setCaseSensitive(e.target.checked)} />
              Case sensitive
            </label>
            <label className="inline-flex items-center gap-2">
              Min word length:
              <input
                type="number"
                min={1}
                max={20}
                value={minWordLen}
                onChange={(e) => setMinWordLen(Math.max(1, Number(e.target.value) || 1))}
                className="w-16 rounded-md border border-[#CBD5E1] px-2 py-1 tabular-nums"
              />
            </label>
          </div>
          <textarea rows={6} value={input} onChange={(e) => setInput(e.target.value)} className={TEXTAREA_CLS} />
          <div className="mt-4">
            <ActionBar copyValue={outText} filename="duplicate-words.txt" onReset={() => setInput('')} ui={ui} />
          </div>
        </div>
        <div className="rounded-2xl border border-[#D5E4F7] bg-[#F8FBFF] p-5">
          <h2 className="text-sm font-bold text-[#1E334A]">Duplicate words ({dupes.length})</h2>
          {dupes.length === 0 ? (
            <p className="mt-2 text-sm text-[#64748B]">No repeated words found.</p>
          ) : (
            <div className="mt-3 max-h-72 overflow-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#D5E4F7] text-xs text-[#64748B]">
                    <th className="py-2">Word</th>
                    <th className="py-2 text-right">Count</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {dupes.map((d) => (
                    <tr key={d.word}>
                      <td className="py-2 font-mono text-xs font-semibold text-[#1E334A]">{d.word}</td>
                      <td className="py-2 text-right font-mono-num font-bold text-[#2B63B8] tabular-nums">{d.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  }

  // 17: Random String Generator
  if (slug === 'random-string-generator') {
    const generated = generatedRandom;
    const out = generated.items.join('\n');
    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 lg:col-span-5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-[#1E334A]">Length (1–256)</label>
              <input type="number" min={1} max={256} value={randLen} onChange={(e) => setRandLen(Number(e.target.value) || 16)} className={INPUT_CLS} />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#1E334A]">Count (1–100)</label>
              <input type="number" min={1} max={100} value={randCount} onChange={(e) => setRandCount(Number(e.target.value) || 1)} className={INPUT_CLS} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs font-medium text-[#334155]">
            <label className="inline-flex items-center gap-2"><input type="checkbox" checked={useUpper} onChange={(e) => setUseUpper(e.target.checked)} />Uppercase (A–Z)</label>
            <label className="inline-flex items-center gap-2"><input type="checkbox" checked={useLower} onChange={(e) => setUseLower(e.target.checked)} />Lowercase (a–z)</label>
            <label className="inline-flex items-center gap-2"><input type="checkbox" checked={useDigits} onChange={(e) => setUseDigits(e.target.checked)} />Digits (0–9)</label>
            <label className="inline-flex items-center gap-2"><input type="checkbox" checked={useSymbols} onChange={(e) => setUseSymbols(e.target.checked)} />Symbols (!@#…)</label>
          </div>
          <button
            type="button"
            onClick={() => setRandSeed((s) => s + 1)}
            className="min-h-[42px] w-full rounded-lg bg-[#2B63B8] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1E4F96]"
          >
            Generate strings
          </button>
          <p className="text-xs text-[#64748B]">Generated with Web Crypto CSPRNG (`crypto.getRandomValues`). Values are never stored or transmitted.</p>
        </div>
        <div className="space-y-4 rounded-2xl border border-[#D5E4F7] bg-[#F8FBFF] p-5 lg:col-span-7">
          {generated.error ? (
            <p className="text-sm font-semibold text-[#B64758]">{generated.error}</p>
          ) : (
            <textarea readOnly rows={9} value={out} className={`${TEXTAREA_CLS} font-mono text-xs`} />
          )}
          <ActionBar
            copyValue={out}
            filename="random-strings.txt"
            onReset={() => { setRandLen(16); setRandCount(5); setUseUpper(true); setUseLower(true); setUseDigits(true); setUseSymbols(false); setRandSeed((s) => s + 1); }}
            ui={ui}
          />
        </div>
      </div>
    );
  }

  // 18: Lorem Ipsum Generator
  if (slug === 'lorem-ipsum-generator') {
    const out = loremOut;
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-end gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-5">
          <div>
            <label className="block text-xs font-semibold text-[#1E334A]">Unit</label>
            <select value={loremMode} onChange={(e) => setLoremMode(e.target.value as 'paragraphs' | 'sentences' | 'words')} className={INPUT_CLS}>
              <option value="paragraphs">Paragraphs</option>
              <option value="sentences">Sentences</option>
              <option value="words">Words</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1E334A]">Amount</label>
            <input type="number" min={1} max={500} value={loremAmount} onChange={(e) => setLoremAmount(Number(e.target.value) || 1)} className={INPUT_CLS} />
          </div>
          <div className="ml-auto">
            <ActionBar copyValue={out} filename="lorem-ipsum.txt" onReset={() => { setLoremMode('paragraphs'); setLoremAmount(3); }} ui={ui} />
          </div>
        </div>
        <textarea readOnly rows={10} value={out} className={TEXTAREA_CLS} />
      </div>
    );
  }

  // 19: XSS-safe Markdown Preview
  if (slug === 'markdown-preview') {
    const blocks = markdownBlocks;
    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
          <label htmlFor="md-input" className="block text-sm font-semibold text-[#1E334A]">Markdown source</label>
          <textarea id="md-input" rows={14} value={input} onChange={(e) => setInput(e.target.value)} className={`${TEXTAREA_CLS} font-mono text-xs`} />
          <div className="mt-3 flex flex-wrap gap-2">
            <ActionBar copyValue={input} filename="document.md" onReset={() => setInput('')} ui={ui} />
            <button
              type="button"
              disabled={!input.trim()}
              onClick={() => downloadTextFile('document.html', markdownBlocksToSafeHtml(blocks), 'text/html;charset=utf-8')}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#2B63B8]/40 bg-[#EEF4FC] px-3.5 py-2 text-xs font-semibold text-[#1E334A] hover:bg-[#DFEAF9] disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export Safe HTML</span>
            </button>
          </div>
        </div>
        <div className="rounded-2xl border border-[#D5E4F7] bg-white p-5">
          <div className="mb-3 flex items-center justify-between border-b border-[#E2E8F0] pb-2">
            <span className="text-sm font-bold text-[#1E334A]">Safe Preview</span>
            <span className="text-[11px] font-semibold text-[#247A59]">No raw HTML executed</span>
          </div>
          <div className="space-y-3 text-sm leading-relaxed text-[#334155]">
            {blocks.map((block, i) => {
              if (block.type === 'heading') {
                const size =
                  block.level === 1 ? 'text-2xl font-extrabold text-[#1E334A]' :
                  block.level === 2 ? 'text-xl font-bold text-[#1E334A]' :
                  block.level === 3 ? 'text-lg font-bold text-[#1E334A]' :
                  'text-base font-bold text-[#1E334A]';
                return <p key={i} className={size}>{renderInlineMarkdown(block.text, `h-${i}`)}</p>;
              }
              if (block.type === 'code') {
                return (
                  <pre key={i} className="overflow-x-auto rounded-lg bg-[#0F172A] p-3.5 font-mono text-xs text-[#E2E8F0]">
                    <code>{block.text}</code>
                  </pre>
                );
              }
              if (block.type === 'blockquote') {
                return (
                  <blockquote key={i} className="border-l-4 border-[#2B63B8] bg-[#F8FBFF] px-4 py-2 text-[#475569] italic">
                    {renderInlineMarkdown(block.text, `bq-${i}`)}
                  </blockquote>
                );
              }
              if (block.type === 'ul') {
                return (
                  <ul key={i} className="list-disc space-y-1 pl-6">
                    {block.items.map((item, j) => (
                      <li key={j}>{renderInlineMarkdown(item, `ul-${i}-${j}`)}</li>
                    ))}
                  </ul>
                );
              }
              if (block.type === 'ol') {
                return (
                  <ol key={i} className="list-decimal space-y-1 pl-6">
                    {block.items.map((item, j) => (
                      <li key={j}>{renderInlineMarkdown(item, `ol-${i}-${j}`)}</li>
                    ))}
                  </ol>
                );
              }
              if (block.type === 'hr') {
                return <hr key={i} className="my-4 border-[#E2E8F0]" />;
              }
              return <p key={i}>{renderInlineMarkdown(block.text, `p-${i}`)}</p>;
            })}
          </div>
        </div>
      </div>
    );
  }

  // Remaining transform tools (5-14, 20)
  let output = '';
  let metaInfo = '';
  let errorMsg = '';
  let controls: ReactNode = null;

  switch (slug) {
    case 'remove-extra-spaces':
      output = removeExtraSpaces(input, preserveLines);
      controls = (
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#334155]">
          <input type="checkbox" checked={preserveLines} onChange={(e) => setPreserveLines(e.target.checked)} />
          Preserve line breaks
        </label>
      );
      break;
    case 'remove-duplicate-lines': {
      const r = removeDuplicateLines(input, {caseSensitive, trimLines});
      output = r.result;
      metaInfo = `Removed ${r.removedCount} duplicate line(s)`;
      controls = (
        <div className="flex flex-wrap gap-4 text-xs font-medium text-[#334155]">
          <label className="inline-flex cursor-pointer items-center gap-1.5"><input type="checkbox" checked={caseSensitive} onChange={(e) => setCaseSensitive(e.target.checked)} />Case sensitive</label>
          <label className="inline-flex cursor-pointer items-center gap-1.5"><input type="checkbox" checked={trimLines} onChange={(e) => setTrimLines(e.target.checked)} />Trim whitespace</label>
        </div>
      );
      break;
    }
    case 'remove-empty-lines': {
      const r = removeEmptyLines(input);
      output = r.result;
      metaInfo = `Removed ${r.removedCount} empty line(s)`;
      break;
    }
    case 'remove-line-breaks':
      output = removeLineBreaks(input, joiner);
      controls = (
        <label className="inline-flex items-center gap-2 text-xs font-medium text-[#334155]">
          Join lines with:
          <select value={joiner} onChange={(e) => setJoiner(e.target.value)} className="rounded-md border border-[#CBD5E1] px-2 py-1">
            <option value=" ">Single space</option>
            <option value="">Nothing (merge)</option>
            <option value=", ">Comma + space</option>
            <option value="; ">Semicolon + space</option>
          </select>
        </label>
      );
      break;
    case 'add-line-breaks':
      output = addLineBreaks(input, breakMode, {maxChars, delimiter});
      controls = (
        <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[#334155]">
          <select value={breakMode} onChange={(e) => setBreakMode(e.target.value as 'sentence' | 'chars' | 'delimiter')} className="rounded-md border border-[#CBD5E1] px-2.5 py-1.5">
            <option value="sentence">After each sentence</option>
            <option value="chars">Every N characters</option>
            <option value="delimiter">After delimiter</option>
          </select>
          {breakMode === 'chars' && (
            <input type="number" min={5} max={500} value={maxChars} onChange={(e) => setMaxChars(Number(e.target.value) || 60)} className="w-20 rounded-md border border-[#CBD5E1] px-2 py-1" />
          )}
          {breakMode === 'delimiter' && (
            <input type="text" value={delimiter} onChange={(e) => setDelimiter(e.target.value)} className="w-20 rounded-md border border-[#CBD5E1] px-2 py-1" />
          )}
        </div>
      );
      break;
    case 'uppercase-converter':
      output = input.toUpperCase();
      break;
    case 'lowercase-converter':
      output = input.toLowerCase();
      break;
    case 'text-cleaner': {
      let cur = input;
      if (cleanNormNl) cur = cur.replace(/\r\n?/g, '\n');
      if (cleanSpaces) cur = removeExtraSpaces(cur, true);
      if (cleanTrim) cur = cur.split('\n').map((l) => l.trim()).join('\n');
      if (cleanEmpty) cur = removeEmptyLines(cur).result;
      if (cleanDupes) cur = removeDuplicateLines(cur, {caseSensitive, trimLines: true}).result;
      if (cleanSort) cur = sortLines(cur, 'az');
      if (cleanLineNums && cur) {
        cur = cur
          .split('\n')
          .map((l, idx) => `${idx + 1}. ${l}`)
          .join('\n');
      }
      output = cur;
      const outLines = cur ? cur.split('\n').length : 0;
      metaInfo = `${outLines} line(s) · ${cur.length} chars`;
      controls = (
        <div className="grid grid-cols-2 gap-2 text-xs font-medium text-[#334155] sm:grid-cols-3">
          <label className="inline-flex cursor-pointer items-center gap-1.5"><input type="checkbox" checked={cleanTrim} onChange={(e) => setCleanTrim(e.target.checked)} />Trim lines</label>
          <label className="inline-flex cursor-pointer items-center gap-1.5"><input type="checkbox" checked={cleanSpaces} onChange={(e) => setCleanSpaces(e.target.checked)} />Collapse spaces</label>
          <label className="inline-flex cursor-pointer items-center gap-1.5"><input type="checkbox" checked={cleanEmpty} onChange={(e) => setCleanEmpty(e.target.checked)} />Remove empty lines</label>
          <label className="inline-flex cursor-pointer items-center gap-1.5"><input type="checkbox" checked={cleanDupes} onChange={(e) => setCleanDupes(e.target.checked)} />Remove duplicates</label>
          <label className="inline-flex cursor-pointer items-center gap-1.5"><input type="checkbox" checked={cleanNormNl} onChange={(e) => setCleanNormNl(e.target.checked)} />Normalize line breaks</label>
          <label className="inline-flex cursor-pointer items-center gap-1.5"><input type="checkbox" checked={cleanSort} onChange={(e) => setCleanSort(e.target.checked)} />Sort A → Z</label>
          <label className="inline-flex cursor-pointer items-center gap-1.5 sm:col-span-2"><input type="checkbox" checked={cleanLineNums} onChange={(e) => setCleanLineNums(e.target.checked)} />Add line numbers</label>
        </div>
      );
      break;
    }
    case 'text-converter': {
      output = input ? convertDelimiters(input, fromDelim, toDelim, stripCsvQuotes) : '';
      controls = (
        <div className="space-y-2.5 text-xs font-medium text-[#334155]">
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="font-semibold text-[#1E334A]">From delimiter</span>
              <select value={fromDelim} onChange={(e) => setFromDelim(e.target.value)} className={INPUT_CLS}>
                <option value="comma">Comma (,)</option>
                <option value="tab">Tab (\t)</option>
                <option value="semicolon">Semicolon (;)</option>
                <option value="pipe">Pipe (|)</option>
                <option value="newline">New line (\n)</option>
              </select>
            </label>
            <label className="block">
              <span className="font-semibold text-[#1E334A]">To delimiter</span>
              <select value={toDelim} onChange={(e) => setToDelim(e.target.value)} className={INPUT_CLS}>
                <option value="newline">New line (\n)</option>
                <option value="comma">Comma (,)</option>
                <option value="tab">Tab (\t)</option>
                <option value="semicolon">Semicolon (;)</option>
                <option value="pipe">Pipe (|)</option>
              </select>
            </label>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5">
              <input type="checkbox" checked={stripCsvQuotes} onChange={(e) => setStripCsvQuotes(e.target.checked)} />
              Clean surrounding CSV quotes
            </label>
            <a href="/global/json-formatter/" className="font-semibold text-[#2B63B8] hover:underline">
              Need JSON formatting? Open JSON Formatter &rarr;
            </a>
          </div>
        </div>
      );
      break;
    }
    case 'title-case-converter':
      output =
        caseTab === 'upper'
          ? input.toUpperCase()
          : caseTab === 'lower'
            ? input.toLowerCase()
            : caseTab === 'sentence'
              ? toSentenceCase(input)
              : toTitleCase(input);
      controls = (
        <div className="flex flex-wrap gap-2">
          {([
            ['title', 'Title Case'],
            ['sentence', 'Sentence case'],
            ['upper', 'UPPERCASE'],
            ['lower', 'lowercase'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setCaseTab(key)}
              className={`min-h-[34px] rounded-lg border px-3 text-xs font-semibold ${
                caseTab === key ? 'border-[#2B63B8] bg-[#EEF4FC] text-[#1E334A]' : 'border-[#CBD5E1] bg-white text-[#475569]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      );
      break;
    case 'text-sorter':
      output = sortLines(input, sortMode);
      controls = (
        <select value={sortMode} onChange={(e) => setSortMode(e.target.value as typeof sortMode)} className="rounded-md border border-[#CBD5E1] px-2.5 py-1.5 text-xs font-medium text-[#334155]">
          <option value="az">A → Z (alphabetical)</option>
          <option value="za">Z → A (reverse)</option>
          <option value="length-asc">Length (shortest first)</option>
          <option value="length-desc">Length (longest first)</option>
          <option value="numeric">Numeric order</option>
          <option value="reverse">Reverse line order</option>
        </select>
      );
      break;
    case 'text-reverser':
      output = reverseText(input, reverseMode);
      controls = (
        <div className="flex flex-wrap gap-2">
          {(['chars', 'words', 'lines'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setReverseMode(m)}
              className={`min-h-[34px] rounded-lg border px-3 text-xs font-semibold ${
                reverseMode === m ? 'border-[#2B63B8] bg-[#EEF4FC] text-[#1E334A]' : 'border-[#CBD5E1] bg-white text-[#475569]'
              }`}
            >
              Reverse {m}
            </button>
          ))}
        </div>
      );
      break;
    case 'text-replace': {
      const r = replaceText(input, findStr, replaceStr, {useRegex, caseSensitive, replaceAll});
      output = r.result;
      metaInfo = findStr ? `${r.replacements} replacement(s)` : '';
      errorMsg = r.error ?? '';
      controls = (
        <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold text-[#1E334A]">Find</label>
            <input type="text" value={findStr} onChange={(e) => setFindStr(e.target.value)} placeholder="Search text or regex" className={INPUT_CLS} />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#1E334A]">Replace with</label>
            <input type="text" value={replaceStr} onChange={(e) => setReplaceStr(e.target.value)} placeholder="Replacement text" className={INPUT_CLS} />
          </div>
          <div className="flex flex-wrap gap-4 text-xs font-medium text-[#334155] sm:col-span-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5"><input type="checkbox" checked={replaceAll} onChange={(e) => setReplaceAll(e.target.checked)} />Replace all</label>
            <label className="inline-flex cursor-pointer items-center gap-1.5"><input type="checkbox" checked={caseSensitive} onChange={(e) => setCaseSensitive(e.target.checked)} />Case sensitive</label>
            <label className="inline-flex cursor-pointer items-center gap-1.5"><input type="checkbox" checked={useRegex} onChange={(e) => setUseRegex(e.target.checked)} />Use RegExp</label>
          </div>
        </div>
      );
      break;
    }
    default:
      output = input;
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div className="space-y-3 rounded-2xl border border-[#E2E8F0] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor={`txt-in-${slug}`} className="text-sm font-semibold text-[#1E334A]">{ui.inputLabel}</label>
          <span className="text-xs text-[#64748B] tabular-nums">{input.length} chars</span>
        </div>
        {controls && <div className="pt-1">{controls}</div>}
        <textarea
          id={`txt-in-${slug}`}
          rows={10}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Paste or type your text here…"
          className={TEXTAREA_CLS}
        />
      </div>
      <div className="space-y-3 rounded-2xl border border-[#D5E4F7] bg-[#F8FBFF] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor={`txt-out-${slug}`} className="text-sm font-bold text-[#1E334A]">{ui.outputLabel}</label>
          {metaInfo && <span className="text-xs font-semibold text-[#247A59]">{metaInfo}</span>}
        </div>
        {errorMsg && (
          <p className="rounded-lg border border-[#F5D0D6] bg-[#FFF5F6] p-2.5 text-xs font-semibold text-[#B64758]">
            {ui.errorPrefix}: {errorMsg}
          </p>
        )}
        <textarea id={`txt-out-${slug}`} readOnly rows={10} value={output} className={TEXTAREA_CLS} />
        <ActionBar
          copyValue={output}
          filename={`${slug}.txt`}
          onReset={() => { setInput(''); setFindStr(''); setReplaceStr(''); }}
          ui={ui}
        />
      </div>
    </div>
  );
}
