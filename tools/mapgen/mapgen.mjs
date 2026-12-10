// Lookabout map generator: draws the A3 landscape front + back (hostel-map style) for any city
// from real map data (Overture Maps, OSM-derived) and a city content file.
// Every pin is placed at a coordinate found in the data (or given explicitly in the city file).
// Usage: node mapgen.mjs <id> [outDir]   -> front.svg, back.svg, report.txt
import fs from 'fs';
import path from 'path';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const W = 1414, H = 1000, PX = 470; // sheet, back-panel width
export const C = { paper: '#f6eedb', paper2: '#efe3c8', ink: '#3d2b22', red: '#9b2d30', pink: '#f2d6cf', tan: '#c9a26b', water: '#a8d2e0', waterInk: '#3d6f86', park: '#cfe0b0', sand: '#efdcae', grey: '#b7ae9c', metro: '#d0457a', rail: '#6d5c4d', food: '#d9822b', shop: '#6a4c93', bed: '#6a4c93' };
const SERIF = "Georgia,'Bitstream Charter','DejaVu Serif',serif";
const SANS = 'Arial,sans-serif';
export const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const halo = (w = 3, col = C.paper) => `paint-order:stroke;stroke:${col};stroke-width:${w}px;stroke-linejoin:round`;
export const T = (x, y, s, o = {}) => `<text x="${+x.toFixed?.(1) ?? x}" y="${+y.toFixed?.(1) ?? y}" font-family="${o.font || SERIF}" font-size="${o.size || 10}" fill="${o.fill || C.ink}"${o.anchor ? ` text-anchor="${o.anchor}"` : ''}${o.weight ? ` font-weight="${o.weight}"` : ''}${o.italic ? ' font-style="italic"' : ''}${o.ls ? ` letter-spacing="${o.ls}"` : ''} style="${o.halo === false ? '' : halo(o.haloW, o.haloCol)}">${esc(s)}</text>`;
// rough text width (Georgia)
const tw = (s, size, o = {}) => String(s).length * size * (o.upper ? 0.76 : o.weight ? 0.64 : 0.53) + (o.ls || 0) * String(s).length;

// ---------------- landmark glyphs (maroon, drawn around 0,0 bottom-centre, ~50 wide, ~35 tall) ----------------
const M = C.red, CR = '#f6eedb';
export const GLYPH = {
  hawa: `<path d="M-22 0V-8H22V0Z M-18 -8V-15H18V-8Z M-14 -15V-21H14V-15Z M-10 -21V-27H10V-21Z M-5 -27V-32H5V-27Z" fill="${M}"/>${[-18, -12, -6, 0, 6, 12, 18].map(x => `<rect x="${x - 1.6}" y="-6" width="3.2" height="4" rx="1.6" fill="${CR}"/>`).join('')}${[-14, -8, -2, 4, 10].map(x => `<rect x="${x + 0.4}" y="-13.5" width="3" height="4" rx="1.5" fill="${CR}"/>`).join('')}<circle cy="-33" r="2.4" fill="${M}"/>`,
  palace: `<rect x="-24" y="-12" width="48" height="12" fill="${M}"/><rect x="-11" y="-24" width="22" height="12" fill="${M}"/><path d="M-8 -24Q0 -34 8 -24Z" fill="${M}"/><path d="M0 -34V-37" stroke="${M}" stroke-width="1.2"/>${[-22, -16, 16, 22].map(x => `<path d="M${x - 3} -12Q${x} -18 ${x + 3} -12Z" fill="${M}"/>`).join('')}<path d="M-4 0V-6Q0 -10 4 -6V0Z" fill="${CR}"/>${[-18, -12, 12, 18].map(x => `<rect x="${x - 1.5}" y="-8" width="3" height="4" rx="1.5" fill="${CR}"/>`).join('')}${[-6, 0, 6].map(x => `<rect x="${x - 1.3}" y="-20" width="2.6" height="4" rx="1.3" fill="${CR}"/>`).join('')}`,
  observatory: `<path d="M-22 0L12 -30V0Z" fill="${M}"/>${[-14, -6, 2].map((x, i) => `<path d="M${x} 0V${-8 - i * 8}" stroke="${CR}" stroke-width="1"/>`).join('')}<path d="M12 0A16 16 0 0 1 28 -16V0Z" fill="none" stroke="${M}" stroke-width="2.4"/><path d="M-22 0H30" stroke="${M}" stroke-width="2"/>`,
  tower: `<rect x="-4.5" y="-36" width="9" height="36" fill="${M}"/>${[-28, -20, -12].map(y => `<rect x="-6" y="${y}" width="12" height="2" fill="${M}"/>`).join('')}<path d="M-5 -36Q0 -44 5 -36Z" fill="${M}"/><path d="M0 -44V-47" stroke="${M}" stroke-width="1.2"/>${[-31, -23, -15, -7].map(y => `<rect x="-1.2" y="${y}" width="2.4" height="3" rx="1.2" fill="${CR}"/>`).join('')}`,
  museum: `<rect x="-26" y="-12" width="52" height="12" fill="${M}"/><rect x="-9" y="-22" width="18" height="10" fill="${M}"/><path d="M-9 -22Q0 -36 9 -22Z" fill="${M}"/><path d="M0 -35V-38" stroke="${M}" stroke-width="1.2"/>${[-21, -14, 14, 21].map(x => `<path d="M${x - 3.5} -12Q${x} -19 ${x + 3.5} -12Z" fill="${M}"/>`).join('')}${[-20, -14, -8, 8, 14, 20].map(x => `<path d="M${x - 2} 0V-6Q${x} -9 ${x + 2} -6V0Z" fill="${CR}"/>`).join('')}<path d="M-3 0V-7Q0 -10 3 -7V0Z" fill="${CR}"/>`,
  cinema: `<path d="M-24 0V-14Q-18 -22 -12 -16Q-6 -26 0 -18Q6 -26 12 -16Q18 -22 24 -14V0Z" fill="${M}"/><path d="M-16 -6H16" stroke="${CR}" stroke-width="1.4"/><path d="M-6 0V-4H6V0" fill="${CR}"/>`,
  temple: `<rect x="-16" y="-10" width="32" height="10" fill="${M}"/><path d="M-9 -10Q-9 -26 0 -34Q9 -26 9 -10Z" fill="${M}"/><path d="M0 -34V-39" stroke="${M}" stroke-width="1.2"/><path d="M0 -39L5 -37L0 -35.5" fill="${M}"/>${[-11, -5, 5, 11].map(x => `<rect x="${x - 1.2}" y="-7" width="2.4" height="5" rx="1.2" fill="${CR}"/>`).join('')}<path d="M-16 -10Q-13 -15 -10 -10Z M10 -10Q13 -15 16 -10Z" fill="${M}"/>`,
  fort: `<path d="M-24 0V-16H-19V-20H-14V-16H-9V-20H-4V-16H1V-20H6V-16H11V-20H16V-16H24V0Z" fill="${M}"/><rect x="-26" y="-26" width="9" height="26" fill="${M}"/><rect x="17" y="-26" width="9" height="26" fill="${M}"/><path d="M-26 -26H-17L-21.5 -31Z M17 -26H26L21.5 -31Z" fill="${M}"/><path d="M-5 0V-8Q0 -13 5 -8V0Z" fill="${CR}"/>`,
  smallfort: `<path d="M-14 0V-12H-10V-15H-6V-12H-2V-15H2V-12H6V-15H10V-12H14V0Z" fill="${M}"/><path d="M-3 0V-5Q0 -8 3 -5V0Z" fill="${CR}"/>`,
  mosque: `<rect x="-18" y="-12" width="36" height="12" fill="${M}"/><path d="M-11 -12Q-11 -28 0 -30Q11 -28 11 -12Z" fill="${M}"/><path d="M0 -30V-35" stroke="${M}" stroke-width="1.2"/><rect x="-25" y="-32" width="4.5" height="32" fill="${M}"/><rect x="20.5" y="-32" width="4.5" height="32" fill="${M}"/><path d="M-25 -32L-22.75 -37L-20.5 -32Z M20.5 -32L22.75 -37L25 -32Z" fill="${M}"/><path d="M-4 0V-6Q0 -10 4 -6V0Z" fill="${CR}"/>${[-13, 13].map(x => `<path d="M${x - 2} 0V-5Q${x} -8 ${x + 2} -5V0Z" fill="${CR}"/>`).join('')}`,
  tomb: `<rect x="-22" y="-10" width="44" height="10" fill="${M}"/><rect x="-14" y="-20" width="28" height="10" fill="${M}"/><path d="M-10 -20Q-12 -34 0 -38Q12 -34 10 -20Z" fill="${M}"/><path d="M0 -38V-42" stroke="${M}" stroke-width="1.2"/>${[-27, 24].map(x => `<rect x="${x}" y="-30" width="3" height="30" fill="${M}"/><circle cx="${x + 1.5}" cy="-31" r="2.4" fill="${M}"/>`).join('')}<path d="M-4 -10V-17Q0 -21 4 -17V-10Z" fill="${CR}"/>`,
  ghat: `<path d="M-26 0H26V-4H20V-8H14V-12H8V-16H-8V-12H-14V-8H-20V-4H-26Z" fill="${M}"/><rect x="-6" y="-26" width="12" height="10" fill="${M}"/><path d="M-6 -26Q0 -34 6 -26Z" fill="${M}"/><path d="M-22 4Q-16 1 -10 4T2 4T14 4T26 4" fill="none" stroke="${C.waterInk}" stroke-width="1.4"/><circle cx="16" cy="-20" r="5" fill="none" stroke="${M}" stroke-width="1.4"/><path d="M16 -25V-15M11 -20H21" stroke="${M}" stroke-width="1"/>`,
  stupa: `<rect x="-20" y="-6" width="40" height="6" fill="${M}"/><path d="M-16 -6Q-16 -24 0 -26Q16 -24 16 -6Z" fill="${M}"/><rect x="-4" y="-32" width="8" height="6" fill="${M}"/><path d="M0 -32V-42" stroke="${M}" stroke-width="2"/>${[-36, -39].map(y => `<path d="M-3 ${y}H3" stroke="${M}" stroke-width="1.4"/>`).join('')}`,
  church: `<rect x="-14" y="-16" width="28" height="16" fill="${M}"/><path d="M-16 -16L0 -26L16 -16Z" fill="${M}"/><rect x="-5" y="-38" width="10" height="14" fill="${M}"/><path d="M-6 -38L0 -44L6 -38Z" fill="${M}"/><path d="M0 -44V-50M-3 -47.5H3" stroke="${M}" stroke-width="1.3"/><path d="M-4 0V-7Q0 -11 4 -7V0Z" fill="${CR}"/>`,
  gate: `<path d="M-20 0V-24H20V0H8V-10Q8 -18 0 -18Q-8 -18 -8 -10V0Z" fill="${M}"/><path d="M-22 -24H22V-28H-22Z" fill="${M}"/><path d="M-12 -28Q0 -38 12 -28Z" fill="${M}"/>`,
  bridge: `<path d="M-28 0H28" stroke="${M}" stroke-width="3"/><path d="M-16 0V-26M16 0V-26" stroke="${M}" stroke-width="3.4"/><path d="M-28 -2Q-22 -14 -16 -26Q0 -6 16 -26Q22 -14 28 -2" fill="none" stroke="${M}" stroke-width="1.6"/>${[-10, -5, 0, 5, 10].map(x => `<path d="M${x} 0V${-Math.round(6 + Math.abs(x) * 1.2)}" stroke="${M}" stroke-width=".9"/>`).join('')}`,
  beach: `<path d="M-24 0Q0 -6 24 0Z" fill="${C.sand}" stroke="${M}" stroke-width="1"/><path d="M-2 -2L6 -30" stroke="${M}" stroke-width="1.8"/><path d="M-12 -26Q6 -42 24 -30Z" fill="${M}"/><path d="M14 -6Q18 -10 22 -6" fill="none" stroke="${M}"/>`,
  lake: `<ellipse cx="0" cy="-8" rx="24" ry="8" fill="${C.water}" stroke="${M}" stroke-width="1.4"/><rect x="-8" y="-24" width="16" height="12" fill="${M}"/><path d="M-8 -24Q0 -32 8 -24Z" fill="${M}"/><path d="M-3 -12V-17Q0 -20 3 -17V-12Z" fill="${CR}"/>`,
  ruins: `<path d="M-24 0H24V-4H-24Z" fill="${M}"/>${[-18, -8, 2, 12].map((x, i) => `<rect x="${x}" y="${i === 2 ? -14 : -24}" width="5" height="${i === 2 ? 10 : 20}" fill="${M}"/>`).join('')}<path d="M-19 -24H-2V-27H-19Z" fill="${M}"/><circle cx="20" cy="-8" r="4" fill="${M}"/><circle cx="14" cy="-5" r="3" fill="${M}"/>`,
  hill: `<path d="M-26 0L-8 -26L2 -14L10 -22L26 0Z" fill="${M}"/><path d="M-8 -26L-4 -20L-8 -18L-12 -20Z M10 -22L13 -18L9 -16Z" fill="${CR}"/>`,
  market: `<path d="M-22 -18H22L18 -26H-18Z" fill="${M}"/><path d="M-22 -18Q-16.5 -12 -11 -18Q-5.5 -12 0 -18Q5.5 -12 11 -18Q16.5 -12 22 -18" fill="${M}"/><rect x="-20" y="-14" width="40" height="14" fill="none" stroke="${M}" stroke-width="2"/><path d="M-14 -4H-6M2 -4H14" stroke="${M}" stroke-width="2"/>`,
  station: `<rect x="-24" y="-14" width="48" height="14" fill="${M}"/><path d="M-26 -14L0 -26L26 -14Z" fill="${M}"/><circle cy="-18" r="3.4" fill="${CR}"/><path d="M0 -18V-20" stroke="${M}"/>${[-16, -8, 8, 16].map(x => `<path d="M${x - 2.4} 0V-7Q${x} -10 ${x + 2.4} -7V0Z" fill="${CR}"/>`).join('')}`,
  gurdwara: `<rect x="-22" y="-10" width="44" height="10" fill="${M}"/><rect x="-14" y="-20" width="28" height="10" fill="${M}"/><path d="M-9 -20Q-11 -32 0 -35Q11 -32 9 -20Z" fill="#c8932c"/><path d="M0 -35V-40" stroke="#c8932c" stroke-width="1.4"/>${[-19, 19].map(x => `<path d="M${x - 3} -10Q${x} -17 ${x + 3} -10Z" fill="#c8932c"/>`).join('')}<path d="M-26 4H26" stroke="${C.waterInk}" stroke-width="2"/>`,
};
export const glyph = (k, x, y, s = 1) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})">${GLYPH[k] || GLYPH.temple}</g>`;

// ---------------- small icons ----------------
const spotI = (x, y, s, col, inner) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})"><circle r="7.2" fill="${col}" stroke="#fff" stroke-width="1.1"/>${inner}</g>`;
export const SPOT_NAME = { temple: 'Temple', museum: 'Museum', park: 'Park', gate: 'Old gate', ghat: 'Ghat', market: 'Market', sim: 'SIM shop', view: 'Viewpoint', toilet: 'Toilet', water: 'Drinking water', pharmacy: 'Pharmacy', police: 'Police', hospital: 'Hospital', atm: 'ATM' };
export const ICON = {
  metro: (x, y, s = 1) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})"><circle r="7" fill="${C.metro}" stroke="#fff" stroke-width="1.2"/><text y="3.4" text-anchor="middle" font-family="${SANS}" font-weight="700" font-size="9" fill="#fff">M</text></g>`,
  rail: (x, y, s = 1) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})"><rect x="-8" y="-8" width="16" height="16" rx="3" fill="#7a4a2a"/><rect x="-4.5" y="-5" width="9" height="7" rx="1.5" fill="#fff"/><path d="M-3 5L-5 7M3 5L5 7" stroke="#fff" stroke-width="1.3"/></g>`,
  bus: (x, y, s = 1) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})"><rect x="-8" y="-7" width="16" height="14" rx="3" fill="#2f6f8f"/><rect x="-5.5" y="-4.5" width="11" height="5" fill="#fff"/><circle cx="-4" cy="4" r="1.3" fill="#fff"/><circle cx="4" cy="4" r="1.3" fill="#fff"/></g>`,
  boat: (x, y, s = 1) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})"><circle r="8" fill="#2f6f8f"/><path d="M-5.5 1H5.5L3.5 4.5H-3.5Z" fill="#fff"/><path d="M0 1V-5.5L4 0Z" fill="#fff"/></g>`,
  atm: (x, y, s = 1) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})"><rect x="-9" y="-6" width="18" height="12" rx="2" fill="#3e7d4f"/><text y="3" text-anchor="middle" font-family="${SANS}" font-weight="700" font-size="7" fill="#fff">ATM</text></g>`,
  pharmacy: (x, y, s = 1) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})"><circle r="7" fill="#fff" stroke="#3e7d4f" stroke-width="1.4"/><path d="M-1.8 -4.5h3.6v2.7h2.7v3.6h-2.7v2.7h-3.6v-2.7h-2.7v-3.6h2.7z" fill="#3e7d4f"/></g>`,
  hospital: (x, y, s = 1) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})"><rect x="-7" y="-7" width="14" height="14" rx="2" fill="#c0392b"/><text y="4" text-anchor="middle" font-family="${SANS}" font-weight="700" font-size="11" fill="#fff">H</text></g>`,
  police: (x, y, s = 1) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})"><path d="M0 -8L7 -5V1Q7 6 0 8Q-7 6 -7 1V-5Z" fill="#2d3e70"/><text y="3" text-anchor="middle" font-family="${SANS}" font-weight="700" font-size="8" fill="#fff">P</text></g>`,
  bed: (x, y, s = 1) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})"><circle r="7.5" fill="${C.bed}"/><path d="M-4.5 3V-3.5M-4.5 1H4.5V3M-4.5 -0.5H4.5V1M-3 -1.6a1.3 1.3 0 1 0 0.01 0" stroke="#fff" stroke-width="1.3" fill="none"/></g>`,
  food: (x, y, s = 1) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})"><circle r="7.5" fill="${C.food}"/><path d="M-4 -1H4Q4 4 0 4Q-4 4 -4 -1Z M-2 -3Q-1 -5 -2 -6 M1 -3Q2 -5 1 -6" fill="#fff" stroke="#fff" stroke-width="0.9"/></g>`,
  // small named places ("spots"): one round badge per kind, white symbol inside
  temple: (x, y, s = 1) => spotI(x, y, s, '#9b2d30', `<path d="M-4 3.5H4V1.5H-4Z M-2.6 1.5Q-2.6 -2.5 0 -5Q2.6 -2.5 2.6 1.5Z" fill="#fff"/>`),
  museum: (x, y, s = 1) => spotI(x, y, s, '#7a5230', `<path d="M-4.6 -1.6L0 -4.8L4.6 -1.6Z M-4 3.6H4V2.4H-4Z" fill="#fff"/><path d="M-3 -1V2M0 -1V2M3 -1V2" stroke="#fff" stroke-width="1.1"/>`),
  park: (x, y, s = 1) => spotI(x, y, s, '#5d8a3a', `<circle cy="-1.6" r="3.2" fill="#fff"/><path d="M0 1V4.6" stroke="#fff" stroke-width="1.4"/>`),
  gate: (x, y, s = 1) => spotI(x, y, s, '#9b2d30', `<path d="M-4.4 4V-3.4H4.4V4H2V0Q2 -1.8 0 -1.8Q-2 -1.8 -2 0V4Z" fill="#fff"/>`),
  ghat: (x, y, s = 1) => spotI(x, y, s, '#2f6f8f', `<path d="M-4.6 4H4.6V2.4H2.8V0.8H1V-0.8H-1V0.8H-2.8V2.4H-4.6Z" fill="#fff"/><path d="M-4 -3Q-2 -4.4 0 -3T4 -3" stroke="#fff" fill="none" stroke-width="1"/>`),
  market: (x, y, s = 1) => spotI(x, y, s, '#6a4c93', `<path d="M-4.6 -1.4H4.6L3.6 -4H-3.6Z" fill="#fff"/><path d="M-3.8 -1V3.8H3.8V-1" stroke="#fff" fill="none" stroke-width="1.1"/>`),
  toilet: (x, y, s = 1) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})"><rect x="-7" y="-6" width="14" height="12" rx="2" fill="#4a7fa8"/><text y="3" text-anchor="middle" font-family="${SANS}" font-weight="700" font-size="6.6" fill="#fff">WC</text></g>`,
  water: (x, y, s = 1) => spotI(x, y, s, '#4a7fa8', `<path d="M0 -4.6Q3.6 0 3.6 1.4A3.6 3.6 0 0 1 -3.6 1.4Q-3.6 0 0 -4.6Z" fill="#fff"/>`),
  ropeway: (x, y, s = 1) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})"><circle r="8" fill="#2f6f8f"/><path d="M-6 -4.6L6 -1.4" stroke="#fff" stroke-width="1"/><path d="M0 -3V-1" stroke="#fff" stroke-width="1"/><rect x="-3.6" y="-1" width="7.2" height="6" rx="1.4" fill="#fff"/></g>`,
  sim: (x, y, s = 1) => spotI(x, y, s, '#3d6f86', `<rect x="-3" y="-4.6" width="6" height="9.2" rx="1" fill="#fff"/><rect x="-1.6" y="-1" width="3.2" height="3" fill="#3d6f86"/>`),
  start: (x, y, s = 1) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})"><path d="M0 0V-20" stroke="${C.ink}" stroke-width="1.6"/><path d="M0 -20H12L9 -16.5L12 -13H0Z" fill="${C.red}"/><circle r="2.4" fill="${C.ink}"/></g>`,
  stand: (x, y, s = 1, n = '') => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})"><circle r="6.4" fill="${C.ink}" stroke="#fff" stroke-width="1.2"/><text y="3.1" text-anchor="middle" font-family="${SANS}" font-weight="700" font-size="8.4" fill="#fff">${n}</text></g>`,
  view: (x, y, s = 1) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})"><circle r="7.5" fill="#b8860b"/><path d="M-5 0Q0 -5 5 0Q0 5 -5 0Z" fill="#fff"/><circle r="1.8" fill="#b8860b"/></g>`,
};

// ---------------- doodles ----------------
const inkA = (stroke = C.ink, w = 1.3) => `fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
const ink = inkA();
export const DOODLE = {
  kite: `<path d="M0 -14L10 0L0 14L-10 0Z" fill="#e8b23a" stroke="${C.ink}" stroke-width="1.2"/><path d="M0 -14V14M-10 0H10" ${ink}/><path d="M0 14Q-6 24 2 30Q10 38 2 46" ${ink} stroke-dasharray="2 2"/>`,
  camel: `<path d="M-16 0V-10Q-18 -18 -10 -20Q-6 -28 0 -20Q4 -26 9 -19Q12 -16 14 -22L16 -30Q18 -33 22 -31L23 -28L19 -27L16 -16Q14 -10 10 -10V0M-12 -10V0M6 -10V0M-16 -10Q-20 -8 -21 -2" ${ink}/>`,
  auto: `<path d="M-14 -2V-14Q-14 -20 -6 -20H8Q14 -20 16 -12L18 -2Z" fill="#f0c419" stroke="${C.ink}" stroke-width="1.2"/><path d="M-14 -20H10" stroke="#2e6b3a" stroke-width="3"/><path d="M4 -16H12L14 -8H4Z" fill="#cfe6f2" stroke="${C.ink}" stroke-width="1"/><circle cx="-9" cy="0" r="3.6" fill="#fff" stroke="${C.ink}" stroke-width="1.2"/><circle cx="13" cy="0" r="3.6" fill="#fff" stroke="${C.ink}" stroke-width="1.2"/>`,
  walker: `<circle cx="0" cy="-26" r="3.6" ${ink}/><path d="M0 -22V-10L-5 0M0 -10L5 0M0 -19L-6 -12M0 -19L6 -14" ${ink}/><rect x="-7" y="-21" width="6" height="9" rx="1.5" fill="#c56a3c" stroke="${C.ink}" stroke-width="1"/>`,
  cow: `<path d="M-14 -8Q-14 -16 -4 -16H8Q12 -16 13 -14L18 -13Q20 -10 17 -8L13 -9Q12 -8 10 -8M-12 -8V0M-8 -8V0M4 -8V0M8 -8V0M-14 -12Q-18 -10 -18 -4" ${ink}/><path d="M14 -15L13 -19M16 -14L18 -18" ${ink}/><circle cx="-2" cy="-12" r="2" fill="${C.ink}" opacity=".5"/>`,
  elephant: `<path d="M-16 0V-8Q-18 -20 -4 -22Q8 -23 12 -16Q16 -10 15 -2L17 1M-12 0V-6M2 0V-6M6 0V-6M-16 -8Q-19 -9 -19 -5" ${ink}/><path d="M2 -20Q8 -14 4 -10" ${ink}/><path d="M-8 -22Q-4 -26 2 -22" fill="#d24d57" stroke="${C.ink}" stroke-width="1"/>`,
  boat: `<path d="M-22 -4H22L16 4H-16Z" fill="#c56a3c" stroke="${C.ink}" stroke-width="1.2"/><path d="M-10 -4V-14H8V-4" fill="#f0c419" stroke="${C.ink}" stroke-width="1"/><path d="M-26 8Q-20 5 -14 8T-2 8T10 8T22 8" ${inkA(C.waterInk)}/><path d="M14 -4L22 -16" ${ink}/>`,
  palm: `<path d="M0 0Q-2 -16 2 -30" ${inkA(C.ink, 2)}/><path d="M2 -30Q-10 -34 -18 -26M2 -30Q-6 -40 -14 -40M2 -30Q8 -42 16 -40M2 -30Q14 -32 20 -24M2 -30Q4 -38 2 -44" fill="none" stroke="#3e7d4f" stroke-width="2.4" stroke-linecap="round"/><circle cx="1" cy="-29" r="2" fill="#8a5a2b"/>`,
  peaks: `<path d="M-30 0L-14 -24L-6 -12L4 -30L22 0Z" fill="#fff" stroke="${C.ink}" stroke-width="1.2"/><path d="M-14 -24L-10 -18L-14 -16L-18 -18Z M4 -30L9 -22L4 -20L-1 -22Z" fill="#cfe6f2"/>`,
  bicycle: `<circle cx="-11" cy="-6" r="7" ${ink}/><circle cx="11" cy="-6" r="7" ${ink}/><path d="M-11 -6L-3 -18H8L11 -6M-3 -18L0 -6L8 -18M-5 -21H0M6 -21L9 -21" ${ink}/>`,
  yoga: `<circle cx="0" cy="-26" r="3.6" ${ink}/><path d="M0 -22V-10M0 -18L-10 -24M0 -18L10 -24M-12 -2Q-6 -8 0 -10Q6 -8 12 -2Q0 2 -12 -2Z" ${ink}/>`,
  monkey: `<circle cx="0" cy="-18" r="6" ${ink}/><circle cx="-6" cy="-20" r="2.4" ${ink}/><circle cx="6" cy="-20" r="2.4" ${ink}/><path d="M-6 -12Q-10 -2 -4 0H4Q10 -2 6 -12M4 0Q14 2 14 -8Q14 -14 18 -14" ${ink}/>`,
  chai: `<path d="M-8 -14H8L6 0H-6Z" fill="#fffaf0" stroke="${C.ink}" stroke-width="1.2"/><path d="M-7 -10H7" stroke="#c56a3c" stroke-width="3"/><path d="M-3 -18Q-1 -21 -3 -24M2 -18Q4 -21 2 -24" ${ink}/>`,
  flag: `<path d="M-6 0V-34" ${inkA(C.ink, 1.6)}/><path d="M-6 -34L14 -30L-6 -24Z" fill="#e07b39" stroke="${C.ink}" stroke-width="1"/>`,
  prayerflags: `<path d="M-30 -20Q0 -6 30 -20" ${ink}/>${[-24, -14, -4, 6, 16, 26].map((x, i) => `<rect x="${x - 3}" y="${-20 + Math.round(10 * (1 - ((x / 30) ** 2)) * 0.7)}" width="6" height="7" fill="${['#2f6fb4', '#f2f2f2', '#c0392b', '#2e8b3a', '#e8b23a', '#2f6fb4'][i]}" stroke="${C.ink}" stroke-width=".6"/>`).join('')}`,
};
const doodle = (k, x, y, s = 1) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})">${DOODLE[k] || ''}</g>`;
const DOODLE_BOX = { kite: [-10, -14, 20, 60], camel: [-22, -33, 46, 34], auto: [-18, -22, 38, 26], walker: [-8, -30, 16, 31], cow: [-19, -19, 39, 20], elephant: [-20, -26, 38, 28], boat: [-26, -16, 50, 26], palm: [-20, -46, 42, 46], peaks: [-30, -30, 52, 31], bicycle: [-18, -22, 36, 23], yoga: [-12, -30, 25, 32], monkey: [-10, -24, 30, 26], chai: [-8, -24, 16, 25], flag: [-7, -34, 22, 35], prayerflags: [-30, -22, 60, 20] };

// ---------------- geometry helpers ----------------
function dp(pts, tol) {
  if (pts.length < 3) return pts;
  const f = pts[0], l = pts[pts.length - 1];
  if (pts.length > 4 && Math.hypot(f[0] - l[0], f[1] - l[1]) < 1e-6) { const m = pts.length >> 1; return dp(pts.slice(0, m + 1), tol).slice(0, -1).concat(dp(pts.slice(m), tol)); }
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const st = [[0, pts.length - 1]];
  while (st.length) {
    const [a, b] = st.pop(); const [ax, ay] = pts[a], [bx, by] = pts[b];
    const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1; let md = 0, idx = -1;
    for (let i = a + 1; i < b; i++) { const d = Math.abs(dy * pts[i][0] - dx * pts[i][1] + bx * ay - by * ax) / L; if (d > md) { md = d; idx = i; } }
    if (md > tol && idx > 0) { keep[idx] = 1; st.push([a, idx], [idx, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}
const plen = p => p.slice(1).reduce((a, q, i) => a + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
const pathD = (pts, close) => { let s = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`; for (let i = 1; i < pts.length; i++) s += `l${(pts[i][0] - pts[i - 1][0]).toFixed(1)} ${(pts[i][1] - pts[i - 1][1]).toFixed(1)}`; return close ? s + 'z' : s; };
const hav = (a, b) => { const R = 6371, r = Math.PI / 180; const dl = (b[1] - a[1]) * r, dn = (b[0] - a[0]) * r; const h = Math.sin(dl / 2) ** 2 + Math.cos(a[1] * r) * Math.cos(b[1] * r) * Math.sin(dn / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };

// projection for an area: centre [lon,lat], km = width of the drawn area; output box [x0,y0,w,h]
export function makeProj(c, km, box) {
  const [x0, y0, w, h] = box; const mpp = km * 1000 / w;
  const kx = 111320 * Math.cos(c[1] * Math.PI / 180) / mpp, ky = 110574 / mpp;
  const f = ([lon, lat]) => [x0 + w / 2 + (lon - c[0]) * kx, y0 + h / 2 - (lat - c[1]) * ky];
  f.mpp = mpp; f.box = box;
  f.inv = ([x, y]) => [c[0] + (x - x0 - w / 2) / kx, c[1] - (y - y0 - h / 2) / ky];
  f.bounds = () => { const a = f.inv([x0, y0 + h]), b = f.inv([x0 + w, y0]); return [a[0], a[1], b[0], b[1]]; };
  return f;
}

// ---------------- data ----------------
const norm = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
export function loadData(id) { return JSON.parse(fs.readFileSync(path.join(HERE, 'data', id + '.json'), 'utf8')); }
function centroid(g) {
  if (g.t === 'pt') return g.c;
  const pts = g.t === 'pg' ? g.c[0][0] : g.c[0];
  let x = 0, y = 0; for (const p of pts) { x += p[0]; y += p[1]; } return [x / pts.length, y / pts.length];
}
export function indexNames(D) {
  const items = [];
  for (const p of D.places || []) if (p.n) items.push({ n: p.n, cat: p.cat || '', conf: p.conf, c: p.c, src: 'place' });
  for (const k of ['infra', 'landuse', 'water', 'land']) for (const r of D[k] || []) if (r.n) items.push({ n: r.n, cat: `${k}:${r.s}:${r.c}`, conf: 0.9, c: centroid(r.g), src: k });
  for (const b of D.buildings || []) if (b.n) items.push({ n: b.n, cat: 'bldg:' + (b.c || ''), conf: 1.3, c: b.p, src: 'bldg' });
  const st = {};
  for (const s of D.streets || []) if (s.n && s.s === 'road') for (const l of s.g.c) { const L = l.length; if (!st[s.n] || L > st[s.n].L) st[s.n] = { L, c: l[Math.floor(L / 2)] }; }
  for (const [n, v] of Object.entries(st)) items.push({ n, cat: 'street', conf: 0.8, c: v.c, src: 'street' });
  for (const d of D.divisions || []) if (d.n) items.push({ n: d.n, cat: 'division:' + d.s, conf: 0.9, c: d.c, src: 'division' });
  for (const it of items) it.k = norm(it.n);
  return items;
}
// resolve an entry {q, cat, near:[lon,lat], r(km), at:[lon,lat]} to a coordinate from the data
export function resolve(IDX, e, bounds, log) {
  if (e.at) { log.push(`  ${e.name || e.q}: given ${e.at.join(',')}`); return e.at; }
  const qs = (Array.isArray(e.q) ? e.q : [e.q || e.name]).map(norm);
  const inB = c => !bounds || (c[0] >= bounds[0] && c[0] <= bounds[2] && c[1] >= bounds[1] && c[1] <= bounds[3]);
  let best = [];
  for (const it of IDX) {
    if (!inB(it.c)) continue;
    if (e.cat && !new RegExp(e.cat, 'i').test(it.cat)) continue;
    if (e.near && hav(it.c, e.near) > (e.r || 1)) continue;
    let sc = 0;
    for (const q of qs) {
      if (!q) continue;
      if (it.k === q) sc = Math.max(sc, 3);
      else if (it.k.startsWith(q + ' ') || it.k.endsWith(' ' + q)) sc = Math.max(sc, 2.4);
      else if ((' ' + it.k + ' ').includes(' ' + q + ' ')) sc = Math.max(sc, 2);
      else if (it.k.includes(q)) sc = Math.max(sc, 1.2);
    }
    if (e.not && new RegExp(e.not, 'i').test(it.n)) sc = 0;
    if (sc > 0) best.push([sc + it.conf * 0.5, it]);
  }
  best.sort((a, b) => b[0] - a[0]);
  if (!best.length) { log.push(`  !! ${e.name || e.q}: NOT FOUND`); return null; }
  const pick = best[0][1];
  // when several good matches agree, average the cluster near the best one (more robust)
  const cl = best.filter(([s, it]) => s >= best[0][0] - 0.6 && hav(it.c, pick.c) < 0.12).map(b => b[1]);
  const c = [cl.reduce((a, it) => a + it.c[0], 0) / cl.length, cl.reduce((a, it) => a + it.c[1], 0) / cl.length];
  const far = best.slice(1, 4).filter(([, it]) => hav(it.c, pick.c) > 0.3).map(([s, it]) => `${it.n}@${hav(it.c, pick.c).toFixed(1)}km`);
  log.push(`  ${e.name || e.q} -> "${pick.n}" [${pick.cat}] ${c.map(v => v.toFixed(5)).join(',')} (${cl.length} agree)${far.length ? ' | other: ' + far.join('; ') : ''}`);
  return c;
}

// ---------------- walking route along real streets (shortest path on the street graph) ----------------
export function walkRoute(D, stops, log) {
  const lo = [Math.min(...stops.map(c => c[0])) - 0.01, Math.min(...stops.map(c => c[1])) - 0.01], hi = [Math.max(...stops.map(c => c[0])) + 0.01, Math.max(...stops.map(c => c[1])) + 0.01];
  const adj = new Map(), pos = new Map(); const key = c => c[0].toFixed(5) + ',' + c[1].toFixed(5);
  const H = (a, b) => hav(a, b) * 1000;
  for (const st of D.streets) { if (st.s !== 'road' || st.g.t !== 'ln' || /motorway|trunk/.test(st.c)) continue; for (const l of st.g.c) { if (!l.some(c => c[0] > lo[0] && c[0] < hi[0] && c[1] > lo[1] && c[1] < hi[1])) continue;
    for (let i = 1; i < l.length; i++) { const a = key(l[i - 1]), b = key(l[i]); pos.set(a, l[i - 1]); pos.set(b, l[i]); const d = H(l[i - 1], l[i]); (adj.get(a) || adj.set(a, []).get(a)).push([b, d]); (adj.get(b) || adj.set(b, []).get(b)).push([a, d]); } } }
  // the data is lightly simplified, so some junction points went missing: join loose ends to the nearest street point within 15 m
  const cell = k => { const c = pos.get(k); return Math.floor(c[0] / 0.0002) + ':' + Math.floor(c[1] / 0.0002); };
  const grid = new Map(); for (const k of adj.keys()) (grid.get(cell(k)) || grid.set(cell(k), []).get(cell(k))).push(k);
  for (const k of [...adj.keys()]) { if (adj.get(k).length !== 1) continue; const c = pos.get(k); const gx = Math.floor(c[0] / 0.0002), gy = Math.floor(c[1] / 0.0002); let b = null, bd = 15;
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (const k2 of grid.get((gx + dx) + ':' + (gy + dy)) || []) { if (k2 === k || adj.get(k).some(e => e[0] === k2)) continue; const d = H(c, pos.get(k2)); if (d < bd) { bd = d; b = k2; } }
    if (b) { adj.get(k).push([b, bd]); adj.get(b).push([k, bd]); } }
  // keep the biggest connected piece so every stop can reach every other
  const comp = new Map(); let best = -1, bestN = 0, nc = 0;
  for (const k of adj.keys()) { if (comp.has(k)) continue; const stck = [k]; comp.set(k, nc); let n = 0; while (stck.length) { const u = stck.pop(); n++; for (const [v] of adj.get(u)) if (!comp.has(v)) { comp.set(v, nc); stck.push(v); } } if (n > bestN) { bestN = n; best = nc; } nc++; }
  const nodes = [...adj.keys()].filter(k => comp.get(k) === best);
  const snap = c => { let b = null, bd = 1e9; for (const k of nodes) { const d = H(c, pos.get(k)); if (d < bd) { bd = d; b = k; } } if (bd > 80) log.push(`  !! route stop ${c} is ${Math.round(bd)} m from the nearest street`); return b; };
  const legs = [];
  for (let i = 1; i < stops.length; i++) {
    const s0 = snap(stops[i - 1]), s1 = snap(stops[i]);
    const dist = new Map([[s0, 0]]), prev = new Map(), done = new Set(); const q = [[0, s0]];
    while (q.length) { q.sort((a, b) => a[0] - b[0]); const [d, u] = q.shift(); if (done.has(u)) continue; done.add(u); if (u === s1) break; for (const [v, w] of adj.get(u)) { const nd = d + w; if (nd < (dist.get(v) ?? 1e12)) { dist.set(v, nd); prev.set(v, u); q.push([nd, v]); } } }
    const path = []; let u = s1; while (u) { path.unshift(pos.get(u)); if (u === s0) break; u = prev.get(u); }
    legs.push({ pts: [stops[i - 1], ...path, stops[i]], m: dist.get(s1) || 0 });
  }
  return legs;
}

// ---------------- base map ----------------
const ROAD = { motorway: 'major', trunk: 'major', primary: 'major', secondary: 'major', tertiary: 'minor', unclassified: 'minor', residential: 'lane', living_street: 'lane', pedestrian: 'lane', unknown: 'lane', footway: 'path', steps: 'path', path: 'path', track: 'path', cycleway: 'path', bridleway: 'path' };
const RAILC = { standard_gauge: 'rail', narrow_gauge: 'rail', subway: 'metro', light_rail: 'metro', monorail: 'metro', tram: 'metro', funicular: 'rail' };
function layers(D, P, opts = {}) {
  const [bx0, by0, bw, bh] = P.box, pad = 60;
  const inView = pts => pts.some(([x, y]) => x > bx0 - pad && x < bx0 + bw + pad && y > by0 - pad && y < by0 + bh + pad);
  const tol = opts.tol || 0.7;
  const G = { major: [], minor: [], lane: [], path: [], rail: [], metro: [], water: [], waterline: [], park: [], sand: [], built: [], wrings: [] };
  const names = {};
  for (const s of D.streets) {
    let g = s.s === 'rail' ? RAILC[s.c] : ROAD[s.c];
    if (s.s === 'water' || s.g.t !== 'ln') continue;
    if (!g) continue;
    if (g === 'metro' && !(s.n && /line|metro/i.test(s.n))) continue;
    if (g === 'path' && !opts.paths) continue;
    if (g === 'lane' && opts.noLanes) continue;
    for (const line of s.g.c) {
      const pts = line.map(P); if (pts.length < 2 || !inView(pts)) continue;
      const q = dp(pts, g === 'lane' ? tol * 1.4 : tol);
      G[g].push(pathD(q));
      if (s.n && (g === 'major' || g === 'minor' || g === 'lane' || (g === 'path' && opts.paths))) (names[s.n] ||= []).push({ g, pts });
    }
  }
  for (const w of D.water) {
    if (w.c === 'drain' || w.c === 'ditch' || w.s === 'human_made') continue;
    if (w.g.t === 'pg') for (const poly of w.g.c) { const rings = poly.map(r => r.map(P)); if (!inView(rings[0])) continue; G.wrings.push(rings); G.water.push(rings.map(r => pathD(dp(r, tol), true)).join('')); }
    else if (w.g.t === 'ln' && (w.c === 'river' || w.c === 'canal' || w.c === 'stream')) for (const l of w.g.c) { const pts = l.map(P); if (inView(pts)) G.waterline.push([w.c, pathD(dp(pts, tol))]); }
  }
  const GREEN = /park|garden|grass|forest|wood|recreation_ground|golf|meadow|village_green|cemetery|scrub|nature_reserve|zoo|orchard|farmland|grassland/;
  for (const k of ['landuse', 'land']) for (const r of D[k]) {
    if (r.g.t !== 'pg') continue;
    let g = null;
    if (/sand|beach|dune/.test(r.c + r.s)) g = 'sand';
    else if (GREEN.test(r.c) || GREEN.test(r.s)) g = (r.c === 'farmland' && !opts.farmland) ? null : 'park';
    if (!g) continue;
    for (const poly of r.g.c) { const rings = poly.map(r2 => r2.map(P)); if (!inView(rings[0])) continue; const a = Math.abs(area(rings[0])); if (a < (opts.minArea || 120)) continue; G[g].push(rings.map(rr => pathD(dp(rr, tol), true)).join('')); }
  }
  return { G, names };
}
const pip = (pt, ring) => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [xi, yi] = ring[i], [xj, yj] = ring[j]; if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < (xj - xi) * (pt[1] - yi) / (yj - yi) + xi) c = !c; } return c; };
const inWater = (L, pt) => L.G.wrings.some(rs => pip(pt, rs[0]) && !rs.slice(1).some(h => pip(pt, h)));
const area = p => p.reduce((a, q, i) => { const r = p[(i + 1) % p.length]; return a + q[0] * r[1] - r[0] * q[1]; }, 0) / 2;

function baseSVG(L, k = 1) {
  const { G } = L; const sw = v => (v).toFixed(2);
  const big = k > 1.5;
  return `<g id="base">
  <g fill="${C.sand}" fill-rule="evenodd">${G.sand.map(d => `<path d="${d}"/>`).join('')}</g>
  <g fill="${C.park}" fill-rule="evenodd">${G.park.map(d => `<path d="${d}"/>`).join('')}</g>
  <g fill="${C.water}" fill-rule="evenodd">${G.water.map(d => `<path d="${d}"/>`).join('')}</g>
  ${G.waterline.map(([c, d]) => `<path d="${d}" fill="none" stroke="${C.water}" stroke-width="${c === 'river' ? (big ? 7 : 4) : (big ? 4 : 2.4)}" stroke-linecap="round"/>`).join('')}
  <g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="${G.path.join('')}" stroke="#c9bea8" stroke-width="${sw(big ? 2.2 : 1.1)}" stroke-dasharray="${big ? '3 2' : '2 1.5'}"/>
    <path d="${G.lane.join('')}" stroke="${C.grey}" stroke-width="${sw(big ? 4.6 : 2.3)}"/>
    <path d="${G.minor.join('')}" stroke="#a89e8a" stroke-width="${sw(big ? 8 : 4.2)}"/>
    <path d="${G.major.join('')}" stroke="#9c917c" stroke-width="${sw(big ? 12 : 6.6)}"/>
    <path d="${G.lane.join('')}" stroke="#fffdf7" stroke-width="${sw(big ? 3 : 1.2)}"/>
    <path d="${G.minor.join('')}" stroke="#fffdf7" stroke-width="${sw(big ? 6 : 2.8)}"/>
    <path d="${G.major.join('')}" stroke="#fffaf0" stroke-width="${sw(big ? 9.4 : 4.8)}"/>
    <path d="${G.rail.join('')}" stroke="${C.rail}" stroke-width="${big ? 3 : 2.2}"/>
    <path d="${G.rail.join('')}" stroke="${C.paper}" stroke-width="${big ? 1.6 : 1.1}" stroke-dasharray="5 5"/>
    <path d="${G.metro.join('')}" stroke="${C.metro}" stroke-width="${big ? 5 : 3.4}" opacity=".9"/>
  </g></g>`;
}

// ---------------- collision / placement ----------------
class Occ {
  constructor() { this.r = []; }
  add(r, tag = '') { this.r.push([...r, tag]); }
  hit(r, pad = 0) { for (const q of this.r) if (r[0] < q[0] + q[2] + pad && r[0] + r[2] + pad > q[0] && r[1] < q[1] + q[3] + pad && r[1] + r[3] + pad > q[1]) return true; return false; }
  hitN(r) { let n = 0; for (const q of this.r) if (r[0] < q[0] + q[2] && r[0] + r[2] > q[0] && r[1] < q[1] + q[3] && r[1] + r[3] > q[1]) n++; return n; }
}
const inside = (r, box) => r[0] >= box[0] && r[1] >= box[1] && r[0] + r[2] <= box[0] + box[2] && r[1] + r[3] <= box[1] + box[3];

// place a text label next to an icon at (x,y); returns svg or '' if impossible (force => best effort)
function pinLabel(occ, box, x, y, text, o = {}) {
  const size = o.size || 8.4, w = tw(text, size, o), h = size + 2, g = o.gap || 10;
  const cands = [['start', x + g, y + size * 0.35], ['end', x - g, y + size * 0.35], ['middle', x, y - g - 1], ['middle', x, y + g + size * 0.8], ['start', x + g - 2, y - g + 2], ['start', x + g - 2, y + g + 4], ['end', x - g + 2, y - g + 2], ['end', x - g + 2, y + g + 4]];
  let best = null;
  for (const [a, tx, ty] of cands) {
    const rx = a === 'start' ? tx : a === 'end' ? tx - w : tx - w / 2; const r = [rx, ty - size * 0.85, w, h];
    if (!inside(r, box)) continue;
    const n = occ.hitN(r);
    if (n === 0) { best = [a, tx, ty, r, 0]; break; }
    if (o.force && (!best || n < best[4])) best = [a, tx, ty, r, n];
  }
  if (!best) return null;
  occ.add(best[3], 'label');
  return T(best[1], best[2], text, { size, anchor: best[0], fill: o.fill || C.ink, weight: o.weight, italic: o.italic, haloW: o.haloW || 2.8 });
}

let PID = 0;
function streetLabels(occ, box, names, P, opt) {
  // choose names by visible length, place along the longest visible run
  const [x0, y0, w, h] = box;
  const inb = p => p[0] > x0 + 6 && p[0] < x0 + w - 6 && p[1] > y0 + 6 && p[1] < y0 + h - 6;
  const cand = [];
  const want = opt.want ? new Map(opt.want.map(n => Array.isArray(n) ? n : [n, n])) : null;
  const skip = opt.skip ? new RegExp(opt.skip, 'i') : null;
  for (const [n, segs] of Object.entries(names)) {
    if (want && !want.has(n)) continue;
    if (!want && skip && skip.test(n)) continue;
    if (!want && /[^\x00-\x7F]/.test(n)) continue;
    // chain segments into runs
    let tot = 0, bestRun = null, cls = 'lane';
    for (const s of segs) {
      let run = [], br = [];
      for (const p of s.pts) { if (inb(p)) run.push(p); else { if (run.length > br.length) br = run; run = []; } }
      if (run.length > br.length) br = run;
      const L = br.length > 1 ? plen(br) : 0; tot += L;
      if (s.g === 'major') cls = 'major'; else if (s.g === 'minor' && cls !== 'major') cls = 'minor';
      if (L && (!bestRun || L > bestRun.L)) bestRun = { L, pts: br };
    }
    if (!bestRun) continue;
    // join touching segments to lengthen the run
    const run = joinRuns(segs.map(s => s.pts.filter(inb)).filter(p => p.length > 1), bestRun.pts);
    cand.push({ n, label: want ? want.get(n) : n, tot, run, cls });
  }
  const rank = { major: 3, minor: 2, lane: 1 };
  cand.sort((a, b) => (rank[b.cls] - rank[a.cls]) || b.tot - a.tot);
  let defs = '', out = '', count = 0;
  const done = new Set();
  for (const c of cand) {
    if (count >= (opt.max || 30)) break;
    if (done.has(c.label)) continue;
    const size = opt.size || (c.cls === 'major' ? 9 : 8.4);
    const label = c.label; const need = tw(label, size, { italic: 1 }) + 14;
    let pts = c.run; if (pts[0][0] > pts[pts.length - 1][0]) pts = [...pts].reverse();
    pts = smooth(pts);
    const L = plen(pts); if (L < need) continue;
    // try offsets
    let placed = false;
    for (const f of [0.5, 0.33, 0.67, 0.2, 0.8]) {
      const mid = L * f; if (mid - need / 2 < 0 || mid + need / 2 > L) continue;
      const seg = subPath(pts, mid - need / 2, mid + need / 2);
      if (maxTurn(seg) > 0.9) continue;
      const rects = seg.filter((_, i) => i % 1 === 0).flatMap((p, i, a) => i ? sampleRects(a[i - 1], p, size) : []);
      if (rects.some(r => occ.hit(r) || !inside(r, box))) continue;
      rects.forEach(r => occ.add(r, 'street'));
      const id = 'sp' + (opt.prefix || '') + (PID++);
      defs += `<path id="${id}" d="M${seg.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L')}"/>`;
      out += `<text font-family="${SERIF}" font-size="${size}" font-style="italic" fill="#6d5c4d" dy="${(size * 0.36).toFixed(1)}" letter-spacing=".3" style="${halo(opt.haloW || 2.6)}"><textPath href="#${id}" startOffset="50%" text-anchor="middle">${esc(label)}</textPath></text>`;
      placed = true; count++; done.add(label); break;
    }
  }
  return { defs, out };
}
function joinRuns(runs, seed) {
  let cur = seed.slice(); let grew = true; const used = new Set();
  const close = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 2;
  while (grew) {
    grew = false;
    runs.forEach((r, i) => {
      if (used.has(i) || r === seed) return;
      if (close(cur[cur.length - 1], r[0])) { cur = cur.concat(r.slice(1)); used.add(i); grew = true; }
      else if (close(cur[cur.length - 1], r[r.length - 1])) { cur = cur.concat(r.slice(0, -1).reverse()); used.add(i); grew = true; }
      else if (close(cur[0], r[r.length - 1])) { cur = r.slice(0, -1).concat(cur); used.add(i); grew = true; }
      else if (close(cur[0], r[0])) { cur = r.slice(1).reverse().concat(cur); used.add(i); grew = true; }
    });
  }
  return cur;
}
function smooth(p) { const q = dp(p, 2.5); return q; }
function subPath(p, a, b) {
  const out = []; let d = 0;
  for (let i = 1; i < p.length; i++) {
    const s = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    const lerp = t => [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t];
    if (d + s >= a && !out.length) out.push(lerp((a - d) / s));
    if (out.length && d + s < b) out.push(p[i]);
    if (d + s >= b) { out.push(lerp((b - d) / s)); break; }
    d += s;
  }
  return out;
}
function maxTurn(p) { let m = 0; for (let i = 2; i < p.length; i++) { const a1 = Math.atan2(p[i - 1][1] - p[i - 2][1], p[i - 1][0] - p[i - 2][0]), a2 = Math.atan2(p[i][1] - p[i - 1][1], p[i][0] - p[i - 1][0]); let d = Math.abs(a2 - a1); if (d > Math.PI) d = 2 * Math.PI - d; m = Math.max(m, d); } return m; }
function sampleRects(a, b, size) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); const n = Math.max(1, Math.ceil(L / size)); const r = []; for (let i = 0; i <= n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, y = a[1] + (b[1] - a[1]) * i / n; r.push([x - size * 0.55, y - size * 0.6, size * 1.1, size * 1.2]); } return r; }

// density of map features inside a rect (for choosing where panels go)
function densityGrid(L, box, extraPts) {
  const cell = 20, [x0, y0, w, h] = box, nx = Math.ceil(w / cell), ny = Math.ceil(h / cell);
  const g = new Float32Array(nx * ny);
  const addPath = (d, wt) => { const re = /([Ml])(-?[\d.]+) (-?[\d.]+)/g; let m, x = 0, y = 0; while ((m = re.exec(d))) { if (m[1] === 'M') { x = +m[2]; y = +m[3]; } else { x += +m[2]; y += +m[3]; } const i = Math.floor((x - x0) / cell), j = Math.floor((y - y0) / cell); if (i >= 0 && j >= 0 && i < nx && j < ny) g[j * nx + i] += wt; } };
  L.G.major.forEach(d => addPath(d, 3)); L.G.minor.forEach(d => addPath(d, 2)); L.G.lane.forEach(d => addPath(d, 1)); L.G.rail.forEach(d => addPath(d, 1)); L.G.metro.forEach(d => addPath(d, 3));
  for (const [x, y, wt] of extraPts) { const i = Math.floor((x - x0) / cell), j = Math.floor((y - y0) / cell); if (i >= 0 && j >= 0 && i < nx && j < ny) g[j * nx + i] += wt; }
  return r => { let s = 0; const i0 = Math.max(0, Math.floor((r[0] - x0) / cell)), i1 = Math.min(nx - 1, Math.floor((r[0] + r[2] - x0) / cell)), j0 = Math.max(0, Math.floor((r[1] - y0) / cell)), j1 = Math.min(ny - 1, Math.floor((r[1] + r[3] - y0) / cell)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) s += g[j * nx + i]; return s; };
}
function placePanels(panels, dens, box, occ, fixed = {}) {
  const [x0, y0, w, h] = box; const out = {};
  for (const p of panels) {
    if (fixed[p.id]) { const x = Math.max(x0 + 4, Math.min(fixed[p.id][0], x0 + w - p.w - 4)), y = Math.max(y0 + 4, Math.min(fixed[p.id][1], y0 + h - p.h - 4)); out[p.id] = [x, y]; occ.add([x, y, p.w, p.h], 'panel'); continue; }
    let best = null;
    const xs = [], ys = [];
    for (let x = x0 + 8; x <= x0 + w - p.w - 8; x += 24) xs.push(x); xs.push(x0 + w - p.w - 8);
    for (let y = y0 + 8; y <= y0 + h - p.h - 8; y += 24) ys.push(y); ys.push(y0 + h - p.h - 8);
    for (const x of xs) for (const y of ys) {
      const edge = (x <= x0 + 8 || x >= x0 + w - p.w - 8) || (y <= y0 + 8 || y >= y0 + h - p.h - 8);
      if (!edge) continue;
      const r = [x, y, p.w, p.h]; if (occ.hit(r, 6)) continue;
      const corner = ((x <= x0 + 8 || x >= x0 + w - p.w - 8) && (y <= y0 + 8 || y >= y0 + h - p.h - 8)) ? 0.85 : 1;
      const s = (dens(r) + 1) * corner + (p.pref ? Math.hypot(x - p.pref[0], y - p.pref[1]) * 0.05 : 0);
      if (!best || s < best[0]) best = [s, x, y];
    }
    out[p.id] = [best[1], best[2]]; occ.add([best[1], best[2], p.w, p.h], 'panel');
  }
  return out;
}

// arrow from map edge toward an off-map place
function edgeArrow(box, from, P, target, lines, occ) {
  const [x0, y0, w, h] = box; const c = [x0 + w / 2, y0 + h / 2];
  const t = P(target); let dx = t[0] - c[0], dy = t[1] - c[1]; const L = Math.hypot(dx, dy); dx /= L; dy /= L;
  // intersection with inset box
  const ins = 34; const tx = dx > 0 ? (x0 + w - ins - c[0]) / dx : (x0 + ins - c[0]) / dx; const ty = dy > 0 ? (y0 + h - ins - c[1]) / dy : (y0 + ins - c[1]) / dy;
  const k = Math.min(Math.abs(tx), Math.abs(ty));
  let px = c[0] + dx * k, py = c[1] + dy * k;
  const ang = Math.atan2(dy, dx) * 180 / Math.PI;
  const size = 10.5, lw = Math.max(...lines.map((l, i) => tw(l, i ? 8.6 : size, i ? {} : { weight: 1 }))), lh = lines.length * 12;
  // text block placement: inward from the arrow
  const right = dx < -0.3, left = dx > 0.3; // arrow at right edge => text to the left
  let anchor = left ? 'end' : right ? 'start' : 'middle';
  let bx = left ? px - 22 : right ? px + 22 : px, by = dy < -0.3 ? py + 26 : dy > 0.3 ? py - 14 - lh : py - lh / 2 + 4;
  const rect = () => [anchor === 'end' ? bx - lw : anchor === 'start' ? bx : bx - lw / 2, by - 10, lw, lh + 2];
  // slide along edge if blocked
  for (let tries = 0; tries < 30 && occ.hit(rect()); tries++) {
    const s = (tries % 2 ? -1 : 1) * 18 * Math.ceil((tries + 1) / 2);
    if (Math.abs(tx) < Math.abs(ty)) { py += s; by += s; } else { px += s; bx += s; }
  }
  if (occ.hit(rect())) return '';
  occ.add(rect(), 'arrow'); occ.add([px - 20, py - 20, 40, 40], 'arrow');
  return `<g><g transform="translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${ang.toFixed(1)})"><path d="M-18 0H10" stroke="${C.red}" stroke-width="3" stroke-linecap="round"/><path d="M8 -7L20 0L8 7Z" fill="${C.red}"/></g>
    ${lines.map((l, i) => T(bx, by + i * 12, l, { size: i ? 8.6 : size, weight: i ? 400 : 700, fill: i ? C.ink : C.red, anchor, italic: !!i, haloW: 3.4 })).join('')}</g>`;
}
// rects covering a (possibly rotated) text block centred at x, baseline y
function rotRects(x, y, w, h, rot) {
  const a = rot * Math.PI / 180, n = Math.max(1, Math.ceil(w / h)), out = [];
  for (let i = 0; i <= n; i++) { const t = -w / 2 + w * i / n; const cx = x + Math.cos(a) * t + Math.sin(a) * (h / 2 - 4) * -1 * 0, cy = y + Math.sin(a) * t - h / 2 + 4; out.push([cx - h / 2, cy - h / 2, h, h]); }
  return out;
}
const kmText = km => km < 1 ? `${Math.round(km * 10) * 100} m` : km < 10 ? `${(Math.round(km * 2) / 2).toString()} km` : `${Math.round(km)} km`;

// ======================================================================
// move a point onto the nearest water edge (for ghats), if within maxKm
function snapWater(D, ll, maxKm = 0.25) {
  const kx = 111.32 * Math.cos(ll[1] * Math.PI / 180), ky = 110.57; let best = null;
  for (const w of D.water) { if (w.g.t !== 'pg') continue; for (const poly of w.g.c) for (const ring of poly) for (let i = 1; i < ring.length; i++) {
    const a = ring[i - 1], b = ring[i]; const ax = (a[0] - ll[0]) * kx, ay = (a[1] - ll[1]) * ky, bx = (b[0] - ll[0]) * kx, by = (b[1] - ll[1]) * ky;
    const dx = bx - ax, dy = by - ay; const t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / ((dx * dx + dy * dy) || 1e-12))); const px = ax + dx * t, py = ay + dy * t; const d = Math.hypot(px, py);
    if (!best || d < best[0]) best = [d, [ll[0] + px / kx, ll[1] + py / ky]]; } }
  return best && best[0] <= maxKm ? best[1] : ll;
}

// Names for the painted picture map (assets/js/pictures.js): the front's sights and water names, in % of a 4:3 picture
// cut from the middle of the 1414 x 1000 front (the picture is painted from that view, so the spots match).
let pictureLabels = [];
const pct = l => ({ ...l, x: +((l.x - 40.33) / 1333.33 * 100).toFixed(2), y: +(l.y / 10).toFixed(2) });
export function build(city, D, outDir) {
  const log = [`${city.name}: data ${D.source}`];
  PID = 0;
  const IDX = indexNames(D);
  const FP = makeProj(city.front.c, city.front.km, [0, 0, W, H]);
  const FB = FP.bounds();
  const BP = makeProj(city.back.c, city.back.km, [PX, 0, W - PX, H]);
  const BB = BP.bounds();
  const dB = D.bbox; const fetchB = [dB[0], dB[1], dB[2], dB[3]];
  if (FB[0] < dB[0] || FB[2] > dB[2] || FB[1] < dB[1] || FB[3] > dB[3]) log.push(`!! front view ${FB.map(v => v.toFixed(4))} goes past fetched data ${dB}`);
  const R = (e, b = fetchB) => { let c = resolve(IDX, e, b, log); if (c && e.snap) { const s2 = snapWater(D, c); log.push(`     snapped to water edge (${(hav(c, s2) * 1000).toFixed(0)} m)`); c = s2; } return c; };

  // resolve everything once
  log.push('sights:'); const sights = city.sights.map(s => ({ ...s, ll: R(s) })).filter(s => s.ll);
  log.push('neighbourhoods:'); const hoods = city.hoods.map((s, i) => ({ ...s, ll: R(s) })).filter(s => s.ll).map((s, i) => ({ ...s, n: i + 1 }));
  // only number what the close-up can show, so every list number is on the map
  const visB = s => { if (!s.ll) return false; const [x, y] = BP(s.ll); const ok = x > PX + 14 && x < W - 14 && y > 14 && y < H - 14; if (!ok) log.push(`  !! ${s.name} is outside the close-up: left off the list`); return ok; };
  log.push('food:'); const food = city.food.map(s => ({ ...s, ll: R(s, BB) })).filter(visB).slice(0, city.see ? 24 : 15).map((s, i) => ({ ...s, n: i + 1 }));
  log.push('shops:'); const shops = (city.shops || []).map(s => ({ ...s, ll: R(s, BB) })).filter(visB).slice(0, 8).map((s, i) => ({ ...s, l: 'ABCDEFGH'[i] }));
  log.push('stays:'); const beds = (city.beds || []).map(s => ({ ...s, ll: R({ cat: 'hostel|lodging|hotel|guest|accommodation', ...s }) })).filter(s => s.ll);
  log.push('eat (front picks):'); const eatF = (city.frontFood || []).map(s => ({ ...s, ll: R({ ...s }) })).filter(s => s.ll);
  log.push('transport:'); const transit = (city.transit || []).map(s => ({ ...s, ll: R(s) })).filter(s => s.ll);
  log.push('services:'); const services = (city.services || []).map(s => ({ ...s, ll: R(s) })).filter(s => s.ll);
  log.push('spots:'); const spots = (city.spots || []).map(s => ({ ...s, ll: R(s) })).filter(s => s.ll);
  const byName = n => [...sights, ...spots, ...transit].find(q => q.name === n);
  let route = null;
  if (city.route) { const pts = city.route.stops.map(n => (typeof n === 'string' ? byName(n)?.ll : n)); if (pts.every(Boolean)) { route = { ...city.route, legs: walkRoute(D, pts, log) }; route.km = route.legs.reduce((a, l) => a + l.m, 0) / 1000; log.push(`route: ${route.km.toFixed(2)} km, legs ${route.legs.map(l => Math.round(l.m)).join(', ')} m`); } else log.push('!! route: a stop was not found'); }
  const water = city.toilets ? D.infra.filter(i => i.c === 'drinking_water' && i.g.t === 'pt').map(i => i.g.c) : [];
  const toilets = city.toilets ? D.infra.filter(i => i.c === 'toilets' && i.g.t === 'pt').map(i => i.g.c) : [];
  const autoATM = IDX.filter(it => /atm/i.test(it.cat) || (it.src === 'infra' && /atm/.test(it.cat)));

  const res = { food, shops, sights, hoods, beds, transit };
  const front = drawFront(city, D, FP, { sights, hoods, beds, eatF, transit, services, autoATM, spots, route }, log);
  const back = drawBack(city, D, BP, FP, { food, shops, sights, transit, services, autoATM, spots, toilets, water, route }, log);
  if (outDir) {
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'front.svg'), front);
    fs.writeFileSync(path.join(outDir, 'back.svg'), back);
    fs.writeFileSync(path.join(outDir, 'report.txt'), log.join('\n') + '\n');
    // the lists exactly as drawn, for the website's cities.js
    const site = { eat: food.map(f => ({ n: f.n, name: f.name, note: f.note, price: f.price, when: f.when, ...(f.veg === true || f.veg === false ? { veg: f.veg } : {}) })),
      shop: shops.map(s => ({ l: s.l, name: s.name, note: s.note })), getting: city.getting || [], tips: city.tips || [], help: (city.help || '').replace(/\s+·\s+/g, ' · '), priceKey: city.priceKey, areas: hoods.length };
    fs.writeFileSync(path.join(outDir, 'site.json'), JSON.stringify(site, null, 1));
    fs.writeFileSync(path.join(outDir, 'picture.json'), JSON.stringify(pictureLabels.map(pct).filter(l => l.x > 0 && l.x < 100)));
  }
  return { front, back, log, res };
}

function drawFront(city, D, P, R, log) {
  const box = [0, 0, W, H]; const occ = new Occ();
  const L = layers(D, P, { tol: 0.7, paths: city.front.paths, farmland: city.front.farmland });
  const vis = ll => { const [x, y] = P(ll); return x > 8 && x < W - 8 && y > 8 && y < H - 8; };
  // feature points for density
  const pts = [...R.sights, ...R.hoods, ...R.beds, ...R.eatF, ...R.transit].filter(s => vis(s.ll)).map(s => [...P(s.ll), 60]);
  for (const s of R.sights) if (vis(s.ll)) { const [x, y] = P(s.ll); for (let i = -2; i <= 2; i++) pts.push([x + i * 20, y - 20, 25]); }
  const dens = densityGrid(L, box, pts);
  const hoodsShown = R.hoods;
  const nKeys = 3 + new Set(R.transit.filter(t => t.front !== false).map(t => t.type)).size + new Set(R.services.map(s => s.type)).size + new Set((R.spots || []).filter(s => s.front !== false).map(s => s.kind)).size;
  const keyRows = Math.max(2, Math.ceil(Math.min(nKeys, 15) / 5));
  const legendH = 72 + hoodsShown.length * 25.5 + 64 + 14 + (keyRows - 2) * 22;
  const FOUR = city.getting.some(r => r.length === 4);
  const rowsT = city.getting.filter(r => r.length > 1);
  const GW = (() => { const c1 = Math.max(...rowsT.map(r => tw(r[0], 9.4, { weight: 1 }))) + 8, c2 = Math.max(...rowsT.map(r => tw(r[1].replace(/\{\d\}/, ''), 8.6) * (/\{\d\}/.test(r[1]) ? 1.1 : 1) + (/\{\d\}/.test(r[1]) ? 22 : 0))) + 10, c3 = Math.max(...rowsT.map(r => tw(r[2], FOUR ? 9 : 8.6, FOUR ? { weight: 1 } : {}))) + (FOUR ? 10 : 0), c4 = FOUR ? Math.max(...rowsT.map(r => tw(r[3], 8.6))) : 0; const notes = Math.max(0, ...(city.gettingNote || []).map(l => tw(l, 8.6))); return { c1, c2, c3, w: Math.max(236, Math.ceil(14 + c1 + c2 + c3 + c4 + 14), Math.ceil(notes + 28)) }; })();
  const panels = [
    { id: 'legend', w: 350, h: legendH },
    { id: 'title', w: 276, h: 172 },
    { id: 'getting', w: GW.w, h: 64 + (FOUR ? 10 : 0) + city.getting.length * 21 + 16 + (city.gettingNote || []).length * 12 + 10 },
    { id: 'compass', w: 190, h: 52 },
  ];
  const pos = placePanels(panels, dens, box, occ, city.front.panels || {});
  const ph = Object.fromEntries(panels.map(p => [p.id, p]));

  let routeF = '';
  if (R.route && city.route.front !== false) { routeF = drawRoute(R.route, P, occ, box, { w: 2.2 }); const [x, y] = P(R.route.legs[0].pts[0]); routeF += ICON.start(x, y, .9); occ.add([x - 3, y - 18, 14, 20], 'start'); }
  // 1) exact points first: transport, services, stays, must-eat, ATMs (icons only; labels later)
  const pinsTodo = []; let icons = '';
  const putIcon = (ll, draw, rad, label, o) => {
    let [x, y] = P(ll);
    for (const [dx, dy] of [[0, 0], [9, 0], [-9, 0], [0, 9], [0, -9], [10, 10], [-10, -10], [10, -10], [-10, 10], [16, 0], [-16, 0]]) { if (!occ.hit([x + dx - rad, y + dy - rad, rad * 2, rad * 2])) { x += dx; y += dy; break; } }
    occ.add([x - rad, y - rad, rad * 2, rad * 2], 'icon'); icons += draw(x, y);
    if (label) pinsTodo.push([x, y, label, o]);
  };
  for (const t of R.transit.filter(t => t.front !== false && vis(t.ll))) putIcon(t.ll, (x, y) => (ICON[t.type] || ICON.bus)(x, y) + (t.n ? (occ.add([x + 4, y - 16, 13, 13], 'stand'), ICON.stand(x + 10.5, y - 9.5, .9, t.n)) : ''), 8, t.label || t.name, { size: 8.6, fill: t.type === 'metro' ? '#9b2457' : t.type === 'boat' ? '#2f6f8f' : C.ink });
  for (const s of (R.spots || []).filter(t => t.front !== false && vis(t.ll))) putIcon(s.ll, (x, y) => ICON[s.kind](x, y, .82), 6.5, s.label || s.name, { size: 8, fill: s.kind === 'park' ? '#3f6a22' : s.kind === 'ghat' ? '#2f5f78' : '#5a3a2a', italic: s.kind === 'park' });
  for (const s of R.services.filter(t => t.front !== false && vis(t.ll))) putIcon(s.ll, (x, y) => ICON[s.type](x, y, .85), 7, s.label === '' ? '' : (s.label || s.name), { size: 8.2 });
  for (const s of R.beds) { if (!vis(s.ll)) { log.push(`  stay ${s.name} outside front view`); continue; } putIcon(s.ll, (x, y) => ICON.bed(x, y, .8), 7, s.label || s.name, { size: 8.2, fill: '#5a3e80' }); }
  for (const s of R.eatF) { if (!vis(s.ll)) { log.push(`  must-eat ${s.name} outside front view`); continue; } putIcon(s.ll, (x, y) => ICON.food(x, y, .8), 7, s.label || s.name, { size: 8.2, fill: '#8a4b12' }); }
  const chosen = [];
  for (const a of R.autoATM) { if (!vis(a.c)) continue; const p = P(a.c); if (chosen.length >= (city.front.atms ?? 5)) break; if (chosen.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 140)) continue; if (occ.hit([p[0] - 8, p[1] - 6, 16, 12])) continue; chosen.push(p); occ.add([p[0] - 8, p[1] - 6, 16, 12], 'atm'); icons += ICON.atm(p[0], p[1], .8); }
  // 1b) big area labels and water names
  let areaSvg = '';
  for (const a of city.front.areas || []) {
    const [x, y] = P(a.at); const size = a.size || 20;
    const w = tw(a.t, size, { upper: 1, ls: a.ls ?? 6 });
    const rs = rotRects(x, y, w, size + (a.sub ? 16 : 4), a.rot || 0);
    if (rs.some(r => occ.hit(r))) { log.push(`  area label "${a.t}" blocked at ${P(a.at).map(Math.round)}`); continue; }
    rs.forEach(r => occ.add(r, 'area'));
    areaSvg += `<g${a.rot ? ` transform="rotate(${a.rot} ${x.toFixed(1)} ${y.toFixed(1)})"` : ''}>${T(x, y, a.t, { size, weight: 700, fill: a.fill || '#c46a6a', ls: a.ls ?? 6, anchor: 'middle', haloW: 4 })}${a.sub ? T(x, y + 15, a.sub, { size: 9.5, italic: true, fill: a.subFill || '#a65252', anchor: 'middle' }) : ''}</g>`;
  }
  let waterSvg = '';
  for (const wl of city.front.waterLabels || []) {
    const [x, y] = P(wl.at); const size = wl.size || 12; const w = tw(wl.t, size, { ls: wl.ls ?? 3 });
    const rs = rotRects(x, y, w, size + 2, wl.rot || 0);
    if (rs.some(r => occ.hit(r))) { const bl = occ.r.filter(q => rs.some(r => r[0] < q[0] + q[2] && r[0] + r[2] > q[0] && r[1] < q[1] + q[3] && r[1] + r[3] > q[1])); log.push(`  water label ${wl.t} blocked by ${bl.map(q => q[4] + "@" + q.slice(0, 4).map(Math.round)).join(" ")} at ${P(wl.at).map(Math.round)}`); continue; } rs.forEach(r => occ.add(r, 'water'));
    waterSvg += `<g${wl.rot ? ` transform="rotate(${wl.rot} ${x.toFixed(1)} ${y.toFixed(1)})"` : ''}>${T(x, y, wl.t, { size, italic: true, fill: C.waterInk, anchor: 'middle', ls: wl.ls ?? 3, halo: false })}</g>`;
  }
  // sight dots (exact) reserved too
  const sightsF = R.sights.filter(s => s.front !== false && vis(s.ll));
  pictureLabels = [...sightsF.map(s => ({ t: s.pictureName || s.name, k: 's', x: P(s.ll)[0], y: P(s.ll)[1] })),
    ...(city.front.waterLabels || []).map(wl => ({ t: wl.t, k: 'w', rot: wl.rot || 0, x: P(wl.at)[0], y: P(wl.at)[1] }))];
  for (const s of sightsF) { const [x, y] = P(s.ll); occ.add([x - 3, y - 3, 6, 6], 'sightpt'); }
  // 2) sights: drawing + name, moved a little if needed (with a dot at the true spot)
  let lm = '';
  for (const s of sightsF) {
    let [x, y] = P(s.ll); const sc = s.scale || 1.05; const gw = 54 * sc, gh = 40 * sc;
    const name = s.label || s.name; const nw = tw(name, 11, { weight: 1 });
    if (s.glyph === 'dot') { pinsTodo.unshift([x, y, name, { size: 9.6, weight: 700, fill: C.red, gap: 7, dot: true }]); continue; }
    let placed = false;
    for (const [dx, dy] of [[0, -4], [0, -16], [18, -4], [-18, -4], [0, 12], [26, -14], [-26, -14], [0, 26], [32, 10], [-32, 10], [0, -30], [40, -24], [-40, -24], [50, 0], [-50, 0], [60, 20], [60, -30], [-60, 20], [70, 0]]) {
      const gx = x + dx, gy = y + dy + 6;
      const r1 = [gx - gw / 2, gy - gh, gw, gh], r2 = [gx - nw / 2, gy + 3, nw, 15];
      const self = r => r[0] < x + 3 && r[0] + r[2] > x - 3 && r[1] < y + 3 && r[1] + r[3] > y - 3;
      const blocked = r => occ.r.some(q => !(q[4] === 'sightpt' && Math.abs(q[0] + 3 - x) < 0.01 && Math.abs(q[1] + 3 - y) < 0.01) && r[0] < q[0] + q[2] && r[0] + r[2] > q[0] && r[1] < q[1] + q[3] && r[1] + r[3] > q[1]);
      if (blocked(r1) || blocked(r2) || !inside(r1, box) || !inside(r2, box)) continue;
      occ.add(r1, 'glyph'); occ.add(r2, 'glyph');
      lm += (dx || dy > 0 ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" fill="${C.red}"/>` : '') + glyph(s.glyph, gx, gy, sc) + T(gx, gy + 14, name, { size: 11, weight: 700, fill: C.red, anchor: 'middle', haloW: 3.4 });
      placed = true; break;
    }
    if (!placed) { pinsTodo.unshift([x, y, name, { size: 10, weight: 700, fill: C.red, gap: 7, dot: true }]); log.push(`  sight "${name}": no room for drawing, shown as dot`); }
  }
  // 5) neighbourhood names (number + caps)
  let hoodSvg = '';
  for (const hd of R.hoods) {
    if (!vis(hd.ll)) { log.push(`  hood ${hd.name} outside front view`); }
    let [x, y] = P(hd.ll); const nm = hd.name.toUpperCase(); const w = tw(nm, 10.5, { upper: 1, ls: 1 }) + 20;
    let done = false;
    for (const [dx, dy] of [[0, 0], [0, -16], [0, 16], [30, 0], [-30, 0], [0, -32], [0, 32], [40, 20], [-40, -20], [40, -20], [-40, 20], [0, 48], [0, -48], [60, 0], [-60, 0]]) {
      const r = [x + dx - w / 2, y + dy - 12, w, 16];
      if (occ.hit(r) || !inside(r, box)) continue;
      occ.add(r, 'hood');
      hoodSvg += `<g><circle cx="${(x + dx - w / 2 + 7).toFixed(1)}" cy="${(y + dy - 4).toFixed(1)}" r="7" fill="${C.tan}"/>${T(x + dx - w / 2 + 7, y + dy - 0.6, hd.n, { size: 9, fill: '#fff', anchor: 'middle', weight: 700, halo: false })}${T(x + dx - w / 2 + 18, y + dy, nm, { size: 10.5, fill: '#8a6a3a', anchor: 'start', weight: 700, ls: 1 })}</g>`;
      done = true; break;
    }
    if (!done) log.push(`  hood label "${hd.name}" could not be placed`);
  }
  // 3) labels for points
  let pins = '';
  for (const [x, y, label, o] of pinsTodo) {
    let lab = pinLabel(occ, box, x, y, label, o);
    if (!lab) lab = pinLabel(occ, box, x, y, label, { ...o, size: (o.size || 8.4) * 0.88, gap: (o.gap || 10) - 2 });
    if (!lab) { lab = pinLabel(occ, box, x, y, label, { ...o, force: true }); log.push(`  label "${label}" overlaps something`); }
    pins += (o.dot ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.8" fill="${C.red}" stroke="#fff" stroke-width="1"/>` : '') + (lab || '');
  }
  // 4) arrows to places off the map
  let arrows = '';
  for (const a of city.off || []) {
    const km = hav(city.front.c, a.at);
    const lines = [`${a.name} ${a.km === false ? '' : kmText(a.kmOverride || km)}`.trim(), ...(a.sub ? [].concat(a.sub) : [])];
    const s = edgeArrow(box, city.front.c, P, a.at, lines, occ);
    if (!s) log.push(`  arrow to ${a.name}: no room`);
    arrows += s;
  }
  // 7) street names
  const st = streetLabels(occ, box, L.names, P, { want: city.front.streets, skip: city.front.skipStreets, max: city.front.maxStreets || 26 });
  // 8) doodles into empty space
  const doodSvg = placeDoodles(city.doodles || [], occ, dens, box, 1.15, L);

  // panels
  const [tx, ty] = pos.title, [lx, ly] = pos.legend, [gx, gy] = pos.getting, [cx, cy] = pos.compass;
  const title = `<g transform="translate(${tx} ${ty})"><rect width="276" height="172" rx="4" fill="${C.paper}" stroke="${C.red}" stroke-width="2"/><rect x="5" y="5" width="266" height="162" rx="2" fill="none" stroke="${C.red}" stroke-width=".8"/>
    ${T(138, 34, `LOOKABOUT · CITY MAP No.${city.no}`, { size: 9, anchor: 'middle', ls: 2, fill: '#8a6a3a', halo: false })}
    ${T(138, 82, city.name.toUpperCase(), { size: Math.min(50, 236 / (city.name.length * 0.8)), anchor: 'middle', weight: 700, fill: C.red, ls: city.name.length > 5 ? 2 : 4, halo: false })}
    ${T(138, 104, city.tagline, { size: city.tagline.length > 30 ? 12.5 : 15, anchor: 'middle', italic: true, halo: false })}
    <path d="M40 116H236" stroke="${C.tan}" stroke-dasharray="1 4" stroke-width="2" stroke-linecap="round"/>
    ${T(138, 134, 'Fold it, scribble on it, keep it.', { size: 10.5, anchor: 'middle', halo: false })}
    ${T(138, 150, city.turnOver || 'Turn over for the close-up and food list', { size: 9, anchor: 'middle', italic: true, fill: '#6d5c4d', halo: false })}</g>`;
  const legendKeys = [['bed', 'Hostel'], ['food', 'Must-eat'], ['atm', 'ATM'], ...[...new Set(R.transit.filter(t => t.front !== false).map(t => t.type))].map(k => [k, { metro: 'Metro', bus: 'Bus stand', rail: 'Railway', boat: 'Boats', ropeway: 'Ropeway' }[k]]), ...[...new Set(R.services.map(s => s.type))].map(k => [k, { pharmacy: 'Pharmacy', hospital: 'Hospital', police: 'Police', view: 'Viewpoint' }[k]]), ...[...new Set((R.spots || []).filter(s => s.front !== false).map(s => s.kind))].map(k => [k, SPOT_NAME[k]])].slice(0, 15);
  const legend = `<g transform="translate(${lx} ${ly})"><rect width="350" height="${legendH}" rx="4" fill="${C.paper}" fill-opacity=".97" stroke="${C.ink}" stroke-width="1.2"/>
    ${T(16, 28, 'Neighbourhoods', { size: 17, weight: 700, fill: C.red, halo: false })}${T(334, 28, 'numbers match the map', { size: 9, italic: true, anchor: 'end', fill: '#6d5c4d', halo: false })}
    ${hoodsShown.map((h, i) => `<g transform="translate(16 ${54 + i * 25.5})"><circle cx="8" cy="0" r="8" fill="${C.tan}"/>${T(8, 3.5, h.n, { size: 9.5, anchor: 'middle', weight: 700, fill: '#fff', halo: false })}${T(24, 0, h.name, { size: 11, weight: 700, halo: false })}${T(24, 11, h.line, { size: 9, italic: true, fill: '#5e4d40', halo: false })}</g>`).join('')}
    <path d="M14 ${legendH - 78 - (keyRows - 2) * 22}H336" stroke="${C.ink}" stroke-width=".5"/>
    ${T(175, legendH - 8, `${city.status || 'Draft for checking'} · Map data © OpenStreetMap contributors, Overture Maps`, { size: 7.6, italic: true, fill: '#6d5c4d', anchor: 'middle', halo: false })}
    ${legendKeys.map(([k, t], i) => `<g transform="translate(${26 + (i % 5) * 66} ${legendH - 56 - (keyRows - 2) * 22 + Math.floor(i / 5) * 22})">${ICON[k](0, 0, .85)}${T(11, 3.5, t, { size: 8.8, halo: false })}</g>`).join('')}</g>`;
  const gh = ph.getting.h;
  const getting = `<g transform="translate(${gx} ${gy})"><rect width="${GW.w}" height="${gh}" rx="4" fill="${C.paper}" fill-opacity=".97" stroke="${C.ink}" stroke-width="1.2"/>
    ${T(14, 26, city.gettingTitle || 'Getting around', { size: 16, weight: 700, fill: C.red, halo: false })}${T(14, 42, city.gettingSub || 'times are rough', { size: 8.6, italic: true, fill: '#6d5c4d', halo: false })}
    ${FOUR ? `<g transform="translate(14 56)">${T(0, 0, 'To', { size: 7.6, fill: '#6d5c4d', halo: false, ls: 1 })}${T(GW.c1, 0, 'How', { size: 7.6, fill: '#6d5c4d', halo: false, ls: 1 })}${T(GW.c1 + GW.c2, 0, 'Fair price', { size: 7.6, fill: '#6d5c4d', halo: false, ls: 1 })}${T(GW.w - 28, 0, 'Time', { size: 7.6, fill: '#6d5c4d', anchor: 'end', halo: false, ls: 1 })}</g>` : ''}
    ${city.getting.map((r, i) => { const [a, b, c, d] = r; if (r.length === 1) return `<g transform="translate(14 ${62 + (FOUR ? 10 : 0) + i * 21})">${T(0, 1, a.replace(/^#/, ''), { size: 10, italic: true, weight: 700, fill: C.red, halo: false })}</g>`; const sub = (t, x, o) => { const m = /^(.*?)\s*\{(\d)\}\s*(.*)$/.exec(t); if (!m) return T(x, 0, t, o); const x2 = x + tw(m[1], o.size) * 1.1 + (m[1] ? 10 : 6); return (m[1] ? T(x, 0, m[1], o) : '') + ICON.stand(x2, -3, .78, m[2]) + T(x2 + 8, 0, m[3], o); }; return `<g transform="translate(14 ${62 + (FOUR ? 10 : 0) + i * 21})">${T(0, 0, a, { size: 9.4, weight: 700, halo: false })}${sub(b, GW.c1, { size: 8.6, halo: false })}${FOUR ? T(GW.c1 + GW.c2, 0, c, { size: 9, weight: 700, fill: C.red, halo: false }) + T(GW.w - 28, 0, d, { size: 8.6, anchor: 'end', italic: true, halo: false }) : T(GW.w - 28, 0, c, { size: 8.6, anchor: 'end', italic: true, halo: false })}<path d="M0 6H${GW.w - 28}" stroke="${C.grey}" stroke-width=".5"/></g>`; }).join('')}
    ${(city.gettingNote || []).map((l, i) => T(14, 62 + (FOUR ? 10 : 0) + city.getting.length * 21 + 10 + i * 12, l, { size: 8.6, halo: false, italic: i === city.gettingNote.length - 1 && city.gettingNote.length > 2 })).join('')}</g>`;
  const scalePx = niceScale(P.mpp, 150);
  const compass = `<g transform="translate(${cx + 8} ${cy + 30})"><g transform="translate(14 0)"><path d="M0 -20L6 0L0 -4L-6 0Z" fill="${C.red}"/><path d="M0 20L6 0L0 4L-6 0Z" fill="none" stroke="${C.red}"/>${T(0, -22, 'N', { size: 11, weight: 700, anchor: 'middle', fill: C.red })}</g>
    <g transform="translate(40 4)"><rect width="${(scalePx.px / 2).toFixed(1)}" height="5" fill="${C.ink}"/><rect x="${(scalePx.px / 2).toFixed(1)}" width="${(scalePx.px / 2).toFixed(1)}" height="5" fill="#fff" stroke="${C.ink}" stroke-width=".8"/>${T(0, 18, '0', { size: 8.5, anchor: 'middle' })}${T(scalePx.px / 2, 18, scalePx.half, { size: 8.5, anchor: 'middle' })}${T(scalePx.px, 18, scalePx.label, { size: 8.5, anchor: 'middle' })}${T(scalePx.px / 2, -6, scalePx.walk, { size: 8.5, anchor: 'middle', italic: true })}</g></g>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" font-family="${SERIF}">
  <defs>${st.defs}<clipPath id="fclip"><rect width="${W}" height="${H}"/></clipPath>
  <pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="${C.pink}"/><path d="M0 0V7" stroke="#ecc5bc" stroke-width="1.2"/></pattern></defs>
  <rect width="${W}" height="${H}" fill="${C.paper}"/>
  <g clip-path="url(#fclip)">
    ${(city.front.tint || []).map(t => `<path d="${pathD(t.poly.map(P), true)}" fill="url(#hatch)" opacity="${t.op || .6}"/>`).join('')}
    ${baseSVG(L, 1)}
    ${(city.front.tint || []).filter(t => t.edge).map(t => `<path d="${pathD(t.poly.map(P), true)}" fill="none" stroke="${C.red}" stroke-width="2" stroke-dasharray="7 4" opacity=".7"/>`).join('')}
    ${waterSvg}${st.out}${areaSvg}${doodSvg}${routeF}${hoodSvg}${lm}${icons}${pins}${arrows}
  </g>
  ${title}${legend}${getting}${compass}
</svg>`;
}

function drawRoute(route, P, occ, box, o = {}) {
  if (!route) return '';
  const w = o.w || 3.4; let out = '';
  const all = route.legs.map(l => l.pts.map(P));
  out += all.map(q => `<path d="${pathD(q)}" fill="none" stroke="#fff" stroke-width="${w + 3}" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>`).join('');
  out += all.map(q => `<path d="${pathD(q)}" fill="none" stroke="${C.red}" stroke-width="${w}" stroke-dasharray="${w * 0.1} ${w * 2.2}" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
  if (o.times) route.legs.forEach((l, i) => {
    const q = all[i]; const tot = plen(q); if (tot < 40) return; let acc = 0, mx = q[0][0], my = q[0][1];
    for (let j = 1; j < q.length; j++) { const d = Math.hypot(q[j][0] - q[j - 1][0], q[j][1] - q[j - 1][1]); if (acc + d >= tot / 2) { const t = (tot / 2 - acc) / d; mx = q[j - 1][0] + (q[j][0] - q[j - 1][0]) * t; my = q[j - 1][1] + (q[j][1] - q[j - 1][1]) * t; break; } acc += d; }
    const min = Math.max(1, Math.round(l.m / 75)); const txt = `${min} min`; const tw2 = tw(txt, 9.5) + 10;
    let pl = null; for (const [dx, dy] of [[0, 0], [0, -14], [0, 14], [18, 0], [-18, 0], [20, -16], [-20, 16]]) { const r = [mx + dx - tw2 / 2, my + dy - 8, tw2, 16]; if (!occ.hit(r) && inside(r, box)) { pl = r; break; } }
    if (!pl) pl = [mx - tw2 / 2, my - 8, tw2, 16];
    occ.add(pl, 'walk'); out += `<rect x="${pl[0].toFixed(1)}" y="${pl[1].toFixed(1)}" width="${tw2.toFixed(1)}" height="16" rx="8" fill="#fff" stroke="${C.red}" stroke-width="1"/>${T(pl[0] + tw2 / 2, pl[1] + 11.5, txt, { size: 9.5, anchor: 'middle', fill: C.red, weight: 700, halo: false })}`;
  });
  return out;
}

function niceScale(mpp, maxPx) {
  const steps = [50, 100, 200, 250, 500, 1000, 2000];
  let best = steps[0]; for (const s of steps) if (s / mpp <= maxPx) best = s;
  const label = best >= 1000 ? `${best / 1000} km` : `${best} m`, half = best / 2 >= 1000 ? `${best / 2000} km` : `${best / 2} m`;
  const mins = Math.round(best / 80);
  return { px: best / mpp, label, half, walk: `about ${mins} minute${mins > 1 ? 's' : ''} on foot` };
}

function placeDoodles(list, occ, dens, box, s = 1, L = null) {
  let out = '';
  for (const k of list) {
    const b = DOODLE_BOX[k]; if (!b) continue;
    let best = null;
    for (let x = box[0] + 40; x < box[0] + box[2] - 40; x += 23) for (let y = box[1] + 50; y < box[1] + box[3] - 20; y += 23) {
      const r = [x + b[0] * s, y + b[1] * s, b[2] * s, b[3] * s];
      if (occ.hit(r, 10) || !inside(r, box)) continue;
      if (L) { const wet = [[r[0], r[1]], [r[0] + r[2], r[1]], [r[0], r[1] + r[3]], [r[0] + r[2], r[1] + r[3]], [x, y]].map(q => inWater(L, q)); if (k === 'boat' ? !wet.every(Boolean) : wet.some(Boolean)) continue; }
      const sc = dens(r) + ((x * 7919 + y * 104729) % 97) / 9700;
      if (!best || sc < best[0]) best = [sc, x, y, r];
    }
    if (!best) continue;
    // keep doodles apart from each other a bit
    occ.add([best[3][0] - 60, best[3][1] - 40, best[3][2] + 120, best[3][3] + 80], 'doodle');
    out += doodle(k, best[1], best[2], s);
  }
  return out;
}

function drawBack(city, D, P, FP, R, log) {
  const mbox = [PX, 0, W - PX, H]; const occ = new Occ();
  const L = layers(D, P, { tol: 0.5, paths: true, minArea: 300 });
  const vis = ll => { const [x, y] = P(ll); return x > PX + 10 && x < W - 10 && y > 10 && y < H - 10; };
  const dens = densityGrid(L, mbox, [...R.food, ...R.shops, ...R.sights].filter(s => vis(s.ll)).map(s => [...P(s.ll), 80]));
  // panels inside map area: card + scale
  const pos = placePanels([{ id: 'card', w: 256, h: 228 }, { id: 'scale', w: 150, h: 46 }], dens, mbox, occ, city.back.panels || {});
  const sightsB = R.sights.filter(s => s.back !== false && vis(s.ll));
  for (const s of sightsB) { const [x, y] = P(s.ll); occ.add([x - 4, y - 4, 8, 8], 'sightpt'); }
  // transport
  let tr = '';
  for (const t of R.transit.filter(t => vis(t.ll))) {
    const [x, y] = P(t.ll); occ.add([x - 12, y - 12, 24, 24]);
    const lab = pinLabel(occ, mbox, x, y, (t.label || t.name), { size: 10.5, weight: 700, fill: t.type === 'metro' ? '#9b2457' : t.type === 'boat' ? '#2f6f8f' : C.ink, gap: 14, haloW: 3.6 });
    tr += (ICON[t.type] || ICON.bus)(x, y, 1.4) + (t.n ? ICON.stand(x + 13, y - 12, 1.15, t.n) : '') + (lab || '');
  }
  // walking route under everything else that is placed later; start flag
  let routeSvg = '';
  if (R.route) { routeSvg = drawRoute(R.route, P, occ, mbox, { w: 3.6, times: true }); const [x, y] = P(R.route.legs[0].pts[0]); occ.add([x - 4, y - 24, 18, 26], 'start'); routeSvg += ICON.start(x, y, 1.2) + (pinLabel(occ, mbox, x + 6, y - 18, 'Start here', { size: 11, weight: 700, fill: C.red, gap: 10, haloW: 3.6 }) || ''); }
  // small named places, services with names, toilets
  for (const sp of (R.spots || []).filter(t => t.back !== false && vis(t.ll))) {
    const [x, y] = P(sp.ll); occ.add([x - 9, y - 9, 18, 18], 'spot');
    const nm = sp.backLabel || sp.label || sp.name;
    const lab = pinLabel(occ, mbox, x, y, nm, { size: 9.6, fill: sp.kind === 'park' ? '#3f6a22' : sp.kind === 'ghat' ? '#2f5f78' : '#5a3a2a', italic: sp.kind === 'park', gap: 12, haloW: 3.4 }) || pinLabel(occ, mbox, x, y, nm, { size: 8.6, gap: 11, haloW: 3.2, force: true });
    tr += ICON[sp.kind](x, y, 1.15) + (lab || '');
  }
  const tch = [];
  for (const ll of (R.toilets || []).filter(vis)) { const p = P(ll); if (tch.length >= 8 || tch.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 70)) continue; if (occ.hit([p[0] - 9, p[1] - 8, 18, 16])) continue; tch.push(p); occ.add([p[0] - 9, p[1] - 8, 18, 16]); tr += ICON.toilet(p[0], p[1], 1.15); }
  const wch = [];
  for (const ll of (R.water || []).filter(vis)) { const p = P(ll); if (wch.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 60)) continue; if (occ.hit([p[0] - 9, p[1] - 9, 18, 18])) continue; wch.push(p); occ.add([p[0] - 9, p[1] - 9, 18, 18]); tr += ICON.water(p[0], p[1], 1.1); }
  if (R.toilets && R.toilets.length) log.push(`  toilets on close-up: ${tch.length}`);
  for (const s of R.services.filter(t => vis(t.ll))) { const [x, y] = P(s.ll); occ.add([x - 10, y - 10, 20, 20]); const lab = city.see && s.label !== '' ? pinLabel(occ, mbox, x, y, s.label || s.name, { size: 9, gap: 11, haloW: 3.2 }) : ''; tr += ICON[s.type](x, y, 1.2) + (lab || ''); }
  const atmPts = R.autoATM.filter(a => vis(a.c)).map(a => P(a.c)); const ch = [];
  for (const p of atmPts) { if (ch.length >= 6) break; if (ch.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 120)) continue; if (occ.hit([p[0] - 11, p[1] - 8, 22, 16])) continue; ch.push(p); occ.add([p[0] - 11, p[1] - 8, 22, 16]); tr += ICON.atm(p[0], p[1], 1.2); }
  // numbered food + shop markers (exact position, nudged only if overlapping)
  const num = (n, x, y, col) => `<g><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="10.5" fill="${col}" stroke="#fff" stroke-width="1.6"/>${T(x, y + 4, n, { size: n > 9 ? 10 : 11.5, anchor: 'middle', weight: 700, fill: '#fff', font: SANS, halo: false })}</g>`;
  let marks = '';
  // try the exact spot, then rings further out (with a leader line); never leave two markers on top of each other
  const rings = [[0, 0], [12, 0], [-12, 0], [0, 12], [0, -12], [12, 12], [-12, -12], [12, -12], [-12, 12], [24, 0], [-24, 0], [0, 24], [0, -24]];
  for (const d of [24, 36, 48]) for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, v = [Math.round(d * Math.cos(a)), Math.round(d * Math.sin(a))]; if (!rings.some(q => q[0] === v[0] && q[1] === v[1])) rings.push(v); }
  const marked = [];
  const place = (ll, w, label) => {
    let [x, y] = P(ll); const [x0, y0] = [x, y]; let found = false;
    for (const [dx, dy] of rings) { const r = [x0 + dx - w / 2, y0 + dy - w / 2, w, w]; if (!occ.hit(r)) { x = x0 + dx; y = y0 + dy; found = true; break; } }
    if (!found) { // crowded: ignore labels, but still keep clear of other markers
      for (const [dx, dy] of rings) { if (marked.every(m => Math.hypot(m[0] - x0 - dx, m[1] - y0 - dy) >= 21)) { x = x0 + dx; y = y0 + dy; break; } }
      log.push(`  marker ${label}: crowded, may cover a label`);
    }
    if (Math.hypot(x - x0, y - y0) > 30) log.push(`  marker ${label}: moved ${Math.round(Math.hypot(x - x0, y - y0))}px from its spot (a panel or label is on it?)`);
    marked.push([x, y]); occ.add([x - w / 2, y - w / 2, w, w]); return [x, y, x0, y0];
  };
  const outside = [];
  const seeList = (city.see || []).map(e => { const hit = [...R.sights, ...(R.spots || []), ...R.transit].find(q => q.name === (e.ref || e.name)); return { ...e, ll: hit && hit.ll }; });
  let sn = 0;
  for (const e of seeList) { if (!e.ll || !vis(e.ll)) { e.n = null; continue; } e.n = ++sn; }
  const sq = (n, x, y) => `<g><rect x="${(x - 9).toFixed(1)}" y="${(y - 9).toFixed(1)}" width="18" height="18" rx="3" fill="${C.red}" stroke="#fff" stroke-width="1.5"/>${T(x, y + 4, n, { size: 11, anchor: 'middle', weight: 700, fill: '#fff', font: SANS, halo: false })}</g>`;
  for (const e of seeList.filter(e => e.n)) { const [x, y, x0, y0] = place(e.ll, 20, 'see ' + e.n); marks += (Math.hypot(x - x0, y - y0) > 1 ? `<path d="M${x0.toFixed(1)} ${y0.toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}" stroke="${C.red}" stroke-width="1.2"/>` : '') + sq(e.n, x, y); }
  R.seeList = seeList;
  for (const f of R.food) { if (!vis(f.ll)) { outside.push(`${f.n}`); continue; } const [x, y, x0, y0] = place(f.ll, 21, f.n); marks += (Math.hypot(x - x0, y - y0) > 1 ? `<path d="M${x0.toFixed(1)} ${y0.toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}" stroke="${C.food}" stroke-width="1.2"/><circle cx="${x0.toFixed(1)}" cy="${y0.toFixed(1)}" r="2" fill="${C.food}"/>` : '') + num(f.n, x, y, C.food); }
  for (const s of R.shops) { if (!vis(s.ll)) { outside.push(s.l); continue; } const [x, y, x0, y0] = place(s.ll, 20, s.l); marks += (Math.hypot(x - x0, y - y0) > 1 ? `<path d="M${x0.toFixed(1)} ${y0.toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}" stroke="${C.shop}" stroke-width="1.2"/><circle cx="${x0.toFixed(1)}" cy="${y0.toFixed(1)}" r="2" fill="${C.shop}"/>` : '') + `<g><rect x="${(x - 10).toFixed(1)}" y="${(y - 10).toFixed(1)}" width="20" height="20" rx="3" fill="${C.shop}" stroke="#fff" stroke-width="1.6"/>${T(x, y + 4.5, s.l, { size: 12, anchor: 'middle', weight: 700, fill: '#fff', font: SANS, halo: false })}</g>`; }
  if (outside.length) log.push(`  !! back: items outside close-up: ${outside.join(', ')}`);
  // sights
  let sightSvg = '';
  const dotsLater = [];
  for (const s of [...sightsB.filter(s => s.glyph !== 'dot' && !s.backDot), ...sightsB.filter(s => s.glyph === 'dot' || s.backDot)]) {
    const [x, y] = P(s.ll); const sc = (s.scale || 1.05) * 1.6; const gw = 54 * sc, gh = 42 * sc; const name = s.backLabel || s.label || s.name; const nw = tw(name, 14, { weight: 1 });
    let ok = false;
    if (s.glyph === 'dot' || s.backDot) { let lab = pinLabel(occ, mbox, x, y, name, { size: 12, weight: 700, fill: C.red, gap: 9, haloW: 4 }) || pinLabel(occ, mbox, x, y, name, { size: 10.5, weight: 700, fill: C.red, gap: 8, haloW: 4 }) || pinLabel(occ, mbox, x, y, name, { size: 12, weight: 700, fill: C.red, force: true, gap: 9, haloW: 4 }); sightSvg += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="${C.red}" stroke="#fff" stroke-width="1.2"/>` + (lab || ''); continue; }
    for (const [dx, dy] of [[0, -16], [0, 20], [40, -10], [-40, -10], [50, 30], [-50, 30], [0, -50], [0, 60], [70, -30], [-70, -30], [80, 40], [-80, 40], [90, 0], [-90, 0], [100, -40], [100, 50], [-100, 50], [0, -90]]) {
      const gx = x + dx, gy = y + dy;
      const r1 = [gx - gw / 2, gy - gh, gw, gh], r2 = [gx - nw / 2, gy + 4, nw, 20];
      const blocked = r => occ.r.some(q => !(q[4] === 'sightpt' && Math.abs(q[0] + 4 - x) < 0.01 && Math.abs(q[1] + 4 - y) < 0.01) && r[0] < q[0] + q[2] && r[0] + r[2] > q[0] && r[1] < q[1] + q[3] && r[1] + r[3] > q[1]);
      if (blocked(r1) || blocked(r2) || !inside(r1, mbox) || !inside(r2, mbox)) continue;
      occ.add(r1); occ.add(r2); occ.add([x - 5, y - 5, 10, 10]);
      sightSvg += `<path d="M${x.toFixed(1)} ${y.toFixed(1)}L${gx.toFixed(1)} ${(gy + 4).toFixed(1)}" stroke="${C.red}" stroke-width="1.4" stroke-dasharray="3 3"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="${C.red}"/>` + glyph(s.glyph, gx, gy, sc) + T(gx, gy + 20, name, { size: 14, weight: 700, anchor: 'middle', fill: C.red, haloW: 4.5 });
      ok = true; break;
    }
    if (!ok) { occ.add([x - 5, y - 5, 10, 10]); const lab = pinLabel(occ, mbox, x, y, name, { size: 12, weight: 700, fill: C.red, force: true, haloW: 4 }); sightSvg += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="${C.red}"/>` + (lab || ''); }
  }
  // area labels on back
  let areaSvg = '';
  for (const a of city.back.areas || []) { const [x, y] = P(a.at); const size = a.size || 13; const w = tw(a.t, size, { upper: 1, ls: 2 }); const r = [x - w / 2, y - size, w, size + 4]; if (occ.hit(r) || !inside(r, mbox)) { log.push(`  back area ${a.t} blocked`); continue; } occ.add(r); areaSvg += `<g${a.rot ? ` transform="rotate(${a.rot} ${x.toFixed(1)} ${y.toFixed(1)})"` : ''}>${T(x, y, a.t, { size, weight: 700, anchor: 'middle', fill: a.fill || '#8a6a3a', ls: 2, haloW: 4 })}</g>`; }
  let waterSvg = '';
  for (const wl of city.back.waterLabels || []) { const [x, y] = P(wl.at); const r = [x - 60, y - 14, 120, 18]; if (occ.hit(r)) continue; occ.add(r); waterSvg += `<g${wl.rot ? ` transform="rotate(${wl.rot} ${x.toFixed(1)} ${y.toFixed(1)})"` : ''}>${T(x, y, wl.t, { size: wl.size || 16, italic: true, fill: C.waterInk, anchor: 'middle', ls: 4, halo: false })}</g>`; }
  // arrows for nearby things beyond the close-up
  let arrows = '';
  for (const a of city.back.off || []) {
    const s = edgeArrow(mbox, city.back.c, P, a.at, [a.name + (a.km === false ? '' : ' ' + kmText(hav(city.back.c, a.at)))], occ); arrows += s; if (!s) log.push(`  back arrow ${a.name}: no room`);
  }
  const st = streetLabels(occ, mbox, L.names, P, { want: city.back.streets, skip: city.back.skipStreets, size: 12, haloW: 4, prefix: 'b', max: city.back.maxStreets || 16 });
  const dood = placeDoodles(city.back.doodles || [], occ, dens, mbox, 1.8, L);
  const [cx, cy] = pos.card, [sx, sy] = pos.scale;
  const sc = niceScale(P.mpp, 110);
  const scale = `<g transform="translate(${sx + 20} ${sy + 24})"><rect width="${sc.px.toFixed(1)}" height="5" fill="${C.ink}"/>${T(0, 18, '0', { size: 9, anchor: 'middle' })}${T(sc.px, 18, sc.label, { size: 9, anchor: 'middle' })}${T(sc.px / 2, -6, sc.walk.replace('about ', '~').replace(' on foot', ' walk'), { size: 9, italic: true, anchor: 'middle' })}</g>`;
  const card = `<g transform="translate(${cx} ${cy})"><rect width="256" height="228" rx="6" fill="#fffaf0" stroke="${C.red}" stroke-width="2"/>
    ${T(14, 26, "Where I'm staying", { size: 15, weight: 700, fill: C.red, halo: false })}${T(14, 42, 'Fill in on day one. Show it to a driver or shopkeeper.', { size: 8.6, italic: true, fill: '#6d5c4d', halo: false })}
    ${['Name', 'Address', '', 'Near (landmark)', 'Phone'].map((l, i) => `${T(14, 74 + i * 27, l, { size: 10.5, weight: 700, halo: false })}<path d="M${l ? 14 + l.length * 6.4 + 8 : 14} ${76 + i * 27}H242" stroke="#b7ae9c" stroke-dasharray="1 3"/>`).join('')}
    ${T(14, 212, 'Keep this side outward when you fold the map.', { size: 8.6, italic: true, fill: '#6d5c4d', halo: false })}</g>`;

  // ---- left panel ----
  const leaf = (veg, x, yy) => `<rect x="${x - 5}" y="${yy - 9}" width="10" height="10" fill="none" stroke="${veg ? '#2e8b3a' : '#a5372b'}" stroke-width="1.2"/><circle cx="${x}" cy="${yy - 4}" r="2.6" fill="${veg ? '#2e8b3a' : '#a5372b'}"/>`;
  const sun = (x, yy) => `<circle cx="${x}" cy="${yy - 4}" r="3" fill="#e0a11b"/>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M${(x + Math.cos(a * Math.PI / 180) * 4.4).toFixed(2)} ${(yy - 4 + Math.sin(a * Math.PI / 180) * 4.4).toFixed(2)}l${(Math.cos(a * Math.PI / 180) * 1.8).toFixed(2)} ${(Math.sin(a * Math.PI / 180) * 1.8).toFixed(2)}" stroke="#e0a11b" stroke-width="1"/>`).join('')}`;
  const moon = (x, yy) => `<circle cx="${x}" cy="${yy - 4}" r="5" fill="#3c4f7a"/><circle cx="${x + 2.6}" cy="${yy - 5.6}" r="4.2" fill="${C.paper2}"/>`;
  const lp = (y, t, sub) => `${T(24, y, t, { size: 17, weight: 700, fill: C.red, halo: false })}${sub ? T(446, y, sub, { size: 9, italic: true, fill: '#6d5c4d', anchor: 'end', halo: false }) : ''}<path d="M24 ${y + 7}H446" stroke="${C.red}" stroke-width=".8"/>`;
  const food = R.food, shops = R.shops;
  const rowH = food.length > 13 ? 25.5 : 27;
  const foodRows = food.map((f, i) => { const yy = 126 + i * rowH; return `${num(f.n, 34, yy - 4, C.food)}${T(52, yy - 3, f.name, { size: 11.5, weight: 700, halo: false })}${T(52, yy + 9, f.note, { size: 9.2, italic: true, fill: '#5e4d40', halo: false })}${T(372, yy, f.price, { size: 11, anchor: 'middle', halo: false, fill: '#8a4b12', weight: 700 })}${f.when.includes('d') ? sun(398, yy) : ''}${f.when.includes('n') ? moon(f.when.includes('d') ? 410 : 400, yy) : ''}${f.veg === true || f.veg === false ? leaf(f.veg, 434, yy) : ''}`; }).join('');
  let y = 126 + food.length * rowH + 14;
  const shopY = y;
  const shopRows = shops.map((s, i) => { const xx = 24 + (i % 2) * 214, yy = y + 30 + Math.floor(i / 2) * 28; return `<rect x="${xx}" y="${yy - 13}" width="18" height="18" rx="3" fill="${C.shop}"/>${T(xx + 9, yy + 1, s.l, { size: 11, anchor: 'middle', weight: 700, fill: '#fff', font: SANS, halo: false })}${T(xx + 24, yy - 2, s.name, { size: 11, weight: 700, halo: false })}${T(xx + 24, yy + 9, s.note, { size: 8.8, italic: true, fill: '#5e4d40', halo: false })}`; }).join('');
  if (shops.length) y = shopY + 30 + Math.ceil(shops.length / 2) * 28 + 4;
  for (const t of city.tips.slice(0, 5)) if (tw(t, 10.4) > 440) log.push(`  !! tip too long for the panel: "${t}"`);
  for (const t of (city.good || []).slice(0, 3)) if (tw(t, 9.4) > 420) log.push(`  !! good-to-know line too long: "${t}"`);
  for (const f of R.food) { if (tw(f.note, 9.2) > 300) log.push(`  !! food note too long: "${f.note}"`); if (tw(f.name, 11.5, { weight: 700 }) > 300) log.push(`  !! food name too long: "${f.name}"`); }
  const tips = city.tips.slice(0, 5); const phY = y;
  const tipRows = tips.map((t, i) => { const yy = y + 30 + i * 18; return `<circle cx="28" cy="${yy - 4}" r="2.4" fill="${C.red}"/>${T(38, yy, t, { size: 10.4, halo: false })}`; }).join('');
  y = phY + 30 + tips.length * 18 + 2;
  const good = (city.good || []).slice(0, 3);
  const goodY = y;
  y = goodY + 34 + good.length * 14;
  const keyLeg = `<g transform="translate(22 ${y})"><rect width="426" height="44" rx="4" fill="${C.paper}" fill-opacity=".96" stroke="${C.ink}"/>
    ${num(1, 18, 22, C.food)}${T(32, 26, 'Eat', { size: 10, halo: false })}<rect x="62" y="12" width="20" height="20" rx="3" fill="${C.shop}"/>${T(72, 26.5, 'A', { size: 12, anchor: 'middle', weight: 700, fill: '#fff', font: SANS, halo: false })}${T(88, 26, 'Shop', { size: 10, halo: false })}
    ${leaf(1, 132, 27)}${T(142, 26, 'Veg', { size: 10, halo: false })}${leaf(0, 178, 27)}${T(188, 26, 'Non-veg', { size: 10, halo: false })}${sun(242, 27)}${T(252, 26, 'Day', { size: 10, halo: false })}${moon(282, 27)}${T(292, 26, 'Night', { size: 10, halo: false })}
    ${ICON.atm(352, 22)}${T(364, 26, 'ATM', { size: 10, halo: false })}</g>`;
  if (y + 44 > H - 70) log.push(`!! back panel overflows (${(y + 44).toFixed(0)} > ${H - 70}): shorten lists`);
  // v2 left panel (Bangkok-hostel-map density): eat in two columns, a numbered "See" list with tickets and hours,
  // shops, tips, a full key, help. Used when the city file has `see`.
  function panelV2() {
    const ex = [];
    let y = 96;
    const eat = food.map((f, i) => { const col = i < Math.ceil(food.length / 2) ? 0 : 1, row = col ? i - Math.ceil(food.length / 2) : i; const xx = 24 + col * 214, yy = y + 28 + row * 20; const nm = f.short || f.name; if (tw(nm, 10.4, { weight: 1 }) > 112) log.push(`  !! eat name too long for two columns: "${nm}" (add short)`);
      return `${num(f.n, xx + 10, yy - 4, C.food)}${T(xx + 24, yy, nm, { size: 10.4, weight: 700, halo: false })}${T(xx + 156, yy, f.price, { size: 9.6, anchor: 'middle', halo: false, fill: '#8a4b12', weight: 700 })}${f.when.includes('d') ? sun(xx + 175, yy) : ''}${f.when.includes('n') ? moon(f.when.includes('d') ? xx + 186 : xx + 177, yy) : ''}${f.veg === true || f.veg === false ? leaf(f.veg, xx + 203, yy) : ''}`; }).join('');
    ex.push(lp(y, 'Eat & drink', city.priceKey) + eat);
    y += 28 + Math.ceil(food.length / 2) * 20 + 10;
    const see = R.seeList || [];
    ex.push(lp(y, city.seeTitle || 'See', city.seeSub || 'tickets per adult; checked online'));
    see.forEach((e, i) => { const yy = y + 28 + i * 18.5; ex.push((e.n ? sq(e.n, 34, yy - 4) : `<rect x="25" y="${yy - 13}" width="18" height="18" rx="3" fill="none" stroke="${C.red}" stroke-width="1.2"/>${T(34, yy + 0.5, '›', { size: 12, anchor: 'middle', fill: C.red, halo: false, weight: 700 })}`) + T(52, yy, e.name, { size: 10.6, weight: 700, halo: false }) + T(52 + tw(e.name, 10.6, { weight: 1 }) + 8, yy, [e.price, e.hours, e.n ? '' : 'on the front'].filter(Boolean).join('  ·  '), { size: 9.4, italic: true, fill: '#5e4d40', halo: false })); if (tw(e.name, 10.6, { weight: 1 }) + 8 + tw([e.price, e.hours].filter(Boolean).join('  ·  '), 9.4) > 392) log.push(`  !! see line too long: ${e.name}`); });
    y += 28 + see.length * 18.5 + 4;
    if (R.route) { const mins = Math.round(R.route.km * 1000 / 75); const t1 = `${R.route.title}:`, t2 = `${R.route.km.toFixed(1)} km, about ${mins} min of walking`; ex.push(`<path d="M26 ${y + 2}H46" stroke="${C.red}" stroke-width="3.6" stroke-dasharray=".4 8" stroke-linecap="round"/>${T(52, y + 6, t1, { size: 10.6, weight: 700, fill: C.red, halo: false })}${T(52 + tw(t1, 10.6, { weight: 1 }) + 6, y + 6, t2, { size: 9.6, italic: true, halo: false })}${T(52, y + 21, R.route.note || '', { size: 9.4, italic: true, fill: '#5e4d40', halo: false })}`); y += 30; }
    y += 8;
    if (shops.length) { ex.push(lp(y, city.shopTitle || 'Shop', city.shopSub || 'bargain with a smile; start at half')); shops.forEach((s, i) => { const xx = 24 + (i % 2) * 214, yy = y + 30 + Math.floor(i / 2) * 28; ex.push(`<rect x="${xx}" y="${yy - 13}" width="18" height="18" rx="3" fill="${C.shop}"/>${T(xx + 9, yy + 1, s.l, { size: 11, anchor: 'middle', weight: 700, fill: '#fff', font: SANS, halo: false })}${T(xx + 24, yy - 2, s.name, { size: 10.6, weight: 700, halo: false })}${T(xx + 24, yy + 10, s.note, { size: 8.8, italic: true, fill: '#5e4d40', halo: false })}`); }); y += 30 + Math.ceil(shops.length / 2) * 28 + 6; }
    const tips = city.tips.slice(0, 4);
    if (tips.length) ex.push(lp(y, city.tipsTitle || 'Tips', '')); tips.forEach((t, i) => { const yy = y + 28 + i * 17; ex.push(`<circle cx="28" cy="${yy - 4}" r="2.4" fill="${C.red}"/>${T(38, yy, t, { size: 10, halo: false })}`); });
    if (tips.length) y += 28 + tips.length * 17 + 4;
    const watch = city.watch || [];
    if (watch.length) { ex.push(`<rect x="22" y="${y - 2}" width="426" height="${28 + watch.length * 15}" rx="4" fill="#fff6ef" stroke="#c0392b" stroke-width="1"/>${T(34, y + 17, city.watchTitle || 'Watch out', { size: 13.5, weight: 700, fill: '#c0392b', halo: false })}` + watch.map((t, i) => `<circle cx="38" cy="${y + 32 + i * 15}" r="2.2" fill="#c0392b"/>${T(46, y + 36 + i * 15, t, { size: 9.6, halo: false })}`).join('')); y += 28 + watch.length * 15 + 16; for (const t of watch) if (tw(t, 9.6) > 396) log.push(`  !! watch line too long: ${t}`); }
    const good = (city.good || []).slice(0, 4);
    if (good.length) { ex.push(lp(y + 4, 'Good to know', '') + good.map((t, i) => T(24, y + 30 + i * 15, t, { size: 9.6, halo: false })).join('')); y += 30 + good.length * 15 + 6; }
    const keys = [['food', 'Eat', 1], ['see', 'See'], ['shop', 'Shop'], ['veg', 'Veg'], ['nonveg', 'Non-veg'], ['day', 'Day'], ['night', 'Night'], ['atm', 'ATM'], ['pharmacy', 'Pharmacy'], ['toilet', 'Toilet'], ['police', 'Police'], ...[...new Set(R.transit.map(t => t.type))].map(k => [k, { metro: 'Metro', bus: 'Bus stand', rail: 'Railway', boat: 'Boats', ropeway: 'Ropeway' }[k]]), ['stand', 'Stop in the fares table'], ...[...new Set((R.spots || []).map(s => s.kind))].filter(k => !['toilet', 'water'].includes(k)).map(k => [k, SPOT_NAME[k]])];
    const kd = (k, x, yy) => k === 'food' ? num(1, x, yy, C.food) : k === 'see' ? sq(1, x, yy) : k === 'shop' ? `<rect x="${x - 9}" y="${yy - 9}" width="18" height="18" rx="3" fill="${C.shop}"/>${T(x, yy + 4, 'A', { size: 11, anchor: 'middle', weight: 700, fill: '#fff', font: SANS, halo: false })}` : k === 'veg' ? leaf(1, x, yy + 5) : k === 'nonveg' ? leaf(0, x, yy + 5) : k === 'day' ? sun(x, yy + 4) : k === 'night' ? moon(x, yy + 4) : k === 'stand' ? ICON.stand(x, yy, 1, 1) : ICON[k](x, yy, 1);
    let kx = 0, ky = 0; const kitems = [];
    for (const [k, t] of keys) { const w = 26 + tw(t, 9.6); if (kx + w > 404) { kx = 0; ky += 20; } kitems.push(`${kd(k, 34 + kx, y + 20 + ky)}${T(46 + kx, y + 24 + ky, t, { size: 9.6, halo: false })}`); kx += w + 8; }
    const kh = ky + 36;
    ex.push(`<rect x="22" y="${y}" width="426" height="${kh}" rx="4" fill="${C.paper}" fill-opacity=".96" stroke="${C.ink}"/>${kitems.join('')}`);
    y += kh + 10;
    if (y > H - 70) log.push(`!! back panel overflows (${y.toFixed(0)} > ${H - 70}): shorten lists`);
    return `<rect width="${PX}" height="${H}" fill="${C.paper2}"/><path d="M${PX} 0V${H}" stroke="${C.red}" stroke-width="2"/>
    ${T(24, 40, city.back.title, { size: city.back.title.length > 22 ? 23 : 27, weight: 700, fill: C.red, halo: false })}${T(24, 60, city.back.sub, { size: 10.5, italic: true, halo: false })}
    ${ex.join('')}
    <g transform="translate(24 ${H - 64})"><rect width="422" height="52" rx="4" fill="#fff6ef" stroke="#c0392b" stroke-width="1.2"/>${T(12, 22, 'Help', { size: 14, weight: 700, fill: '#c0392b', halo: false })}${T(62, 22, city.help, { size: 10.5, weight: 700, halo: false })}${T(12, 40, city.helpNote || '', { size: 9.5, italic: true, halo: false })}</g>`;
  }
  const panel = `<rect width="${PX}" height="${H}" fill="${C.paper2}"/><path d="M${PX} 0V${H}" stroke="${C.red}" stroke-width="2"/>
    ${T(24, 40, city.back.title, { size: city.back.title.length > 22 ? 23 : 27, weight: 700, fill: C.red, halo: false })}${T(24, 60, city.back.sub, { size: 10.5, italic: true, halo: false })}
    ${lp(96, 'Eat & drink', city.priceKey)}${foodRows}
    ${shops.length ? lp(shopY + 6, city.shopTitle || 'Shop', city.shopSub || 'bargain with a smile; start at half') + shopRows : ''}
    ${lp(phY + 6, city.tipsTitle || 'Tips', '')}${tipRows}
    ${good.length ? lp(goodY + 10, 'Good to know', '') + good.map((t, i) => T(24, goodY + 34 + i * 14, t, { size: 9.6, halo: false })).join('') : ''}
    ${keyLeg}
    <g transform="translate(24 ${H - 64})"><rect width="422" height="52" rx="4" fill="#fff6ef" stroke="#c0392b" stroke-width="1.2"/>${T(12, 22, 'Help', { size: 14, weight: 700, fill: '#c0392b', halo: false })}${T(62, 22, city.help, { size: 10.5, weight: 700, halo: false })}${T(12, 40, city.helpNote || '', { size: 9.5, italic: true, halo: false })}</g>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" font-family="${SERIF}">
  <defs>${st.defs}<clipPath id="bclip"><rect x="${PX}" width="${W - PX}" height="${H}"/></clipPath>
  <pattern id="hatchb" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="12" fill="${C.pink}"/><path d="M0 0V12" stroke="#ecc5bc" stroke-width="2"/></pattern></defs>
  <rect width="${W}" height="${H}" fill="${C.paper}"/>
  <g clip-path="url(#bclip)">
    ${(city.back.tint || city.front.tint || []).map(t => `<path d="${pathD(t.poly.map(P), true)}" fill="url(#hatchb)" opacity="${t.op || .6}"/>`).join('')}
    ${baseSVG(L, 2.4)}
    ${waterSvg}${st.out}${areaSvg}${dood}${routeSvg}${sightSvg}${tr}${marks}${arrows}${scale}${card}
  </g>
  ${city.see ? panelV2() : panel}
  ${T(W - 8, 12, `${city.status || 'Draft for checking'} · Map data © OpenStreetMap contributors, Overture Maps`, { size: 8.5, italic: true, anchor: 'end', fill: '#6d5c4d' })}
</svg>`;
}

// CLI
if (process.argv[1] && process.argv[1].endsWith('mapgen.mjs')) {
  const id = process.argv[2];
  const city = (await import(path.join(HERE, 'cities', id + '.mjs'))).default;
  const D = loadData(id);
  const out = process.argv[3] || path.join(HERE, 'out', id);
  const r = build(city, D, out);
  console.log(r.log.join('\n'));
  console.log('wrote', out, r.front.length, r.back.length);
}
