import type {CommonToolDefinition} from './commonToolsCatalog';

const mk = (
  slug: string,
  category: CommonToolDefinition['category'],
  unifiedCategory: CommonToolDefinition['unifiedCategory'],
  name: string,
  shortDesc: string,
  formulaSummary: string,
  keywords: string[],
  faqs: Array<{question: string; answer: string}>,
  extra?: Partial<Pick<CommonToolDefinition, 'howToSteps' | 'privacyNote'>>
): CommonToolDefinition => ({
  id: `common-${slug}`,
  slug,
  path: `/global/${slug}/`,
  category,
  unifiedCategory,
  name,
  shortDesc,
  formulaSummary,
  keywords,
  seoTitle: `${name} – Free Browser-Local Tool | infokit`,
  seoDescription: `${shortDesc} Processed locally in your browser with no sign-up or uploads.`,
  faqs,
  howToSteps: extra?.howToSteps ?? [
    'Enter text, values, or select files in the input panel.',
    'Review the live output processed locally in your browser.',
    'Copy or download the result when ready.',
  ],
  privacyNote:
    extra?.privacyNote ??
    'Processed 100% locally inside your browser. Your inputs and files are never sent to any server.',
});

export const PHASE3_TOOLS_CATALOG: CommonToolDefinition[] = [
  // ==================== TEXT TOOLS (20) ====================
  mk('character-counter', 'text-docs', 'text-docs', 'Character Counter', 'Count characters with and without spaces, graphemes (emoji-safe), UTF-8 bytes, lines, and reading time.', 'UTF-8 bytes via TextEncoder; graphemes via Intl.Segmenter', ['character counter', 'char count', 'bytes', 'grapheme', 'length'], [
    {question: 'Why does byte count differ from character count for Korean, Japanese, or emoji?', answer: 'In UTF-8, ASCII characters use 1 byte, CJK characters typically use 3 bytes, and many emojis use 4 bytes.'},
  ]),
  mk('word-counter', 'text-docs', 'text-docs', 'Word Counter', 'Multilingual word counter supporting English, Korean, Japanese, Chinese, and European languages via Intl.Segmenter.', 'Locale-aware word segmentation (not whitespace-only)', ['word counter', 'word count', 'multilingual', 'cjk', 'segmenter'], [
    {question: 'How are words counted in Japanese or Chinese without spaces?', answer: 'We use your browser’s built-in Intl.Segmenter API with the selected locale, falling back to Unicode CJK character counting when unavailable.'},
  ]),
  mk('sentence-counter', 'text-docs', 'text-docs', 'Sentence Counter', 'Count sentences accurately across Latin and CJK punctuation (. ! ? 。 ！ ？).', 'Intl.Segmenter sentence granularity', ['sentence counter', 'sentences', 'text analysis'], [
    {question: 'Does it recognize Japanese and Chinese full-width periods?', answer: 'Yes, both standard punctuation and full-width CJK terminators (。！？) are handled.'},
  ]),
  mk('paragraph-counter', 'text-docs', 'text-docs', 'Paragraph Counter', 'Count paragraphs separated by blank lines along with average words per paragraph.', 'Split by blank lines (\\n\\s*\\n)', ['paragraph counter', 'paragraphs', 'lines'], [
    {question: 'How is a paragraph detected?', answer: 'Blocks of text separated by one or more empty lines count as separate paragraphs.'},
  ]),
  mk('remove-extra-spaces', 'text-docs', 'text-docs', 'Remove Extra Spaces', 'Collapse repeated spaces and tabs while optionally preserving line breaks.', 'Trim + collapse consecutive horizontal whitespace', ['remove extra spaces', 'trim spaces', 'whitespace cleaner'], [
    {question: 'Can I collapse all whitespace including newlines?', answer: 'Yes, uncheck "Preserve line breaks" to turn the text into a single clean line.'},
  ]),
  mk('remove-duplicate-lines', 'text-docs', 'text-docs', 'Remove Duplicate Lines', 'Deduplicate lines with case-sensitivity and trim options while showing removed count.', 'Set-based O(n) line deduplication', ['remove duplicate lines', 'dedupe lines', 'unique lines'], [
    {question: 'Does it preserve the original order of lines?', answer: 'Yes, only the first occurrence of each line is kept in its original position.'},
  ]),
  mk('remove-empty-lines', 'text-docs', 'text-docs', 'Remove Empty Lines', 'Strip blank and whitespace-only lines cleanly in one click.', 'Filter lines where line.trim().length > 0', ['remove empty lines', 'blank lines', 'clean text'], [
    {question: 'Are lines containing only spaces removed?', answer: 'Yes, lines with only spaces or tabs are treated as empty and removed.'},
  ]),
  mk('remove-line-breaks', 'text-docs', 'text-docs', 'Remove Line Breaks', 'Join multi-line text into a single paragraph using spaces, commas, or no separator.', 'Join trimmed non-empty lines with chosen separator', ['remove line breaks', 'join lines', 'unwrap text'], [
    {question: 'Can I join lines with commas instead of spaces?', answer: 'Yes, choose between space, comma + space, semicolon, or empty separator.'},
  ]),
  mk('add-line-breaks', 'text-docs', 'text-docs', 'Add Line Breaks', 'Insert line breaks after every sentence, fixed character width, or custom delimiter.', 'Break by punctuation, length, or delimiter', ['add line breaks', 'word wrap', 'split text'], [
    {question: 'Does sentence mode support CJK periods?', answer: 'Yes, breaks cleanly after ., !, ?, 。, ！, and ？.'},
  ]),
  mk('uppercase-converter', 'text-docs', 'text-docs', 'Uppercase Converter', 'Convert any text to UPPERCASE instantly while preserving Unicode accents.', 'String.prototype.toUpperCase()', ['uppercase', 'caps', 'convert case'], [
    {question: 'Are accented characters like é, ü, and ñ converted properly?', answer: 'Yes, Unicode-aware case mapping is used.'},
  ]),
  mk('lowercase-converter', 'text-docs', 'text-docs', 'Lowercase Converter', 'Convert any text to lowercase instantly.', 'String.prototype.toLowerCase()', ['lowercase', 'small letters', 'convert case'], [
    {question: 'Does this modify numbers or symbols?', answer: 'No, numbers, emojis, and punctuation remain unchanged.'},
  ]),
  mk('title-case-converter', 'text-docs', 'text-docs', 'Title Case Converter', 'Capitalize headings neatly using standard minor-word rules for articles and prepositions.', 'Capitalize words excluding minor middle words', ['title case', 'headline capitalization', 'capitalize'], [
    {question: 'Are short words like "the" and "of" kept lowercase?', answer: 'Yes, unless they appear at the beginning of a line or right after sentence punctuation.'},
  ]),
  mk('text-sorter', 'text-docs', 'text-docs', 'Text Sorter', 'Sort lines alphabetically (A–Z / Z–A), numerically, by length, or reverse order.', 'Locale-aware comparison & numeric parsing', ['text sorter', 'sort lines', 'alphabetize'], [
    {question: 'Does it support reverse alphabetical order?', answer: 'Yes, switch between A–Z, Z–A, numeric, shortest/longest first, and reverse order.'},
  ]),
  mk('text-reverser', 'text-docs', 'text-docs', 'Text Reverser', 'Reverse text by characters (Unicode-safe), words per line, or line order.', 'Array.from(text).reverse() for surrogate safety', ['text reverser', 'reverse string', 'mirror text'], [
    {question: 'Does reversing characters break emojis?', answer: 'We iterate Unicode code points using Array.from() so standard emoji pairs stay intact.'},
  ]),
  mk('text-compare', 'text-docs', 'text-docs', 'Text Compare (Diff)', 'Compare two blocks of text line by line to spot additions, removals, and unchanged lines.', 'LCS line-diff (capped at 800 lines for speed)', ['text compare', 'diff checker', 'compare text'], [
    {question: 'Is there a line limit for comparing large documents?', answer: 'For smooth browser performance, comparisons process up to the first 800 lines per side and show a notice if truncated.'},
  ]),
  mk('duplicate-word-finder', 'text-docs', 'text-docs', 'Duplicate Word Finder', 'Detect repeated words and frequency counts across multilingual text.', 'Intl.Segmenter word frequency map', ['duplicate words', 'word frequency', 'repeated words'], [
    {question: 'Can I ignore short words like 1-letter symbols?', answer: 'Yes, adjust the minimum word length filter.'},
  ]),
  mk('random-string-generator', 'text-docs', 'text-docs', 'Random String Generator', 'Generate cryptographically random alphanumeric/symbol strings locally via Web Crypto.', 'crypto.getRandomValues() unbiased sampling', ['random string', 'token generator', 'nonce'], [
    {question: 'Are generated strings stored anywhere?', answer: 'Never. Strings are created solely in browser memory.'},
  ]),
  mk('lorem-ipsum-generator', 'text-docs', 'text-docs', 'Lorem Ipsum Generator', 'Generate clean placeholder paragraphs, sentences, or words for UI mockups.', 'Deterministic Latin-style placeholder generator', ['lorem ipsum', 'placeholder text', 'dummy text'], [
    {question: 'Can I choose paragraphs, sentences, or words?', answer: 'Yes, select the mode and quantity to generate immediately.'},
  ]),
  mk('markdown-preview', 'text-docs', 'text-docs', 'Markdown Preview (XSS-Safe)', 'Live side-by-side Markdown editor and safe React preview with zero HTML injection.', 'Pure React AST renderer (no innerHTML / dangerouslySetInnerHTML)', ['markdown preview', 'md editor', 'markdown viewer'], [
    {question: 'Is raw HTML or JavaScript executed in the preview?', answer: 'No. Markdown is rendered strictly as safe React elements and links are restricted to http/https/mailto schemes.'},
  ]),
  mk('text-replace', 'text-docs', 'text-docs', 'Text Find & Replace', 'Replace literal text or regular expressions with match counter and live syntax error feedback.', 'Safe RegExp constructor with try/catch error reporting', ['find and replace', 'text replace', 'regex replace'], [
    {question: 'Does it support case-insensitive and regex replacement?', answer: 'Yes, toggle Regex mode, Case-sensitive, and Replace all individually.'},
  ]),

  // ==================== PDF & DOCUMENT TOOLS (13) ====================
  mk('pdf-merge', 'pdf-docs', 'text-docs', 'PDF Merge', 'Combine multiple PDF files into one document entirely inside your browser using pdf-lib.', 'pdf-lib (MIT) PDFDocument.copyPages()', ['pdf merge', 'combine pdf', 'join pdf'], [
    {question: 'Are my PDF files uploaded to a server?', answer: 'No. Merging runs completely in your browser memory via pdf-lib.'},
    {question: 'Can I reorder files before merging?', answer: 'Yes, use the Up/Down buttons next to each selected PDF.'},
  ]),
  mk('pdf-split', 'pdf-docs', 'text-docs', 'PDF Split', 'Split a PDF into individual page files or extract a custom page range (e.g. 1-3, 5).', 'pdf-lib page range splitter', ['pdf split', 'separate pdf pages', 'split range'], [
    {question: 'How do I specify custom page ranges?', answer: 'Enter comma-separated pages or ranges such as "1-3, 5, 7-9".'},
  ]),
  mk('pdf-rotate', 'pdf-docs', 'text-docs', 'PDF Rotate', 'Rotate all or selected PDF pages by 90°, 180°, or 270° and download immediately.', 'pdf-lib page.setRotation()', ['pdf rotate', 'turn pdf pages', 'rotate 90'], [
    {question: 'Does rotating preserve text and vector quality?', answer: 'Yes, rotation updates only the page rotation metadata without rasterizing text.'},
  ]),
  mk('pdf-page-extract', 'pdf-docs', 'text-docs', 'PDF Page Extract', 'Extract specific pages (e.g. 2, 4-6) into a brand new PDF document.', 'pdf-lib selective page copy', ['extract pdf pages', 'pdf extractor', 'subset pdf'], [
    {question: 'Is the original PDF altered?', answer: 'No, your original file stays untouched and a new extracted PDF is generated.'},
  ]),
  mk('pdf-page-delete', 'pdf-docs', 'text-docs', 'PDF Page Delete', 'Remove unwanted pages from a PDF and download the cleaned document.', 'pdf-lib exclude-list page copy', ['delete pdf pages', 'remove pages from pdf'], [
    {question: 'What if I try to delete every page?', answer: 'The tool prevents deleting all pages and shows an error notice because a PDF requires at least one page.'},
  ]),
  mk('image-to-pdf', 'pdf-docs', 'text-docs', 'Image to PDF', 'Convert one or more JPG or PNG images into a clean multi-page PDF document.', 'pdf-lib embedJpg/embedPng (WebP converted via Canvas to PNG)', ['image to pdf', 'jpg to pdf', 'png to pdf'], [
    {question: 'Can I include WebP images?', answer: 'Yes, WebP images are automatically decoded via browser Canvas to PNG before embedding into the PDF.'},
  ]),
  mk('pdf-to-image', 'pdf-docs', 'text-docs', 'PDF to Image', 'Render PDF pages to PNG or JPG images locally using pdfjs-dist (Apache-2.0).', 'Dynamic pdfjs-dist canvas rendering (scale 1.5x–2x)', ['pdf to image', 'pdf to png', 'pdf to jpg'], [
    {question: 'Is rendering capped for large PDFs?', answer: 'To prevent browser memory exhaustion on mobile devices, up to 20 pages are rendered per run.'},
  ]),
  mk('pdf-page-number', 'pdf-docs', 'text-docs', 'PDF Page Number', 'Stamp clean page numbers (e.g. "1 / 10") at top or bottom corners of every page.', 'pdf-lib drawText() with standard Helvetica font', ['pdf page numbers', 'add page numbers', 'stamp pdf'], [
    {question: 'Can I choose the starting number and position?', answer: 'Yes, select starting page number and bottom-center, bottom-right, bottom-left, or top-right placement.'},
  ]),
  mk('pdf-compress', 'pdf-docs', 'text-docs', 'PDF Compress (Lossless Stream)', 'Repack PDF object streams locally and honestly report whether file size actually decreased.', 'pdf-lib save({useObjectStreams: true}) — honest delta check', ['pdf compress', 'reduce pdf size', 'optimize pdf'], [
    {question: 'Why does the tool sometimes say compression did not reduce size?', answer: 'Browser-side lossless stream repacking cannot re-encode already-compressed high-res photos inside PDFs. Rather than falsely claiming success, we report exact before/after bytes honestly.'},
  ]),
  mk('pdf-metadata-viewer', 'pdf-docs', 'text-docs', 'PDF Metadata Viewer', 'Inspect PDF title, author, subject, keywords, creator, producer, page count, and dates.', 'pdf-lib metadata getters (read-only)', ['pdf metadata', 'pdf info', 'pdf properties'], [
    {question: 'Can encrypted PDFs be inspected?', answer: 'Password-protected PDFs require decryption first and will display a clear error notice.'},
  ]),
  mk('txt-file-viewer', 'pdf-docs', 'text-docs', 'TXT File Viewer', 'Open and inspect local plain-text files with UTF-8 decoding, line numbers, search, and stats.', 'FileReader.readAsText() local viewer', ['txt viewer', 'open text file', 'log viewer'], [
    {question: 'What is the recommended file size limit?', answer: 'Files up to 10 MB are supported smoothly in browser memory.'},
  ]),
  mk('csv-viewer', 'pdf-docs', 'text-docs', 'CSV Viewer', 'Preview local CSV files as a clean searchable table with row/column counts (RFC 4180 quote-safe).', 'Local CSV parser (preview capped at 500 rows)', ['csv viewer', 'open csv', 'table preview'], [
    {question: 'Does it handle quoted commas inside cells?', answer: 'Yes, quoted CSV fields containing commas and escaped quotes are parsed accurately.'},
  ]),
  mk('json-file-viewer', 'pdf-docs', 'text-docs', 'JSON File Viewer', 'Load local .json files, validate syntax, view root structure stats, and pretty-print safely.', 'Local JSON.parse() with error line/column reporting', ['json file viewer', 'open json', 'inspect json'], [
    {question: 'Does it support large JSON files?', answer: 'Files up to 10 MB are validated locally; display formatting is truncated gracefully if huge.'},
  ]),

  // ==================== IMAGE TOOLS (9) ====================
  mk('image-compressor', 'image-files', 'image-files', 'Image Compressor', 'Compress JPG, PNG, and WebP images locally with quality slider and exact size-savings comparison.', 'Canvas 2D toBlob() with real byte comparison', ['image compressor', 'compress jpg', 'compress webp', 'reduce image size'], [
    {question: 'Why might compressing a PNG not always shrink it?', answer: 'PNG is lossless, so re-encoding via Canvas ignores lossy quality. Switch output to WebP or JPG for significant size reduction.'},
  ]),
  mk('image-resizer', 'image-files', 'image-files', 'Image Resizer', 'Resize images to exact pixel dimensions with optional aspect ratio lock and batch support.', 'Canvas 2D drawImage() high-quality scaling', ['image resizer', 'resize image', 'dimensions'], [
    {question: 'Can I batch resize multiple images?', answer: 'Yes, drop multiple images to resize them consistently.'},
  ]),
  mk('image-cropper', 'image-files', 'image-files', 'Image Cropper', 'Crop images cleanly by X/Y offset and width/height pixels with live crop preview.', 'Canvas 2D source-rectangle crop', ['image cropper', 'crop photo', 'cut image'], [
    {question: 'Can I choose the output format after cropping?', answer: 'Yes, export the cropped result as PNG, JPG, or WebP.'},
  ]),
  mk('image-format-converter', 'image-files', 'image-files', 'Image Format Converter', 'Convert JPG, PNG, and WebP images with matching MIME type and file extension.', 'Canvas 2D encoding with verified extension', ['image converter', 'convert jpg png webp'], [
    {question: 'What happens to transparency when converting to JPG?', answer: 'JPG cannot store transparency, so transparent pixels are filled with your chosen background color (white by default).'},
  ]),
  mk('image-to-jpg', 'image-files', 'image-files', 'Image to JPG', 'Convert PNG or WebP images to JPG with background color selection for transparent areas.', 'Canvas 2D fillRect + image/jpeg export', ['png to jpg', 'webp to jpg', 'convert to jpg'], [
    {question: 'Is the downloaded file truly image/jpeg?', answer: 'Yes, generated blobs are verified as image/jpeg with a .jpg extension.'},
  ]),
  mk('image-to-png', 'image-files', 'image-files', 'Image to PNG', 'Convert JPG or WebP images to lossless PNG format right in your browser.', 'Canvas 2D image/png export', ['jpg to png', 'webp to png', 'convert to png'], [
    {question: 'Does PNG support transparent backgrounds?', answer: 'Yes, existing transparency from WebP or PNG inputs is preserved.'},
  ]),
  mk('image-to-webp', 'image-files', 'image-files', 'Image to WebP', 'Convert JPG or PNG photos to modern WebP format for smaller web payloads.', 'Canvas 2D image/webp export', ['jpg to webp', 'png to webp', 'convert to webp'], [
    {question: 'Does WebP preserve transparency?', answer: 'Yes, WebP supports both alpha transparency and lossy quality compression.'},
  ]),
  mk('image-dimension-viewer', 'image-files', 'image-files', 'Image Dimension Viewer', 'Inspect exact pixel width, height, aspect ratio, megapixels, MIME type, and file size.', 'Browser Image decoding + GCD aspect ratio', ['image dimensions', 'check image size', 'resolution'], [
    {question: 'Can I inspect multiple images at once?', answer: 'Yes, drop several images to view all dimensions side by side.'},
  ]),
  mk('image-file-size-converter', 'image-files', 'image-files', 'Image File Size Converter', 'Calculate approximate uncompressed bitmap size and target file size budgets across KB/MB/KiB/MiB.', 'Uncompressed = W × H × bytes/pixel (24-bit or 32-bit)', ['image file size', 'mb to kb', 'bitmap size'], [
    {question: 'Why is an uncompressed image much larger than a JPG file?', answer: 'JPG compresses redundant visual data, whereas raw RGB/RGBA pixels store 3 or 4 bytes per pixel.'},
  ]),

  // ==================== DEVELOPER TOOLS (19) ====================
  mk('json-formatter', 'developer', 'developer', 'JSON Formatter', 'Beautify JSON with 2-space, 4-space, or tab indentation plus syntax error line/column lookup.', 'JSON.parse() + JSON.stringify(parsed, null, indent)', ['json formatter', 'pretty print json', 'beautify json'], [
    {question: 'Does this send JSON data to any server?', answer: 'No, JSON parsing happens locally inside your browser.'},
  ]),
  mk('json-validator', 'developer', 'developer', 'JSON Validator', 'Validate JSON syntax strictly and pinpoint exact error line and column numbers.', 'Strict RFC 8259 JSON.parse() validation', ['json validator', 'check json', 'json lint'], [
    {question: 'Does it allow trailing commas or comments?', answer: 'No. Standard JSON (RFC 8259) forbids trailing commas and comments, so they are flagged as errors.'},
  ]),
  mk('json-minifier', 'developer', 'developer', 'JSON Minifier', 'Compress JSON by removing unnecessary whitespace and line breaks while reporting byte savings.', 'JSON.stringify(parsed)', ['json minifier', 'minify json', 'compress json'], [
    {question: 'Does minifying change any data values?', answer: 'No, only insignificant whitespace outside strings is removed.'},
  ]),
  mk('json-escape-unescape', 'developer', 'developer', 'JSON Escape / Unescape', 'Escape raw text into a JSON-safe quoted string or unescape an escaped JSON string.', 'JSON.stringify() / JSON.parse()', ['json escape', 'json unescape', 'string escape'], [
    {question: 'When is JSON escaping useful?', answer: 'When embedding multi-line text, quotes, or backslashes inside JSON payloads.'},
  ]),
  mk('base64-encoder', 'developer', 'developer', 'Base64 Encoder', 'Encode plain UTF-8 text (including Korean, Japanese, Chinese, emoji) into Base64 safely.', 'TextEncoder UTF-8 bytes → btoa()', ['base64 encode', 'utf8 base64', 'encoder'], [
    {question: 'Is Base64 encryption?', answer: 'No! Base64 is reversible encoding only and provides zero security or confidentiality.'},
  ]),
  mk('base64-decoder', 'developer', 'developer', 'Base64 Decoder', 'Decode Base64 strings back into valid UTF-8 text with clear error reporting.', 'atob() → TextDecoder(utf-8, fatal:true)', ['base64 decode', 'decode base64'], [
    {question: 'Why does decoding fail on some inputs?', answer: 'Invalid characters, missing padding, or non-UTF-8 binary payloads trigger a clear decoding error.'},
  ]),
  mk('url-encoder', 'developer', 'developer', 'URL Encoder', 'Percent-encode query parameters (encodeURIComponent) or full URLs (encodeURI).', 'encodeURIComponent / encodeURI', ['url encoder', 'percent encode', 'encodeuricomponent'], [
    {question: 'What is the difference between Component and Full URL mode?', answer: 'Component mode encodes reserved delimiters like &, =, ?, and / for query values; Full URL mode keeps them intact.'},
  ]),
  mk('url-decoder', 'developer', 'developer', 'URL Decoder', 'Decode percent-encoded URLs and query strings back into readable text.', 'decodeURIComponent / decodeURI with error handling', ['url decoder', 'decode url', 'percent decode'], [
    {question: 'Does it handle + signs in query strings?', answer: 'Yes, optional toggle converts "+" to spaces for application/x-www-form-urlencoded values.'},
  ]),
  mk('uuid-generator', 'developer', 'developer', 'UUID Generator (v4)', 'Generate up to 100 cryptographically random UUID v4 identifiers in lowercase or uppercase.', 'crypto.randomUUID() / getRandomValues()', ['uuid generator', 'guid', 'uuid v4'], [
    {question: 'Are generated UUIDs cryptographically random?', answer: 'Yes, they use the browser’s CSPRNG via Web Crypto API.'},
  ]),
  mk('unix-timestamp-converter', 'developer', 'developer', 'Unix Timestamp Converter', 'Convert Unix seconds or milliseconds to ISO 8601 UTC and local date/time, or back.', 'Epoch ms ↔ Date ISO / local formatter', ['unix timestamp', 'epoch converter', 'timestamp'], [
    {question: 'Does it support both 10-digit seconds and 13-digit milliseconds?', answer: 'Yes, choose auto-detect, seconds, or milliseconds.'},
  ]),
  mk('regex-tester', 'developer', 'developer', 'Regex Tester', 'Test JavaScript regular expressions with flags (g/i/m/s/u), match positions, and capture groups.', 'Safe RegExp execution capped at 200 matches', ['regex tester', 'regular expression', 'regex match'], [
    {question: 'What prevents infinite loops on zero-length matches?', answer: 'Zero-length matches advance lastIndex by 1 and total iterations are strictly bounded.'},
  ]),
  mk('hex-to-rgb-converter', 'developer', 'developer', 'HEX to RGB Converter', 'Convert 3-digit or 6-digit HEX colors into RGB, HSL, and CSS rgb() syntax with live swatch.', 'Exact channel parsing #RRGGBB → (R, G, B)', ['hex to rgb', 'color converter', 'css color'], [
    {question: 'Does it accept shorthand HEX codes like #09F?', answer: 'Yes, 3-digit shorthand codes are automatically expanded to 6 digits.'},
  ]),
  mk('rgb-to-hex-converter', 'developer', 'developer', 'RGB to HEX Converter', 'Convert RGB (0–255) color values into uppercase #RRGGBB HEX and HSL with live preview.', 'Clamped base-16 channel conversion', ['rgb to hex', 'color converter', 'hex code'], [
    {question: 'What happens if I enter a value above 255?', answer: 'Values are safely clamped to the valid 0–255 sRGB range.'},
  ]),
  mk('hsl-color-converter', 'developer', 'developer', 'HSL Color Converter', 'Convert HSL (Hue, Saturation, Lightness) values to HEX and RGB with interactive sliders.', 'Standard cylindrical HSL ↔ sRGB formulas', ['hsl converter', 'hsl to hex', 'hsl to rgb'], [
    {question: 'What range do H, S, and L use?', answer: 'Hue is 0–360°, Saturation is 0–100%, and Lightness is 0–100%.'},
  ]),
  mk('html-formatter', 'developer', 'developer', 'HTML Formatter', 'Format and indent HTML markup purely as text (never executes scripts or renders raw DOM).', 'Token-based indentation formatter (no innerHTML)', ['html formatter', 'pretty html', 'indent html'], [
    {question: 'Does this preview or execute my HTML/JavaScript?', answer: 'No. For safety, HTML is treated strictly as plain text and never executed or injected.'},
  ]),
  mk('css-formatter', 'developer', 'developer', 'CSS Formatter', 'Cleanly format and indent CSS rulesets, properties, and nested blocks in plain text.', 'Brace/semicolon indentation formatter', ['css formatter', 'beautify css', 'indent css'], [
    {question: 'Does it modify CSS selectors or values?', answer: 'Only whitespace and indentation are updated.'},
  ]),
  mk('javascript-formatter', 'developer', 'developer', 'JavaScript Formatter', 'Indent JavaScript source code safely as plain text without eval() or Function().', 'String-aware brace formatter (zero execution)', ['javascript formatter', 'js beautify', 'format js'], [
    {question: 'Is my JavaScript code executed during formatting?', answer: 'Never. Formatting operates strictly on characters without eval() or Function().'},
  ]),
  mk('hash-generator', 'developer', 'developer', 'Hash Generator (Web Crypto)', 'Compute SHA-256, SHA-384, SHA-512, and legacy SHA-1 digests locally using Web Crypto API.', 'crypto.subtle.digest() over UTF-8 bytes', ['hash generator', 'sha256', 'sha512', 'checksum'], [
    {question: 'Why is MD5 not included?', answer: 'The browser Web Crypto API intentionally supports SHA-256/384/512 and SHA-1 (legacy) only, not broken MD5.'},
  ]),
  mk('password-generator', 'developer', 'developer', 'Password Generator', 'Generate strong CSPRNG passwords with customizable length, character sets, and entropy estimate.', 'crypto.getRandomValues() + Fisher–Yates shuffle', ['password generator', 'strong password', 'csprng'], [
    {question: 'Are generated passwords ever saved or transmitted?', answer: 'No. Passwords exist only in volatile browser memory until you close or reset the page.'},
  ]),

  // ==================== QR, RANDOM, COLOR, TIME & FILE UTILITIES (12) ====================
  mk('qr-code-generator', 'time-utilities', 'time-utilities', 'QR Code Generator', 'Create downloadable PNG or SVG QR codes for URLs, text, phone numbers, email, and Wi-Fi.', 'qrcode (MIT) browser canvas & SVG generator', ['qr code generator', 'wifi qr', 'url qr', 'svg qr'], [
    {question: 'Are Wi-Fi credentials sent to any server?', answer: 'Never. The WIFI: QR payload is generated entirely inside your browser.'},
  ]),
  mk('qr-code-scanner', 'time-utilities', 'time-utilities', 'QR Code Scanner', 'Scan QR codes from an uploaded image or optional camera stream using jsQR (Apache-2.0).', 'jsQR local decoding + explicit camera consent prompt', ['qr code scanner', 'read qr', 'scan qr image'], [
    {question: 'What if I don’t have a camera or deny camera permission?', answer: 'You can always upload or drop a QR code image file to decode it locally without granting camera access.'},
  ]),
  mk('random-number-generator', 'time-utilities', 'time-utilities', 'Random Number Generator', 'Draw single or multiple cryptographically random integers within any min/max range.', 'crypto.getRandomValues() range sampler', ['random number', 'rng', 'dice'], [
    {question: 'Can I prevent duplicate numbers in a multi-number draw?', answer: 'Yes, uncheck "Allow duplicates" when the range is large enough for the requested count.'},
  ]),
  mk('random-picker', 'time-utilities', 'time-utilities', 'Random Picker', 'Pick one or more random winners from a custom list with duplicate toggle and copy button.', 'CSPRNG Fisher–Yates draw', ['random picker', 'raffle', 'draw winner'], [
    {question: 'How should I separate entries?', answer: 'Enter one item per line.'},
  ]),
  mk('random-team-generator', 'time-utilities', 'time-utilities', 'Random Team Generator', 'Split a list of names evenly into balanced random teams in one click.', 'CSPRNG shuffle + round-robin team assignment', ['random team generator', 'group maker', 'split teams'], [
    {question: 'What if the number of members is not evenly divisible?', answer: 'Members are dealt round-robin so team sizes differ by at most 1 person.'},
  ]),
  mk('decision-maker', 'time-utilities', 'time-utilities', 'Decision Maker', 'Quickly decide between custom options (or classic Yes / No / Maybe) using a fair random draw.', 'crypto.getRandomValues() uniform selection', ['decision maker', 'coin flip', 'yes or no'], [
    {question: 'Can I customize the options list?', answer: 'Yes, use quick presets (Yes/No, Coin Flip) or enter your own choices.'},
  ]),
  mk('color-palette-generator', 'time-utilities', 'time-utilities', 'Color Palette Generator', 'Create harmonious 5-color palettes (analogous, complementary, triadic, monochrome) from any base color.', 'HSL angular harmony calculation', ['color palette', 'color scheme', 'hex palette'], [
    {question: 'Can I copy individual HEX codes?', answer: 'Yes, click any swatch or copy the entire palette list at once.'},
  ]),
  mk('color-picker', 'time-utilities', 'time-utilities', 'Color Picker', 'Pick a color visually and inspect HEX, RGB, HSL, and CSS snippet instantly.', 'Native HTML color input + exact color conversion', ['color picker', 'hex picker', 'rgb picker'], [
    {question: 'Are all three formats (HEX, RGB, HSL) synced live?', answer: 'Yes, changing the picker updates every code instantly.'},
  ]),
  mk('stopwatch', 'time-utilities', 'time-utilities', 'Stopwatch', 'Precision millisecond stopwatch with lap recording and copyable lap summary.', 'performance.now() drift-free timing', ['stopwatch', 'lap timer', 'chronometer'], [
    {question: 'Does it stay accurate if the browser briefly lags?', answer: 'Yes, elapsed time uses monotonic performance.now() timestamps rather than counting timer ticks.'},
  ]),
  mk('countdown-timer', 'time-utilities', 'time-utilities', 'Countdown Timer', 'Set hours, minutes, and seconds with quick presets, pause/resume, and optional completion chime.', 'Target-timestamp countdown + optional Web Audio beep', ['countdown timer', 'kitchen timer', 'focus timer'], [
    {question: 'Can I mute the completion chime?', answer: 'Yes, toggle the sound alert checkbox before or during the countdown.'},
  ]),
  mk('world-clock', 'time-utilities', 'time-utilities', 'World Clock', 'Track live local time, date, and UTC offset across customizable global cities.', 'Intl.DateTimeFormat with official IANA time zones', ['world clock', 'global time', 'city clocks'], [
    {question: 'Does it adjust automatically for Daylight Saving Time?', answer: 'Yes, using your browser’s official IANA timezone database.'},
  ]),
  mk('file-size-converter', 'image-files', 'image-files', 'File Size Converter', 'Convert file sizes between decimal SI units (KB/MB/GB/TB) and binary IEC units (KiB/MiB/GiB/TiB) plus bits.', 'SI (1000^n) ↔ IEC (1024^n) ↔ bits', ['file size converter', 'kb to mb', 'mb to gb', 'bytes'], [
    {question: 'What is the difference between MB and MiB?', answer: '1 MB = 1,000,000 bytes (decimal SI), whereas 1 MiB = 1,048,576 bytes (binary IEC).' },
  ]),

  // ==================== STAGE 4 EXPANSION TOOLS (12) ====================
  mk('pdf-watermark', 'pdf-docs', 'text-docs', 'PDF Watermark', 'Stamp customizable text watermarks (diagonal or centered) across all or selected PDF pages locally.', 'pdf-lib drawText() with opacity, angle, and page range', ['pdf watermark', 'add watermark to pdf', 'stamp pdf', 'confidential pdf'], [
    {question: 'Are my PDFs uploaded to stamp a watermark?', answer: 'No. Watermarking runs 100% locally in your browser using pdf-lib.'},
    {question: 'Can I apply a watermark only to specific pages?', answer: 'Yes, specify a page range like "1-3, 5" or leave blank to stamp every page.'},
  ]),
  mk('pdf-page-editor', 'pdf-docs', 'text-docs', 'PDF Page Editor', 'Reorder, rotate, duplicate, or remove PDF pages visually and download the rebuilt document.', 'pdf-lib copyPages() with per-page rotation metadata', ['pdf page editor', 'reorder pdf pages', 'organize pdf', 'delete rotate pdf'], [
    {question: 'Does editing page order reduce text quality?', answer: 'No. Vector text and embedded fonts are copied intact without rasterizing.'},
  ]),
  mk('image-rotate-flip', 'image-files', 'image-files', 'Image Rotate & Flip', 'Rotate images by 90°, 180°, 270°, or flip horizontally/vertically in browser memory.', 'Canvas 2D transform + matching MIME export', ['rotate image', 'flip image', 'mirror photo', 'turn picture'], [
    {question: 'Does rotating preserve transparency for PNG and WebP?', answer: 'Yes, transparent pixels remain intact when exporting as PNG or WebP.'},
  ]),
  mk('image-batch-converter', 'image-files', 'image-files', 'Image Batch Converter', 'Convert multiple images to JPG, PNG, or WebP at once with optional max-width resize and download as a ZIP archive.', 'Canvas 2D batch pipeline + dependency-free PKZIP (STORE)', ['batch image converter', 'bulk convert images', 'zip download images', 'webp batch'], [
    {question: 'Are batch-converted files truly zipped locally?', answer: 'Yes, a standard ZIP file containing all converted images is assembled directly in browser memory.'},
    {question: 'What is the maximum file size per image?', answer: 'Up to 25 MB per image file to keep browser memory responsive.'},
  ]),
  mk('text-cleaner', 'text-docs', 'text-docs', 'Text Cleaner', 'Clean raw text in one pass with toggles for extra spaces, empty lines, duplicate lines, line breaks, and trimming.', 'Sequential deterministic string normalization pipeline', ['text cleaner', 'clean text', 'strip whitespace', 'remove duplicates'], [
    {question: 'Can I apply multiple cleanup steps at the same time?', answer: 'Yes, toggle any combination of trim, collapse spaces, remove empty lines, remove duplicates, and join lines.'},
  ]),
  mk('text-converter', 'text-docs', 'text-docs', 'Text Delimiter Converter', 'Convert lists between newlines, commas, semicolons, tabs, and pipes, or strip surrounding CSV quotes safely.', 'RFC-safe delimiter parser & formatter', ['text converter', 'comma to newline', 'csv delimiter', 'list converter'], [
    {question: 'Does it execute code or convert via eval()?', answer: 'Never. All conversions use safe, pure string splitting and joining.'},
  ]),
  mk('barcode-generator', 'time-utilities', 'time-utilities', 'Barcode Generator', 'Generate crisp ISO/IEC 15417 Code 128B and EAN-13 barcodes with instant SVG and PNG downloads.', 'Pure TypeScript Code 128B / EAN-13 encoder + SVG/Canvas export', ['barcode generator', 'code 128', 'ean-13', 'barcode svg png'], [
    {question: 'Does EAN-13 validate check digits?', answer: 'Yes. Enter 12 digits to compute the check digit automatically, or 13 digits to verify validity.'},
  ]),
  mk('barcode-scanner', 'time-utilities', 'time-utilities', 'Barcode Scanner', 'Scan barcodes from uploaded images or camera streams where the browser supports the BarcodeDetector API.', 'Native BarcodeDetector feature check (honest fallback notice)', ['barcode scanner', 'read barcode', 'scan ean', 'code 128 reader'], [
    {question: 'What if my browser does not support BarcodeDetector?', answer: 'The tool clearly informs you when native BarcodeDetector is unavailable rather than showing fake scan results.'},
  ]),
  mk('dday-calculator', 'time-utilities', 'time-utilities', 'D-Day Calculator', 'Track multiple upcoming or past countdown dates (D-N / D+N) saved locally in your browser.', 'Exact local calendar-day delta + localStorage persistence', ['d-day calculator', 'countdown days', 'days until', 'anniversary counter'], [
    {question: 'Are my saved D-Day events uploaded anywhere?', answer: 'No. Events are stored only in your browser localStorage under your device.'},
  ]),
  mk('meeting-time-finder', 'time-utilities', 'time-utilities', 'Meeting Time Finder', 'Compare working hours across multiple global IANA time zones to spot overlapping meeting slots automatically.', 'Intl.DateTimeFormat DST-aware 24-hour overlap matrix', ['meeting time finder', 'timezone overlap', 'world meeting planner', 'dst meeting'], [
    {question: 'Does it automatically account for Daylight Saving Time?', answer: 'Yes. It uses the exact chosen meeting date with browser IANA timezone rules.'},
  ]),
  mk('time-unit-converter', 'unit', 'daily-life', 'Time Unit Converter', 'Convert precisely between milliseconds, seconds, minutes, hours, days, weeks, months (30.4375 d), and years.', 'Exact linear factor conversion anchored in seconds (SI)', ['time unit converter', 'hours to minutes', 'seconds to days', 'ms to s'], [
    {question: 'What length is used for months and years?', answer: 'Standard average Gregorian values are used: 1 year = 365.25 days (Julian avg) and 1 month = 30.4375 days.'},
  ]),
  mk('power-converter', 'unit', 'daily-life', 'Power Converter', 'Convert power values across watts (W), kilowatts (kW), megawatts (MW), horsepower (hp/PS), and BTU/h.', 'Linear power conversion anchored in watts (W)', ['power converter', 'kw to hp', 'watts to kilowatts', 'btu per hour'], [
    {question: 'Is mechanical horsepower (hp) different from metric PS?', answer: 'Yes. Mechanical hp ≈ 745.7 W, while metric PS ≈ 735.5 W.'},
  ]),
];

