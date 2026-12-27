const INK = '#142d36';
const CREAM = '#ffe5af';
const RED = '#ed7043';

const NAMES = [
  'Prompt PP',
  'City Hunt',
  '五星好市民',
  '胡闹校园',
  'Yizhe.AI',
  'Lego Island',
  'AiPOKO',
];

const PALETTES: [string, string, string][] = [
  ['#13334b', '#398288', '#aed9ca'],
  ['#541d22', '#a34028', '#ffbe77'],
  ['#e9b859', '#be642f', '#281e23'],
  ['#232640', '#554478', '#f8d27b'],
  ['#afceba', '#5d978c', '#0a3835'],
  ['#982e21', '#e9492b', '#ffe6ad'],
  ['#0d2229', '#074b4c', '#edc68f'],
];

function pathEl(d: string, color: string, w = 2, fill = 'none'): string {
  return `<path d="${d}" stroke="${color}" stroke-width="${w}" fill="${fill}" stroke-linejoin="round" stroke-linecap="round"/>`;
}

function rep(n: number, fn: (i: number) => string): string {
  return Array.from({ length: n }, (_, i) => fn(i)).join('');
}

const ICONS: Array<(c: string) => string> = [
  (c) =>
    rep(
      9,
      (i) =>
        `<ellipse cx="90" cy="0" rx="60" ry="21" fill="none" stroke="${c}" stroke-width="2" transform="rotate(${i * 20} 90 0)"/>`
    ) + pathEl('M90 -24Q94 -4 114 0Q94 4 90 24Q86 4 66 0Q86 -4 90 -24', c, 1, CREAM),
  (c) =>
    rep(
      5,
      (i) =>
        `<circle cx="90" cy="0" r="${i * 13 + 9}" stroke="${c}" fill="none" stroke-width="1.4"/>`
    ) +
    pathEl('M38 34L105 -43L116 8L98 3L76 55L70 18Z', CREAM, 2, RED) +
    pathEl('M38 34L98 3L105 -43', CREAM),
  (c) =>
    rep(
      3,
      (i) =>
        `<g transform="translate(${i === 2 ? 90 : i ? 117 : 63} ${i === 2 ? -22 : 24})">` +
        pathEl('M0 -32L27 -16V16L0 32L-27 16V-16Z', c, 2, CREAM) +
        pathEl('M0 0L27 -16V16L0 32Z', c, 2, c) +
        pathEl('M0 0V32L-27 16V-16Z', c, 2, RED) +
        '</g>'
    ),
  () =>
    pathEl('M37 47V-5A53 53 0 0 1 143 -5V47L126 33L108 55L89 33L68 52L53 34Z', '#f8d27b', 3, CREAM) +
    pathEl('M51 -8L74 -2M103 -2L127 -12M77 19L90 13L103 19', INK, 7) +
    pathEl('M60 -52L78 -71L139 -51L106 -34Z', '#f8d27b', 2, INK),
  (c) =>
    pathEl('M90 55C-46 -42 51 -92 90 -35C129 -92 226 -42 90 55Z', c, 3, CREAM) +
    pathEl('M23 4H62L78 -17L92 19L106 -2H152', c, 6),
  () =>
    rep(
      3,
      (i) =>
        `<g transform="translate(${i === 1 ? 48 : 33} ${i * 31 - 58})">` +
        pathEl(
          'M0 0H94V28H0ZM8 0V-7H23V0M39 0V-7H54V0M70 0V-7H85V0',
          INK,
          2,
          [CREAM, '#6ca5b3', '#fbba43'][i]
        ) +
        '</g>'
    ),
  () =>
    `<g transform="rotate(-19,68,0)"><rect x="35" y="-50" width="65" height="98" fill="${CREAM}" rx="6"/>` +
    pathEl('M67 -26L84 0L67 26L50 0Z', RED, 2, RED) +
    `</g><g transform="rotate(14,109,0)"><rect x="80" y="-40" width="65" height="98" fill="#fff6de" stroke="#8e7550" rx="6"/>` +
    pathEl('M113 -22C62 21 103 25 112 13L106 27H120L114 13C126 26 162 19 113 -22Z', INK, 2, INK) +
    '</g>',
];

const cachedSpineDataUris: string[] = [];

/**
 * Generates crisp vector collector book-spine artwork matching the Nocturne shelf aesthetic.
 */
export function getSpineArtDataUri(index: number): string {
  if (cachedSpineDataUris[index]) return cachedSpineDataUris[index];

  const [a, b, c] = PALETTES[index] ?? PALETTES[0];
  const cn = index === 2 || index === 3;
  const name = NAMES[index] ?? `Vol ${index + 1}`;
  const iconFn = ICONS[index] ?? ICONS[0];

  const title = cn
    ? rep(name.length, (j) => `<text x="90" y="${283 + j * 47}" font-size="38">${name[j]}</text>`)
    : `<text transform="translate(79 348) rotate(90)" font-size="${name.length > 10 ? 42 : 48}" font-style="italic" textLength="${name.length > 8 ? 236 : 197}" lengthAdjust="spacingAndGlyphs">${name}</text>`;

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="396" height="1386" viewBox="0 0 180 630">` +
    `<defs>` +
    `<linearGradient id="g" x2="0" y2="1"><stop stop-color="${a}"/><stop offset=".54" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></linearGradient>` +
    `<linearGradient id="s"><stop stop-opacity=".66"/><stop offset=".08" stop-color="#fff" stop-opacity=".16"/><stop offset=".43" stop-opacity="0"/><stop offset=".83" stop-opacity=".07"/><stop offset="1" stop-opacity=".64"/></linearGradient>` +
    `</defs>` +
    `<rect width="180" height="630" fill="url(#g)"/>` +
    `<g fill="${c}" font-family="Georgia,Times New Roman,Microsoft YaHei" text-anchor="middle">` +
    pathEl('M16 24H164V607H16ZM20 31H160M20 599H160M16 205H164M16 493H164', c, 1.4) +
    `<text x="90" y="67" font-size="22" letter-spacing="4">0${index + 1}</text>` +
    `<g transform="translate(9,135) scale(.9)">${iconFn(c)}</g>` +
    title +
    `<g opacity=".76">${rep(14, (j) => pathEl(`M18 ${511 + 5 * j}Q51 ${492 + 8 * j} 90 ${530 + 2 * j}T162 ${509 + 5 * j}`, c, 0.94))}</g>` +
    `</g>` +
    `<rect width="180" height="630" fill="url(#s)"/>` +
    `</svg>`;

  const uri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  cachedSpineDataUris[index] = uri;
  return uri;
}
