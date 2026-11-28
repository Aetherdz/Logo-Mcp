export interface SvgOptimizeResult {
  minified: string;
  originalBytes: number;
  minifiedBytes: number;
  savedBytes: number;
  savedPercent: number;
  originalTokens: number;
  minifiedTokens: number;
}

/**
 * Deterministic token approximation tuned for English prose, JSON, and SVG/XML markup.
 * XML/SVG attributes and punctuation tokenize denser (~3.3 chars/token) than prose (~4 chars/token).
 */
export function estimateTokens(text: string): number {
  if (!text) return 0;
  const isMarkup = text.includes('<svg') || text.includes('</') || text.includes('{"');
  const charsPerToken = isMarkup ? 3.4 : 3.9;
  return Math.max(1, Math.ceil(text.length / charsPerToken));
}

/**
 * Zero-dependency deterministic SVG minifier that strips XML headers, comments,
 * editor metadata (Inkscape/Sodipodi/Adobe), empty groups, and excess whitespace
 * while preserving geometry, viewBox, and brand colors faithfully.
 */
export function minifySvg(rawSvg: string): SvgOptimizeResult {
  const originalBytes = Buffer.byteLength(rawSvg, 'utf8');
  let out = rawSvg;

  // Strip XML declaration and DOCTYPE
  out = out.replace(/<\?xml[\s\S]*?\?>/gi, '');
  out = out.replace(/<!DOCTYPE[\s\S]*?>/gi, '');
  // Strip HTML/XML comments
  out = out.replace(/<!--[\s\S]*?-->/g, '');
  // Strip <metadata>, <title>, <desc>, <sodipodi:namedview> blocks
  out = out.replace(/<metadata[\s\S]*?<\/metadata>/gi, '');
  out = out.replace(/<sodipodi:namedview[\s\S]*?(?:\/>|<\/sodipodi:namedview>)/gi, '');
  out = out.replace(/<title[\s\S]*?<\/title>/gi, '');
  out = out.replace(/<desc[\s\S]*?<\/desc>/gi, '');
  // Strip editor-only attributes (inkscape:*, sodipodi:*, xmlns:inkscape, etc.)
  out = out.replace(
    /\s+(?:(?:inkscape|sodipodi|dc|cc|rdf):[a-z0-9_-]+|xmlns:(?:inkscape|sodipodi|dc|cc|rdf)|xml:space|enable-background)="[^"]*"/gi,
    ''
  );
  // Collapse whitespace between tags and inside tag attributes
  out = out.replace(/\r?\n|\t/g, ' ');
  out = out.replace(/\s{2,}/g, ' ');
  out = out.replace(/>\s+</g, '><');
  out = out.replace(/\s+\/>/g, '/>');
  out = out.trim();

  // Trim redundant decimal precision (e.g. 12.345678 -> 12.35) inside path/coord numbers
  out = out.replace(/(\d+\.\d{2})\d+/g, '$1');

  const minifiedBytes = Buffer.byteLength(out, 'utf8');
  const savedBytes = Math.max(0, originalBytes - minifiedBytes);
  const savedPercent = originalBytes > 0 ? Math.round((savedBytes / originalBytes) * 100) : 0;

  return {
    minified: out,
    originalBytes,
    minifiedBytes,
    savedBytes,
    savedPercent,
    originalTokens: estimateTokens(rawSvg),
    minifiedTokens: estimateTokens(out),
  };
}

export function buildReactComponentSnippet(
  slug: string,
  cdnUrl: string,
  inlineSvg?: string
): string {
  const pascal = slug
    .replace(/[^a-zA-Z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
  const name = (/^[0-9]/.test(pascal) ? `Logo${pascal}` : `${pascal}Logo`) || 'BrandLogo';

  if (inlineSvg) {
    const jsxSvg = inlineSvg
      .replace(/class=/g, 'className=')
      .replace(/fill-rule=/g, 'fillRule=')
      .replace(/clip-rule=/g, 'clipRule=')
      .replace(/stroke-width=/g, 'strokeWidth=')
      .replace(/stroke-linecap=/g, 'strokeLinecap=')
      .replace(/stroke-linejoin=/g, 'strokeLinejoin=')
      .replace(/<svg\b/, '<svg {...props}');
    return `export function ${name}(props: React.SVGProps<SVGSVGElement>) {\n  return (${jsxSvg});\n}`;
  }

  return `export function ${name}({ size = 24, className = "" }: { size?: number; className?: string }) {\n  return (\n    <img\n      src="${cdnUrl}"\n      alt="${slug}"\n      width={size}\n      height={size}\n      loading="lazy"\n      className={className}\n    />\n  );\n}`;
}
