import type {CommonToolEnrichment} from './commonToolsEnrichmentTypes';

export const COMMON_TOOLS_ENRICHMENT_PART2: Record<string, CommonToolEnrichment> = {
  // ==================== PDF & DOCUMENT VIEWERS (remaining 8) ====================
  'image-to-pdf': {
    seoDescription: 'Convert one or more JPG, PNG, or WebP images into a clean multi-page PDF locally in your browser using pdf-lib.',
    whenToUse: 'Bundle scanned receipt photos, whiteboard snapshots, or signed form pictures into one printable PDF packet.',
    howToSteps: [
      'Select one or more JPG, PNG, or WebP images.',
      'Check the page order and adjust orientation or layout options if shown.',
      'Build and download the combined PDF immediately.',
    ],
    example: {
      input: 'receipt-1.jpg + receipt-2.webp + signature.png',
      output: 'documents.pdf (3 pages; WebP auto-decoded to PNG via Canvas before embedding).',
      note: 'Each image stays inside browser memory with zero upload.',
    },
    inputOptions: 'Native JPG and PNG embedding via pdf-lib; WebP converts seamlessly to PNG via Canvas 2D.',
    resultGuide: 'High-resolution phone photos can create large PDFs—consider compressing or resizing images first if emailing with size caps.',
    commonMistakes: [
      'Forgetting to rotate sideways phone photos before converting.',
      'Bundling dozens of uncompressed 12 MP PNGs, which can inflate PDF file size past email attachment limits.',
    ],
    comparison: [
      {slug: 'pdf-to-image', label: 'PDF to Image', reason: 'Use for the reverse workflow: rendering PDF pages to PNG or JPG.'},
      {slug: 'image-compressor', label: 'Image Compressor', reason: 'Use before conversion if you want smaller final PDF attachment sizes.'},
    ],
    faqs: [
      {question: 'Are WebP images supported?', answer: 'Yes—WebP files are decoded locally to PNG via Canvas before embedding into the PDF.'},
      {question: 'Does this upload my scanned ID or receipts?', answer: 'No. Everything executes inside your browser tab memory.'},
    ],
  },
  'pdf-to-image': {
    seoDescription: 'Render PDF pages into downloadable PNG or JPG images locally in your browser using pdfjs-dist (up to 20 pages per run).',
    whenToUse: 'Extract a slide, diagram, or receipt preview from a PDF to paste into chat apps, CMS thumbnails, or PowerPoint decks.',
    howToSteps: [
      'Choose a PDF file from your device.',
      'Select PNG (lossless, crisp text) or JPG (smaller photo size).',
      'Render and download the converted page images (up to 20 pages per run).',
    ],
    example: {
      input: 'brochure.pdf (3 pp) → PNG at 1.5x–2x scale',
      output: '3 crisp downloadable PNG images matching each PDF page.',
      note: 'Capped at 20 pages per batch to protect mobile browser memory.',
    },
    inputOptions: 'Uses pdfjs-dist locally with PNG and JPG export options. Unencrypted PDFs up to 20 rendered pages per pass.',
    resultGuide: 'Choose PNG for slides and text-heavy pages; choose JPG for photo-heavy brochures where smaller file size matters.',
    commonMistakes: [
      'Expecting editable text after converting to an image—rasterized images cannot be searched or selected like PDF text.',
      'Running a 100-page manual expecting every page at once (split the PDF first to extract specific pages).',
    ],
    comparison: [
      {slug: 'image-to-pdf', label: 'Image to PDF', reason: 'Use to turn images back into a PDF.'},
      {slug: 'pdf-page-extract', label: 'PDF Page Extract', reason: 'Use when you want to pull pages while keeping vector text searchable.'},
    ],
    faqs: [
      {question: 'Why is there a 20-page rendering limit?', answer: 'Canvas bitmaps consume significant RAM on phones and tablets; capping at 20 pages prevents browser crashes.'},
      {question: 'Which format keeps PDF text sharper?', answer: 'PNG avoids compression artifacts around fine text and line art.'},
    ],
  },
  'pdf-page-number': {
    seoDescription: 'Stamp customizable page numbers (e.g., "1 / 10") at top or bottom corners of every PDF page locally using pdf-lib.',
    whenToUse: 'Number compiled contract appendices, merged meeting packs, or court/submission packets before printing or sharing.',
    howToSteps: [
      'Load your unencrypted PDF document.',
      'Pick starting page number and placement (bottom-left, center, right, or top-right).',
      'Apply numbers and download the stamped PDF.',
    ],
    example: {
      input: 'appendix.pdf (5 pp) · Start = 1 · Bottom-center',
      output: 'Stamped PDF displaying "1 / 5" through "5 / 5" using standard Helvetica font.',
      note: 'Existing PDF text and graphics stay completely intact.',
    },
    inputOptions: 'Supports custom starting number and corner/center placement using standard built-in Helvetica.',
    resultGuide: 'Check that the bottom margin of your PDF doesn’t overlap existing footers before printing.',
    commonMistakes: [
      'Stamping page numbers over dense existing footer text (try top-right instead).',
      'Forgetting to change the starting number when numbering Part 2 of a multi-file packet.',
    ],
    faqs: [
      {question: 'Can I start numbering from a number other than 1?', answer: 'Yes—set the starting number input (for example, 11 for the second volume).' },
      {question: 'Does this rasterize the document?', answer: 'No—text stamps draw directly onto original vector PDF pages.'},
    ],
  },
  'pdf-compress': {
    seoDescription: 'Repack PDF object streams losslessly in browser memory and display exact before-and-after byte savings honestly.',
    whenToUse: 'Try a quick, privacy-safe lossless repack on text- or structure-heavy PDFs before resorting to lossy image downsampling.',
    howToSteps: [
      'Select a PDF file from your device.',
      'Run lossless stream repacking.',
      'Inspect exact original vs. output byte counts before downloading.',
    ],
    example: {
      input: 'report.pdf (1,450 KB uncompressed object table)',
      output: 'Repacked bytes shown transparently alongside exact % change (saved or unchanged).',
      note: 'Never fabricates a smaller number if the file was already tightly optimized.',
    },
    inputOptions: 'Uses pdf-lib save({useObjectStreams: true}) without downsampling embedded photos.',
    resultGuide: 'If your PDF is bloated by huge 12 MP scanned photos, lossless stream repacking may yield minimal reduction.',
    commonMistakes: [
      'Expecting a 20 MB photo scan to drop to 1 MB without lowering image DPI or re-encoding JPEGs.',
      'Replacing your original file when the tool reports 0% reduction.',
    ],
    faqs: [
      {question: 'Why did my PDF stay roughly the same size?', answer: 'Browser-side lossless repacking optimizes object streams only; it does not re-compress already-JPEG-encoded high-res photos.'},
      {question: 'Will text or images lose clarity?', answer: 'No—this process is strictly lossless.'},
    ],
  },
  'pdf-metadata-viewer': {
    seoDescription: 'Inspect PDF document properties—title, author, subject, keywords, creator, producer, page count, and creation/modification dates—locally.',
    whenToUse: 'Audit author names or software metadata before publishing a PDF publicly, or verify creation timestamps and page totals.',
    howToSteps: [
      'Select a PDF file from your device.',
      'Review the read-only metadata summary table.',
      'Check Title, Author, Creator, Producer, and Dates before sharing externally.',
    ],
    example: {
      input: 'proposal.pdf',
      output: 'Pages: 8 · Title: Q4 Proposal · Author: [name] · Modified: YYYY-MM-DD',
      note: 'Read-only inspection—your file is never modified or uploaded.',
    },
    inputOptions: 'Standard unencrypted PDFs. Password-protected PDFs trigger a clear decryption notice.',
    resultGuide: 'Blank fields simply mean the exporting app didn’t embed that metadata tag.',
    commonMistakes: [
      'Assuming a PDF with an empty Title field is corrupted—many browsers leave it blank on Print-to-PDF.',
      'Forgetting that Author metadata can reveal an employee’s username on externally shared drafts.',
    ],
    faqs: [
      {question: 'Can this view metadata on encrypted PDFs?', answer: 'No—locked PDFs must be decrypted first before properties can be read.'},
      {question: 'Does viewing metadata change the file?', answer: 'No—it is strictly read-only.'},
    ],
  },
  'txt-file-viewer': {
    seoDescription: 'Open and search local .txt, .log, or plain-text files with UTF-8 decoding, line numbers, and character/line statistics.',
    whenToUse: 'Inspect exported app logs, README files, notes, or raw server dumps right in your browser without launching a heavy editor.',
    howToSteps: [
      'Choose a plain-text file (up to 10 MB).',
      'Read lines with line numbers and summary counts.',
      'Use the search input to filter matching lines instantly.',
    ],
    example: {
      input: 'server.log (2,400 lines)',
      output: 'Line-numbered view with instant keyword highlight/filter and UTF-8 stats.',
      note: 'Processed strictly in memory via FileReader.',
    },
    inputOptions: 'Recommended up to 10 MB for smooth scrolling and search responsiveness.',
    resultGuide: 'If legacy Korean/Japanese text looks garbled, it may be EUC-KR/Shift-JIS rather than UTF-8.',
    commonMistakes: [
      'Opening binary files (.exe, .zip, .docx) in a plain-text viewer, which displays unreadable symbols.',
      'Dragging multi-hundred-MB logs that exceed browser tab memory.',
    ],
    faqs: [
      {question: 'What is the safe file size limit?', answer: 'Files up to 10 MB open and filter smoothly in typical desktop and mobile browsers.'},
      {question: 'Is my log file uploaded anywhere?', answer: 'Never—reading happens purely via local FileReader.'},
    ],
  },
  'csv-viewer': {
    seoDescription: 'Preview local CSV files as a clean searchable table with accurate RFC 4180 quote handling and row/column counts.',
    whenToUse: 'Quickly inspect database exports, analytics downloads, or mailing lists before opening Excel or Google Sheets.',
    howToSteps: [
      'Select a local .csv file.',
      'Inspect the auto-parsed header and table rows (preview capped at 500 rows).',
      'Filter rows via the search box to spot specific entries.',
    ],
    example: {
      input: 'name,city,note\\n"Kim, Min","Seoul","VIP, 2026"',
      output: '3 clean columns where commas inside quotes stay inside their proper cell.',
      note: 'RFC 4180 parser preserves quoted commas and escaped double quotes.',
    },
    inputOptions: 'Local CSV preview capped at 500 displayed rows for speed while showing accurate total stats.',
    resultGuide: 'Need sorting, deduplication, EUC-KR decoding, or XLSX export? Switch to the dedicated CSV/Excel Editor.',
    commonMistakes: [
      'Expecting Excel formulas inside a CSV—CSVs store plain raw values only.',
      'Using semicolons (EU CSV) when a file expects comma separation.',
    ],
    faqs: [
      {question: 'Does it break on commas inside quoted fields?', answer: 'No—RFC 4180 quoted fields and escaped quotes ("") are parsed properly.'},
      {question: 'Why does the preview stop at 500 rows?', answer: 'Capping DOM table rows at 500 keeps scrolling snappy on mobile devices.'},
    ],
  },
  'json-file-viewer': {
    seoDescription: 'Open local .json files (up to 10 MB), validate RFC 8259 syntax, inspect root structure stats, and pretty-print safely.',
    whenToUse: 'Inspect API response dumps, config files (package.json, tsconfig), or exported backups without sending sensitive data to online paste sites.',
    howToSteps: [
      'Select a local .json file from disk.',
      'Check validity status, root type (Object/Array), and key/item count.',
      'Review the formatted pretty-printed JSON preview.',
    ],
    example: {
      input: 'config.json ({"env":"prod","items":[1,2,3]})',
      output: 'Valid JSON · Root: Object · 2 keys · Pretty 2-space formatted output.',
      note: 'Huge files gracefully truncate display rendering while validating syntax.',
    },
    inputOptions: 'Supports .json files up to 10 MB parsed via native JSON.parse() locally.',
    resultGuide: 'If parsing fails, check the reported error line/column for trailing commas or unquoted keys.',
    commonMistakes: [
      'Loading JSONC files with // comments or trailing commas (invalid in strict RFC 8259 JSON).',
      'Opening JSON Lines (.ndjson) where each line is a separate object rather than one root JSON value.',
    ],
    comparison: [
      {slug: 'json-formatter', label: 'JSON Formatter', reason: 'Use when pasting raw JSON text directly instead of loading a file.'},
      {slug: 'json-validator', label: 'JSON Validator', reason: 'Use for strict syntax error pinpointing on pasted snippets.'},
    ],
    faqs: [
      {question: 'Are API tokens inside my JSON file safe?', answer: 'Yes—files are parsed locally in browser memory and never transmitted.'},
      {question: 'What is the maximum recommended file size?', answer: 'Up to 10 MB works cleanly on standard browsers.'},
    ],
  },

  // ==================== IMAGE TOOLS (9) ====================
  'image-compressor': {
    seoDescription: 'Compress JPG, PNG, and WebP images locally via Canvas 2D with a quality slider and honest before-and-after byte savings.',
    whenToUse: 'Shrink oversized blog photos, email attachments, or CMS hero banners without uploading private photos to third-party servers.',
    howToSteps: [
      'Select a JPG, PNG, or WebP image from your device.',
      'Adjust the quality slider (typically 70%–85% balances size and clarity).',
      'Compare original vs. compressed size and download the smaller file.',
    ],
    example: {
      input: 'photo.jpg (2.4 MB) · Quality = 0.78 · Output = WebP',
      output: 'Smaller WebP blob reported with exact saved KB and % delta.',
      note: 'Actual compression varies heavily by photo detail and format.',
    },
    inputOptions: 'Supports JPG, PNG, and WebP decoding and export inside browser Canvas 2D.',
    resultGuide: 'If compressing a PNG barely changes size, switch output to WebP or JPG—PNG is lossless and ignores lossy quality sliders.',
    commonMistakes: [
      'Trying to shrink a photo PNG while keeping PNG format instead of exporting as WebP/JPG.',
      'Setting quality below 0.4 on text screenshots, which causes blurry halo artifacts.',
    ],
    comparison: [
      {slug: 'image-resizer', label: 'Image Resizer', reason: 'Use to reduce pixel dimensions (e.g., 4000px → 1200px) for even bigger file savings.'},
      {slug: 'image-batch-converter', label: 'Image Batch Converter', reason: 'Use to convert and optionally resize multiple images into a single ZIP.'},
    ],
    faqs: [
      {question: 'Why didn’t my PNG file get smaller?', answer: 'PNG is lossless, so quality sliders don’t discard visual data. Switch output format to WebP or JPG to reduce bytes substantially.'},
      {question: 'Are photos uploaded to a server?', answer: 'No—Canvas compression executes strictly on your device.'},
    ],
  },
  'image-resizer': {
    seoDescription: 'Resize single or multiple images to exact pixel width and height with optional aspect-ratio lock right in your browser.',
    whenToUse: 'Prepare thumbnails, avatar dimensions, blog cover widths (e.g., 1200×630), or shrink 4K phone shots to web-friendly resolution.',
    howToSteps: [
      'Select one or more JPG, PNG, or WebP images.',
      'Enter target pixel width or height (keep aspect-ratio lock enabled to prevent stretching).',
      'Apply resize and download each output file.',
    ],
    example: {
      input: '4000 × 3000 px photo · Target width = 1200 px (locked aspect ratio)',
      output: '1200 × 900 px output preserving exact 4:3 framing.',
      note: 'Resizing down significantly reduces both dimensions and file size.',
    },
    inputOptions: 'Supports single or batch images with Canvas 2D high-quality scaling.',
    resultGuide: 'Avoid upscaling small thumbnails into giant banners—browsers interpolate pixels, which softens sharpness.',
    commonMistakes: [
      'Unlocking aspect ratio accidentally, which squashes or stretches faces and logos.',
      'Entering target dimensions in inches/cm instead of pixels.',
    ],
    comparison: [
      {slug: 'image-cropper', label: 'Image Cropper', reason: 'Use when cutting a specific region to change aspect ratio without distortion.'},
      {slug: 'image-dimension-viewer', label: 'Image Dimension Viewer', reason: 'Use first to inspect exact width, height, and aspect ratio.'},
    ],
    faqs: [
      {question: 'Can I resize multiple photos to the same width?', answer: 'Yes—select multiple images together for consistent batch sizing.'},
      {question: 'Does locking aspect ratio prevent distortion?', answer: 'Yes—adjusting width automatically computes matching height proportionally.'},
    ],
  },
  'image-cropper': {
    seoDescription: 'Crop JPG, PNG, or WebP images by exact pixel offset (X/Y) and width/height with a live preview and format export choice.',
    whenToUse: 'Trim browser screenshots cleanly, isolate a diagram, or cut exact square regions for profile photos.',
    howToSteps: [
      'Open an image file.',
      'Adjust X/Y starting offset and crop Width/Height pixels while watching the live preview.',
      'Pick output format (PNG, JPG, or WebP) and download.',
    ],
    example: {
      input: '1920 × 1080 screenshot · X = 420, Y = 0, W = 1080, H = 1080',
      output: 'Centered 1080 × 1080 square crop ready for social feeds.',
      note: 'Uses Canvas 2D source-rectangle drawImage cropping.',
    },
    inputOptions: 'Accepts JPG, PNG, and WebP inputs; export as PNG, JPG, or WebP.',
    resultGuide: 'Verify crop box doesn’t extend beyond the original image edges.',
    commonMistakes: [
      'Confusing Crop (removes outer pixels) with Resize (scales the entire frame).',
      'Exporting transparent PNG crops as JPG, which fills empty corners with a solid background.',
    ],
    comparison: [
      {slug: 'image-resizer', label: 'Image Resizer', reason: 'Use to scale down overall image dimensions without cutting edges.'},
      {slug: 'image-rotate-flip', label: 'Image Rotate & Flip', reason: 'Use to rotate sideways photos or mirror horizontally/vertically.'},
    ],
    faqs: [
      {question: 'Can I export my cropped photo in a different format?', answer: 'Yes—choose PNG, JPG, or WebP at export.'},
      {question: 'Is transparency preserved?', answer: 'Yes, when exporting as PNG or WebP.'},
    ],
  },
  'image-format-converter': {
    seoDescription: 'Convert between JPG, PNG, and WebP locally with verified MIME types, matching file extensions, and transparent background handling.',
    whenToUse: 'Switch freely between formats when you need one flexible converter—great for web prep, legacy compatibility, or transparent assets.',
    howToSteps: [
      'Select your source image (JPG, PNG, or WebP).',
      'Choose target format (JPG, PNG, or WebP) and background fill if exporting to JPG.',
      'Download the verified output file.',
    ],
    example: {
      input: 'logo.webp (transparent) → JPG with white background',
      output: 'logo.jpg (verified image/jpeg, transparent areas filled cleanly in white).',
      note: 'Renaming a file extension manually does NOT convert image encoding—Canvas re-encodes properly.',
    },
    inputOptions: 'Canvas 2D encoding guarantees matching MIME header and extension.',
    resultGuide: 'Use WebP for modern websites, JPG for photos with email/print compatibility, and PNG for lossless graphics or transparency.',
    commonMistakes: [
      'Converting transparent icons to JPG without noticing black or white fill replaces alpha pixels.',
      'Renaming .webp to .jpg in Finder/Explorer instead of truly re-encoding.',
    ],
    comparison: [
      {slug: 'image-to-jpg', label: 'Image to JPG', reason: 'Dedicated streamlined flow for PNG/WebP → JPG with background fill.'},
      {slug: 'image-to-png', label: 'Image to PNG', reason: 'Dedicated lossless PNG conversion preserving transparency.'},
      {slug: 'image-to-webp', label: 'Image to WebP', reason: 'Dedicated lightweight WebP export for web performance.'},
    ],
    faqs: [
      {question: 'What happens to transparency when saving as JPG?', answer: 'JPG has no alpha channel, so transparent pixels are filled with your chosen solid background color (white by default).'},
      {question: 'Are output extensions verified?', answer: 'Yes—downloaded blobs carry matching MIME types (.jpg, .png, or .webp).'},
    ],
  },
  'image-to-jpg': {
    seoDescription: 'Convert PNG or WebP images into genuine image/jpeg (.jpg) files locally with background color fill for transparent regions.',
    whenToUse: 'Fix upload forms, government portals, or print shops that reject WebP/PNG and strictly demand .jpg photos.',
    howToSteps: [
      'Select a PNG or WebP image.',
      'Pick a background color (white default) to replace any transparent areas.',
      'Download the verified .jpg file.',
    ],
    example: {
      input: 'product.png (transparent) → JPG (#FFFFFF fill)',
      output: 'product.jpg (genuine image/jpeg MIME type).',
      note: 'Typically much smaller than lossless PNG for photographic scenes.',
    },
    inputOptions: 'Uses Canvas 2D fillRect + image/jpeg export with adjustable quality.',
    resultGuide: 'Check dark logos on transparent PNGs—use a light fill color so text stays visible.',
    commonMistakes: [
      'Leaving a dark logo transparent when converting to JPG on a black fill (logo disappears).',
      'Using JPG for sharp pixel-art or UI screenshots where PNG stays crisper.',
    ],
    comparison: [
      {slug: 'image-to-png', label: 'Image to PNG', reason: 'Use when you need transparency or lossless text sharpness.'},
      {slug: 'image-to-webp', label: 'Image to WebP', reason: 'Use for smaller web assets that still keep transparency.'},
    ],
    faqs: [
      {question: 'Why does JPG drop transparency?', answer: 'The JPEG standard supports only opaque color channels (no alpha transparency).' },
      {question: 'Is the exported file a real JPEG?', answer: 'Yes—it is genuinely encoded as image/jpeg via Canvas 2D.'},
    ],
  },
  'image-to-png': {
    seoDescription: 'Convert JPG or WebP images into lossless PNG files locally in your browser while preserving existing WebP transparency.',
    whenToUse: 'Open modern WebP downloads in legacy desktop editors, PowerPoint versions, or workflows requiring lossless .png assets.',
    howToSteps: [
      'Select a JPG or WebP image.',
      'Verify preview (alpha transparency stays intact for WebP inputs).',
      'Download the lossless .png file.',
    ],
    example: {
      input: 'banner.webp (transparent icon)',
      output: 'banner.png (lossless RGBA PNG keeping full transparency).',
      note: 'Converting JPG → PNG stops future re-save loss but cannot recover already-lost JPEG detail.',
    },
    inputOptions: 'Outputs standard image/png locally via Canvas 2D.',
    resultGuide: 'PNG files of photographs are usually much larger than JPG or WebP—best used for graphics, screenshots, or transparency.',
    commonMistakes: [
      'Expecting JPG → PNG conversion to magically sharpen blurry JPEG artifacts.',
      'Uploading multi-MB PNG photos to websites when WebP loads dramatically faster.',
    ],
    comparison: [
      {slug: 'image-to-webp', label: 'Image to WebP', reason: 'Use for web delivery needing transparency at a fraction of PNG file size.'},
      {slug: 'image-to-jpg', label: 'Image to JPG', reason: 'Use for compact photo compatibility where transparency is unnecessary.'},
    ],
    faqs: [
      {question: 'Why is the output PNG larger than the original JPG?', answer: 'PNG stores pixels losslessly, whereas JPG uses lossy compression to discard subtle photo data.'},
      {question: 'Does WebP → PNG keep transparent backgrounds?', answer: 'Yes—alpha channel pixels carry through cleanly.'},
    ],
  },
  'image-to-webp': {
    seoDescription: 'Convert JPG or PNG images to compact WebP format locally—preserving transparency while shrinking web page load times.',
    whenToUse: 'Optimize blog thumbnails, product galleries, and landing-page hero banners for faster Core Web Vitals (LCP).',
    howToSteps: [
      'Select a JPG or PNG image.',
      'Adjust quality setting if needed.',
      'Compare byte savings and download the .webp file.',
    ],
    example: {
      input: 'hero.png (1.2 MB graphic) → WebP',
      output: 'Substantially smaller .webp preserving crisp layout and alpha transparency.',
      note: 'Supported by all modern browsers (Chrome, Safari, Firefox, Edge).',
    },
    inputOptions: 'Exports genuine image/webp via Canvas 2D directly on your device.',
    resultGuide: 'Check WebP byte count against the original—for tiny 2 KB icons, PNG can occasionally stay smaller.',
    commonMistakes: [
      'Sending WebP files to legacy email/print tools that only accept JPG or PNG.',
      'Cranking quality down too aggressively on gradient banners.',
    ],
    comparison: [
      {slug: 'image-to-png', label: 'Image to PNG', reason: 'Use for maximum legacy editor compatibility and strict lossless pixels.'},
      {slug: 'image-batch-converter', label: 'Image Batch Converter', reason: 'Use when converting an entire folder of photos to WebP in one ZIP.'},
    ],
    faqs: [
      {question: 'Does WebP keep transparent backgrounds?', answer: 'Yes—WebP supports alpha transparency alongside lossy compression.'},
      {question: 'Do modern browsers support WebP?', answer: 'Yes—Chrome, Firefox, Safari, and Edge all support WebP natively.'},
    ],
  },
  'image-dimension-viewer': {
    seoDescription: 'Inspect exact pixel width, height, simplified aspect ratio, megapixels, MIME type, and file size for one or more images locally.',
    whenToUse: 'Verify banner dimensions before CMS upload, check photo orientation ratios (16:9 vs. 4:3), or audit image metadata quickly.',
    howToSteps: [
      'Drop or select one or multiple image files.',
      'Review width, height, aspect ratio (GCD), megapixels, MIME type, and byte size.',
      'Use Image Resizer or Cropper if dimensions don’t match your target spec.',
    ],
    example: {
      input: 'cover.webp (1920 × 1080)',
      output: '1920 × 1080 px · Ratio 16:9 · 2.07 MP · image/webp',
      note: 'Compares multiple dropped files side by side without uploading.',
    },
    inputOptions: 'Supports browser-decodable JPG, PNG, WebP, GIF, and SVG images.',
    resultGuide: 'Aspect ratio helps you catch awkward cropping before uploading to YouTube (16:9), Instagram (1:1 or 4:5), or OG tags (1.91:1).',
    commonMistakes: [
      'Assuming a file named photo.jpg is JPEG—always check the reported MIME type.',
      'Confusing display CSS size on a website with true intrinsic pixel resolution.',
    ],
    faqs: [
      {question: 'Can I check several images at once?', answer: 'Yes—select multiple files to inspect all specs side by side.'},
      {question: 'How is megapixel count computed?', answer: '(Width × Height) ÷ 1,000,000.'},
    ],
  },
  'image-file-size-converter': {
    seoDescription: 'Estimate uncompressed raw bitmap memory (RGB/RGBA) from pixel dimensions and convert storage units across KB/MB/KiB/MiB.',
    whenToUse: 'Budget GPU/RAM image memory for apps, understand why a 4K PNG balloons in RAM, or check upload quotas across decimal vs. binary units.',
    howToSteps: [
      'Enter image pixel width and height (and color depth: 24-bit RGB or 32-bit RGBA).',
      'Inspect raw uncompressed memory footprint.',
      'Review equivalent KB/MB (SI) and KiB/MiB (IEC) figures.',
    ],
    example: {
      input: '1920 × 1080 px · 32-bit RGBA (4 bytes/pixel)',
      output: '8,294,400 bytes ≈ 8.29 MB (7.91 MiB) raw bitmap in RAM',
      note: 'A 200 KB JPG expands to the same ~8.3 MB when decoded on screen.',
    },
    inputOptions: 'Supports 24-bit RGB (3 bytes/px) and 32-bit RGBA (4 bytes/px).',
    resultGuide: 'Explains why compressed disk size differs drastically from decoded browser RAM footprint.',
    commonMistakes: [
      'Assuming a tiny 100 KB JPG takes only 100 KB of graphics memory once decoded.',
      'Mixing decimal MB (1,000²) with binary MiB (1,024²).',
    ],
    faqs: [
      {question: 'Why is raw bitmap size larger than the saved JPG?', answer: 'JPG compresses visual redundancy on disk; displaying the image requires unpacking all raw RGB/RGBA pixels into memory.'},
      {question: 'When should I choose 32-bit RGBA?', answer: 'Whenever the image format supports an alpha transparency channel (PNG, WebP, decoded Canvas bitmaps).' },
    ],
  },

  // ==================== DEVELOPER TOOLS (19) ====================
  'json-formatter': {
    seoDescription: 'Beautify raw or minified JSON with 2-space, 4-space, or tab indentation and pinpoint syntax errors locally in your browser.',
    whenToUse: 'Turn cramped one-line API responses into readable indented trees before debugging keys, nested arrays, or config diffs.',
    howToSteps: [
      'Paste raw or minified JSON text.',
      'Choose indentation style (2 spaces, 4 spaces, or tab).',
      'Review the formatted result—or fix highlighted syntax errors—and copy.',
    ],
    example: {
      input: 'Valid: {"id":1,"tags":["a","b"]} · Invalid: {id:1,}',
      output: 'Valid formats cleanly across lines; invalid reports exact unquoted-key/trailing-comma syntax error.',
      note: 'Native JSON.parse() + JSON.stringify() runs offline with zero telemetry.',
    },
    inputOptions: 'Strict RFC 8259 JSON with 2-space, 4-space, or tab indentation.',
    resultGuide: 'Compare valid vs. invalid JSON quickly: keys MUST use double quotes and trailing commas are forbidden.',
    commonMistakes: [
      'Using single quotes (\'name\') instead of double quotes ("name").',
      'Leaving a trailing comma after the last item in an object or array.',
    ],
    comparison: [
      {slug: 'json-validator', label: 'JSON Validator', reason: 'Use when your priority is strict error line/column diagnostics.'},
      {slug: 'json-minifier', label: 'JSON Minifier', reason: 'Use to strip whitespace and shrink payload bytes.'},
      {slug: 'json-escape-unescape', label: 'JSON Escape / Unescape', reason: 'Use to wrap or unwrap multi-line text inside a quoted JSON string.'},
    ],
    faqs: [
      {question: 'Is my API response sent to any server?', answer: 'No—formatting happens strictly in local browser memory.'},
      {question: 'Why does JSON reject JavaScript object syntax?', answer: 'RFC 8259 JSON is stricter than JS: double quotes are mandatory and comments/trailing commas are invalid.'},
    ],
  },
  'json-validator': {
    seoDescription: 'Validate JSON strictly against RFC 8259 and locate exact syntax error line and column positions without leaving your browser.',
    whenToUse: 'Verify webhook payloads, configuration files, or generated JSON before deploying or pasting into strict API clients.',
    howToSteps: [
      'Paste the JSON payload to inspect.',
      'Review valid/invalid badge immediately.',
      'If invalid, jump to the reported line and column to fix the bad token.',
    ],
    example: {
      input: '{"ok": true, "count": 3,}',
      output: 'Invalid JSON — trailing comma detected before closing brace }',
      note: 'Valid equivalent removes the final comma: {"ok": true, "count": 3}.',
    },
    inputOptions: 'Strict RFC 8259 parser with no permissive quirks or auto-fixing.',
    resultGuide: 'Note that one missing quote early in the file can cause the parser to report the error slightly later at the next delimiter.',
    commonMistakes: [
      'Pasting Python dicts (True/False/None) instead of JSON (true/false/null).',
      'Including // or /* */ comments in strict JSON config files.',
    ],
    comparison: [
      {slug: 'json-formatter', label: 'JSON Formatter', reason: 'Use to pretty-print valid JSON with custom indentation.'},
      {slug: 'json-file-viewer', label: 'JSON File Viewer', reason: 'Use to open and validate local .json files up to 10 MB.'},
    ],
    faqs: [
      {question: 'Are comments or trailing commas allowed?', answer: 'No—standard RFC 8259 JSON disallows both and flags them as syntax errors.'},
      {question: 'Does this check JSON Schema types?', answer: 'No—it validates JSON syntax strictly (structure, quotes, braces, commas).' },
    ],
  },
  'json-minifier': {
    seoDescription: 'Minify JSON by stripping insignificant whitespace and line breaks while reporting exact byte savings locally.',
    whenToUse: 'Compact config payloads, inline fixtures, HTTP bodies, or log entries to cut byte count before transmission.',
    howToSteps: [
      'Paste formatted, indented JSON.',
      'Verify syntax passes cleanly.',
      'Copy the single-line minified output and check exact byte reduction.',
    ],
    example: {
      input: '{\n  "a": 1,\n  "b": [2, 3]\n} (25 bytes)',
      output: '{"a":1,"b":[2,3]} (17 bytes · 32% smaller)',
      note: 'Spaces inside quoted string values are untouched.',
    },
    inputOptions: 'Uses native JSON.stringify(parsed) to remove only non-semantic whitespace.',
    resultGuide: 'Only valid JSON can be minified—fix any syntax errors reported before copying.',
    commonMistakes: [
      'Expecting minification to rename keys (it preserves every key and value verbatim).',
      'Overwriting your human-edited source file instead of keeping a formatted copy for maintenance.',
    ],
    comparison: [
      {slug: 'json-formatter', label: 'JSON Formatter', reason: 'Use to expand minified JSON back into readable indentation.'},
    ],
    faqs: [
      {question: 'Does minifying alter spaces inside string values?', answer: 'No—only whitespace outside quotes is stripped.'},
      {question: 'Does minifying also validate syntax?', answer: 'Yes—JSON.parse runs first so malformed input is caught immediately.'},
    ],
  },
  'json-escape-unescape': {
    seoDescription: 'Escape raw multi-line text into a JSON-safe quoted string or unescape an encoded JSON string literal cleanly.',
    whenToUse: 'Embed HTML snippets, SQL queries, stack traces, or quotes inside JSON fields, env variables, or curl payloads.',
    howToSteps: [
      'Select Escape or Unescape mode.',
      'Paste your raw text (or escaped JSON string).',
      'Copy the transformed string immediately.',
    ],
    example: {
      input: 'Line 1\nHe said "hi"',
      output: '"Line 1\\nHe said \\"hi\\""',
      note: 'Reversing with Unescape restores original newlines and quotes cleanly.',
    },
    inputOptions: 'Uses JSON.stringify() and JSON.parse() locally—no custom fragile regex escaping.',
    resultGuide: 'Check whether your target field expects surrounding outer quotes or just the inner escaped contents.',
    commonMistakes: [
      'Double-escaping an already escaped string, turning \\n into \\\\n.',
      'Passing unquoted invalid control characters to Unescape mode.',
    ],
    comparison: [
      {slug: 'url-encoder', label: 'URL Encoder', reason: 'Use percent-encoding (%20) for URLs/query strings instead of JSON backslash escapes.'},
      {slug: 'base64-encoder', label: 'Base64 Encoder', reason: 'Use Base64 when encoding arbitrary UTF-8 data into ASCII transport strings.'},
    ],
    faqs: [
      {question: 'When should I escape text for JSON?', answer: 'Whenever embedding quotes, backslashes, tabs, or newlines inside a JSON string value.'},
      {question: 'Does Unescape handle Unicode \\uXXXX sequences?', answer: 'Yes—native JSON.parse decodes standard Unicode escapes automatically.'},
    ],
  },
  'base64-encoder': {
    seoDescription: 'Encode UTF-8 text—including Korean, Japanese, Chinese, and emojis—into standard Base64 safely inside your browser.',
    whenToUse: 'Prepare Basic Auth headers, embed small data URIs, or transport Unicode payloads cleanly through ASCII-only channels.',
    howToSteps: [
      'Type or paste UTF-8 text.',
      'View instant Base64 output computed from UTF-8 bytes.',
      'Copy the Base64 string.',
    ],
    example: {
      input: 'infokit!',
      output: 'aW5mb2tpdCE=',
      note: 'Uses TextEncoder UTF-8 bytes so Korean/Japanese/emoji never throw btoa Latin1 errors.',
    },
    inputOptions: 'UTF-8 safe encoding pipeline: TextEncoder → btoa().',
    resultGuide: 'Remember Base64 increases size by roughly 33% and ends with = padding when needed.',
    commonMistakes: [
      'Treating Base64 as encryption—anyone can decode Base64 in one second.',
      'Using standard Base64 (+ and /) inside URL query strings without URL-encoding it.',
    ],
    comparison: [
      {slug: 'base64-decoder', label: 'Base64 Decoder', reason: 'Use to convert Base64 back into readable UTF-8 text.'},
      {slug: 'hash-generator', label: 'Hash Generator', reason: 'Use SHA-256/512 when you need a one-way cryptographic digest.'},
    ],
    faqs: [
      {question: 'Is Base64 safe for hiding passwords or secrets?', answer: 'No! Base64 is completely reversible encoding, not encryption or hashing.'},
      {question: 'Why does Korean or emoji work here when plain btoa() fails?', answer: 'TextEncoder converts Unicode text to UTF-8 bytes first before calling btoa().'},
    ],
  },
  'base64-decoder': {
    seoDescription: 'Decode Base64 strings back into strict UTF-8 text with fatal error detection for invalid characters, padding, or binary payloads.',
    whenToUse: 'Inspect JWT header/payload segments, email MIME snippets, or encoded configuration values safely offline.',
    howToSteps: [
      'Paste a Base64-encoded string.',
      'Check decoded UTF-8 output instantly.',
      'Fix whitespace or missing = padding if a decoding error appears.',
    ],
    example: {
      input: 'aW5mb2tpdCE=',
      output: 'infokit!',
      note: 'Strict TextDecoder(utf-8, fatal:true) catches corrupted non-UTF-8 byte sequences.',
    },
    inputOptions: 'Validates Base64 alphabet and strict UTF-8 decoding locally.',
    resultGuide: 'If decoding binary images or PDFs, output won’t be valid UTF-8 text—use a binary viewer instead.',
    commonMistakes: [
      'Pasting URL-safe Base64 (- and _ instead of + and /) without restoring standard Base64 characters.',
      'Attempting to decode an entire binary PNG string as UTF-8 text.',
    ],
    comparison: [
      {slug: 'base64-encoder', label: 'Base64 Encoder', reason: 'Use to encode plain UTF-8 text into Base64.'},
      {slug: 'url-decoder', label: 'URL Decoder', reason: 'Use for %20 percent-encoded web links.'},
    ],
    faqs: [
      {question: 'Why did decoding fail?', answer: 'Common causes are stray spaces, non-Base64 characters, missing = padding, or binary (non-text) bytes.'},
      {question: 'Can I safely inspect JWT payloads here?', answer: 'Yes—decoding happens locally in your browser memory without uploading tokens.'},
    ],
  },
  'url-encoder': {
    seoDescription: 'Percent-encode URL query values (encodeURIComponent) or full URLs (encodeURI) safely for web forms, APIs, and links.',
    whenToUse: 'Fix broken links containing spaces, Korean/Japanese characters, ampersands (&), or plus signs inside query parameters.',
    howToSteps: [
      'Paste your parameter value or full URL.',
      'Select Component mode (for query values) or Full URL mode (keeps :/?&= intact).',
      'Copy the percent-encoded string.',
    ],
    example: {
      input: 'hello world & café (Component mode)',
      output: 'hello%20world%20%26%20caf%C3%A9',
      note: 'Full URL mode preserves protocol/query delimiters like https://, ?, &, and =.',
    },
    inputOptions: 'Two explicit modes: encodeURIComponent (parameter values) and encodeURI (full URLs).',
    resultGuide: 'Always use Component mode for *individual* query values so "&" inside a value doesn’t split into an extra parameter.',
    commonMistakes: [
      'Encoding an entire URL with encodeURIComponent (turns https:// into https%3A%2F%2F, breaking browser navigation).',
      'Double-encoding an already encoded string (%20 becomes %2520).',
    ],
    comparison: [
      {slug: 'url-decoder', label: 'URL Decoder', reason: 'Use to turn %XX encoded links back into readable text.'},
    ],
    faqs: [
      {question: 'When should I use Component vs. Full URL mode?', answer: 'Use Component mode for query parameter values (like ?q=VALUE). Use Full URL mode when keeping http://, /, ?, &, and = delimiters intact.'},
      {question: 'How are non-ASCII characters encoded?', answer: 'UTF-8 bytes are emitted as uppercase %XX hex escapes.'},
    ],
  },
  'url-decoder': {
    seoDescription: 'Decode percent-encoded URLs and query parameters back into readable UTF-8 text with optional "+"-to-space form decoding.',
    whenToUse: 'Read messy analytics URLs, search logs, UTM tags, or Korean/Japanese links shared from browsers and messaging apps.',
    howToSteps: [
      'Paste the encoded URL or query string.',
      'Toggle "+" to space if decoding form-urlencoded query strings.',
      'Copy the decoded readable text.',
    ],
    example: {
      input: 'q=free+online%20tools%20%26%20tips (+ as space ON)',
      output: 'q=free online tools & tips',
      note: 'Gracefully reports malformed % sequences instead of crashing.',
    },
    inputOptions: 'Supports decodeURIComponent / decodeURI with optional application/x-www-form-urlencoded "+" handling.',
    resultGuide: 'Leave "+" conversion off when decoding URL paths where "+" represents a literal plus character (like C++).',
    commonMistakes: [
      'Replacing "+" with spaces inside email addresses (alice+tag@example.com) or phone numbers.',
      'Copying a truncated % escape sequence (e.g., trailing %E2), which fails strict UTF-8 decoding.',
    ],
    comparison: [
      {slug: 'url-encoder', label: 'URL Encoder', reason: 'Use to encode plain text safely for URLs.'},
    ],
    faqs: [
      {question: 'Why do query strings sometimes use "+" for spaces?', answer: 'Legacy HTML form encoding (application/x-www-form-urlencoded) represents spaces as "+", while RFC 3986 paths use "%20".'},
      {question: 'Is this safe for links containing private tokens?', answer: 'Yes—decoding executes entirely in your browser.'},
    ],
  },
  'uuid-generator': {
    seoDescription: 'Generate up to 100 cryptographically random UUID v4 identifiers (lowercase or uppercase) locally via Web Crypto API.',
    whenToUse: 'Create primary keys, seed database fixtures, test idempotency headers, or generate unique client request IDs.',
    howToSteps: [
      'Choose how many UUIDs to generate (1–100).',
      'Select lowercase (RFC standard) or uppercase formatting.',
      'Copy individual rows or the entire batch.',
    ],
    example: {
      input: 'Count = 1 · Lowercase',
      output: 'e.g., 550e8400-e29b-41d4-a716-446655440000 (example format; fresh CSPRNG generated live)',
      note: 'Version digit 4 and RFC 4122 variant bits are always set correctly.',
    },
    inputOptions: 'Uses crypto.randomUUID() with crypto.getRandomValues() fallback.',
    resultGuide: '122 random bits give astronomical collision resistance suitable for distributed systems.',
    commonMistakes: [
      'Using UUID v4 when you strictly need time-sorted database B-tree indexing (consider UUID v7/ULID server-side).',
      'Expecting UUIDs to be human-memorable codes.',
    ],
    faqs: [
      {question: 'Are these cryptographically random?', answer: 'Yes—generated via your browser’s CSPRNG (Web Crypto API).'},
      {question: 'Should UUIDs be lowercase or uppercase?', answer: 'RFC 4122 specifies lowercase output, though parsers treat UUIDs case-insensitively.'},
    ],
  },
  'unix-timestamp-converter': {
    seoDescription: 'Convert Unix epoch timestamps (10-digit seconds or 13-digit milliseconds) to ISO 8601 UTC and local date/time—or convert dates back.',
    whenToUse: 'Debug JWT exp/iat claims, server logs, database integer timestamps, or webhook event times.',
    howToSteps: [
      'Paste a Unix timestamp (seconds or milliseconds) or pick a calendar date/time.',
      'Verify Auto, Seconds, or Milliseconds mode.',
      'Copy ISO 8601 UTC, local date/time, or epoch value.',
    ],
    example: {
      input: '1704067200 (seconds)',
      output: '2024-01-01T00:00:00.000Z (UTC)',
      note: '13-digit version: 1704067200000 ms yields the exact same instant.',
    },
    inputOptions: 'Auto-detects 10-digit seconds vs. 13-digit milliseconds; manual override supported.',
    resultGuide: 'Always check UTC vs. local time zone—JWT exp claims and Unix epochs are always UTC-anchored.',
    commonMistakes: [
      'Passing milliseconds into a seconds parser, landing in year +50,000.',
      'Assuming Unix timestamps carry a local timezone offset (they never do).',
    ],
    faqs: [
      {question: 'What is Unix epoch 0?', answer: '1970-01-01T00:00:00.000Z (UTC).'},
      {question: 'How do I tell seconds from milliseconds quickly?', answer: 'Current Unix seconds have 10 digits (~1.7×10⁹); milliseconds have 13 digits (~1.7×10¹²).'},
    ],
  },
  'regex-tester': {
    seoDescription: 'Test JavaScript regular expressions with flags (g, i, m, s, u), match positions, and capture groups with loop-safe execution.',
    whenToUse: 'Debug validation patterns (emails, SKUs, dates), parse log lines, or verify capture groups before running Text Find & Replace.',
    howToSteps: [
      'Enter your regex pattern (without outer / slashes) and toggle flags (g/i/m/s/u).',
      'Paste sample test text.',
      'Inspect highlighted matches, indices, and numbered capture groups.',
    ],
    example: {
      input: 'Pattern: (\\d{4})-(\\d{2})-(\\d{2}) · Text: "Date: 2026-12-20"',
      output: 'Match 0: "2026-12-20" · Group 1: "2026", Group 2: "12", Group 3: "20"',
      note: 'Bounded at 200 matches with zero-length advance guard to prevent browser hangs.',
    },
    inputOptions: 'JavaScript RegExp engine with explicit flags and syntax error feedback.',
    resultGuide: 'Remember regex flavors differ slightly—patterns valid in JS may need tweaks in Python, Go, or PCRE.',
    commonMistakes: [
      'Forgetting to escape literal dots (\\.) so "a.b" unexpectedly matches "axb".',
      'Forgetting the global (g) flag when expecting every occurrence in a document.',
    ],
    comparison: [
      {slug: 'text-replace', label: 'Text Find & Replace', reason: 'Use once your pattern works and you want to replace matched text in bulk.'},
    ],
    faqs: [
      {question: 'How are infinite loops prevented?', answer: 'Zero-length matches explicitly advance lastIndex by 1, and total collected matches are capped at 200.'},
      {question: 'What does the "u" flag do?', answer: 'Enables Unicode mode for accurate surrogate-pair emojis and \\p{...} character properties.'},
    ],
  },
  'hex-to-rgb-converter': {
    seoDescription: 'Convert 3-digit or 6-digit HEX color codes into RGB, HSL, and ready-to-copy CSS rgb() values with a live swatch preview.',
    whenToUse: 'Translate Figma/brand HEX palettes into CSS rgb() values for opacity layering or design-system tokens.',
    howToSteps: [
      'Enter a 3-digit (e.g., #09F) or 6-digit (e.g., #2B63B8) HEX code.',
      'Check the live color swatch.',
      'Copy RGB channels, HSL, or CSS rgb() syntax.',
    ],
    example: {
      input: '#2B63B8',
      output: 'rgb(43, 99, 184) · hsl(216, 62%, 45%)',
      note: 'Leading # is optional; 3-digit shorthands auto-expand (#09F → #0099FF).',
    },
    inputOptions: 'Supports 3-digit and 6-digit hexadecimal sRGB color codes.',
    resultGuide: 'Use rgb() syntax directly in CSS or combine with alpha opacity (e.g., rgb(43 99 184 / 0.15)).',
    commonMistakes: [
      'Entering 8-digit HEX (#RRGGBBAA) expecting alpha parsing if only 3/6-digit RGB is supported.',
      'Assuming sRGB HEX values look identical when printed in CMYK.',
    ],
    comparison: [
      {slug: 'rgb-to-hex-converter', label: 'RGB to HEX Converter', reason: 'Use for the reverse direction (0–255 channels → #RRGGBB).'},
      {slug: 'hsl-color-converter', label: 'HSL Color Converter', reason: 'Use when adjusting hue, saturation, or lightness intuitively.'},
    ],
    faqs: [
      {question: 'Do shorthand 3-digit HEX codes work?', answer: 'Yes—#09F expands automatically to #0099FF.'},
      {question: 'Is the # prefix required?', answer: 'No—both #2B63B8 and 2B63B8 parse cleanly.'},
    ],
  },
  'rgb-to-hex-converter': {
    seoDescription: 'Convert RGB (0–255) color channels into uppercase #RRGGBB HEX codes and HSL values with a live swatch preview.',
    whenToUse: 'Move colors measured in Photoshop, CSS computed styles, or Canvas inspectors back into compact HEX design tokens.',
    howToSteps: [
      'Enter integer values (0–255) for Red, Green, and Blue.',
      'Verify the live swatch preview.',
      'Copy the generated #RRGGBB HEX or HSL snippet.',
    ],
    example: {
      input: 'R = 30, G = 51, B = 74',
      output: '#1E334A',
      note: 'Each channel converts to two padded hexadecimal digits (00–FF).',
    },
    inputOptions: 'Out-of-range inputs are safely clamped to 0–255.',
    resultGuide: 'Values where R=G=B always produce neutral shades of gray (#000000 black to #FFFFFF white).',
    commonMistakes: [
      'Entering normalized 0.0–1.0 shader floats instead of 0–255 integers.',
      'Forgetting leading zero padding on small channels (e.g., 10 = 0A, not A).',
    ],
    comparison: [
      {slug: 'hex-to-rgb-converter', label: 'HEX to RGB Converter', reason: 'Use to convert #RRGGBB codes back to RGB/HSL.'},
      {slug: 'color-palette-generator', label: 'Color Palette Generator', reason: 'Use to build 5-color harmonious schemes from your base color.'},
    ],
    faqs: [
      {question: 'What happens if I type a number above 255?', answer: 'Values are clamped safely to the valid 0–255 sRGB range.'},
      {question: 'Why are HEX digits sometimes letters A–F?', answer: 'Hexadecimal (base-16) uses digits 0–9 plus A–F to represent 10–15.'},
    ],
  },
  'hsl-color-converter': {
    seoDescription: 'Convert HSL (Hue 0–360°, Saturation 0–100%, Lightness 0–100%) values to HEX and RGB interactively with live sliders.',
    whenToUse: 'Tune button hover shades, subtle pastel borders, or accessible dark/light theme variants by shifting Lightness alone.',
    howToSteps: [
      'Drag or type Hue (0–360°), Saturation (0–100%), and Lightness (0–100%).',
      'Preview the resulting swatch live.',
      'Copy matching HEX, RGB, or CSS hsl() code.',
    ],
    example: {
      input: 'H = 216°, S = 62%, L = 45%',
      output: '#2B63B8 · rgb(43, 99, 184)',
      note: 'Raising L from 45% to 95% keeps the exact same brand blue hue for soft background tints.',
    },
    inputOptions: 'Standard cylindrical sRGB HSL ranges: H 0–360, S 0–100, L 0–100.',
    resultGuide: 'HSL makes UI color adjustments easier to reason about than tweaking raw R/G/B channels.',
    commonMistakes: [
      'Entering HSL hue above 360 expecting CSS wraparound without checking preview.',
      'Assuming equal HSL Lightness means equal perceived brightness (pure yellow at L=50% looks much brighter than pure blue at L=50%).',
    ],
    comparison: [
      {slug: 'color-palette-generator', label: 'Color Palette Generator', reason: 'Use to auto-generate analogous, complementary, or triadic palettes.'},
    ],
    faqs: [
      {question: 'Why do designers prefer HSL for themes?', answer: 'Changing Lightness alone produces natural lighter tints and darker hover shades without shifting the underlying hue.'},
      {question: 'What color is S = 0%?', answer: 'Pure grayscale ranging from black (L=0%) to white (L=100%) regardless of Hue.'},
    ],
  },
  'html-formatter': {
    seoDescription: 'Indent and beautify raw HTML markup safely as plain text—zero script execution, zero innerHTML rendering.',
    whenToUse: 'Read minified email templates, CMS snippets, or scraped DOM fragments cleanly without triggering embedded scripts.',
    howToSteps: [
      'Paste raw or minified HTML markup.',
      'View the indented plain-text output.',
      'Copy the formatted markup into your editor.',
    ],
    example: {
      input: '<div><p>Hello</p><span>World</span></div>',
      output: 'Nested, line-indented tags rendered purely inside a safe text container.',
      note: 'Never executes <script> tags or loads external images.',
    },
    inputOptions: 'Token-based plain-text formatter (no DOM parsing or innerHTML).',
    resultGuide: 'Verify whitespace inside <pre> or inline text nodes before deploying production templates.',
    commonMistakes: [
      'Expecting a live rendered web page preview—use an isolated sandbox if you need visual HTML rendering.',
      'Formatting self-closing void tags carelessly inside legacy XML.',
    ],
    faqs: [
      {question: 'Can pasting malicious HTML execute JavaScript here?', answer: 'No. HTML is processed purely as text strings and never injected into the DOM.'},
      {question: 'Does it preserve attribute values?', answer: 'Yes—only indentation and line breaks between tags are adjusted.'},
    ],
  },
  'css-formatter': {
    seoDescription: 'Format and indent minified CSS rulesets, properties, and nested media blocks cleanly in plain text.',
    whenToUse: 'Inspect compact production stylesheets, clean pasted snippet blocks, or format quick CSS patches offline.',
    howToSteps: [
      'Paste minified or messy CSS code.',
      'Review indented selectors and declaration blocks.',
      'Copy the formatted stylesheet.',
    ],
    example: {
      input: '.btn{color:#fff;padding:8px 16px;}',
      output: '.btn {\n  color: #fff;\n  padding: 8px 16px;\n}',
      note: 'Selector names and property values stay untouched.',
    },
    inputOptions: 'Brace- and semicolon-aware plain-text CSS formatter.',
    resultGuide: 'Handles standard rulesets and nested blocks like @media queries cleanly.',
    commonMistakes: [
      'Pasting SCSS/Sass syntax with single-line // comments expecting full preprocessor compilation.',
      'Forgetting a closing brace }, which throws off indentation for all following rules.',
    ],
    faqs: [
      {question: 'Does this modify CSS property values or units?', answer: 'No—only whitespace and line indentation are formatted.'},
      {question: 'Are @media blocks indented properly?', answer: 'Yes—nested braces increase and decrease indentation automatically.'},
    ],
  },
  'javascript-formatter': {
    seoDescription: 'Format and indent JavaScript code safely as plain text with string-aware brace formatting and zero eval() or Function() execution.',
    whenToUse: 'Unpack minified inline JS snippets or tidy rough scratch scripts safely inside your browser.',
    howToSteps: [
      'Paste compact or unformatted JavaScript code.',
      'Inspect the indented output.',
      'Copy the formatted snippet into your IDE.',
    ],
    example: {
      input: 'function add(a,b){return a+b;}',
      output: 'function add(a,b){\n  return a+b;\n}',
      note: 'String literals containing braces are tracked so formatting stays safe.',
    },
    inputOptions: 'String-aware character formatter—never parses/executes JS via eval().',
    resultGuide: 'For production team codebases with full AST rules (semicolons, quotes, wrapping), run Prettier or ESLint locally.',
    commonMistakes: [
      'Expecting syntax validation or linting (this formatter only indents whitespace).',
      'Pasting obfuscated malware hoping to run it—this tool never executes code.',
    ],
    faqs: [
      {question: 'Is pasted JavaScript ever executed?', answer: 'Never—no eval(), Function(), or dynamic script injection is used.'},
      {question: 'Is this identical to Prettier?', answer: 'No—it is a fast, lightweight local brace formatter without full AST rewriting.'},
    ],
  },
  'hash-generator': {
    seoDescription: 'Compute SHA-256, SHA-384, SHA-512, and legacy SHA-1 cryptographic digests locally via the browser Web Crypto API.',
    whenToUse: 'Generate checksums for strings, verify expected SHA-256 tokens, or teach how one-way hashing differs from encoding.',
    howToSteps: [
      'Enter or paste the text to hash (UTF-8).',
      'Pick SHA-256 (recommended), SHA-384, SHA-512, or SHA-1 (legacy only).',
      'Copy the lowercase hexadecimal digest.',
    ],
    example: {
      input: '"hello" (SHA-256)',
      output: '2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824',
      note: 'One-way function: changing a single letter produces a completely different 64-hex-char digest.',
    },
    inputOptions: 'Native crypto.subtle.digest() over UTF-8 encoded text.',
    resultGuide: 'Use SHA-256 or SHA-512 for integrity checks; avoid SHA-1 for security-critical verification.',
    commonMistakes: [
      'Expecting to "decrypt" or reverse a SHA-256 hash back into original text (mathematically one-way).',
      'Using raw unsalted SHA-256 to store user passwords (use Argon2, bcrypt, or scrypt server-side).',
    ],
    comparison: [
      {slug: 'base64-encoder', label: 'Base64 Encoder', reason: 'Use when you need reversible encoding rather than a fixed-length one-way hash.'},
    ],
    faqs: [
      {question: 'Why is MD5 not listed?', answer: 'The native browser Web Crypto API intentionally omits cryptographically broken MD5.'},
      {question: 'Does a tiny trailing newline change the hash?', answer: 'Yes—hashes are exact byte checksums, so even one extra space produces an entirely different output.'},
    ],
  },
  'password-generator': {
    seoDescription: 'Generate strong cryptographically random passwords locally with custom length, character sets, and entropy readout via Web Crypto.',
    whenToUse: 'Create unique credentials for email, banking, SSH vaults, or Wi-Fi routers without reusing memorable words.',
    howToSteps: [
      'Set desired password length (16+ recommended for important accounts).',
      'Choose character sets (uppercase, lowercase, numbers, symbols).',
      'Copy straight into your password manager—never stored by infokit.',
    ],
    example: {
      input: 'Length = 16 · Upper + Lower + Digits + Symbols',
      output: 'Fresh CSPRNG password with ~100+ bits of estimated entropy.',
      note: 'Uses crypto.getRandomValues() + Fisher–Yates shuffle.',
    },
    inputOptions: 'Runs strictly in volatile browser memory; zero network requests, zero history logs.',
    resultGuide: 'Higher entropy (bits) means exponentially harder brute-force guessing; length usually beats awkward symbol substitution.',
    commonMistakes: [
      'Generating an 8-character password when the site supports 20+ characters.',
      'Saving generated passwords in plain-text sticky notes instead of a dedicated password manager.',
    ],
    comparison: [
      {slug: 'random-string-generator', label: 'Random String Generator', reason: 'Use for bulk API test tokens, nonces, or developer IDs.'},
    ],
    faqs: [
      {question: 'Are generated passwords stored anywhere?', answer: 'Never—they exist only in browser memory until you reset or close the tab.'},
      {question: 'What is a good minimum length?', answer: 'At least 14–16 random characters for everyday accounts, and longer for master vault passwords.'},
    ],
  },

  // ==================== QR, RANDOM, COLOR, TIME & FILE (12) ====================
  'qr-code-generator': {
    seoDescription: 'Generate crisp downloadable PNG or SVG QR codes locally for URLs, plain text, phone numbers, email, and Wi-Fi credentials.',
    whenToUse: 'Print guest Wi-Fi table cards, link flyers to web menus, share contact links on slides, or export crisp vector SVGs for print.',
    howToSteps: [
      'Pick payload type (URL, Text, Email, Phone, or Wi-Fi).',
      'Enter your content and verify preview with a phone camera test.',
      'Download as SVG (infinitely sharp for print) or PNG (quick sharing).',
    ],
    example: {
      input: 'Wi-Fi SSID: "CafeGuest", Security: WPA, Password: [your pass]',
      output: 'Standard WIFI:T:WPA;S:CafeGuest;P:...;; QR code generated locally.',
      note: 'Your Wi-Fi password never leaves your browser.',
    },
    inputOptions: 'Uses the qrcode MIT library locally to export raster PNG and vector SVG.',
    resultGuide: 'Maintain high foreground/background contrast and a clean white quiet zone around the QR frame for reliable phone scanning.',
    commonMistakes: [
      'Printing tiny QR codes (< 2 cm wide) packed with huge URLs, making phone cameras struggle.',
      'Inverting colors to light dots on a dark background, which breaks older scanners.',
    ],
    comparison: [
      {slug: 'qr-code-scanner', label: 'QR Code Scanner', reason: 'Use to test or decode an existing QR code image or camera feed.'},
      {slug: 'barcode-generator', label: 'Barcode Generator', reason: 'Use for 1D retail EAN-13 or Code 128B barcodes.'},
    ],
    faqs: [
      {question: 'Are my Wi-Fi passwords sent to a server?', answer: 'Never—the QR matrix is drawn strictly inside your browser.'},
      {question: 'Should I download PNG or SVG for printed flyers?', answer: 'Always choose SVG for print so edges remain razor sharp at any size.'},
    ],
  },
  'qr-code-scanner': {
    seoDescription: 'Decode QR codes from uploaded images or an optional camera stream 100% locally in your browser using jsQR.',
    whenToUse: 'Inspect where a suspicious QR image links before opening it, or read a QR screenshot saved on your desktop.',
    howToSteps: [
      'Upload/drop a QR image file, OR click the camera button to grant temporary webcam access.',
      'Read the decoded text or URL payload safely first.',
      'Verify the domain before clicking any external link.',
    ],
    example: {
      input: 'qr-screenshot.png',
      output: 'Decoded payload text displayed cleanly without auto-redirecting.',
      note: 'Safe inspection prevents blind "quishing" redirects.',
    },
    inputOptions: 'Supports image uploads (no camera required) plus optional browser camera stream via jsQR.',
    resultGuide: 'Always check destination domain spelling before opening scanned links.',
    commonMistakes: [
      'Expecting 1D retail barcodes to scan here—use the dedicated Barcode Scanner for EAN-13/Code 128.',
      'Trying to scan blurry or sharply angled screenshots missing the quiet white margin.',
    ],
    comparison: [
      {slug: 'barcode-scanner', label: 'Barcode Scanner', reason: 'Use for linear 1D product/inventory barcodes where BarcodeDetector is supported.'},
      {slug: 'qr-code-generator', label: 'QR Code Generator', reason: 'Use to create new PNG/SVG QR codes.'},
    ],
    faqs: [
      {question: 'Can I decode a QR code without a camera?', answer: 'Yes—upload or drop any saved QR image file to decode locally.'},
      {question: 'Does the scanner automatically open scanned URLs?', answer: 'No—for safety, it shows the decoded payload so you can inspect it first.'},
    ],
  },
  'random-number-generator': {
    seoDescription: 'Draw single or multiple cryptographically random integers within any custom min/max range with duplicate toggle.',
    whenToUse: 'Run classroom callouts, lottery-style practice picks, board-game rolls, or unbiased random sampling inside a numeric range.',
    howToSteps: [
      'Set Minimum, Maximum, and Count values.',
      'Toggle "Allow duplicates" off for unique draws without replacement.',
      'Click Generate and copy the drawn numbers.',
    ],
    example: {
      input: 'Min = 1, Max = 45, Count = 6, Duplicates = OFF',
      output: '6 unique integers drawn uniformly via crypto.getRandomValues().',
      note: 'Unique draws require Count ≤ (Max − Min + 1).',
    },
    inputOptions: 'CSPRNG range sampling supports negative or positive integer bounds.',
    resultGuide: 'Each valid integer in the range has an equal probability of being selected.',
    commonMistakes: [
      'Requesting 10 unique numbers from a range of only 1 to 5.',
      'Setting Min higher than Max.',
    ],
    comparison: [
      {slug: 'random-picker', label: 'Random Picker', reason: 'Use when picking names or custom text items from a list.'},
    ],
    faqs: [
      {question: 'Can I draw unique numbers with no repeats?', answer: 'Yes—uncheck "Allow duplicates" when your range covers at least the requested count.'},
      {question: 'Is this fair and cryptographically seeded?', answer: 'Yes—it uses Web Crypto getRandomValues() instead of Math.random().'},
    ],
  },
  'random-picker': {
    seoDescription: 'Pick one or more fair random winners from a custom list of names or items with duplicate toggle and one-click copy.',
    whenToUse: 'Draw raffle winners, pick presentation order, or assign chores fairly from a list pasted line by line.',
    howToSteps: [
      'Enter one candidate name or item per line.',
      'Set how many winners to pick and toggle duplicate allowance.',
      'Run the draw and copy the winner list.',
    ],
    example: {
      input: 'Alice\\nBob\\nCarol\\nDave (Pick 1)',
      output: '1 uniformly random winner selected via CSPRNG Fisher–Yates shuffle.',
      note: 'Blank lines are ignored automatically.',
    },
    inputOptions: 'Newline-separated list processed strictly in browser memory.',
    resultGuide: 'Use "No duplicates" for prize raffles where one entrant should win at most once.',
    commonMistakes: [
      'Putting all names on one comma-separated line (enter one item per line).',
      'Accidentally entering the same person twice in the source list, doubling their odds.',
    ],
    comparison: [
      {slug: 'random-team-generator', label: 'Random Team Generator', reason: 'Use when splitting an entire roster evenly into groups.'},
      {slug: 'decision-maker', label: 'Decision Maker', reason: 'Use for quick Yes/No/Coin Flip style single choices.'},
    ],
    faqs: [
      {question: 'How should I separate entries?', answer: 'Put one entry per line; blank rows are ignored.'},
      {question: 'Is the list saved or uploaded?', answer: 'No—everything stays inside your browser session.'},
    ],
  },
  'random-team-generator': {
    seoDescription: 'Split a list of participant names evenly into balanced random teams using a cryptographically seeded shuffle.',
    whenToUse: 'Organize workshops, hackathon squads, classroom projects, or weekend sports teams fairly in seconds.',
    howToSteps: [
      'Paste participant names, one per line.',
      'Choose the desired number of teams.',
      'Generate balanced round-robin squads and copy the lineup.',
    ],
    example: {
      input: '7 players → 3 teams',
      output: 'Balanced squads of 3, 2, and 2 players (max size difference = 1).',
      note: 'CSPRNG Fisher–Yates shuffle ensures unbiased assignment.',
    },
    inputOptions: 'Newline-separated participant names with round-robin balancing.',
    resultGuide: 'When headcount isn’t divisible evenly, leftover members distribute one per team.',
    commonMistakes: [
      'Choosing more teams than participants (results in empty teams).',
      'Leaving duplicate names in the roster before shuffling.',
    ],
    faqs: [
      {question: 'What if players don’t divide evenly?', answer: 'Names are dealt round-robin so team sizes never differ by more than 1 person.'},
      {question: 'Can I re-shuffle instantly?', answer: 'Yes—click Generate again for a fresh independent shuffle.'},
    ],
  },
  'decision-maker': {
    seoDescription: 'Break everyday ties quickly with fair random selection across custom options or quick Yes/No/Coin Flip presets.',
    whenToUse: 'Settle lunch choices, pick which movie to watch, or flip a digital coin when stuck in decision fatigue.',
    howToSteps: [
      'Pick a preset (Yes/No, Coin Flip) or enter your own options.',
      'Tap Decide to draw one option fairly.',
      'Re-run if you want to compare a fresh draw.',
    ],
    example: {
      input: 'Preset: Coin Flip (Heads / Tails)',
      output: 'Uniform 50/50 draw via crypto.getRandomValues().',
      note: 'Designed for everyday low-stakes choices.',
    },
    inputOptions: 'Supports quick presets and arbitrary custom option lines.',
    resultGuide: 'Every listed option carries identical selection probability.',
    commonMistakes: [
      'Leaving blank duplicate choices that skew apparent odds.',
      'Using a coin flip for high-stakes financial or medical decisions.',
    ],
    faqs: [
      {question: 'Can I enter my own custom choices?', answer: 'Yes—replace the list with any options you like, one per line.'},
      {question: 'Is the draw genuinely fair?', answer: 'Yes—powered by Web Crypto uniform integer sampling.'},
    ],
  },
  'color-palette-generator': {
    seoDescription: 'Generate balanced 5-color palettes (analogous, complementary, triadic, monochrome) from any base color with one-click HEX copy.',
    whenToUse: 'Kickstart slide decks, UI mockups, brand moodboards, or landing-page accent themes from one anchor color.',
    howToSteps: [
      'Choose a base color with the swatch picker or HEX code.',
      'Switch harmony mode (analogous, complementary, triadic, monochrome).',
      'Click any swatch to copy its HEX code or copy the whole palette.',
    ],
    example: {
      input: 'Base: #2B63B8 · Complementary',
      output: '5 harmonious swatches rotating Hue 180° around the color wheel.',
      note: 'Computed cleanly using HSL angular shifts.',
    },
    inputOptions: 'Supports 4 classic color-theory harmony schemes.',
    resultGuide: 'Always test final text/background combinations for WCAG contrast (at least 4.5:1 for normal body text).',
    commonMistakes: [
      'Using bright complementary colors directly on top of each other for body text (causes eye strain).',
      'Applying all 5 accent colors equally—follow a 60-30-10 visual balance.',
    ],
    comparison: [
      {slug: 'color-picker', label: 'Color Picker', reason: 'Use when inspecting HEX/RGB/HSL codes for a single chosen shade.'},
    ],
    faqs: [
      {question: 'Can I copy all 5 HEX codes at once?', answer: 'Yes—use the Copy Palette button or click individual swatches.'},
      {question: 'Which harmony feels calmest for dashboards?', answer: 'Monochrome or analogous palettes usually feel cleaner and less jarring than full complementary schemes.'},
    ],
  },
  'color-picker': {
    seoDescription: 'Pick any color visually and copy synchronized HEX, RGB, HSL, and CSS snippets immediately.',
    whenToUse: 'Grab a quick brand color, tweak UI shades visually, and copy the exact CSS format your stylesheet expects.',
    howToSteps: [
      'Open the visual color swatch selector (or type a HEX code).',
      'Inspect live-synced HEX, RGB, and HSL readouts.',
      'Copy the format you need into CSS, Figma, or design notes.',
    ],
    example: {
      input: 'Selected Navy Blue',
      output: 'HEX #263B53 · rgb(38, 59, 83) · hsl(212, 37%, 24%)',
      note: 'Uses native browser color input with instant format sync.',
    },
    inputOptions: 'Live bidirectional updates across HEX, RGB, and HSL readouts.',
    resultGuide: 'Desktop Chrome/Edge pickers also include an OS eyedropper button inside the native dialog.',
    commonMistakes: [
      'Choosing a low-contrast pastel for small white button text.',
      'Confusing display P3 wide-gamut colors with standard sRGB HEX.',
    ],
    comparison: [
      {slug: 'color-palette-generator', label: 'Color Palette Generator', reason: 'Use to expand one picked color into a full 5-color harmony scheme.'},
    ],
    faqs: [
      {question: 'Do HEX, RGB, and HSL stay synced automatically?', answer: 'Yes—every format updates instantaneously as you adjust the picker.'},
      {question: 'Can I copy a CSS-ready string?', answer: 'Yes—ready-to-paste HEX, rgb(), and hsl() strings are displayed.'},
    ],
  },
  'stopwatch': {
    seoDescription: 'Precision millisecond stopwatch using drift-free performance.now() timestamps with lap recording and copyable summaries.',
    whenToUse: 'Time workouts, presentation rehearsals, cooking steps, speed tests, or task sprints without installing an app.',
    howToSteps: [
      'Press Start to begin millisecond timing.',
      'Tap Lap whenever you want to capture a split timestamp.',
      'Pause, copy your lap summary, or Reset when finished.',
    ],
    example: {
      input: '3 recorded presentation rehearsal laps',
      output: 'Lap 1, Lap 2, Lap 3 splits plus cumulative elapsed time ready to copy.',
      note: 'Monotonic performance.now() avoids drift even if a tab momentarily lags.',
    },
    inputOptions: 'Start/Pause, Lap, Reset, and Copy Laps controls in browser memory.',
    resultGuide: 'Lap times remain visible while paused so you can review pacing before resetting.',
    commonMistakes: [
      'Closing or refreshing the browser tab mid-run (volatile stopwatch state resets).',
      'Confusing Stopwatch (counts up) with Countdown Timer (counts down with alert).',
    ],
    comparison: [
      {slug: 'countdown-timer', label: 'Countdown Timer', reason: 'Use when counting down from a fixed duration with an optional completion chime.'},
    ],
    faqs: [
      {question: 'Does background lag distort elapsed time?', answer: 'No—timing calculates deltas against monotonic performance.now() rather than counting interval ticks.'},
      {question: 'Can I copy my lap times into notes?', answer: 'Yes—use the Copy button on the lap summary.'},
    ],
  },
  'countdown-timer': {
    seoDescription: 'Set hours, minutes, and seconds with quick presets, pause/resume controls, and an optional browser Web Audio completion chime.',
    whenToUse: 'Time brewing tea, exam practice blocks, stretch breaks, or 25-minute focused study sessions right in a browser tab.',
    howToSteps: [
      'Pick a preset or enter custom hours, minutes, and seconds.',
      'Toggle the sound chime option on or off.',
      'Press Start and keep the tab open until completion.',
    ],
    example: {
      input: 'Preset: 25 min 00 sec (sound chime ON)',
      output: 'Target-timestamp countdown ticking cleanly down to 00:00 with optional audio beep.',
      note: 'Audio uses native Web Audio API—no external MP3 files downloaded.',
    },
    inputOptions: 'Custom H/M/S inputs, presets, pause/resume, reset, and mute checkbox.',
    resultGuide: 'Uses target timestamps so returning from another tab always shows accurate remaining time.',
    commonMistakes: [
      'Putting your laptop to sleep or force-killing the tab (browsers suppress alarms when suspended).',
      'Leaving system volume muted when relying on the chime.',
    ],
    comparison: [
      {slug: 'stopwatch', label: 'Stopwatch', reason: 'Use to measure elapsed time counting upward with laps.'},
    ],
    faqs: [
      {question: 'Can I mute the completion alarm?', answer: 'Yes—uncheck the sound alert toggle anytime.'},
      {question: 'Why does the chime require starting via click?', answer: 'Modern browsers block Web Audio playback until triggered by user interaction.'},
    ],
  },
  'world-clock': {
    seoDescription: 'Track live local time, calendar date, and UTC offsets across customizable global cities using official IANA time zones.',
    whenToUse: 'Monitor distributed teammates, global stock-market opens, family overseas, or international flight departures at a glance.',
    howToSteps: [
      'View the default major world cities ticking live.',
      'Add or remove cities matching your team or contacts.',
      'Watch date rollovers (+1 day / −1 day) beside each city.',
    ],
    example: {
      input: 'London · New York · Seoul · Sydney',
      output: 'Live synced local time, weekday, date, and DST-adjusted UTC offset per city.',
      note: 'Powered by native Intl.DateTimeFormat with IANA IDs.',
    },
    inputOptions: 'Customizable city list adjusting automatically for regional Daylight Saving Time rules.',
    resultGuide: 'For picking a shared meeting hour on a future date, open Meeting Time Finder.',
    commonMistakes: [
      'Reading only the clock hour without noticing it is already "tomorrow" in Asia/Oceania.',
      'Assuming every region switches DST on the exact same Sunday.',
    ],
    comparison: [
      {slug: 'meeting-time-finder', label: 'Meeting Time Finder', reason: 'Use to visualize 24-hour work-hour overlap across zones for a scheduled call.'},
      {slug: 'time-zone-converter', label: 'Time Zone Converter', reason: 'Use for a quick fixed grid of major global time zones.'},
    ],
    faqs: [
      {question: 'Does Daylight Saving Time update automatically?', answer: 'Yes—browser IANA timezone data handles regional DST transitions automatically.'},
      {question: 'Does the clock work offline?', answer: 'Yes—it relies strictly on your device system clock and local Intl API.'},
    ],
  },
  'file-size-converter': {
    seoDescription: 'Convert file sizes across decimal SI units (KB/MB/GB/TB), binary IEC units (KiB/MiB/GiB/TiB), and bits (b/Kb/Mb/Gb).',
    whenToUse: 'Check upload caps, convert ISP Mbps internet speeds to MB/s download rates, or reconcile 1000- vs. 1024-based quotas.',
    howToSteps: [
      'Enter the numeric size.',
      'Select the exact unit (Bytes, KB, MB, KiB, MiB, bits, etc.).',
      'Compare decimal SI, binary IEC, and bit equivalents instantly.',
    ],
    example: {
      input: '100 Mb (megabits) — e.g., 100 Mbps connection per second',
      output: '12.5 MB/s (decimal megabytes per second) · 11.92 MiB/s',
      note: '1 Byte = 8 bits—crucial for estimating real download speeds.',
    },
    inputOptions: 'Covers bits, bytes, decimal SI (1000^n), and binary IEC (1024^n).',
    resultGuide: 'Always check capitalization: lowercase "b" means bits; uppercase "B" means Bytes (8× larger).',
    commonMistakes: [
      'Expecting a 100 Mbps internet line to download at 100 MB/s (theoretical peak is 12.5 MB/s).',
      'Mixing decimal MB (1,000,000 B) with binary MiB (1,048,576 B).',
    ],
    comparison: [
      {slug: 'data-storage-converter', label: 'Data Storage Converter', reason: 'Streamlined drive-capacity converter focused on GB/TB vs. GiB/TiB.'},
    ],
    faqs: [
      {question: 'What is the difference between MB and MiB?', answer: '1 MB = 1,000,000 bytes (SI decimal), whereas 1 MiB = 1,048,576 bytes (IEC binary).' },
      {question: 'How many bits are in a byte?', answer: 'Exactly 8 bits.'},
    ],
  },

  // ==================== STAGE 4 EXPANSION TOOLS (12) ====================
  'pdf-watermark': {
    seoDescription: 'Stamp diagonal or centered text watermarks (opacity, size, angle, page range) across PDF pages locally using pdf-lib.',
    whenToUse: 'Mark draft contracts "DRAFT", label internal decks "CONFIDENTIAL", or stamp sample copies before sharing externally.',
    howToSteps: [
      'Select a PDF file (up to 50 MB) from your device.',
      'Enter watermark text (Latin/ASCII) and customize opacity, size, angle, and page range.',
      'Apply watermark and download the stamped PDF immediately.',
    ],
    example: {
      input: 'draft-contract.pdf · Text: "CONFIDENTIAL" · Opacity: 0.25 · Angle: 45°',
      output: 'Updated PDF stamped cleanly across chosen pages without rasterizing vector text.',
      note: 'Standard Helvetica supports Latin/ASCII characters only.',
    },
    inputOptions: 'Supports unencrypted PDFs up to 50 MB with optional page range (e.g., "1-3, 5").',
    resultGuide: 'Remember visual text watermarks deter casual misuse—they are not cryptographic DRM or permanent redaction.',
    commonMistakes: [
      'Entering Korean/Japanese characters expecting standard built-in Helvetica to render them (use ASCII/Latin labels).',
      'Setting opacity too high (e.g., 0.8), which obscures underlying contract text.',
    ],
    comparison: [
      {slug: 'pdf-page-number', label: 'PDF Page Number', reason: 'Use when stamping sequential page numbering (1 / 10) instead of repeated labels.'},
    ],
    faqs: [
      {question: 'Are PDFs uploaded to apply a watermark?', answer: 'No—pdf-lib runs strictly inside your browser tab memory.'},
      {question: 'Can I watermark only selected pages?', answer: 'Yes—enter ranges like "1-3, 5" or leave blank to stamp every page.'},
    ],
  },
  'pdf-page-editor': {
    seoDescription: 'Reorder, rotate 90°, delete, or restore PDF pages visually with touch-friendly controls and download the rebuilt PDF locally.',
    whenToUse: 'Organize messy multi-page scans when you need to rotate one page, move an appendix up, and drop a blank sheet all in one pass.',
    howToSteps: [
      'Load a PDF document (up to 50 MB) to inspect its page list.',
      'Use Up/Down, Rotate 90°, and Delete/Restore controls on each page card.',
      'Save and download the rebuilt PDF with intact vector quality.',
    ],
    example: {
      input: 'scan.pdf (4 pp) → Move page 4 to 1, rotate page 2 by 90°, delete page 3',
      output: 'Rebuilt 3-page PDF preserving original text streams and fonts.',
      note: 'Deletion stays blocked if zero pages would remain.',
    },
    inputOptions: 'Unencrypted PDFs up to 50 MB processed locally via pdf-lib copyPages().',
    resultGuide: 'Verify page order carefully before saving—original files on disk remain untouched.',
    commonMistakes: [
      'Trying to save after deleting every single page (at least one page must stay).',
      'Using PDF Page Editor to combine *multiple* PDF files (use PDF Merge first).',
    ],
    comparison: [
      {slug: 'pdf-merge', label: 'PDF Merge', reason: 'Use when joining two or more separate PDF files together.'},
      {slug: 'pdf-page-delete', label: 'PDF Page Delete', reason: 'Use for fast range-based deletion without visual card controls.'},
    ],
    faqs: [
      {question: 'Does reordering pages reduce text sharpness?', answer: 'No—vector text and embedded fonts are copied intact without rasterizing.'},
      {question: 'Can I undo a page deletion before saving?', answer: 'Yes—click Restore on any marked page prior to exporting.'},
    ],
  },
  'image-rotate-flip': {
    seoDescription: 'Rotate JPG, PNG, or WebP photos by 90°, 180°, or 270° and mirror horizontally or vertically in browser memory.',
    whenToUse: 'Fix sideways mobile photos, mirror selfies for slides, or flip scanned receipts upright before saving.',
    howToSteps: [
      'Select one or more JPG, PNG, or WebP images (up to 25 MB each).',
      'Choose rotation angle (0°/90°/180°/270°) and optional horizontal/vertical flip.',
      'Download each transformed image in its matching format.',
    ],
    example: {
      input: 'sideways-photo.png · Rotate 90° clockwise',
      output: 'Upright PNG preserving original alpha transparency.',
      note: 'Canvas 2D affine transforms execute locally with MIME-verified export.',
    },
    inputOptions: 'Supports JPG, PNG, and WebP up to 25 MB per file.',
    resultGuide: 'Mirroring photos containing signs or text flips text backwards—preview before saving.',
    commonMistakes: [
      'Flipping horizontally when you meant rotating 180° (flips text mirror-image).',
      'Exceeding 25 MB per photo on low-memory mobile tabs.',
    ],
    faqs: [
      {question: 'Is transparency preserved on rotated PNG and WebP files?', answer: 'Yes—alpha channels remain fully intact.'},
      {question: 'What is the per-file limit?', answer: 'Up to 25 MB per image to keep mobile and desktop browsers responsive.'},
    ],
  },
  'image-batch-converter': {
    seoDescription: 'Convert multiple images to WebP, JPG, or PNG in one pass with optional max-width resizing and instant local ZIP download.',
    whenToUse: 'Optimize an entire gallery folder, product shoot, or blog asset batch at once instead of converting files one by one.',
    howToSteps: [
      'Select multiple JPG, PNG, or WebP images (up to 25 MB each).',
      'Pick output format (WebP, JPG, or PNG), quality, and optional max width cap.',
      'Run batch conversion and download all results in one ZIP archive.',
    ],
    example: {
      input: '10 product PNGs → WebP, max width 1200 px',
      output: 'Single converted-images.zip created cleanly in browser memory via dependency-free PKZIP.',
      note: 'Tracks progress per file and reports any individual decode errors clearly.',
    },
    inputOptions: 'Canvas 2D batch pipeline with standard STORE ZIP packaging locally.',
    resultGuide: 'Check failed-file counts if one unsupported file was selected alongside valid images—valid files still succeed.',
    commonMistakes: [
      'Converting 100 huge 20 MB photos simultaneously in one mobile browser tab (split into smaller batches of 15–20).',
      'Setting JPG output without remembering transparent icons fill with a solid background.',
    ],
    comparison: [
      {slug: 'image-format-converter', label: 'Image Format Converter', reason: 'Use for quick single-image conversions without ZIP packaging.'},
    ],
    faqs: [
      {question: 'Is the ZIP built locally without server uploads?', answer: 'Yes—a standard ZIP archive is assembled directly in browser memory.'},
      {question: 'What is the per-file size limit?', answer: 'Up to 25 MB per image file.'},
    ],
  },
  'text-cleaner': {
    seoDescription: 'Clean messy pasted text in one pass with toggles for extra spaces, empty lines, duplicate lines, line breaks, and trimming.',
    whenToUse: 'Sanitize copied spreadsheets, scraped lists, OCR text, or email forwards when you need multiple cleanup steps at once.',
    howToSteps: [
      'Paste raw text into the input panel.',
      'Toggle any combination of Trim, Collapse spaces, Remove empty lines, Remove duplicates, and Join lines.',
      'Review live before/after counts and copy the cleaned text.',
    ],
    example: {
      input: '"  apple  \\n\\n  apple \\n   banana  " (Trim + Empty + Dedupe)',
      output: '"apple\\nbanana"',
      note: 'Runs deterministic sequential string transforms strictly offline.',
    },
    inputOptions: 'Independent checkboxes let you chain exactly the cleanup steps you want.',
    resultGuide: 'Keep Join lines unchecked if preserving a vertical list for Excel or SQL.',
    commonMistakes: [
      'Enabling Dedupe accidentally when cleaning paragraphs where repeated blank/short markers matter.',
      'Enabling Collapse spaces on code snippets with intentional indentation.',
    ],
    comparison: [
      {slug: 'remove-extra-spaces', label: 'Remove Extra Spaces', reason: 'Use for simple single-purpose whitespace collapsing.'},
      {slug: 'text-converter', label: 'Text Delimiter Converter', reason: 'Use to switch separators between newlines, commas, tabs, and pipes.'},
    ],
    faqs: [
      {question: 'Can I combine multiple cleanup steps in one click?', answer: 'Yes—toggle any combination of options simultaneously.'},
      {question: 'Does it modify my original pasted box?', answer: 'No—original input stays intact on one side so you can compare results freely.'},
    ],
  },
  'text-converter': {
    seoDescription: 'Convert lists cleanly between newlines, commas, semicolons, tabs, and pipes—or strip surrounding CSV quotes safely offline.',
    whenToUse: 'Turn an Excel column into a comma-separated SQL IN clause, swap US comma lists to EU semicolons, or normalize tab exports.',
    howToSteps: [
      'Paste your delimited list.',
      'Select the input delimiter and desired output delimiter.',
      'Toggle quote-stripping or trimming and copy the converted output.',
    ],
    example: {
      input: 'Input: "red", "green", "blue" (Comma → Newline, strip quotes)',
      output: 'red\\ngreen\\nblue',
      note: 'Safe pure string splitting/joining—never executes eval().',
    },
    inputOptions: 'Supports newline, comma, semicolon, tab, and pipe delimiters.',
    resultGuide: 'Check quoted items containing commas (RFC quote-aware parsing keeps them together when configured).',
    commonMistakes: [
      'Selecting the wrong input delimiter (leaving input on Comma when data is Tab-separated).',
      'Stripping quotes needed inside valid CSV records containing embedded commas.',
    ],
    comparison: [
      {slug: 'remove-line-breaks', label: 'Remove Line Breaks', reason: 'Use for simple paragraph unwrapping into spaces or commas.'},
    ],
    faqs: [
      {question: 'Does this run code or eval()?', answer: 'Never—all parsing uses safe deterministic string operations.'},
      {question: 'Can I convert a vertical column to tab-separated text?', answer: 'Yes—set input to Newline and output to Tab.'},
    ],
  },
  'barcode-generator': {
    seoDescription: 'Generate crisp ISO/IEC 15417 Code 128B and EAN-13 retail barcodes locally with instant SVG and PNG downloads.',
    whenToUse: 'Create warehouse shelf labels (Code 128B), product packaging drafts (EAN-13), or test barcodes for QA scanner apps.',
    howToSteps: [
      'Select barcode standard: Code 128B (alphanumeric) or EAN-13 (12–13 numeric digits).',
      'Enter your code value (EAN-13 calculates or verifies check digits automatically).',
      'Download crisp SVG (recommended for print) or PNG.',
    ],
    example: {
      input: 'EAN-13: 590123412345 (12 digits)',
      output: 'Valid EAN-13 barcode with computed check digit 7 (5901234123457).',
      note: 'Pure TypeScript encoder runs offline with zero external requests.',
    },
    inputOptions: 'Supports Code 128B ASCII strings and EAN-13 (12 digits auto-check / 13 digits verified).',
    resultGuide: 'For retail store sales, register official GS1 prefixes rather than inventing random EAN-13 numbers.',
    commonMistakes: [
      'Entering letters into EAN-13 (only digits are valid; switch to Code 128B for SKUs with letters).',
      'Scaling PNG barcodes blurry on printers—use SVG for crisp module bars.',
    ],
    comparison: [
      {slug: 'qr-code-generator', label: 'QR Code Generator', reason: 'Use for 2D codes storing URLs, Wi-Fi info, or longer text.'},
    ],
    faqs: [
      {question: 'Does EAN-13 validate check digits?', answer: 'Yes—12 digits compute the check digit automatically, and 13 digits verify whether it is valid.'},
      {question: 'Should I download SVG or PNG for labels?', answer: 'Choose SVG for thermal or laser printing so bar widths stay exact.'},
    ],
  },
  'barcode-scanner': {
    seoDescription: 'Scan 1D/2D barcodes from uploaded images or camera streams using native browser BarcodeDetector with honest fallback notices.',
    whenToUse: 'Quickly read EAN, UPC, or Code 128 labels on supported Chromium/Android devices without installing a store app.',
    howToSteps: [
      'Check the browser capability banner on page load.',
      'Upload a crisp barcode image or grant temporary camera access.',
      'Inspect the decoded value and format type.',
    ],
    example: {
      input: 'ean13-label.png (on Chrome/Edge/Android supporting BarcodeDetector)',
      output: 'Decoded digits plus detected format (e.g., ean_13 or code_128).',
      note: 'Unsupported browsers display an honest notice instead of fake results.',
    },
    inputOptions: 'Depends on native browser BarcodeDetector API availability (varies by OS/browser).',
    resultGuide: 'If your browser lacks native BarcodeDetector (some desktop Safari/Firefox builds), use QR Code Scanner for QR codes or a mobile camera.',
    commonMistakes: [
      'Expecting BarcodeDetector to exist on every browser version.',
      'Scanning glossy labels with heavy glare obscuring vertical bar edges.',
    ],
    comparison: [
      {slug: 'qr-code-scanner', label: 'QR Code Scanner', reason: 'Use jsQR-powered QR scanning, which works universally on all modern browsers.'},
    ],
    faqs: [
      {question: 'Why does my browser say BarcodeDetector is unsupported?', answer: 'BarcodeDetector is a newer browser API not enabled on all desktop Firefox/Safari builds. We report support honestly rather than faking results.'},
      {question: 'Does image scanning work without a camera?', answer: 'Yes—where BarcodeDetector is supported, uploaded images decode locally.'},
    ],
  },
  'dday-calculator': {
    seoDescription: 'Track multiple upcoming or past countdown events (D−N / D+N) saved privately inside your browser localStorage.',
    whenToUse: 'Keep tabs on exams, product launches, travel departures, lease expirations, or relationship/project anniversaries.',
    howToSteps: [
      'Add an event title and target calendar date.',
      'See instant D−N (days left), D-Day (today), or D+N (days since) badges.',
      'Manage multiple saved events anytime from the same browser.',
    ],
    example: {
      input: 'Event: Product Launch · Target: 30 days ahead',
      output: 'D−30 badge alongside target weekday and local calendar date.',
      note: 'Saved locally in localStorage—zero accounts or cloud sync.',
    },
    inputOptions: 'Supports unlimited practical event cards stored solely on your current browser.',
    resultGuide: 'Clearing browser site data or switching devices removes saved events because nothing is stored on servers.',
    commonMistakes: [
      'Expecting saved D-Days on your laptop to appear automatically on your phone.',
      'Forgetting D-Day counts exact local calendar days from midnight to midnight.',
    ],
    comparison: [
      {slug: 'date-difference-calculator', label: 'Date Difference Calculator', reason: 'Use for a one-off years/months/days span between two arbitrary dates.'},
    ],
    faqs: [
      {question: 'Are my saved D-Day events uploaded anywhere?', answer: 'No—events stay strictly in your browser localStorage.'},
      {question: 'Does it track past anniversaries too?', answer: 'Yes—dates in the past display as D+N elapsed days.'},
    ],
  },
  'meeting-time-finder': {
    seoDescription: 'Compare working hours across multiple global IANA time zones with a DST-aware 24-hour overlap matrix for remote teams.',
    whenToUse: 'Schedule cross-continent video calls between New York, London, Berlin, Seoul, Tokyo, or Sydney without dragging someone to 2 AM.',
    howToSteps: [
      'Pick the proposed meeting date (important for DST accuracy).',
      'Select two or more participating cities/time zones.',
      'Scan the highlighted green overlap window across everyone’s working hours.',
    ],
    example: {
      input: 'London + New York + Seoul on a summer date',
      output: '24-hour grid flagging overlapping work/extended hours accounting for BST/EDT/KST.',
      note: 'Uses native Intl.DateTimeFormat for exact target-date offsets.',
    },
    inputOptions: 'Pick any calendar date and customize participating IANA time zones.',
    resultGuide: 'Always pick the *actual* meeting date rather than today if scheduling across a March/October/November DST transition.',
    commonMistakes: [
      'Forgetting that US and European DST clocks change on different weeks.',
      'Assuming a 3-region call (US West + Europe + East Asia) always has a comfortable 9–5 overlap for all three.',
    ],
    comparison: [
      {slug: 'world-clock', label: 'World Clock', reason: 'Use to glance at *right now* live times across saved cities.'},
    ],
    faqs: [
      {question: 'Does this adjust automatically for Daylight Saving Time?', answer: 'Yes—offsets are computed for the exact date you select.'},
      {question: 'What if zero 9–5 hours overlap across three cities?', answer: 'Check adjacent extended-hour cells to find the fairest rotating compromise.'},
    ],
  },
  'time-unit-converter': {
    seoDescription: 'Convert precisely across milliseconds, seconds, minutes, hours, days, weeks, average months (30.4375 d), and Julian years (365.25 d).',
    whenToUse: 'Convert API timeout milliseconds into seconds, server uptimes into days, or project hours into weeks and months.',
    howToSteps: [
      'Enter the numeric duration.',
      'Choose the input unit (ms, s, min, h, day, week, month, or year).',
      'Read all equivalent units simultaneously.',
    ],
    example: {
      input: '86,400 seconds',
      output: '1,440 minutes · 24 hours · 1 day · 86,400,000 ms',
      note: '1 month = 30.4375 d average; 1 year = 365.25 d Julian average.',
    },
    inputOptions: 'Exact linear conversion anchored in SI seconds.',
    resultGuide: 'For exact calendar spans involving specific months (Feb 28 vs. Jul 31), use Date Difference Calculator instead.',
    commonMistakes: [
      'Assuming 1 calendar month always equals 30 days exactly.',
      'Entering seconds into millisecond API timeout fields (e.g., 5 instead of 5000).',
    ],
    comparison: [
      {slug: 'date-difference-calculator', label: 'Date Difference Calculator', reason: 'Use for exact calendar durations between two real dates.'},
    ],
    faqs: [
      {question: 'What length is used for 1 month and 1 year?', answer: 'Standard averages: 1 year = 365.25 days and 1 month = 30.4375 days (365.25 ÷ 12).' },
      {question: 'How many milliseconds are in 1 hour?', answer: 'Exactly 3,600,000 ms.'},
    ],
  },
  'power-converter': {
    seoDescription: 'Convert electrical, mechanical, and thermal power across watts (W), kilowatts (kW), megawatts (MW), hp, metric PS, and BTU/h.',
    whenToUse: 'Compare EV motor specs (kW vs. hp vs. PS), size air conditioners (BTU/h vs. kW), or check household appliance wattage.',
    howToSteps: [
      'Enter the power rating.',
      'Pick the source unit (W, kW, MW, hp, PS, or BTU/h).',
      'Review all converted values side by side.',
    ],
    example: {
      input: '100 kW (EV motor output)',
      output: '134.102 mechanical hp · 135.962 metric PS · 341,214 BTU/h',
      note: 'Mechanical hp ≈ 745.7 W; metric PS ≈ 735.5 W.',
    },
    inputOptions: 'Linear conversion anchored in SI watts (W).',
    resultGuide: 'Power measures instantaneous rate (kW), whereas Energy (kWh) measures total consumption over time.',
    commonMistakes: [
      'Confusing mechanical horsepower (hp ≈ 745.7 W) with metric horsepower (PS ≈ 735.5 W).',
      'Mixing up kW (power) and kWh (energy billed by utilities).',
    ],
    comparison: [
      {slug: 'energy-converter', label: 'Energy Converter', reason: 'Use for Joules, kcal, Wh, kWh, and BTU total energy.'},
    ],
    faqs: [
      {question: 'Why do European and US car brochures list slightly different horsepower?', answer: 'Europe often cites metric PS (~735.5 W), while US/UK specs use mechanical hp (~745.7 W)—about 1.4% difference.'},
      {question: 'How many BTU/h equal 1 kW?', answer: 'Approximately 3,412.14 BTU/h.'},
    ],
  },
};
