/* Kam BI 1.1: the in-app guide, the "What's new" sheet and press-and-hold on charts.
   Everything here runs on the device. Nothing is sent anywhere. */
(function () {
'use strict';
const $ = s => document.querySelector(s);
const LSG = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
const LSS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
const E = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const VERSION = '1.1';

/* ------------------------------------------------------------------ icons */
const IC = {
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  rocket: '<path d="M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2"/><path d="M9 15l-3-3c1.5-4 5-8 12-9-1 7-5 10.5-9 12z"/><circle cx="14.5" cy="9.5" r="1.6"/>',
  db: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/>',
  wand: '<path d="M4 20L16 8M14 4v3M19 9h3M18 4l-2 2M20 14l-2-2"/>',
  link: '<rect x="3" y="4" width="7" height="6" rx="1.5"/><rect x="14" y="14" width="7" height="6" rx="1.5"/><path d="M6.5 10v4a3 3 0 0 0 3 3H14"/>',
  layout: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M9 9v12"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  filter: '<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
  brush: '<path d="M14 4l6 6-8 8H6v-6z"/><path d="M3 21c2 0 3-1 3-3"/>',
  fx: '<path d="M10 4c-2 0-3 1-3 3v13M4 10h7"/><path d="M14 11l6 8M20 11l-6 8"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  col: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M12 3v18M4 9h16"/>',
  slider: '<path d="M4 12h16"/><circle cx="9" cy="12" r="3"/><path d="M4 6h16M4 18h16" stroke-opacity=".35"/>',
  trend: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8M8 13h5"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M9 3v8l2.5-1.5L14 11V3"/>',
  share: '<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',
  ear: '<path d="M7 10a5 5 0 0 1 10 0c0 3-3 4-3 7a3 3 0 0 1-5 2"/><path d="M10 10a2 2 0 0 1 4 0"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 18h4"/>',
  keys: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h0M10 10h0M14 10h0M18 10h0M7 14h10"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5h0"/>',
  abc: '<path d="M4 18l4-12 4 12M5.5 14h5M14 6h4a2.5 2.5 0 0 1 0 5h-4zM14 11h4.5a3 3 0 0 1 0 6H14z"/>',
  sparkle: '<path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  pages: '<rect x="7" y="3" width="13" height="16" rx="2"/><path d="M4 7v12a2 2 0 0 0 2 2h10"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  next: '<path d="M9 5l7 7-7 7"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  play: '<path d="M8 5l11 7-11 7z"/>'
};
const ic = (k, cls) => `<svg class="${cls || 'gi'}" viewBox="0 0 24 24" aria-hidden="true">${IC[k] || IC.star}</svg>`;

/* ------------------------------------------------------------------ illustrations */
const P = ['#7B61FF', '#00B8A9', '#FF5C8A', '#FFB020', '#2D9CDB', '#B24BF3', '#20BF6B'];
const grad = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const bars = (x, y, w, h, vals, col) => vals.map((v, i) => { const bw = w / vals.length * .62, bx = x + i * (w / vals.length) + (w / vals.length - bw) / 2, bh = v * h; return `<rect x="${bx.toFixed(1)}" y="${(y + h - bh).toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="2" fill="${Array.isArray(col) ? col[i % col.length] : col}"/>`; }).join('');
const line = (x, y, w, h, vals, col, sw, dash) => `<path d="${vals.map((v, i) => `${i ? 'L' : 'M'}${(x + i * w / (vals.length - 1)).toFixed(1)},${(y + h - v * h).toFixed(1)}`).join('')}" fill="none" stroke="${col}" stroke-width="${sw || 2.5}" stroke-linecap="round" stroke-linejoin="round"${dash ? ' stroke-dasharray="5 4"' : ''}/>`;
const card = (x, y, w, h, r) => `<rect class="gk" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r || 10}"/>`;
const ILL = {
  home: () => `<defs>${grad('ih1', '#7B61FF', '#FF5C8A')}</defs>
    <rect x="96" y="8" width="128" height="200" rx="22" class="gk" stroke-width="2"/>
    <rect x="106" y="34" width="108" height="58" rx="12" fill="url(#ih1)"/>
    <text x="114" y="52" fill="#fff" font-size="8" font-weight="700" opacity=".85">Total sales</text>
    <text x="114" y="70" fill="#fff" font-size="15" font-weight="800">£7.9m</text>
    ${line(114, 72, 92, 14, [.2, .5, .3, .6, .4, .7, .55, .9], '#fff', 2)}
    ${[0, 1, 2, 3].map(i => `<rect x="${108 + i * 27}" y="100" width="20" height="20" rx="6" fill="${P[[0, 1, 2, 3][i]]}"/>`).join('')}
    ${card(106, 128, 51, 36, 8)}${card(163, 128, 51, 36, 8)}
    <text x="111" y="141" font-size="6.5" class="gm">Profit</text><text x="111" y="153" font-size="10" font-weight="800" class="gt">£3.2m</text>
    <text x="168" y="141" font-size="6.5" class="gm">Orders</text><text x="168" y="153" font-size="10" font-weight="800" class="gt">20k</text>
    <rect x="111" y="157" width="40" height="3" rx="1.5" fill="#20BF6B"/><rect x="168" y="157" width="28" height="3" rx="1.5" fill="#FFB020"/>
    ${card(106, 170, 108, 26, 8)}<rect x="112" y="177" width="12" height="12" rx="4" fill="#E9FBF5"/><path d="M114.5 186l3-3 2 2 3-4" fill="none" stroke="#14B88A" stroke-width="1.5"/><rect x="130" y="178" width="60" height="4" rx="2" class="gl"/><rect x="130" y="185" width="44" height="3" rx="1.5" class="gl"/>
    <circle cx="56" cy="60" r="26" fill="#7B61FF" opacity=".12"/><circle cx="270" cy="150" r="34" fill="#FF5C8A" opacity=".12"/><circle cx="262" cy="46" r="14" fill="#00B8A9" opacity=".16"/>`,
  data: () => `<defs>${grad('id1', '#00B8A9', '#2D9CDB')}</defs>
    ${[['CSV', '#20BF6B', 18], ['XLSX', '#00B8A9', 70], ['JSON', '#FFB020', 122]].map(([t, c, y]) => `<g transform="translate(26 ${y})"><path d="M0 4a4 4 0 0 1 4-4h24l10 10v32a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4z" class="gk"/><path d="M28 0v10h10" fill="none" class="gs"/><rect x="-4" y="22" width="34" height="13" rx="4" fill="${c}"/><text x="13" y="31.5" text-anchor="middle" fill="#fff" font-size="7.5" font-weight="800">${t}</text></g>`).join('')}
    <path d="M78 52 C120 52 112 100 150 100 M78 104 H150 M78 156 C120 156 112 108 150 108" fill="none" stroke="url(#id1)" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 7"/>
    ${card(156, 40, 140, 130, 12)}<rect x="156" y="40" width="140" height="24" rx="12" fill="url(#id1)"/><rect x="156" y="52" width="140" height="12" fill="url(#id1)"/>
    <text x="168" y="56" fill="#fff" font-size="8.5" font-weight="800">Sales · 27,955 rows</text>
    ${[0, 1, 2, 3, 4].map(r => `<rect x="166" y="${74 + r * 19}" width="38" height="6" rx="3" class="gl"/><rect x="212" y="${74 + r * 19}" width="30" height="6" rx="3" class="gl"/><rect x="250" y="${74 + r * 19}" width="${18 + (r * 7) % 20}" height="6" rx="3" fill="${P[r]}" opacity=".75"/>`).join('')}`,
  clean: () => `${card(18, 36, 112, 132, 12)}${card(190, 36, 112, 132, 12)}
    ${[0, 1, 2, 3, 4, 5].map(r => `<rect x="28" y="${50 + r * 19}" width="${[40, 30, 52, 22, 44, 36][r]}" height="7" rx="3.5" fill="${r === 2 || r === 4 ? '#FF5C8A' : 'var(--line)'}" opacity="${r === 2 || r === 4 ? .55 : 1}"/><rect x="${78 + (r % 2) * 6}" y="${50 + r * 19}" width="30" height="7" rx="3.5" class="gl"/>`).join('')}
    ${[0, 1, 2, 3, 4, 5].map(r => `<rect x="200" y="${50 + r * 19}" width="44" height="7" rx="3.5" class="gl"/><rect x="252" y="${50 + r * 19}" width="38" height="7" rx="3.5" fill="#00B8A9" opacity=".55"/>`).join('')}
    <circle cx="160" cy="102" r="20" fill="#7B61FF"/><path d="M151 102h16M161 95l7 7-7 7" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <g font-size="7.5" font-weight="700"><rect x="120" y="138" width="80" height="16" rx="8" fill="#FFF3D6"/><text x="160" y="149" text-anchor="middle" fill="#9A6700">3 steps applied</text></g>`,
  model: () => `${[['Products', 22, 24, '#7B61FF'], ['Sales', 112, 64, '#FF5C8A'], ['Stores', 202, 24, '#00B8A9']].map(([t, x, y, c]) => `<g>${card(x, y, 96, 98, 12)}<rect x="${x}" y="${y}" width="96" height="22" rx="12" fill="${c}"/><rect x="${x}" y="${y + 11}" width="96" height="11" fill="${c}"/><text x="${x + 10}" y="${y + 15}" fill="#fff" font-size="8.5" font-weight="800">${t}</text>${[0, 1, 2, 3].map(r => `<rect x="${x + 10}" y="${y + 32 + r * 15}" width="${[46, 60, 38, 52][r]}" height="6" rx="3" class="${r ? 'gl' : ''}" ${r ? '' : `fill="${c}" opacity=".5"`}/>`).join('')}</g>`).join('')}
    <path d="M70 122 C70 150 100 150 112 140" fill="none" stroke="#7B61FF" stroke-width="2.5"/><path d="M250 122 C250 150 222 150 208 140" fill="none" stroke="#00B8A9" stroke-width="2.5"/>
    <g font-size="10" font-weight="800"><circle cx="70" cy="126" r="8" fill="#7B61FF"/><text x="70" y="129.5" text-anchor="middle" fill="#fff">1</text><circle cx="112" cy="140" r="8" fill="#FF5C8A"/><text x="112" y="144" text-anchor="middle" fill="#fff">∗</text><circle cx="250" cy="126" r="8" fill="#00B8A9"/><text x="250" y="129.5" text-anchor="middle" fill="#fff">1</text><circle cx="208" cy="140" r="8" fill="#FF5C8A"/><text x="208" y="144" text-anchor="middle" fill="#fff">∗</text></g>`,
  build: () => `<defs>${grad('ib1', '#7B61FF', '#B24BF3')}</defs>${card(14, 12, 292, 176, 14)}
    ${[0, 1, 2].map(i => `${card(26 + i * 92, 24, 84, 40, 9)}<circle cx="${36 + i * 92}" cy="35" r="3" fill="${P[i]}"/><rect x="${43 + i * 92}" y="32" width="34" height="5" rx="2.5" class="gl"/><text x="${34 + i * 92}" y="56" font-size="12" font-weight="800" class="gt">${['£7.9m', '41%', '20k'][i]}</text>`).join('')}
    ${card(26, 74, 152, 102, 9)}${bars(36, 92, 132, 74, [.5, .8, .6, .95, .7, .85, .55], 'url(#ib1)')}
    ${card(186, 74, 108, 102, 9)}<circle cx="240" cy="125" r="32" fill="none" stroke="#00B8A9" stroke-width="13" stroke-dasharray="90 201"/><circle cx="240" cy="125" r="32" fill="none" stroke="#FF5C8A" stroke-width="13" stroke-dasharray="60 201" stroke-dashoffset="-90"/><circle cx="240" cy="125" r="32" fill="none" stroke="#FFB020" stroke-width="13" stroke-dasharray="51 201" stroke-dashoffset="-150"/>`,
  visuals: () => { const t = []; const k = [
      `${bars(0, 0, 44, 34, [.5, .8, .4, .95], P[0])}`, `${line(2, 0, 40, 34, [.2, .6, .4, .9, .7], P[2], 3)}`,
      `<circle cx="22" cy="17" r="14" fill="none" stroke="${P[1]}" stroke-width="8" stroke-dasharray="50 88"/><circle cx="22" cy="17" r="14" fill="none" stroke="${P[3]}" stroke-width="8" stroke-dasharray="38 88" stroke-dashoffset="-50"/>`,
      `<rect x="2" y="2" width="22" height="30" rx="3" fill="${P[4]}"/><rect x="26" y="2" width="16" height="14" rx="3" fill="${P[5]}"/><rect x="26" y="18" width="16" height="14" rx="3" fill="${P[6]}"/>`,
      `<path d="M4 30a18 18 0 0 1 36 0" fill="none" stroke="var(--line)" stroke-width="7" stroke-linecap="round"/><path d="M4 30a18 18 0 0 1 26-16" fill="none" stroke="${P[0]}" stroke-width="7" stroke-linecap="round"/>`,
      `${[[8, 24], [16, 12], [24, 20], [32, 6], [38, 16], [12, 28]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${3 + i % 3}" fill="${P[i % 5]}" opacity=".8"/>`).join('')}`,
      `<path d="M2 4h40l-8 10H10z" fill="${P[0]}"/><path d="M10 16h24l-6 8H16z" fill="${P[5]}"/><path d="M16 26h12l-3 6h-6z" fill="${P[2]}"/>`,
      `${[0, 1, 2, 3].map(r => `<rect x="2" y="${2 + r * 8}" width="40" height="6" rx="2" fill="${r ? 'var(--line)' : P[4]}"/>`).join('')}`,
      `<rect x="2" y="2" width="12" height="30" rx="3" fill="${P[0]}"/><rect x="16" y="10" width="12" height="22" rx="3" fill="${P[2]}" opacity=".85"/><rect x="30" y="6" width="12" height="18" rx="3" fill="${P[1]}"/>`,
      `<circle cx="8" cy="17" r="5" fill="${P[0]}"/><path d="M13 17h8M21 17l6-9M21 17l6 9" stroke="var(--mute)" fill="none"/><circle cx="31" cy="8" r="4" fill="${P[1]}"/><circle cx="31" cy="26" r="4" fill="${P[2]}"/>`,
      `<path d="M4 10c6-6 12 4 18-2s12 6 18 2v18H4z" fill="${P[4]}" opacity=".7"/><circle cx="16" cy="18" r="3" fill="#fff"/><circle cx="30" cy="14" r="4" fill="#fff"/>`,
      `<rect x="2" y="6" width="40" height="22" rx="11" fill="${P[5]}"/><text x="22" y="20.5" text-anchor="middle" fill="#fff" font-size="9" font-weight="800">Go</text>`];
    k.forEach((s, i) => { const x = 22 + (i % 4) * 72, y = 16 + Math.floor(i / 4) * 56; t.push(`${card(x, y, 60, 48, 10)}<g transform="translate(${x + 8} ${y + 7})">${s}</g>`); }); return t.join(''); },
  filter: () => `${card(16, 20, 196, 150, 12)}${bars(30, 44, 168, 112, [.55, .9, .45, .7, .6, .8], ['var(--line)', '#7B61FF', 'var(--line)', 'var(--line)', 'var(--line)', 'var(--line)'])}
    <path d="M86 38 l0 -14" stroke="#7B61FF" stroke-width="2"/><circle cx="86" cy="22" r="7" fill="#7B61FF"/><path d="M83 22l2 2 4-4" fill="none" stroke="#fff" stroke-width="1.8"/>
    ${card(222, 20, 84, 150, 12)}<text x="232" y="38" font-size="8" font-weight="800" class="gt">Region</text>
    ${['North', 'South', 'East', 'West', 'Wales'].map((t, i) => `<rect x="232" y="${48 + i * 22}" width="64" height="16" rx="8" fill="${i === 1 ? '#7B61FF' : 'var(--hover)'}"/><text x="242" y="${59 + i * 22}" font-size="7.5" font-weight="700" fill="${i === 1 ? '#fff' : 'var(--mute)'}">${t}</text>`).join('')}`,
  measure: () => `<defs>${grad('im1', '#7B61FF', '#FF5C8A')}</defs>${card(16, 30, 288, 52, 12)}
    <rect x="28" y="44" width="24" height="24" rx="7" fill="url(#im1)"/><text x="40" y="60.5" text-anchor="middle" fill="#fff" font-size="11" font-weight="800" font-style="italic">fx</text>
    <text x="62" y="60" font-size="10.5" font-family="ui-monospace,Menlo,monospace" class="gt"><tspan font-weight="800">Profit</tspan> = SUM([Sales]) − SUM([Cost])</text>
    <path d="M160 86v18" stroke="var(--mute)" stroke-width="2" stroke-dasharray="2 4"/>
    <rect x="98" y="108" width="124" height="54" rx="14" fill="url(#im1)"/><text x="160" y="128" text-anchor="middle" fill="#fff" font-size="8.5" font-weight="700" opacity=".9">Profit</text><text x="160" y="150" text-anchor="middle" fill="#fff" font-size="18" font-weight="800">£3.2m</text>`,
  analytics: () => `${card(16, 16, 288, 168, 14)}
    <path d="M32 140H290" class="gs"/><path d="M32 96H290" stroke="#FFB020" stroke-dasharray="4 4" stroke-width="1.5"/><text x="286" y="91" text-anchor="end" font-size="7" font-weight="700" fill="#B57A00">Average</text>
    ${line(32, 50, 170, 90, [.3, .45, .35, .55, .5, .2, .62, .7, .66, .8], '#7B61FF', 3)}
    ${line(202, 30, 88, 110, [.73, .78, .74, .86, .92], '#7B61FF', 3, true)}
    <path d="M202 ${50 + 90 - .8 * 90} L290 ${30 + 110 - .97 * 110} L290 ${30 + 110 - .82 * 110} L202 ${50 + 90 - .8 * 90}z" fill="#7B61FF" opacity=".12"/>
    <circle cx="${32 + 5 * 170 / 9}" cy="${50 + 90 - .2 * 90}" r="9" fill="none" stroke="#FF5C8A" stroke-width="2.5"/>
    <text x="${32 + 5 * 170 / 9}" y="${50 + 90 - .2 * 90 + 22}" text-anchor="middle" font-size="7.5" font-weight="800" fill="#E0336B">Anomaly</text>
    <text x="246" y="166" text-anchor="middle" font-size="7.5" font-weight="800" fill="#6C5CE7">Forecast</text>`,
  goal: () => `<defs>${grad('ig1', '#00B8A9', '#20BF6B')}</defs>${card(40, 26, 240, 140, 16)}
    <circle cx="62" cy="50" r="4" fill="#00B8A9"/><text x="72" y="54" font-size="10" font-weight="700" class="gm">Total sales</text>
    <text x="58" y="88" font-size="28" font-weight="800" class="gt">£7.9m</text>
    <rect x="58" y="100" width="70" height="16" rx="8" fill="#E3F8F1"/><text x="66" y="111" font-size="8" font-weight="800" fill="#0E8A66">▲ 41.3%</text>
    <rect x="58" y="130" width="204" height="9" rx="4.5" class="gl"/><rect x="58" y="130" width="180" height="9" rx="4.5" fill="url(#ig1)"/>
    <text x="58" y="154" font-size="8.5" font-weight="700" class="gm">88% of £9.0m goal</text>
    <path d="M246 118v-26" stroke="#FF5C8A" stroke-width="2.5"/><path d="M246 92h18l-5 6 5 6h-18z" fill="#FF5C8A"/>`,
  share: () => `<defs>${grad('is1', '#7B61FF', '#FF5C8A')}</defs>${card(120, 22, 80, 104, 12)}${bars(132, 40, 56, 40, [.5, .8, .6, .9], 'url(#is1)')}<rect x="132" y="92" width="56" height="5" rx="2.5" class="gl"/><rect x="132" y="102" width="38" height="5" rx="2.5" class="gl"/>
    ${[['PDF', '#FF5C8A', 30], ['PNG', '#00B8A9', 124], ['.kambi', '#7B61FF', 218], ['CSV', '#FFB020', 30]].slice(0, 3).map(([t, c, x]) => `<rect x="${x}" y="146" width="72" height="30" rx="10" fill="${c}"/><text x="${x + 36}" y="165" text-anchor="middle" fill="#fff" font-size="10" font-weight="800">${t}</text>`).join('')}
    <path d="M150 128 L66 144 M160 128 V144 M170 128 L254 144" stroke="var(--mute)" stroke-width="1.5" stroke-dasharray="2 4" fill="none"/>`,
  access: () => `${card(20, 30, 170, 130, 14)}${bars(34, 50, 142, 90, [.35, .55, .8, .6, .95], ['#7B61FF', '#B24BF3', '#FF5C8A', '#FFB020', '#00B8A9'])}
    <g fill="none" stroke="#7B61FF" stroke-width="3" stroke-linecap="round"><path d="M218 82l12-10h10v36h-10l-12-10z" fill="#7B61FF"/><path d="M252 78a16 16 0 0 1 0 24"/><path d="M262 68a30 30 0 0 1 0 44"/><path d="M272 58a44 44 0 0 1 0 64" opacity=".5"/></g>
    <text x="246" y="150" text-anchor="middle" font-size="9" font-weight="800" fill="#6C5CE7">♪ Play as sound</text>`,
  privacy: () => `<defs>${grad('ip1', '#7B61FF', '#00B8A9')}</defs><rect x="110" y="14" width="100" height="168" rx="20" class="gk" stroke-width="2"/>
    <path d="M160 52l34 13v24c0 22-15 35-34 40-19-5-34-18-34-40V65z" fill="url(#ip1)"/><rect x="146" y="82" width="28" height="22" rx="5" fill="#fff"/><path d="M151 82v-6a9 9 0 0 1 18 0v6" fill="none" stroke="#fff" stroke-width="4"/><circle cx="160" cy="93" r="3" fill="#7B61FF"/>
    <text x="160" y="156" text-anchor="middle" font-size="8.5" font-weight="800" class="gt">Stays on this device</text>
    <circle cx="58" cy="70" r="24" fill="#00B8A9" opacity=".12"/><circle cx="266" cy="126" r="30" fill="#7B61FF" opacity=".12"/>`,
  story: () => `${[0, 1, 2].map(i => `<g transform="translate(${36 + i * 30} ${40 - i * 10}) rotate(${-4 + i * 4})">${card(0, 0, 130, 100, 12)}${bars(12, 20, 106, 50, [.4, .7, .5, .9].map(v => v * (1 - i * .1)), P[i * 2])}<rect x="12" y="80" width="60" height="6" rx="3" class="gl"/></g>`).join('')}
    <path d="M232 30h26v40l-13-9-13 9z" fill="#FF5C8A"/><rect x="216" y="128" width="82" height="28" rx="14" fill="#7B61FF"/><text x="257" y="146" text-anchor="middle" fill="#fff" font-size="9.5" font-weight="800">Next page →</text>`,
  ask: () => `<defs>${grad('ia1', '#7B61FF', '#B24BF3')}</defs><path d="M30 30h190a14 14 0 0 1 14 14v26a14 14 0 0 1-14 14H76l-24 16V84H30a14 14 0 0 1-14-14V44a14 14 0 0 1 14-14z" fill="url(#ia1)"/>
    <text x="34" y="62" fill="#fff" font-size="11.5" font-weight="700">sales by region</text>
    ${card(96, 102, 208, 84, 12)}${bars(108, 116, 184, 60, [.95, .7, .55, .4, .3], ['#7B61FF', '#B24BF3', '#FF5C8A', '#FFB020', '#00B8A9'])}`,
  iphone: () => `<rect x="60" y="10" width="96" height="176" rx="18" class="gk" stroke-width="2"/>${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${68 + i * 13.5}" y="166" width="9" height="9" rx="3" fill="${i === 1 ? '#7B61FF' : 'var(--line)'}"/>`).join('')}
    ${card(68, 30, 38, 30, 6)}${card(110, 30, 38, 30, 6)}${card(68, 66, 80, 46, 6)}${bars(74, 74, 68, 32, [.5, .8, .6, .9, .7], '#7B61FF')}${card(68, 118, 80, 40, 6)}${line(74, 124, 68, 28, [.3, .5, .4, .7, .9], '#FF5C8A', 2)}
    <rect x="178" y="44" width="124" height="96" rx="16" class="gk" stroke-width="2"/>${card(188, 54, 50, 30, 6)}${card(244, 54, 50, 30, 6)}${card(188, 90, 106, 40, 6)}${bars(194, 96, 94, 28, [.6, .9, .5, .7, .8, .4, .95], '#00B8A9')}
    <path d="M160 98 h12 M166 92 l6 6-6 6" fill="none" stroke="var(--mute)" stroke-width="2" stroke-linecap="round"/>`,
  welcome: () => `<defs>${grad('iw1', '#7B61FF', '#FF5C8A')}${grad('iw2', '#00B8A9', '#2D9CDB')}</defs>
    ${[['Data', 'db', 'iw2', 24], ['Model', 'link', 'iw1', 122], ['Report', 'chart', 'iw1', 220]].map(([t, k, g, x]) => `<g transform="translate(${x} 48)"><rect width="76" height="76" rx="22" fill="url(#${g})"/><g transform="translate(20 16) scale(1.5)" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IC[k]}</g><text x="38" y="98" text-anchor="middle" font-size="11" font-weight="800" class="gt">${t}</text></g>`).join('')}
    <path d="M104 86h14M202 86h14" stroke="var(--mute)" stroke-width="2.5" stroke-linecap="round"/><path d="M114 81l5 5-5 5M212 81l5 5-5 5" fill="none" stroke="var(--mute)" stroke-width="2.5" stroke-linecap="round"/>`
};
const ill = k => ILL[k] ? `<div class="gill"><svg viewBox="0 0 320 196" role="img" aria-hidden="true">${ILL[k]()}</svg></div>` : '';

/* ------------------------------------------------------------------ the guide itself */
const GROUPS = [['start', 'Getting started'], ['data', 'Your data'], ['build', 'Build reports'], ['calc', 'Calculations'], ['further', 'Go further'], ['help', 'Help and reference']];
const WEB = window.KAM_PLATFORM === 'app-store' ? 'the Kam BI website' : '<b>kam-bi.netlify.app</b>';
const G = [
/* ======================= GETTING STARTED ======================= */
{ id: 'new', g: 'start', t: 'What is new in Kam BI 1.1', i: 'sparkle', c: '#B24BF3', m: 2, s: 'A brand new look, a smarter Home screen, goals, insights and this guide.', b: [
  ['lead', 'Kam BI 1.1 is the biggest update since launch. Everything you made in 1.0 still works: your saved reports, files and settings are kept exactly as they were.'],
  ['h', 'A brand new logo'],
  ['p', 'Three rising bars in teal, violet and coral with a spark, on deep navy: data that grows. You will see it on your Home Screen, in the app and on every device.'],
  ['h', 'Talk to Kam BI'],
  ['p', 'Type “sales by region as a pie chart”, “make a dashboard” or “make London green” and tap Go. Kam BI does it. See the chapter <b>Talk to Kam BI</b>.'],
  ['h', 'Easier to get around'],
  ['p', 'Every screen has a back arrow at the top left that takes you back to where you were. Tap the moon button on Home to choose <b>Follow my phone</b>, <b>Light always</b> or <b>Dark always</b>.'],
  ['h', 'Your own colours'],
  ['p', 'Choose any colours for your charts and for the app, give each value its own colour across the whole report, and colour words in text boxes to explain things. See <b>Your own colours</b>.'],
  ['h', 'Your data is ready next time'],
  ['p', 'Saved reports now open straight away with their numbers. To load newer numbers, choose <b>⋯ → Refresh data</b>.'],
  ['h', 'Live data from Google Sheets'],
  ['p', 'Paste a shared Google Sheet link, and Kam BI reads it again every time you open the report. See <b>Bring in your data</b>.'],
  ['h', 'Faster with big files'],
  ['p', 'Files with hundreds of thousands of rows load in seconds and charts update in a fraction of a second.'],
  ['h', 'On every device'],
  ['p', 'Kam BI now runs on iPhone, iPad, Mac, Windows and Android. See <b>Use Kam BI on every device</b>.'],
  ['ill', 'home'],
  ['h', 'A new look called Aurora'],
  ['p', 'Kam BI now opens in <b>Aurora</b>, a bright style with violet, teal, coral and amber and soft glass panels. Charts pick their colours from the same family, so every dashboard looks finished the moment you build it. Aurora works in light and dark mode. If you prefer the old look, open <b>Style</b> (the palette icon at the top of a report) and choose <b>Classic</b> or <b>Gold</b>.'],
  ['h', 'A Home screen that tells you something'],
  ['list', [
    '<b>The pulse card</b> shows your most important number, how it moved since last month and a 12-month trend, with three more numbers underneath.',
    '<b>Insights for you</b> finds the biggest rise, the biggest fall and your best month, and writes them in plain English.',
    '<b>Key numbers</b> shows four headline figures, each with its own trend line, and lets you <b>set a goal</b> for any of them.',
    '<b>Your reports</b> and <b>templates</b> now scroll sideways as colourful cards.',
    '<b>For you, All metrics and Activity</b> tabs keep Home tidy.']],
  ['h', 'Fuller dashboards'],
  ['p', 'Number cards now show a coloured label, the change on the month before (▲ green for up, ▼ red for down) and a small trend line. On iPhone, cards sit two by two, so you see more at a glance without scrolling.'],
  ['h', 'Three new templates'],
  ['p', '<b>Uber 2027 forecast</b>: how many Uber trips New York City is expected to take in 2027, month by month, with the likely range, and a second page showing how the forecast was made and how seven methods did on past months. <b>Marketing campaigns</b> (spend, clicks, conversions and return on ad spend by channel and region) and <b>Coffee shop sales</b> (busy hours, best sellers and five shops). The <b>Uber data analysis</b> template also has a new one-page <b>Uber report</b> at the front. Open them from <b>Start from a template</b> on Home.'],
  ['h', 'Press and hold on a chart'],
  ['p', 'On iPhone and iPad you can now press and hold a bar, slice or point to open the same menu that a right-click opens on a computer: include or exclude that value, drill through, explain a change or see the data.'],
  ['h', 'This guide'],
  ['p', 'A chapter for everything, including a complete step-by-step walk-through, from your first report to formulas, forecasts and privacy. Open it any time from Home (<b>Learn Kam BI</b>), from the <b>⋯</b> menu, or from <b>Help</b> on a computer.'],
  ['try', 'See the new Home screen', 'view', 'home']] },

{ id: 'welcome', g: 'start', t: 'Welcome to Kam BI', i: 'star', c: '#7B61FF', m: 4, s: 'What Kam BI does, the three big ideas and where everything is.', b: [
  ['lead', 'Kam BI turns spreadsheets and data files into interactive reports and dashboards. You bring the numbers; Kam BI helps you see what they mean, on your iPhone, iPad or Mac.'],
  ['ill', 'welcome'],
  ['h', 'What is business intelligence?'],
  ['p', '“Business intelligence” (BI for short) simply means using the data you already have to make better decisions. A shop owner wants to know which products sell best and on which days. A hospital manager wants to know how long people wait. A charity wants to know which campaigns raise the most. The answers are hidden in rows of numbers. A BI app finds them, adds them up and draws them as charts you can tap, filter and share.'],
  ['h', 'The three big ideas'],
  ['steps', [
    '<b>Data.</b> Your rows and columns: sales, orders, patients, visits. You bring them in from a CSV, Excel or JSON file, or type or paste them.',
    '<b>Model.</b> How your tables link together. A <i>Sales</i> table might link to a <i>Products</i> table through a product code, so you can see sales by product category.',
    '<b>Report.</b> Pages of visuals (cards, charts, tables, maps and slicers) built from the model. Every visual filters the others, so one tap can answer a new question.']],
  ['h', 'Finding your way around'],
  ['p', 'On iPhone, the bar along the bottom has six tabs:'],
  ['tbl', ['Tab', 'What it is for'], [
    ['Home', 'Your pulse card, insights, key numbers, goals, reports and templates.'],
    ['Report', 'The report you are working on. Swipe through its pages using the tabs under the visuals.'],
    ['Build', 'Add visuals, format them, add analytics such as trend lines, and set filters.'],
    ['Fields', 'Every table, column and measure. Tick a field to add it to the selected visual.'],
    ['Data', 'Look at the rows themselves, search them and clean them with Transform data.'],
    ['Model', 'See how your tables are linked and create or change relationships.']]],
  ['p', 'Inside a report, the row of icons at the top gives you <b>Get data</b>, <b>New measure</b>, <b>Quick measure</b>, <b>New column</b>, <b>Style</b>, <b>Open</b>, <b>Save</b> and <b>Export</b>. On iPad in landscape and on a Mac you get the full ribbon (File, Home, Insert, Modeling, View and Help) with every command named.'],
  ['tip', 'The fastest way to learn is to open a template, change things and see what happens. Nothing you do to a template changes your own data, and you can always open a fresh copy.'],
  ['try', 'Open the Retail sales template', 'sample', 'retail']] },

{ id: 'home', g: 'start', t: 'Your Home screen', i: 'home', c: '#FF5C8A', m: 5, s: 'The pulse card, insights, key numbers, goals, reports and search.', b: [
  ['lead', 'Home is your morning briefing. It reads the report you last worked on and shows what matters most, before you open a single chart.'],
  ['ill', 'home'],
  ['h', 'The greeting bar'],
  ['p', 'At the top you see today’s date and a greeting. The round button on the left is your account (when you are signed in). The <b>magnifying glass</b> searches your reports by name. The <b>⋯</b> button opens the main menu: new report, open, save, get data, export, appearance, this guide and more.'],
  ['h', 'For you, All metrics and Activity'],
  ['list', [
    '<b>For you</b> is the dashboard described below.',
    '<b>All metrics</b> lists every measure in the current report with its value, its monthly change and a small trend line.',
    '<b>Activity</b> is a diary of what you did: reports opened, saved, shared and exported, grouped by day.']],
  ['h', 'The pulse card'],
  ['p', 'The large coloured card shows the first measure of your report, usually your headline number such as total sales. Under it you see:'],
  ['list', [
    'the percentage change from the month before to the latest month (▲ up or ▼ down);',
    'the month the figures run to, for example “up to Nov 2026”;',
    'a 12-month area chart of the same number;',
    'three more measures across the bottom, each with its own change.']],
  ['note', 'The pulse card needs a date column to work out monthly change. If your data has no dates, Home still shows the totals but leaves out the arrows and trend lines.'],
  ['h', 'Quick actions'],
  ['tbl', ['Button', 'What it does'], [
    ['New report', 'Starts an empty report. Add data first, then visuals.'],
    ['Get data', 'Opens the Get data window to bring in a file, paste a table or open a sample.'],
    ['Templates', 'Jumps down to the templates so you can start from a finished dashboard.'],
    ['Open file', 'Opens one of your saved reports, or a Kam BI file someone sent you.']]],
  ['h', 'Insights for you'],
  ['p', 'Kam BI looks at every measure month by month and writes up to three short findings: the <b>biggest rise</b>, the <b>biggest fall</b> and the <b>best month</b> in your data. When you have set a goal, it also tells you how close you are. Insights are worked out with simple arithmetic on your device. Nothing is guessed and nothing leaves your phone.'],
  ['h', 'Key numbers and goals'],
  ['p', 'Four tiles show headline measures with a coloured trend line and their change on the month before. Tap <b>+ Set a goal</b> on a tile to give it a target; a progress bar then shows how far along you are, for example “88% of £9.0m goal”. See the chapter <b>Goals and insights</b> for details.'],
  ['h', 'Your reports, templates and favourites'],
  ['list', [
    '<b>Your reports</b> shows recent and saved reports as cards. Tap a card to open it. Tap the star on a card to add it to <b>Favourites</b>.',
    '<b>Start from a template</b> offers six finished dashboards: Retail sales, Hospital A&amp;E, Marketing campaigns, Coffee shop sales, Uber data analysis and the Uber 2027 forecast.',
    '<b>Favourites</b> keeps the reports you open most often in one place.']],
  ['h', 'Once you have your own reports'],
  ['p', 'As soon as you save a report of your own, Home puts <b>your</b> work first: your reports move up under the quick actions, and the templates shrink to one small <b>Start from a template</b> row near the bottom (tap <b>Show</b> to see them). The pulse card, insights and key numbers only ever use your own reports. If you are looking at a template, Home asks you to open one of yours instead of showing made-up numbers.'],
  ['p', 'To hide templates from Home completely, open <b>Appearance</b> and switch off <b>Show templates on Home</b>. They are still in <b>Get data → Samples</b>, behind the <b>Templates</b> button and in this guide.'],
  ['tip', 'Home always follows the report you were last in. To change what the pulse card shows, open that report and move your most important measure to the top of its measure list, or open a different report.'],
  ['try', 'Go to Home', 'view', 'home']] },

{ id: 'first', g: 'start', t: 'Your first report in five minutes', i: 'rocket', c: '#FFB020', m: 6, s: 'A step-by-step walk-through, from an empty screen to a finished dashboard.', b: [
  ['lead', 'Follow these steps once and you will know how every part of Kam BI fits together. Use a template first; then repeat with your own file.'],
  ['ill', 'build'],
  ['h', 'Part 1: explore a finished report'],
  ['steps', [
    'On Home, scroll to <b>Start from a template</b> and tap <b>Retail sales</b>. The report opens on its first page.',
    'Look at the four cards at the top: total sales, profit, margin and orders, each with its change on last month.',
    'Tap a bar in a chart, for example one product category. Every other visual on the page now shows only that category. Tap the same bar again to clear it.',
    'Swipe the page tabs under the report to see the other pages.',
    'Tap <b>Data</b> in the bottom bar to see the rows behind the charts, then <b>Model</b> to see how the three tables are linked.']],
  ['h', 'Part 2: build your own page'],
  ['steps', [
    'Go back to <b>Report</b>. Tap <b>Build</b> in the bottom bar. The Visualizations sheet opens.',
    'Under <b>Add a visual</b>, tap the column chart icon. A new, empty chart appears on the page and is selected.',
    'Tap <b>Fields</b> in the bottom bar. Under <i>Products</i>, tick <b>Category</b>. Under <i>Sales</i>, tick <b>Sales</b>. The chart fills in: sales by category.',
    'Tap <b>Build</b> again and change the chart type, for example to a bar chart or a doughnut. The fields stay the same.',
    'Open the <b>Format</b> tab to change the title, colours and data labels.',
    'Tap the <b>Save</b> icon at the top, give the report a name and tap <b>Save</b>.']],
  ['h', 'Part 3: now use your own data'],
  ['steps', [
    'Tap <b>Get data</b> (the first icon at the top, or on Home).',
    'Choose <b>CSV, Excel or JSON</b> and pick your file from Files, iCloud Drive or another app.',
    'Kam BI reads the file, works out which columns are numbers, dates and text, and links tables that share a column.',
    'Build visuals exactly as in Part 2. Then save.']],
  ['tip', 'Not sure which chart to use? Start with a card for your main number, a line chart for change over time and a bar chart to compare groups. Those three answer most questions.'],
  ['try', 'Open the Retail sales template', 'sample', 'retail'], ['try', 'Get my own data', 'getdata']] },


{ id: 'tutorial', g: 'start', t: 'Step by step: from a file to a dashboard', i: 'layout', c: '#00B8A9', m: 15, s: 'The complete walk-through: prepare a file, import it, clean it, build every part of a dashboard, colour it, save and share.', b: [
  ['lead', 'This chapter takes you through everything, in order, with nothing skipped. Follow it with your own spreadsheet, or tap the button below to practise with the Coffee shop sales data.'],
  ['try', 'Practise with the Coffee shop data', 'sample', 'cafe'],
  ['ill', 'data'],
  ['h', 'Stage 1: prepare your file (5 minutes)'],
  ['p', 'Open your spreadsheet in Excel, Numbers or Google Sheets and check it looks like this: one header row, then one row for each sale, visit or event.'],
  ['tbl', ['Order date', 'Shop', 'Product', 'Quantity', 'Sales'], [['01/11/2026', 'High Street', 'Latte', '2', '7.40'], ['01/11/2026', 'Station', 'Croissant', '1', '2.95'], ['02/11/2026', 'High Street', 'Flat white', '3', '10.50']]],
  ['steps', [
    'Delete any title rows, logos or notes above the column names, so the names are in row 1.',
    'Remove total and subtotal rows, and unmerge any merged cells.',
    'Make sure each column holds one kind of thing: dates in a date column, amounts in a number column, names in a text column.',
    'Save it. Excel (.xlsx) is fine. For Google Sheets or Numbers, choose <b>File → Download</b> or <b>Export → CSV</b>.',
    'Put the file somewhere you can reach from this device: <b>iCloud Drive</b> or <b>Files</b> on iPhone and iPad, <b>Downloads</b> or <b>Documents</b> on a computer, or <b>Google Drive</b> on Android.']],
  ['h', 'Stage 2: import the file'],
  ['steps', [
    'Open Kam BI. On Home, tap <b>Get data</b>. (Inside a report it is the first icon at the top, the cylinder.)',
    'Tap <b>CSV, Excel or JSON</b>.',
    'Find your file and tap it. You can pick several files at once; each becomes its own table.',
    'Kam BI reads the file on your device. The new table appears in <b>Fields</b> and <b>Data</b>, named after your file or sheet.',
    'If your file has several sheets, each sheet becomes a table. Empty sheets are skipped.']],
  ['tip', 'No file to hand? Tap <b>Paste a table</b> and paste rows copied from a website or email, or type a small table yourself.'],
  ['h', 'Stage 3: check the data'],
  ['steps', [
    'Tap <b>Data</b> in the bottom bar.',
    'Look at the small word under each column name: <b>Number</b>, <b>Date</b> or <b>Text</b>. Sales and quantities should say Number; dates should say Date.',
    'Scroll to the bottom and check the row count matches your spreadsheet.',
    'Use <b>Search rows</b> to spot odd values, such as “N/A” in a number column.']],
  ['h', 'Stage 4: clean anything that is wrong'],
  ['steps', [
    'Still in Data, tap <b>Transform data</b>.',
    'Pick a step, for example <b>Replace values</b> to change “N/A” to nothing, <b>Trim spaces</b> to tidy names, or <b>Filter rows</b> to drop test orders.',
    'Tap to apply. The step is listed with the number of rows left. Steps run again by themselves every time the data loads.',
    'Made a mistake? Remove the step and the data goes back to how it was.']],
  ['h', 'Stage 5: link your tables (only if you have more than one)'],
  ['steps', [
    'Tap <b>Model</b>. Each table is a card; lines show the links Kam BI found.',
    'Check every lookup table (products, shops, customers) is linked to the main table through a shared column such as <i>ProductID</i>.',
    'If a link is missing, open <b>Manage relationships</b> and connect the two columns that hold the same values.']],
  ['h', 'Stage 6: create your key measures'],
  ['steps', [
    'Tap the <b>fx</b> icon (New measure). Name it <i>Total sales</i>, choose your main table and type <code>SUM([Sales])</code>. Show it as currency. Tap <b>Create measure</b>.',
    'Make <i>Orders</i>: <code>COUNTROWS()</code>, or <code>DISTINCTCOUNT([Order ID])</code> if one order has several rows.',
    'Make <i>Average sale</i>: <code>DIVIDE([Total sales], [Orders])</code>, shown as currency.',
    'Optional: tap the lightning icon (Quick measure) and choose <b>Month-over-month change %</b> on Total sales.']],
  ['h', 'Stage 7: build the dashboard, piece by piece'],
  ['p', 'Go to <b>Report</b>. If there is already a page with visuals, tap <b>+</b> next to the page tabs for an empty page. Then add these one at a time. For each one, tap <b>Build</b> to choose the visual, then <b>Fields</b> to tick what goes in it.'],
  ['steps', [
    '<b>Cards for headline numbers.</b> Build → Card. Fields → tick <i>Total sales</i>. Repeat for <i>Orders</i> and <i>Average sale</i>. Cards sit side by side on iPhone and show the change on last month.',
    '<b>A line chart for the trend.</b> Build → Line chart. Tick your date column, then <i>Total sales</i>. Kam BI groups the dates by month. To change it, tap the date in the field wells and choose Year, Quarter, Day, Day of the week or Hour.',
    '<b>A bar chart to compare.</b> Build → Bar chart. Tick <i>Product</i> (or Shop) and <i>Total sales</i>. Bars run sideways, so long names are easy to read.',
    '<b>A doughnut for the mix.</b> Build → Doughnut chart. Tick <i>Shop</i> and <i>Total sales</i>. Keep it to five or fewer groups.',
    '<b>A slicer so people can filter.</b> Build → Slicer. Tick <i>Shop</i>. Tapping a shop now filters the whole page. Add a second slicer with your date column for a date range.',
    '<b>A table for the detail.</b> Build → Table. Tick <i>Product</i>, <i>Quantity</i> and <i>Total sales</i>. Tap a column heading to sort.',
    '<b>A title.</b> Build → Text box, then type a heading such as “Coffee sales, November”. Switch on <b>Large heading style</b>.']],
  ['tip', 'In a hurry? Open <b>Talk</b>, type <b>“make a dashboard”</b> and tap Go. Kam BI builds a full page of cards and charts from your main table in one go. You can then change any part of it.'],
  ['h', 'Stage 8: arrange and name everything'],
  ['steps', [
    'On iPhone, visuals stack in order automatically. On iPad or a computer, drag each visual by its title and pull its corner to resize. A good layout: cards along the top, trend in the middle, comparisons beside it, table at the bottom.',
    'Select a visual and open <b>Build → Format</b> to change its title, show data labels or hide the legend.',
    'Rename the page: tap ⋯ next to the page tabs → <b>Rename page</b>.',
    'Rename the report by tapping its name at the top (on a computer), or type “call this report Coffee sales” in Talk.']],
  ['h', 'Stage 9: add colour that means something'],
  ['steps', [
    'Pick a style for the whole app: palette icon → <b>Aurora</b>, Studio, Nordic and more.',
    'Choose your own colours: palette icon → <b>My colours</b>. Tap any of the eight colours and pick a new one.',
    'Give a value its own colour everywhere: select a chart → <b>Format</b> → <b>Colour for each value</b>, then pick a colour for, say, “High Street”. Every chart in the report now shows High Street in that colour.',
    'Explain with colour in a text box: type <code>green: On target</code> and <code>red: Below target</code> on separate lines to make a colour key.']],
  ['h', 'Stage 10: try it like a reader would'],
  ['steps', [
    'Tap a bar: everything else filters to it. Tap again to clear.',
    'Pick a shop in the slicer and check the numbers make sense.',
    'Press and hold a point on the line chart and choose <b>Explain the change</b> to see what drove a rise or fall.',
    'Go to <b>Home</b>: your pulse card, insights and key numbers now come from this report. Set a goal on a key number.']],
  ['h', 'Stage 11: save and share'],
  ['steps', [
    'Tap the <b>Save</b> icon, name the report and tap Save. It appears on Home under <b>Your reports</b>.',
    'To send it: tap the <b>Export</b> icon and choose <b>All pages as a PDF</b> or <b>This page as an image</b>, then pick Mail, Messages, AirDrop or Files.',
    'To let someone else edit it in Kam BI: Export → <b>Report file (.kambi)</b>. They open it with <b>Open file</b> and choose the same data file.']],
  ['note', 'Next month, open the saved report and choose <b>⋯ → Refresh data</b>, then pick the new file. Your cleaning steps, measures, colours and layout are all reused, so the dashboard updates itself. If your data lives in a Google Sheet, use <b>Google Sheet or web link</b> instead and it refreshes on its own.'],
  ['try', 'Get my own data now', 'getdata']] },

{ id: 'install', g: 'start', t: 'Use Kam BI on every device', i: 'phone', c: '#2D9CDB', m: 5, s: 'iPhone, iPad, Mac, Windows and Android: how to install Kam BI and move reports between them.', b: [
  ['lead', 'Kam BI works on iPhone, iPad, Mac, Windows PCs and Android phones and tablets. It looks and works the same everywhere, and your reports move between devices as files.'],
  ['ill', 'iphone'],
  ['h', 'iPhone and iPad'],
  ['steps', ['Open the <b>App Store</b> and search for <b>Kam BI</b>.', 'Tap <b>Get</b>. Kam BI appears on your Home Screen.']],
  ['h', 'Mac'],
  ['list', ['<b>The Mac app:</b> open the Kam BI Mac download, drag <b>Kam BI</b> into <b>Applications</b> and open it. The first time, if macOS asks, Control-click the app and choose <b>Open</b>.', `<b>Or from the web:</b> open ${WEB} in Safari and choose <b>File → Add to Dock</b>, or in Chrome click the install icon in the address bar.`]],
  ['h', 'Windows'],
  ['list', ['<b>The Windows app:</b> open the Kam BI for Windows download, unzip it and double-click <b>Kam BI.exe</b>. If Windows shows “Windows protected your PC”, choose <b>More info → Run anyway</b>.', `<b>Or from the web:</b> open ${WEB} in Microsoft Edge or Chrome, click the install icon (a screen with an arrow) at the right of the address bar, then <b>Install</b>. Kam BI gets its own window, a Start menu entry and works offline.`]],
  ['h', 'Android phones and tablets'],
  ['steps', [`Open ${WEB} in <b>Chrome</b>.`, 'Tap the <b>⋮</b> menu, then <b>Install app</b> (or <b>Add to Home screen</b>).', 'Kam BI appears with your other apps and opens full screen, even without the internet.']],
  ['h', 'Moving a report to another device'],
  ['steps', ['On the first device: Export → <b>Report file (.kambi)</b>. Save it to iCloud Drive, Google Drive, OneDrive, or email it to yourself.', 'Put your data file in the same place.', 'On the other device: Home → <b>Open file</b> → choose the .kambi file, then choose the data file when asked.']],
  ['tip', 'Keep your data files in one cloud folder, such as iCloud Drive, OneDrive or Google Drive. Then every device can open them.']] },

/* ======================= YOUR DATA ======================= */
{ id: 'getdata', g: 'data', t: 'Bring in your data', i: 'db', c: '#00B8A9', m: 6, s: 'CSV, Excel, JSON, pasted tables and samples, and how to prepare a spreadsheet.', b: [
  ['lead', 'Kam BI reads your files on your device. Nothing is uploaded: the data goes from your file straight into the report on your iPhone, iPad or Mac.'],
  ['ill', 'data'],
  ['h', 'Ways to bring data in'],
  ['tbl', ['Source', 'Good for', 'Notes'], [
    ['CSV or TSV file', 'Exports from tills, banking, booking systems, Google Sheets and almost any database.', 'The first row must hold the column names.'],
    ['Excel workbook (.xlsx, .xls)', 'Spreadsheets you already keep.', 'Every sheet that has data becomes its own table.'],
    ['JSON file', 'Exports from web apps and APIs.', 'A list of records works best; Kam BI finds the first list in the file.'],
    ['Google Sheet or web link', 'Numbers that change: a shared Google Sheet, or a CSV or JSON file on the web.', 'Kam BI reads the link again every time you open the report, so it stays up to date.'],
    ['Paste a table / Enter data', 'A few rows copied from a website, email or spreadsheet, or typed by hand.', 'Paste with the column names on the first line.'],
    ['Samples', 'Learning and trying ideas.', 'Retail sales, Hospital A&amp;E, Marketing campaigns, Coffee shop sales, Uber data analysis (real trips) and the Uber 2027 forecast.']]],
  ['h', 'Step by step'],
  ['steps', [
    'In a report, tap <b>Get data</b> (the cylinder icon at the top). On Home, tap <b>Get data</b> in the quick actions.',
    'Choose <b>CSV, Excel or JSON</b>. The iPhone file picker opens.',
    'Find your file in <b>Recents</b>, <b>iCloud Drive</b>, <b>On My iPhone</b> or another storage app, and tap it. You can choose several files at once.',
    'Kam BI shows the new tables in <b>Fields</b> and <b>Data</b>. If a table shares a column with another (for example <i>ProductID</i>), Kam BI links them for you.']],
  ['h', 'How to prepare a spreadsheet'],
  ['p', 'Kam BI works best with tidy data. A few minutes spent here saves a lot of time later:'],
  ['list', [
    '<b>One header row.</b> Put the column names in the first row only. Remove titles, logos and blank rows above the table.',
    '<b>One row per thing.</b> One sale, one visit or one day per row. Do not put several months side by side as columns; put them in one <i>Date</i> column instead.',
    '<b>No merged cells</b> and no subtotal or total rows. Kam BI adds things up for you.',
    '<b>Real dates.</b> Keep dates in a single column in a normal date format, such as 23/12/2026 or 2026-12-23.',
    '<b>Plain numbers.</b> Store amounts as numbers. A £ sign or a comma for thousands is fine; words such as “approx.” are not.',
    '<b>Short, clear names.</b> “Sales”, “Order date” and “Region” are easier to work with than “Total Sales Value (GBP) inc VAT”.']],
  ['h', 'Column types'],
  ['p', 'Kam BI sets a type for every column, shown under its name in Data:'],
  ['tbl', ['Type', 'Shown as', 'What Kam BI does with it'], [
    ['Number', 'Σ', 'Adds it up (sum) by default. You can change it to average, minimum, maximum, count, distinct count or median.'],
    ['Date', 'calendar', 'Lets you group by year, quarter, month, day, day of the week or hour, and powers monthly change, trends and forecasts.'],
    ['Text', 'Abc', 'Used to group and filter, for example by product, region or channel.']]],
  ['h', 'Live data from Google Sheets'],
  ['steps', [
    'In Google Sheets, open your sheet and tap <b>Share</b>. Under <b>General access</b>, choose <b>Anyone with the link</b> (Viewer is enough), then <b>Copy link</b>.',
    'In Kam BI, tap <b>Get data</b> → <b>Google Sheet or web link</b>.',
    'Paste the link, give the table a name and tap <b>Load</b>. To use a different tab of the sheet, open that tab before you copy the link.',
    'Build your dashboard as usual and save it. Every time you open the report, Kam BI reads the sheet again, so new rows appear by themselves.']],
  ['note', 'Kam BI only reads the sheet; it never changes it. Anyone who has the link can see the sheet, so do not use this for private data. Links to CSV or JSON files on the web work the same way.'],
  ['h', 'Your data is ready next time'],
  ['p', 'When you load a file, Kam BI keeps a private copy of the data on this device. Saved reports then open straight away with their numbers, even without the internet. The copy never leaves the device.'],
  ['list', ['To load newer numbers, open the report and choose <b>⋯ → Refresh data</b>, then pick the newer file. Your pages, measures, cleaning steps and colours stay as they are.', 'Reports from a Google Sheet or web link refresh by themselves when they open.', 'To stop keeping copies, open <b>Appearance</b> and switch off <b>Keep a copy of my data on this device</b>. This deletes every kept copy, and reports ask for their files again.']],
  ['try', 'Open Get data', 'getdata']] },

{ id: 'clean', g: 'data', t: 'Clean and shape your data', i: 'wand', c: '#FF8A3D', m: 5, s: 'Look through rows, then fix messy data with Transform data steps.', b: [
  ['lead', 'Real data is often messy: extra spaces, blank cells, codes in capitals and lower case, columns you do not need. Transform data fixes these without touching your original file.'],
  ['ill', 'clean'],
  ['h', 'Looking at your data'],
  ['p', 'Tap <b>Data</b> in the bottom bar. Pick a table from the tabs at the top. You can:'],
  ['list', [
    'scroll across and down through every row;',
    'type in <b>Search rows</b> to find a value anywhere in the table;',
    'see each column’s type under its name, and the number of rows at the bottom;',
    'tap <b>+ Column</b> or <b>+ Measure</b> to add a calculation to this table.']],
  ['h', 'Transform data'],
  ['p', 'Tap <b>Transform data</b>. Each change you make becomes a <b>step</b>. Steps run in order every time the data loads, so when you bring in next month’s file, the same clean-up happens by itself. Remove a step to undo it.'],
  ['tbl', ['Step', 'Use it to'], [
    ['Filter rows', 'Keep only the rows you want, for example only 2026, or remove test orders.'],
    ['Rename a column', 'Give a column a clearer name, such as “Cust_Ref” to “Customer”.'],
    ['Remove a column', 'Drop columns you will never use, so Fields stays short.'],
    ['Replace values', 'Change one value to another everywhere, such as “N/A” to blank or “Utd Kingdom” to “United Kingdom”.'],
    ['Trim spaces', 'Remove spaces before and after text, so “London ” and “London” count as the same.'],
    ['Make upper case', 'Make codes match, such as “ab12” and “AB12”.'],
    ['Fill down blanks', 'Copy the value above into empty cells, common in exported reports.'],
    ['Split a column', 'Turn “Smith, Jane” into two columns, or split a code at a dash.'],
    ['Remove duplicate rows', 'Delete rows that appear twice.'],
    ['Keep the first rows', 'Work with a sample of a very large file while you design.']]],
  ['tip', 'Clean first, then build. If you rename a column after building charts, Kam BI updates the visuals, but it is easier to start with good names.'],
  ['try', 'Go to Data', 'view', 'data']] },

{ id: 'model', g: 'data', t: 'Link your tables', i: 'link', c: '#2D9CDB', m: 6, s: 'Relationships explained simply, and how filters flow between tables.', b: [
  ['lead', 'When your data is in more than one table, relationships let one chart use them all. Linking tables is what turns separate lists into a real model.'],
  ['ill', 'model'],
  ['h', 'Why link tables?'],
  ['p', 'Imagine a <i>Sales</i> table with one row per sale. Each row has a <i>ProductID</i> but not the product’s name or category. Those live in a separate <i>Products</i> table, one row per product. Linking the two through <i>ProductID</i> lets you build “sales by category” even though the sales table never mentions categories.'],
  ['h', 'One-to-many'],
  ['p', 'Most links are <b>one-to-many</b>: one product appears on many sales. In the Model view, the “one” end shows <b>1</b> and the “many” end shows <b>∗</b>. Filters flow from the one side to the many side: picking the category “Laptops” filters the sales to laptop sales.'],
  ['h', 'Kam BI links tables for you'],
  ['p', 'When you load several tables, Kam BI looks for columns with the same name and matching values and links them. Key columns are marked with a small key in the Model view.'],
  ['h', 'See or change links'],
  ['steps', [
    'Tap <b>Model</b> in the bottom bar. Each table is a card listing its columns. Lines show the links.',
    'Scroll around the model to see every table. On a Mac or iPad you can drag the cards to arrange them.',
    'To create or edit a link, use <b>Manage relationships</b> (on the ribbon: Modeling → Manage relationships). Pick the two tables and the column in each that holds the same values.']],
  ['h', 'A good shape: the star'],
  ['p', 'The tidiest models look like a star. In the middle is one <b>fact</b> table with many rows of events (sales, visits, trips). Around it are <b>lookup</b> tables that describe things (products, stores, dates, customers). Each lookup table links to the fact table through one key column.'],
  ['h', 'Common problems'],
  ['qa', [
    ['A chart shows the same number for every group', 'The tables are not linked, or the link uses the wrong column. Open Model and check the line between the two tables.'],
    ['Some rows show as (Blank)', 'There are values in the many side with no match in the one side, for example a sale for a product code missing from Products. Add the missing rows or fix the codes.'],
    ['Kam BI did not find the link', 'The key columns have different names or types, such as “Prod ID” as text in one table and “ProductID” as a number in the other. Rename one and make the types match in Transform data.']]],
  ['try', 'Go to Model', 'view', 'model']] },

/* ======================= BUILD REPORTS ======================= */
{ id: 'build', g: 'build', t: 'Build a dashboard', i: 'layout', c: '#7B61FF', m: 7, s: 'Add visuals, fill them with fields, arrange pages and use field wells.', b: [
  ['lead', 'A report is a set of pages. Each page holds visuals. Each visual is filled with fields from your tables and measures.'],
  ['ill', 'build'],
  ['h', 'Add a visual'],
  ['steps', [
    'Open <b>Report</b>, then tap <b>Build</b>.',
    'In <b>Add a visual</b>, tap the visual you want. It appears on the page, selected.',
    'Tap <b>Fields</b> and tick the fields you want. Kam BI places numbers as values and text or dates as categories (the axis or legend).']],
  ['h', 'Field wells'],
  ['p', 'Under the visual icons, the Build tab shows the visual’s <b>field wells</b>: the slots that decide what goes where. For a column chart they are <b>Category (X-axis)</b>, <b>Values (Y-axis)</b>, <b>Legend</b> and <b>Small multiples</b> (one small chart per group). For a card, just <b>Fields</b>. Tap a field in a well to:'],
  ['list', [
    'change how a number is added up: sum, average, minimum, maximum, median, count or distinct count;',
    'show values as a percent of the grand total, a running total, the difference from the previous value or the percent change from the previous value;',
    'group a date on the axis by year, quarter, month, day, day of the week or hour.']],
  ['h', 'Arrange the page'],
  ['list', [
    '<b>On iPhone</b>, visuals stack in a neat column so they fit the screen, with number cards side by side in pairs. The order follows the layout from top-left to bottom-right.',
    '<b>On iPad and Mac</b>, drag a visual by its title to move it and drag its corner to resize it. Hold Alt (Option) with the arrow keys to nudge it, Alt + Shift with arrows to resize.',
    'Use <b>⋯</b> on a visual for <b>Duplicate</b>, <b>Bring to front</b>, <b>Send to back</b>, <b>Show data as a table</b>, <b>Download data (CSV)</b> and <b>Remove</b>.']],
  ['h', 'Pages'],
  ['p', 'Use the page tabs under the report to switch pages. Add a page with <b>+</b>, and on a computer use <b>New page</b> or <b>Duplicate page</b> on the Home ribbon. Give each page one job: an overview, a page per region, a page for detail.'],
  ['h', 'A recipe for a great dashboard'],
  ['steps', [
    '<b>Top row:</b> three or four cards with the numbers people ask about first.',
    '<b>Middle:</b> a line or area chart of the main number over time.',
    '<b>Beside it:</b> a bar chart comparing the most important groups.',
    '<b>Side or top:</b> one or two slicers (date range, region) so people can filter.',
    '<b>Bottom:</b> a table or matrix for people who want the detail.']],
  ['tip', 'Less is more. Six to eight visuals per page is plenty. If a page feels busy, move some visuals to a second page.'],
  ['try', 'Open Build', 'sheet', 'build']] },

{ id: 'visuals', g: 'build', t: 'Choose the right visual', i: 'chart', c: '#FF5C8A', m: 8, s: 'All 29 visuals in Kam BI, and when to use each one.', b: [
  ['lead', 'The right chart makes the answer obvious. Ask yourself what you want people to notice: a single number, a comparison, a change over time, a share of a whole or a relationship.'],
  ['ill', 'visuals'],
  ['h', 'Numbers at a glance'],
  ['tbl', ['Visual', 'Use it when'], [
    ['Card', 'One number matters most: total sales, people waiting, average rating. In 1.1 cards also show the monthly change and a trend line.'],
    ['Multi-row card', 'You want several numbers together, such as one row per region.'],
    ['KPI', 'You compare a number with a target and want a clear on track or off track.'],
    ['Gauge', 'You show progress towards a maximum, like 74% of capacity.']]],
  ['h', 'Comparing groups'],
  ['tbl', ['Visual', 'Use it when'], [
    ['Bar chart', 'Comparing many groups with long names. Bars run sideways, so labels are easy to read on a phone.'],
    ['Column chart', 'Comparing a few groups or time periods.'],
    ['Stacked bar / stacked column', 'Each group splits into parts, such as sales by region split by channel.'],
    ['Funnel', 'Steps where numbers drop, such as visits → sign-ups → orders.'],
    ['Waterfall chart', 'Showing how a starting number rises and falls to an end number.'],
    ['Treemap', 'Many groups and sub-groups sized by value.']]],
  ['h', 'Change over time'],
  ['tbl', ['Visual', 'Use it when'], [
    ['Line chart', 'The trend matters more than the exact amounts. Supports trend lines, forecasts and anomaly detection.'],
    ['Area chart', 'Like a line chart, with the size under the line stressed.'],
    ['Column and line chart', 'Two measures on one time axis, such as sales (columns) and margin % (line).']]],
  ['h', 'Parts of a whole'],
  ['tbl', ['Visual', 'Use it when'], [
    ['Pie chart', 'Two to five parts that add up to 100%.'],
    ['Doughnut chart', 'Like a pie, with room in the middle; easier to read.']]],
  ['h', 'Relationships and explanations'],
  ['tbl', ['Visual', 'Use it when'], [
    ['Scatter chart', 'Checking if two measures move together, such as ad spend and sales.'],
    ['Key influencers', 'Asking which factors push a number up or down, for example what is linked to long waits.'],
    ['Decomposition tree', 'Breaking a total down step by step: by region, then store, then product.'],
    ['Smart narrative', 'A paragraph in plain English that describes your data and updates as you filter. It is written by rules on your device, not by artificial intelligence.']]],
  ['h', 'Detail'],
  ['tbl', ['Visual', 'Use it when'], [
    ['Table', 'People need exact values, row by row. Tap a heading to sort.'],
    ['Matrix', 'A table with groups in rows and columns, like a pivot table, with subtotals.']]],
  ['h', 'Maps'],
  ['tbl', ['Visual', 'Use it when'], [
    ['Filled map', 'Colouring countries by value.'],
    ['Bubble map', 'Showing a value as bubbles on a world map.']]],
  ['h', 'Interactive and decorative'],
  ['tbl', ['Visual', 'Use it when'], [
    ['Slicer', 'Giving people an easy filter: a list, a dropdown, buttons or a date range.'],
    ['What-if slider', 'Letting people change a number (such as a price change) and see the effect.'],
    ['Button', 'Moving to another page or a bookmark.'],
    ['Text box', 'Titles, notes and explanations.'],
    ['Image', 'A logo or a picture.']]],
  ['tip', 'Avoid pie charts with more than five slices, 3D effects and two charts that say the same thing. When in doubt, use a bar chart.'],
  ['try', 'Open Build', 'sheet', 'build']] },

{ id: 'filters', g: 'build', t: 'Filter, slice and drill', i: 'filter', c: '#20BF6B', m: 7, s: 'Cross-filtering, slicers, the filter pane, drill down and drill through.', b: [
  ['lead', 'Every Kam BI report is interactive. Filtering is how a dashboard answers the next question without building a new chart.'],
  ['ill', 'filter'],
  ['h', 'Tap to filter the page'],
  ['p', 'Tap a bar, a slice, a point or a table row. Every other visual on the page now shows only that value. Tap it again, or tap an empty part of the chart, to clear it. This is called <b>cross-filtering</b>.'],
  ['h', 'Slicers'],
  ['p', 'A slicer is a visual made for filtering. Add one from Build, then tick a field. A text field becomes a list to tick, such as regions or channels; a date or number field becomes a <b>from</b> and <b>to</b> range. Slicers filter every visual on the page.'],
  ['h', 'The filter pane'],
  ['p', 'Open <b>Build</b> and scroll to <b>Filters</b>. There are three levels:'],
  ['tbl', ['Level', 'Applies to'], [
    ['Filters on this visual', 'Only the selected visual, such as a chart that should always show this year.'],
    ['Filters on this page', 'Every visual on the current page.'],
    ['Filters on all pages', 'The whole report, such as removing test data.']]],
  ['p', 'Pick a field from the <b>+ Add a filter</b> list. For text, tick the values to keep (with a search box for long lists). For dates and numbers, type a <b>from</b> and <b>to</b> value. Remove a filter with its ✕. For conditions such as “contains” or “is blank”, use <b>Filter rows</b> in Transform data.'],
  ['h', 'Press and hold (or right-click) a value'],
  ['p', 'New in 1.1: press and hold a bar, slice or point on iPhone and iPad (right-click on a Mac) to open a menu with:'],
  ['list', [
    '<b>Include only</b> that value, or <b>Exclude</b> it from this visual;',
    '<b>Drill through</b> to a detail page, filtered to that value (when the report has one);',
    '<b>Explain the change</b> from the period before, when the axis is a date: Kam BI shows which groups pushed the number up or down;',
    '<b>Show data as a table</b>.']],
  ['h', 'Drill down and up'],
  ['p', 'When a visual has more than one field on its axis, for example <i>Year</i> then <i>Month</i>, or <i>Category</i> then <i>Product</i>, arrows appear in its header. Use them to go down a level, back up, or switch on <b>drill mode</b> so that tapping a bar opens the level below it.'],
  ['h', 'Drill through'],
  ['p', 'Make a detail page, for example “Product detail”, and in its page settings choose the field it is about (such as <i>Product</i>). Now press and hold a product on any other page and choose <b>Drill through</b>. Kam BI opens the detail page filtered to that product, with a button to go back.'],
  ['h', 'Focus mode and data tables'],
  ['p', 'Use the expand icon in a visual’s header to see it full screen. Use the table icon to see the numbers behind it.'],
  ['tip', 'If a visual looks empty, check the filter pane: an old filter may be hiding everything.'],
  ['try', 'Open Build and Filters', 'sheet', 'build']] },

{ id: 'format', g: 'build', t: 'Make it beautiful', i: 'brush', c: '#B24BF3', m: 5, s: 'Styles, light and dark, chart colours, labels and conditional formatting.', b: [
  ['lead', 'A good-looking report is easier to trust and easier to read. Kam BI gives you a finished look in one tap and fine control when you want it.'],
  ['h', 'Styles'],
  ['p', 'Tap the <b>palette</b> icon at the top of a report (or <b>⋯ → Appearance</b>) to pick a style for the whole app:'],
  ['tbl', ['Style', 'Feel'], [
    ['Aurora (new, default)', 'Vivid violet, teal, coral and amber with soft glass. The Kam BI look.'],
    ['Classic', 'The familiar report-builder look.'],
    ['Gold', 'Warm gold accents on the classic look.'],
    ['Studio', 'Warm and modern.'],
    ['Editorial', 'Serif headlines and paper tones, like a magazine.'],
    ['Midnight', 'Deep navy, always dark.'],
    ['Nordic', 'Soft, airy and rounded.'],
    ['Swiss', 'A sharp grid in black and red.'],
    ['Clear', 'High contrast with the Atkinson Hyperlegible font, designed for low vision.']]],
  ['p', 'Kam BI starts in light mode. To change it, tap the <b>moon button</b> at the top of Home, or scroll to <b>Light or dark</b> at the bottom of Home, and choose <b>Follow my phone</b>, <b>Light always</b> or <b>Dark always</b>.'],
  ['h', 'Chart colours'],
  ['p', 'In a page’s format settings, <b>Chart colours</b> sets the palette for every chart on the page: match the style, Kam BI classic, Ocean, Sunset, Forest, Graphite or <b>Colour-blind safe</b>.'],
  ['h', 'Format a visual'],
  ['p', 'Select a visual, open <b>Build</b> and tap <b>Format</b>. Depending on the visual you can change:'],
  ['list', [
    'the title, its size and whether it shows;',
    'data labels, the legend and the axes;',
    'colours of each series, the background and the border;',
    'number formats: whole numbers, decimals, currency, percentages and short forms such as 7.9m.']],
  ['h', 'Conditional formatting'],
  ['p', 'Tables, matrices and cards can colour themselves by value:'],
  ['list', [
    '<b>Background: red to green</b>, a colour scale from low to high;',
    '<b>Icons: up, level, down</b> next to each value;',
    '<b>Goal</b>: green at or above a number you set, red below it.']],
  ['tip', 'Want any colour at all, a colour for each value, or coloured words in a text box? See the chapter <b>Your own colours</b>.'],
  ['try', 'Open Appearance', 'appearance']] },


{ id: 'colours', g: 'build', t: 'Your own colours', i: 'brush', c: '#FF4F8B', m: 5, s: 'Pick any colour for the app, for charts and for each value, and use colour to explain things.', b: [
  ['lead', 'Colour is the fastest way to tell people what matters. Kam BI lets you choose any colour you like, for anything.'],
  ['h', '1. Your own chart colours'],
  ['steps', ['Tap the <b>palette</b> icon at the top of a report (or ⋯ → <b>Appearance</b>).', 'Under <b>My colours</b>, tap any of the eight colours and pick a new one from the colour wheel.', 'Kam BI switches this report’s charts to <b>My colours</b>. Your colours are kept for every report on this device.']],
  ['h', '2. The app’s own colour'],
  ['p', 'In Appearance, <b>App colour</b> changes buttons, links, highlights and selected items. Tap <b>Reset</b> to go back to the style’s colour.'],
  ['h', '3. A colour for one chart'],
  ['p', 'Select a chart → <b>Build → Format</b> → <b>Main colour</b>. Tap a swatch, or the rainbow circle to choose any colour at all.'],
  ['h', '4. A colour for each value, everywhere'],
  ['p', 'This is the most useful one. Select a chart → Format → <b>Colour for each value</b>. Pick a colour for a value, such as <i>Laptops</i> or <i>London</i>. Kam BI uses that colour for that value in <b>every chart in the report</b>, so readers learn “purple means laptops” once. Tap <b>Reset</b> to go back to the theme colour.'],
  ['h', '5. Explain with colour in text boxes'],
  ['p', 'Add a <b>Text box</b> and use colours in what you write:'],
  ['tbl', ['You type', 'You get'], [['<code>green: On target</code>', 'A green square followed by “On target”, as a colour key'], ['<code>red: Needs attention</code>', 'A red square and the words'], ['<code>Sales {green: rose 12%} but costs {red: rose 20%}</code>', 'A sentence with the coloured words highlighted'], ['<code>#7B61FF: Online orders</code>', 'Any colour by its code']]],
  ['p', 'Colour words you can use: red, green, blue, orange, yellow, amber, purple, violet, pink, teal, grey, black, brown, gold, navy, lime, cyan and magenta, or any code such as #FF8800.'],
  ['h', '6. Colour that changes with the numbers'],
  ['p', 'For tables, matrices and cards, use <b>Conditional formatting</b> in Format: a red-to-green background, up and down icons, or green above a goal and red below it.'],
  ['h', '7. Just type it'],
  ['p', 'Open <b>Talk</b> and type <b>“make London green”</b>, <b>“make it orange”</b> (for the selected chart), <b>“use my colours”</b> or <b>“colour-blind colours”</b>.'],
  ['tip', 'Use no more than five or six colours that mean something, keep the same colour for the same thing, and save red for problems. If some readers are colour-blind, choose <b>Colour-blind safe</b> chart colours.'],
  ['try', 'Open Appearance and My colours', 'appearance']] },

/* ======================= CALCULATIONS ======================= */
{ id: 'measures', g: 'calc', t: 'Measures and formulas', i: 'fx', c: '#7B61FF', m: 9, s: 'Write your own calculations: profit, margin, growth, year to date and more.', b: [
  ['lead', 'A measure is a named calculation, such as <i>Profit</i> or <i>Margin %</i>. It works out the right answer for whatever each visual shows: the whole year on a card, each month on a line chart, each region in a table.'],
  ['ill', 'measure'],
  ['h', 'Create a measure'],
  ['steps', [
    'Tap the <b>fx</b> icon (New measure) at the top of a report, or <b>+ Measure</b> in Fields or Data.',
    'Give it a name, such as <i>Profit</i>.',
    'Choose its <b>home table</b>, usually the table with the numbers.',
    'Type the formula, for example <code>SUM([Sales]) - SUM([Cost])</code>. A live preview shows the result as you type.',
    'Choose how it shows: number, currency, percentage and so on. Tap <b>Create measure</b>.']],
  ['h', 'The rules of a formula'],
  ['list', [
    'Columns go in square brackets: <code>[Sales]</code>.',
    'Other measures go in square brackets too, by name: <code>[Total sales]</code>.',
    'Use + − * / and brackets as in a calculator.',
    'Text goes in double quotes: <code>"North"</code>.',
    'Columns must come from the measure’s <b>home table</b>. To use a column from a linked table (such as Region in Stores), give the measure that home table, or put the column on the visual’s axis or in a slicer instead.']],
  ['h', 'Functions you can use'],
  ['tbl', ['Function', 'What it does', 'Example'], [
    ['SUM', 'Adds up a column', '<code>SUM([Sales])</code>'],
    ['AVERAGE', 'The mean', '<code>AVERAGE([Wait minutes])</code>'],
    ['MIN / MAX', 'Smallest / largest value', '<code>MAX([Price])</code>'],
    ['MEDIAN', 'The middle value', '<code>MEDIAN([Basket])</code>'],
    ['COUNT', 'Counts values', '<code>COUNT([Order ID])</code>'],
    ['DISTINCTCOUNT', 'Counts different values', '<code>DISTINCTCOUNT([Customer])</code>'],
    ['COUNTROWS()', 'Counts rows of the home table', '<code>COUNTROWS()</code>'],
    ['DIVIDE(a, b)', 'Divides safely: no error when b is 0', '<code>DIVIDE([Profit], [Total sales])</code>'],
    ['IF', 'Chooses between two results', '<code>IF([Profit] &gt; 0, 1, 0)</code>'],
    ['ROUND', 'Rounds to a number of decimals', '<code>ROUND([Margin], 2)</code>'],
    ['CALCULATE', 'A measure with a condition', '<code>CALCULATE([Total sales], [Discount] &gt; 0)</code>'],
    ['ALL / ALLSELECTED', 'Inside CALCULATE: ignore filters', '<code>CALCULATE([Total sales], ALL())</code>']]],
  ['h', 'Time intelligence'],
  ['p', 'These functions compare periods. Your table needs a date column.'],
  ['tbl', ['Function', 'What it gives you'], [
    ['TOTALYTD', 'Year-to-date total: <code>TOTALYTD([Total sales], [Order date])</code>'],
    ['SAMEPERIODLASTYEAR', 'The same period a year earlier: <code>CALCULATE([Total sales], SAMEPERIODLASTYEAR([Order date]))</code>'],
    ['DATEADD', 'Shift by days, months or years'],
    ['DATESINPERIOD', 'A rolling window, such as the last 3 months'],
    ['PREVIOUSMONTH / PREVIOUSYEAR', 'The month or year before'],
    ['PARALLELPERIOD', 'The matching earlier period']]],
  ['h', 'Recipes to copy'],
  ['tbl', ['Measure', 'Formula'], [
    ['Total sales', '<code>SUM([Sales])</code>'],
    ['Profit', '<code>SUM([Sales]) - SUM([Cost])</code>'],
    ['Margin %', '<code>DIVIDE([Profit], [Total sales])</code>, shown as a percentage'],
    ['Orders', '<code>DISTINCTCOUNT([Order ID])</code>'],
    ['Average order value', '<code>DIVIDE([Total sales], [Orders])</code>'],
    ['Sales with a discount', '<code>CALCULATE([Total sales], [Discount] &gt; 0)</code>'],
    ['Share of all sales', '<code>DIVIDE([Total sales], CALCULATE([Total sales], ALL()))</code>, shown as a percentage'],
    ['Sales last year', '<code>CALCULATE([Total sales], SAMEPERIODLASTYEAR([Order date]))</code>'],
    ['Growth on last year', '<code>DIVIDE([Total sales] - [Sales last year], [Sales last year])</code>']]],
  ['tip', 'Build small measures and reuse them. <i>Margin %</i> is easier to read and check when it uses <i>Profit</i> and <i>Total sales</i> rather than repeating their formulas.'],
  ['try', 'Write a new measure', 'cmd', 'measure']] },

{ id: 'quick', g: 'calc', t: 'Quick measures', i: 'bolt', c: '#FFB020', m: 3, s: 'Common calculations in two taps, no formula writing needed.', b: [
  ['lead', 'Quick measures write the formula for you. Pick a calculation, pick a number and a date, and Kam BI does the rest.'],
  ['steps', [
    'Tap the <b>lightning</b> icon (Quick measure) at the top of a report, or <b>Quick</b> in Fields.',
    'Choose a <b>calculation</b> from the list below.',
    'Choose the <b>table</b>, the <b>base value</b> (such as Sales) and, for time calculations, the <b>date column</b>.',
    'Check the formula and the preview, then tap <b>Create measure</b>.']],
  ['tbl', ['Calculation', 'What it answers'], [
    ['Year-to-date total', 'How much so far this year?'],
    ['Same period last year', 'What was it this time last year?'],
    ['Year-over-year change %', 'Are we up or down on last year, and by how much?'],
    ['Month-over-month change %', 'Are we up or down on last month?'],
    ['Rolling 3-month total', 'What is the trend without month-to-month noise?'],
    ['Percent of total', 'What share does each group have of what is shown?'],
    ['Percent of everything', 'What share of the grand total, ignoring filters?']]],
  ['tip', 'Quick measures are ordinary measures, so you can open and change their formulas later. It is a good way to learn how formulas work.'],
  ['try', 'Make a quick measure', 'cmd', 'quick']] },

{ id: 'columns', g: 'calc', t: 'Calculated columns', i: 'col', c: '#00B8A9', m: 4, s: 'Add a new column worked out row by row: bands, labels, dates.', b: [
  ['lead', 'A calculated column works out a value for every row and adds it to the table. Use it when you want something to group or filter by.'],
  ['h', 'Measure or column?'],
  ['tbl', ['Use a measure when', 'Use a column when'], [
    ['You want a total, average or ratio that changes with filters.', 'You want a new label or group for each row.'],
    ['Example: Margin %', 'Example: Order size = “Large” or “Small”']]],
  ['h', 'Create one'],
  ['steps', ['Tap <b>New column</b> at the top of a report, or <b>+ Column</b> in Data.', 'Choose the table, give the column a name and type its formula.', 'Watch the preview, then tap <b>Create column</b>.']],
  ['h', 'Functions'],
  ['p', '<code>IF</code> <code>AND</code> <code>OR</code> <code>ROUND</code> <code>ABS</code> <code>YEAR</code> <code>MONTH</code> <code>QUARTER</code> <code>WEEKDAY</code> <code>HOUR</code> <code>UPPER</code> <code>LEFT</code> <code>LEN</code> <code>DIVIDE</code>, and <code>&amp;</code> to join text.'],
  ['h', 'Examples'],
  ['tbl', ['Column', 'Formula'], [
    ['Line total', '<code>[Quantity] * [Unit price]</code>'],
    ['Order size', '<code>IF([Sales] &gt; 1000, "Large", "Small")</code>'],
    ['Year', '<code>YEAR([Order date])</code>'],
    ['Quarter', '<code>"Q" &amp; QUARTER([Order date])</code>'],
    ['Bulk order?', '<code>IF(AND([Quantity] &gt;= 5, [Discount] &gt; 0), "Bulk deal", "Standard")</code>'],
    ['Full name', '<code>[First name] &amp; " " &amp; [Last name]</code>'],
    ['Short code', '<code>UPPER(LEFT([Region], 3))</code>']]],
  ['try', 'Add a column', 'cmd', 'column']] },

{ id: 'whatif', g: 'calc', t: 'What-if parameters', i: 'slider', c: '#FF5C8A', m: 4, s: 'Add a slider and ask “what if prices rose by 5%?”', b: [
  ['lead', 'A what-if parameter is a number you change with a slider. Use it in measures to test ideas before you act on them.'],
  ['steps', [
    'On the ribbon choose <b>Modeling → New parameter</b> (on iPad or Mac).',
    'Name it, for example <i>Price change</i>, and set the minimum, maximum, step and starting value. Choose <b>Percentage</b> for changes such as −20% to +30%.',
    'Tap <b>Create</b>. Kam BI adds a slider visual and a measure called <i>Price change Value</i>.',
    'Write a measure that uses it, for example <code>[Total sales] * (1 + [Price change Value])</code>.',
    'Put that measure on a card or chart. Move the slider and watch it change.']],
  ['h', 'Ideas'],
  ['list', ['Price rises and discounts', 'Staff hours and cost per hour', 'Growth rates for next year', 'Exchange rates']],
  ['tip', 'Show the actual number and the what-if number side by side on two cards, so the difference is clear.']] },

{ id: 'analytics', g: 'calc', t: 'Trends, forecasts and anomalies', i: 'trend', c: '#2D9CDB', m: 6, s: 'Reference lines, trend lines, forecasts, anomaly detection and explanations.', b: [
  ['lead', 'The Analytics tab adds statistics to a chart in a tap. Everything is calculated on your device from your own numbers.'],
  ['ill', 'analytics'],
  ['h', 'Open Analytics'],
  ['p', 'Select a column, bar, line, area or combo chart. Open <b>Build</b> and tap <b>Analytics</b>.'],
  ['tbl', ['Option', 'What it adds'], [
    ['Average, median, minimum and maximum lines', 'A line across the chart at that value, so you see what is above or below normal.'],
    ['Constant line', 'A line at a number you choose, such as a target or a limit.'],
    ['Trend line', 'The straight-line direction of travel. Needs a date or number axis.'],
    ['Forecast', 'Predicts the next periods (1 to 36) using exponential smoothing with seasonality, with a shaded range. Needs a date axis.'],
    ['Find anomalies', 'Circles points that are far from what the pattern expects.']]],
  ['h', 'Explain a change'],
  ['p', 'On a chart over time, press and hold (or right-click) a point and choose <b>Explain the change from …</b>. Kam BI compares it with the period before and lists the groups that moved most, for example which regions or products drove a drop.'],
  ['h', 'Key influencers and the decomposition tree'],
  ['list', [
    '<b>Key influencers</b>: put a measure in <i>Analyse</i> and some fields in <i>Explain by</i>. Kam BI ranks which values are linked with higher or lower results.',
    '<b>Decomposition tree</b>: start from a total and split it by one field after another to see where it comes from.']],
  ['note', 'A forecast is an estimate based on the past. It cannot know about events that have not happened yet, such as a new competitor. Use it as a guide, not a promise.'],
  ['try', 'Open Build', 'sheet', 'build']] },

/* ======================= GO FURTHER ======================= */
{ id: 'goals', g: 'further', t: 'Goals and insights', i: 'target', c: '#20BF6B', m: 4, s: 'Set targets on Home and let Kam BI tell you how you are doing.', b: [
  ['lead', 'Goals turn a number into a question: are we on track? Set one in seconds and Home keeps you up to date.'],
  ['ill', 'goal'],
  ['h', 'Set a goal'],
  ['steps', [
    'Go to <b>Home</b> and find <b>Key numbers</b>.',
    'Tap <b>+ Set a goal</b> on a tile.',
    'Type the target, for example <i>9000000</i> for £9m. For a percentage measure, type the whole number: <i>45</i> for 45%.',
    'Tap <b>Save</b>. A progress bar appears with the percentage reached.']],
  ['p', 'To change or remove a goal, tap the progress bar and save a new value or clear the box.'],
  ['h', 'How the numbers are worked out'],
  ['list', [
    'The value on each tile is the measure for <b>all</b> the data in the report.',
    'The <b>change</b> compares the latest month in your data with the month before.',
    'The <b>trend line</b> shows the last 12 months.',
    'Goals are kept per report and per measure, on this device only.']],
  ['h', 'Insights'],
  ['p', 'Insights are written from the same monthly numbers. Kam BI picks the measure with the largest rise, the one with the largest fall, and the single best month in your history, and says it in a sentence. When a goal is set, you also see how close you are.'],
  ['tip', 'Use goals for a small number of measures that really matter. Four goals are easier to act on than fourteen.'],
  ['try', 'Go to Home', 'view', 'home']] },


{ id: 'talk', g: 'further', t: 'Talk to Kam BI', i: 'chat', c: '#B24BF3', m: 5, s: 'Type what you want and Kam BI builds it.', b: [
  ['lead', 'Type what you want to see, tap Go, and Kam BI makes it: a chart, a whole dashboard, a filter or a colour change.'],
  ['ill', 'ask'],
  ['h', 'Open it'],
  ['list', ['On Home, tap <b>Talk</b> in the quick actions.', 'In a report, tap the round <b>Talk</b> button at the bottom right.', 'Or ⋯ → <b>Talk to Kam BI</b>.']],
  ['h', 'Type and tap Go'],
  ['steps', ['Tap the box and type what you want, such as “sales by region as a pie chart”.', 'Or tap one of the suggestions under the box. It fills the box for you.', 'Tap <b>Go</b> (or press Return). Kam BI does it and shows you the result.']],
  ['h', 'Things you can type'],
  ['tbl', ['Type', 'What happens'], [
    ['“Make a dashboard”', 'A new page of cards and charts from your main table'],
    ['“Sales by region as a pie chart”', 'A pie chart of sales for each region'],
    ['“Show profit over time”', 'A line chart of profit by month'],
    ['“Top 5 products by sales”', 'A bar chart of the five best products'],
    ['“Average wait by hospital”', 'Averages instead of totals'],
    ['“Number of orders by store”', 'A count for each store'],
    ['“Add a slicer for region”', 'A slicer to filter the page'],
    ['“Show only London”', 'Filters the page to London'],
    ['“Clear filters”', 'Removes the page’s filters and slicer choices'],
    ['“Make Laptops purple”', 'Laptops is purple in every chart'],
    ['“Make it orange”', 'Colours the selected chart'],
    ['“Use my colours” / “Colour-blind colours”', 'Changes the chart colours'],
    ['“New page”', 'Adds an empty page'],
    ['“Open the coffee template”', 'Opens a template'],
    ['“Import a file”', 'Opens Get data'],
    ['“Call this report Monthly sales”', 'Renames the report'],
    ['“Save” / “Undo” / “Make a PDF”', 'Does just that'],
    ['“Go to model”', 'Opens Home, Report, Data or Model']]],
  ['h', 'Tips for good results'],
  ['list', ['Use the names of your columns and measures, such as “sales”, “region” or “order date”.', 'Use “by” to say how to split a number: “profit by category”.', 'Add a chart type at the end if you want one: “… as a bar chart”, “… as a table”.', 'If Kam BI picks the wrong thing, type it again with the exact column name, or change the chart in Build.']],
  ['note', 'Kam BI understands your words with simple rules on your device. It does not use artificial intelligence and does not send your data anywhere.'],
  ['try', 'Open Talk to Kam BI', 'talk']] },

{ id: 'ask', g: 'further', t: 'Ask questions in plain English', i: 'chat', c: '#B24BF3', m: 3, s: 'Type “sales by region” and get a chart.', b: [
  ['lead', 'Type a short question and Kam BI builds the chart. On iPad and Mac, use the <b>Ask a question</b> box at the top of a report. On iPhone, add a <b>Button</b> with the action <b>Ask a question</b>.'],
  ['ill', 'ask'],
  ['h', 'How to ask'],
  ['p', 'Use the names of your columns and measures. Kam BI recognises:'],
  ['list', [
    'a value and a group: <i>sales by region</i>, <i>profit per category</i>;',
    'time: <i>sales over time</i>, <i>orders by month</i>, <i>visits by day of the week</i>;',
    'how to add up: <i>average wait by hospital</i>, <i>number of orders by store</i>, <i>highest price by product</i>.']],
  ['p', 'Press Return. Kam BI adds a visual to the page that you can then change like any other.'],
  ['note', 'Ask works by matching your words with your field names on your device. It does not use artificial intelligence and does not send your question anywhere. If it picks the wrong field, use the exact column name.']] },

{ id: 'story', g: 'further', t: 'Pages, bookmarks, buttons and roles', i: 'pages', c: '#FF8A3D', m: 5, s: 'Tell a story with your data and control who sees what.', b: [
  ['lead', 'Turn a set of charts into a guided story: a clear path from the headline to the detail.'],
  ['ill', 'story'],
  ['h', 'Bookmarks'],
  ['p', 'A bookmark remembers the page you are on and every filter, slicer and drill. On iPad or Mac choose <b>Insert → Bookmarks</b>, name the view and tap <b>Add bookmark of this view</b>. Open a bookmark to jump back to exactly that view. Use <b>Update</b> to save changes to it.'],
  ['h', 'Buttons'],
  ['p', 'Add a <b>Button</b> visual, give it some text, then choose its <b>Action</b>:'],
  ['list', ['<b>Go to a page</b>', '<b>Page navigator</b>: a button for every page, like tabs', '<b>Open a bookmark</b>', '<b>Go back</b>, after a drill through', '<b>Clear all slicers and filters</b>', '<b>Ask a question</b>']],
  ['p', 'Put “Next” and “Back” buttons on each page to walk people through a story.'],
  ['h', 'Roles and View as'],
  ['p', 'A role limits the rows someone sees, for example a <i>North managers</i> role that only shows the North region. On iPad or Mac use <b>Modeling → Manage roles</b> to create one, and <b>Modeling → View as</b> to check what that role sees.'],
  ['note', 'Roles help you check and present the right slice of data. Kam BI cannot yet give each person their own role automatically, so share only with people who may see all the data in the report.']] },

{ id: 'share', g: 'further', t: 'Save, export and share', i: 'share', c: '#7B61FF', m: 5, s: 'Save reports, export PDFs and pictures, and send report files.', b: [
  ['lead', 'Save often, then share in the format that suits the person receiving it.'],
  ['ill', 'share'],
  ['h', 'Save'],
  ['p', 'Tap the <b>Save</b> icon, name the report and tap <b>Save</b>. Kam BI saves the pages, visuals, measures, links and formatting. Your data stays in your own files. Saved reports appear on Home under <b>Your reports</b> and in <b>Open</b>.'],
  ['h', 'Export'],
  ['tbl', ['Format', 'Best for', 'How'], [
    ['PDF', 'Emailing or printing the whole report, one page per report page.', 'Export icon → PDF'],
    ['Picture (PNG)', 'Dropping a page into a message, slide or document.', 'Export icon → this page as an image'],
    ['Kam BI file (.kambi)', 'Sending the report itself to someone who uses Kam BI.', '⋯ → Export report file'],
    ['CSV', 'The numbers behind one visual, for a spreadsheet.', 'Visual ⋯ → Download data (CSV)']]],
  ['p', 'On iPhone and iPad, exports open the share sheet, so you can save to Files, AirDrop, attach to Mail or Messages, or print.'],
  ['h', 'Open a file someone sent you'],
  ['p', 'Save the .kambi file to Files, then on Home tap <b>Open file</b> and choose it. If the report used a data file, Kam BI asks you to choose that file too.'],
  ['tip', 'Before sharing, check every page for numbers that should not leave your organisation. A PDF or picture shows exactly what is on screen.'],
  ['try', 'Go to my reports', 'view', 'home']] },

{ id: 'access', g: 'further', t: 'Accessibility', i: 'ear', c: '#00B8A9', m: 4, s: 'Charts you can hear, read aloud and use with VoiceOver and a keyboard.', b: [
  ['lead', 'Everyone should be able to understand data. Kam BI is built to work with VoiceOver, keyboards, large text and high contrast.'],
  ['ill', 'access'],
  ['list', [
    '<b>Describe</b>: the ear icon on a visual writes a summary of the chart in words, such as the highest and lowest values and the trend, and can read it aloud.',
    '<b>Play as sound</b>: hear a chart as notes. Higher notes mean bigger values, so you can hear a trend rise and fall.',
    '<b>Explore by value</b>: select a chart and use the left and right arrow keys to hear each value in turn; Home and End jump to the first and last.',
    '<b>VoiceOver</b>: every visual has a written description that VoiceOver reads.',
    '<b>Text size and contrast</b>: on the View ribbon, make text larger or switch on high contrast. The <b>Clear</b> style uses a font designed for low vision.',
    '<b>Colour-blind safe colours</b>: choose them under Chart colours.']],
  ['try', 'Open Appearance', 'appearance']] },

{ id: 'privacy', g: 'further', t: 'Your data and privacy', i: 'shield', c: '#2D9CDB', m: 3, s: 'Where your data lives and what Kam BI does (and does not) do with it.', b: [
  ['lead', 'Your data belongs to you. Kam BI is designed so that it never needs to leave your device.'],
  ['ill', 'privacy'],
  ['list', [
    '<b>Files are read on your device.</b> When you open a CSV, Excel or JSON file, Kam BI reads it in the app. The rows are not uploaded.',
    '<b>Reports and data are kept on your device.</b> Saved reports keep the design (pages, visuals, measures) and, unless you switch it off in Appearance, a private copy of the data so they open straight away. Nothing is sent anywhere.',
    '<b>Linked data.</b> If you load a Google Sheet or web link, Kam BI reads it from that address each time you open the report. Only you choose which links to use.',
    '<b>No artificial intelligence.</b> Insights, the smart narrative, Ask, Talk and Explain all use plain arithmetic and rules that run on your device.',
    '<b>Your account.</b> If you sign in, Kam BI keeps your email address so you can sign in again. You can delete your account at any time from the account button on Home.',
    '<b>Every feature is included.</b> In the iPhone and iPad app there is nothing extra to buy.']],
  ['p', 'Read the full privacy policy on the Kam BI website, linked from the App Store page.']] },

/* ======================= HELP ======================= */
{ id: 'iphone', g: 'help', t: 'Tips for iPhone and iPad', i: 'phone', c: '#FF5C8A', m: 4, s: 'Get the most from a small screen and from a large one.', b: [
  ['lead', 'Kam BI changes its layout to fit the screen. Here is how to make the most of each.'],
  ['ill', 'iphone'],
  ['h', 'On iPhone'],
  ['list', [
    'Visuals stack in one column and number cards pair up, two to a row.',
    'Big numbers are shortened automatically, such as £7.9m instead of £7,912,345.',
    '<b>Build</b> and <b>Fields</b> open as sheets from the bottom. Tap the same tab again to close them.',
    'Press and hold a bar or slice for more options.',
    'Turn your iPhone sideways for wider charts and tables.',
    'Use focus mode (the expand icon in a visual’s header) to see one chart full screen.']],
  ['h', 'On iPad'],
  ['list', [
    'In landscape you get the full layout: ribbon, panes, free placement of visuals and the Ask box.',
    'Use a keyboard for shortcuts (see the next chapter) and a trackpad or mouse to drag and resize visuals.',
    'Use Split View to keep a spreadsheet or email open beside Kam BI.']],
  ['h', 'Good habits'],
  ['list', ['Save before switching apps.', 'Keep your data files in iCloud Drive so they are on every device.', 'Design on iPad or Mac, read on iPhone: the phone layout is automatic.']]] },

{ id: 'keys', g: 'help', t: 'Keyboard shortcuts', i: 'keys', c: '#7B61FF', m: 2, s: 'For iPad with a keyboard and for Mac.', b: [
  ['tbl', ['Keys', 'What they do'], [
    ['Tab', 'Move between visuals and controls'], ['← →', 'Hear each value of the selected chart'], ['Home / End', 'First or last value'],
    ['Enter', 'Filter the page by the current value'], ['S', 'Play the chart as sound'], ['D', 'Describe the chart'], ['T', 'Show the chart’s data as a table'],
    ['Alt + arrows', 'Move the selected visual'], ['Alt + Shift + arrows', 'Resize the selected visual'], ['Delete', 'Remove the selected visual'],
    ['⌘ + D', 'Duplicate the selected visual'], ['⌘ + Z / ⌘ + Y', 'Undo or redo'], ['⌘ + S', 'Save'], ['Esc', 'Close a dialog or menu']]],
  ['try', 'Show the shortcuts window', 'keys']] },

{ id: 'faq', g: 'help', t: 'Questions and fixes', i: 'help', c: '#FFB020', m: 6, s: 'Answers to the questions people ask most.', b: [
  ['qa', [
    ['My chart shows one big number instead of groups', 'Add a text or date field to the axis (or Legend) so Kam BI knows how to split the number.'],
    ['My numbers are added up when I want an average', 'Tap the field in the Build tab’s field wells and change Sum to Average.'],
    ['A number column is being treated as text', 'It probably contains words or symbols in some rows. Open Data → Transform data and use Replace values or Filter rows to fix those rows.'],
    ['Dates appear in the wrong order', 'Check the column type is Date. Text such as “Jan, Feb, Mar” sorts alphabetically; real dates sort by time.'],
    ['Home shows no change arrows', 'Your report needs a date column for monthly change and trends.'],
    ['When I open a saved report, it asks for my file', 'Kam BI normally keeps a copy of your data on the device so this does not happen. It asks when the copy was switched off in Appearance, or when the report came from another device. Choose the same file and the report fills in.'],
    ['How do I load this month’s numbers?', 'Open the report and choose ⋯ → Refresh data, then pick the newer file. Or type “refresh data” in Talk to Kam BI.'],
    ['My Google Sheet link does not load', 'In Google Sheets, tap Share and set General access to Anyone with the link. Check you are online, and that you copied the link of the right tab.'],
    ['My Excel file opened but some sheets are missing', 'Empty sheets are skipped. Sheets with a title above the header row may read badly; remove the title rows.'],
    ['Visuals are empty after I filtered', 'Check the filter pane for filters on this visual, page or all pages, and the slicers on the page.'],
    ['Where did the templates go?', 'Once you save a report of your own, the templates move to a small row at the bottom of Home: tap Show. If you switched off Show templates on Home in Appearance, tap the Templates button or use Get data → Samples.'],
    ['Can I undo?', 'Yes. On iPad or Mac use ⌘ + Z or the undo arrow at the top.'],
    ['Does Kam BI work offline?', 'Yes. Everything except signing in works without an internet connection.'],
    ['How do I go back to the old colours?', 'Open Style (the palette icon) or ⋯ → Appearance and choose Classic or Gold.'],
    ['How do I get help?', 'Use the Support link on the App Store page or the Kam BI website. Tell us what you were doing and, if you can, add a screenshot.']]]] },

{ id: 'glossary', g: 'help', t: 'Glossary', i: 'abc', c: '#20BF6B', m: 4, s: 'Plain-English meanings of BI words.', b: [
  ['tbl', ['Word', 'Meaning'], [
    ['Aggregation', 'How values are combined: sum, average, count and so on.'],
    ['Bookmark', 'A saved view of a page with its filters.'],
    ['Calculated column', 'A new column worked out for every row.'],
    ['Card', 'A visual that shows one big number.'],
    ['Cross-filtering', 'Tapping one visual to filter the others.'],
    ['Dashboard', 'A page that shows the most important numbers at a glance.'],
    ['Dimension', 'Something you group by, such as region or product.'],
    ['Drill down', 'Moving from a summary to more detail, such as year to month.'],
    ['Drill through', 'Jumping to a detail page filtered to one value.'],
    ['Fact table', 'The table of events (sales, visits) with many rows.'],
    ['Field', 'A column or a measure you can put in a visual.'],
    ['Filter', 'A rule that hides rows you do not want to see.'],
    ['Forecast', 'An estimate of future values from past patterns.'],
    ['KPI', 'Key performance indicator: a number you track against a target.'],
    ['Lookup table', 'A table that describes things (products, stores) with one row each.'],
    ['Measure', 'A named calculation that changes with filters, such as Profit.'],
    ['Model', 'Your tables and the links between them.'],
    ['Relationship', 'A link between two tables through a shared column.'],
    ['Slicer', 'A visual made for filtering.'],
    ['Time intelligence', 'Calculations that compare periods, such as year to date.'],
    ['Visual', 'Any chart, card, table, map or slicer on a page.']]]] }
];
/* In the App Store app, talk only about Apple devices (App Review guideline 2.3.10). */
const IOSAPP = window.KAM_PLATFORM === 'app-store' && !/Android/i.test(navigator.userAgent);
if (IOSAPP) {
  const RX = [[/Kam BI now runs on iPhone, iPad, Mac, Windows and Android\./g, 'Kam BI now runs on iPhone, iPad and Mac, with the same reports on each.'],
    [/, or <b>Google Drive<\/b> on Android/g, ''], [/ \(the Kam BI apps on iPhone, iPad, Mac and Windows do\)/g, ' (the Kam BI app does)'], [/; on Windows press Windows \+ H/g, ''], [/Google Drive, OneDrive, or email/g, 'or email']];
  const fixS = x => typeof x === 'string' ? RX.reduce((t, [r, w]) => t.replace(r, w), x) : Array.isArray(x) ? x.map(fixS) : x;
  G.forEach(c => { c.s = fixS(c.s); c.b = fixS(c.b); });
  const ins = G.find(c => c.id === 'install');
  if (ins) Object.assign(ins, { t: 'Use Kam BI on iPhone, iPad and Mac', s: 'Install Kam BI on each of your Apple devices and move reports between them.', b: [
    ['lead', 'Kam BI works on iPhone, iPad and Mac. It looks and works the same on each, and your reports move between them as files.'],
    ['ill', 'iphone'],
    ['h', 'iPhone and iPad'], ['steps', ['Open the <b>App Store</b> and search for <b>Kam BI</b>.', 'Tap <b>Get</b>. Kam BI appears on your Home Screen.']],
    ['h', 'Mac'], ['p', 'Use the <b>Kam BI app for Mac</b>. Drag it into Applications and open it. Your reports open on the Mac exactly as they do on iPhone and iPad.'],
    ['h', 'Moving a report to another device'],
    ['steps', ['On the first device: Export → <b>Report file (.kambi)</b>. Save it to <b>iCloud Drive</b>, or AirDrop it.', 'Put your data file in iCloud Drive too.', 'On the other device: Home → <b>Open file</b> → choose the .kambi file, then choose the data file when asked.']],
    ['tip', 'Keep your data files in one iCloud Drive folder, so every device can open them.']] });
}
const GI = Object.fromEntries(G.map((c, i) => [c.id, i]));

/* ------------------------------------------------------------------ styles */
const css = `
#kg{position:fixed;inset:0;z-index:90;background:var(--bg,#F6F5FF);color:var(--ink,#17142E);display:flex;flex-direction:column;font-family:var(--font,system-ui),system-ui,sans-serif;animation:kgIn .28s cubic-bezier(.2,.8,.2,1)}
@keyframes kgIn{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}
#kg *{box-sizing:border-box}
#kg .kgsc{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
#kg .kgbar{position:sticky;top:0;z-index:3;display:flex;align-items:center;gap:8px;padding:calc(env(safe-area-inset-top,0px) + 10px) 14px 10px;background:color-mix(in srgb,var(--bg,#fff) 82%,transparent);backdrop-filter:saturate(1.6) blur(16px);-webkit-backdrop-filter:saturate(1.6) blur(16px);border-bottom:1px solid color-mix(in srgb,var(--line,#ddd) 70%,transparent)}
#kg .kgbar b{flex:1;font-size:15px;font-weight:800;letter-spacing:-.2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-family:var(--hfont,inherit),sans-serif}
#kg .kgib{width:38px;height:38px;border-radius:12px;border:0;background:var(--panel,#fff);color:var(--ink);display:grid;place-items:center;box-shadow:0 1px 2px rgba(30,20,90,.08),0 4px 12px -6px rgba(30,20,90,.2);cursor:pointer;flex:none}
#kg .kgib svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
#kg .gi{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#kg .kgw{max-width:860px;margin:0 auto;padding:0 16px calc(env(safe-area-inset-bottom,0px) + 40px)}
#kg .kghero{position:relative;overflow:hidden;margin:14px 0 18px;border-radius:26px;padding:26px 22px 22px;color:#fff;background:radial-gradient(80% 90% at 0% 100%,rgba(34,225,195,.55),transparent 60%),radial-gradient(60% 80% at 100% 0%,rgba(255,209,102,.35),transparent 60%),linear-gradient(135deg,#7B61FF 0%,#B24BF3 52%,#FF5C8A 100%);box-shadow:0 24px 50px -24px rgba(123,97,255,.7)}
#kg .kghero:after{content:"";position:absolute;right:-60px;top:-60px;width:220px;height:220px;border-radius:50%;background:rgba(255,255,255,.12)}
#kg .kghero .kglg{display:flex;align-items:center;gap:10px;font-weight:800;font-size:13px;letter-spacing:.3px;opacity:.95}
#kg .kghero .kglg svg{width:34px;height:34px;border-radius:9px;box-shadow:0 6px 16px -6px rgba(0,0,0,.4)}
#kg .kghero h1{margin:14px 0 6px;font-size:clamp(28px,7.4vw,40px);line-height:1.05;letter-spacing:-1px;font-weight:800;font-family:var(--hfont,inherit),sans-serif;position:relative;z-index:1}
#kg .kghero p{margin:0;font-size:15px;line-height:1.5;opacity:.93;max-width:520px;position:relative;z-index:1}
#kg .kgs{position:relative;z-index:1;margin-top:18px;display:flex;align-items:center;gap:8px;background:rgba(255,255,255,.2);border:1px solid rgba(255,255,255,.35);border-radius:14px;padding:0 12px;backdrop-filter:blur(8px)}
#kg .kgs svg{width:18px;height:18px;fill:none;stroke:#fff;stroke-width:2.2;flex:none}
#kg .kgs input{flex:1;height:44px;border:0;background:none;color:#fff;font:inherit;font-size:16px;outline:none;min-width:0}
#kg .kgs input::placeholder{color:rgba(255,255,255,.8)}
#kg .kgpr{position:relative;z-index:1;display:flex;align-items:center;gap:12px;margin-top:16px;font-size:13px;font-weight:700}
#kg .kgpr i{flex:1;height:8px;border-radius:99px;background:rgba(255,255,255,.28);overflow:hidden}
#kg .kgpr i b{display:block;height:100%;border-radius:99px;background:#fff;transition:width .5s}
#kg .kgstart{position:relative;z-index:1;margin-top:16px;display:inline-flex;align-items:center;gap:8px;height:44px;padding:0 18px;border-radius:14px;border:0;background:#fff;color:#5B3FE0;font:inherit;font-weight:800;font-size:15px;cursor:pointer;box-shadow:0 10px 24px -10px rgba(0,0,0,.35)}
#kg .kgstart svg{width:18px;height:18px;fill:currentColor;stroke:none}
#kg .kggh{display:flex;align-items:baseline;justify-content:space-between;margin:26px 2px 10px}
#kg .kggh h2{margin:0;font-size:19px;letter-spacing:-.3px;font-weight:800;font-family:var(--hfont,inherit),sans-serif}
#kg .kggh span{font-size:12.5px;color:var(--mute);font-weight:600}
#kg .kgl{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}
#kg .kgc{position:relative;display:flex;gap:14px;align-items:flex-start;text-align:left;padding:15px;border-radius:20px;border:0;background:var(--panel,#fff);color:var(--ink);font:inherit;cursor:pointer;box-shadow:0 1px 2px rgba(30,20,90,.05),0 10px 26px -16px rgba(30,20,90,.28);transition:transform .15s}
#kg .kgc:active{transform:scale(.98)}
#kg .kgci{width:46px;height:46px;border-radius:15px;display:grid;place-items:center;color:#fff;flex:none;box-shadow:0 8px 18px -10px var(--c)}
#kg .kgci svg{width:23px;height:23px}
#kg .kgc b{display:block;font-size:15.5px;letter-spacing:-.2px;line-height:1.25;padding-right:22px}
#kg .kgc small{display:block;margin-top:4px;font-size:13px;line-height:1.45;color:var(--mute)}
#kg .kgc em{display:inline-flex;align-items:center;gap:4px;margin-top:8px;font-style:normal;font-size:11.5px;font-weight:700;color:var(--faint,var(--mute))}
#kg .kgc em svg{width:13px;height:13px;fill:none;stroke:currentColor;stroke-width:2}
#kg .kgc .kgok{position:absolute;right:12px;top:12px;width:22px;height:22px;border-radius:50%;background:#20BF6B;color:#fff;display:grid;place-items:center}
#kg .kgc .kgok svg{width:13px;height:13px;fill:none;stroke:#fff;stroke-width:3}
#kg .kgnew{position:absolute;right:12px;top:12px;font-size:10px;font-weight:800;letter-spacing:.6px;padding:3px 7px;border-radius:99px;color:#fff;background:linear-gradient(135deg,#B24BF3,#FF5C8A)}
#kg .kgch{margin:14px 0 4px;border-radius:26px;padding:22px 20px 20px;color:#fff;position:relative;overflow:hidden;background:radial-gradient(70% 90% at 100% 0%,rgba(255,255,255,.25),transparent 60%),linear-gradient(135deg,var(--c),color-mix(in srgb,var(--c) 55%,#FF5C8A))}
#kg .kgch .kgci{background:rgba(255,255,255,.22);box-shadow:none;width:52px;height:52px}
#kg .kgch small{display:block;margin-top:14px;font-size:12px;font-weight:800;letter-spacing:.7px;text-transform:uppercase;opacity:.85}
#kg .kgch h1{margin:4px 0 6px;font-size:clamp(25px,6.6vw,34px);letter-spacing:-.8px;line-height:1.1;font-family:var(--hfont,inherit),sans-serif}
#kg .kgch p{margin:0;font-size:14.5px;line-height:1.5;opacity:.93}
#kg .kgch .kgmeta{display:flex;gap:14px;margin-top:12px;font-size:12.5px;font-weight:700;opacity:.9}
#kg .kgch .kgmeta span{display:inline-flex;align-items:center;gap:5px}
#kg .kgch .kgmeta svg{width:14px;height:14px;fill:none;stroke:#fff;stroke-width:2}
#kg article{font-size:16px;line-height:1.65}
#kg article .lead{font-size:17.5px;line-height:1.6;font-weight:500;margin:20px 2px 6px;color:var(--ink)}
#kg h1:focus{outline:none}
#kg article h3{margin:28px 2px 8px;font-size:19px;letter-spacing:-.3px;font-family:var(--hfont,inherit),sans-serif;display:flex;align-items:center;gap:10px}
#kg article h3:before{content:"";width:6px;height:20px;border-radius:3px;background:linear-gradient(var(--c),color-mix(in srgb,var(--c) 40%,#FF5C8A));flex:none}
#kg article p{margin:8px 2px}
#kg article code{font-family:ui-monospace,Menlo,monospace;font-size:13.5px;background:color-mix(in srgb,var(--c) 12%,var(--panel,#fff));color:var(--ink);border-radius:6px;padding:1px 6px;white-space:normal;word-break:break-word}
#kg article ul{margin:8px 0;padding:0;list-style:none;display:grid;gap:8px}
#kg article ul li{position:relative;padding-left:22px}
#kg article ul li:before{content:"";position:absolute;left:4px;top:.62em;width:8px;height:8px;border-radius:50%;background:var(--c)}
#kg article ol{margin:10px 0;padding:0;list-style:none;counter-reset:s;display:grid;gap:10px}
#kg article ol li{counter-increment:s;position:relative;padding:13px 14px 13px 52px;background:var(--panel,#fff);border-radius:16px;box-shadow:0 1px 2px rgba(30,20,90,.05),0 8px 20px -16px rgba(30,20,90,.3)}
#kg article ol li:before{content:counter(s);position:absolute;left:12px;top:12px;width:28px;height:28px;border-radius:9px;display:grid;place-items:center;color:#fff;font-weight:800;font-size:14px;background:linear-gradient(135deg,var(--c),color-mix(in srgb,var(--c) 50%,#FF5C8A))}
#kg .kgbox{display:flex;gap:12px;margin:16px 0;padding:14px 15px;border-radius:16px;font-size:15px;line-height:1.55}
#kg .kgbox svg{width:22px;height:22px;flex:none;fill:none;stroke:currentColor;stroke-width:2;margin-top:1px}
#kg .kgbox.kgt-tip{background:color-mix(in srgb,#20BF6B 13%,var(--panel,#fff));color:color-mix(in srgb,#0E7A52 70%,var(--ink))}
#kg .kgbox.kgt-note{background:color-mix(in srgb,#2D9CDB 13%,var(--panel,#fff));color:color-mix(in srgb,#145F8F 70%,var(--ink))}
#kg .kgbox.kgt-warn{background:color-mix(in srgb,#FFB020 18%,var(--panel,#fff));color:color-mix(in srgb,#7A4D00 70%,var(--ink))}
#kg .kgbox b.lab{display:block;font-size:12px;letter-spacing:.6px;text-transform:uppercase;margin-bottom:2px}
#kg .kgtb{margin:10px 0;border-radius:16px;overflow:hidden;background:var(--panel,#fff);box-shadow:0 1px 2px rgba(30,20,90,.05),0 8px 20px -16px rgba(30,20,90,.3);overflow-x:auto}
#kg table{width:100%;border-collapse:collapse;font-size:14.5px;line-height:1.5}
#kg th{text-align:left;font-size:12px;letter-spacing:.5px;text-transform:uppercase;color:var(--mute);padding:11px 14px;background:color-mix(in srgb,var(--c) 8%,var(--panel,#fff))}
#kg td{padding:11px 14px;border-top:1px solid var(--line);vertical-align:top}
#kg td:first-child{font-weight:700;min-width:96px}
@media(max-width:600px){#kg .kgtb.st table,#kg .kgtb.st tbody,#kg .kgtb.st tr,#kg .kgtb.st td{display:block;width:100%}#kg .kgtb.st thead{display:none}#kg .kgtb.st tr{padding:12px 15px;border-top:1px solid var(--line)}#kg .kgtb.st tr:first-child{border-top:0}#kg .kgtb.st td{border:0;padding:2px 0}#kg .kgtb.st td:first-child{font-size:15.5px;padding-bottom:4px;color:var(--ink)}#kg .kgtb.st td:not(:first-child):before{content:attr(data-l);display:block;font-size:11px;font-weight:800;letter-spacing:.5px;text-transform:uppercase;color:var(--mute);margin-top:6px}#kg td{padding:10px 12px}#kg td:first-child{min-width:84px}}
#kg .gill{margin:16px 0 6px;border-radius:22px;background:linear-gradient(135deg,color-mix(in srgb,var(--c) 10%,var(--panel,#fff)),color-mix(in srgb,#FF5C8A 7%,var(--panel,#fff)));padding:8px}
#kg .gill svg{display:block;width:100%;height:auto;max-height:260px}
#kg .gill .gk{fill:var(--panel,#fff);stroke:var(--line,#E6E3F3)}
#kg .gill .gl{fill:var(--line,#E6E3F3)}#kg .gill .gs{stroke:var(--line,#E6E3F3);fill:none}#kg .gill .gm{fill:var(--mute)}#kg .gill .gt{fill:var(--ink)}
#kg .kgqa{display:grid;gap:10px;margin:12px 0}
#kg details{background:var(--panel,#fff);border-radius:16px;padding:0 16px;box-shadow:0 1px 2px rgba(30,20,90,.05),0 8px 20px -16px rgba(30,20,90,.3)}
#kg summary{list-style:none;cursor:pointer;padding:14px 26px 14px 0;font-weight:700;position:relative;line-height:1.4}
#kg summary::-webkit-details-marker{display:none}
#kg summary:after{content:"+";position:absolute;right:0;top:11px;font-size:22px;font-weight:500;color:var(--c)}
#kg details[open] summary:after{content:"−"}
#kg details p{margin:0 0 14px;color:var(--mute)}
#kg .kgtry{display:flex;align-items:center;gap:10px;width:100%;margin:10px 0;padding:14px 16px;border-radius:16px;border:0;font:inherit;font-weight:800;font-size:15.5px;color:#fff;cursor:pointer;text-align:left;background:linear-gradient(135deg,var(--c),color-mix(in srgb,var(--c) 50%,#FF5C8A));box-shadow:0 14px 26px -16px var(--c)}
#kg .kgtry span{flex:1}#kg .kgtry svg{width:20px;height:20px;fill:none;stroke:#fff;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
#kg .kgtry .pl{width:28px;height:28px;border-radius:9px;background:rgba(255,255,255,.22);display:grid;place-items:center}
#kg .kgtry .pl svg{width:14px;height:14px;fill:#fff;stroke:none}
#kg .kgnav{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:30px 0 10px}
#kg .kgnav button{display:grid;gap:3px;text-align:left;padding:14px 15px;border-radius:16px;border:1px solid var(--line);background:var(--panel,#fff);color:var(--ink);font:inherit;cursor:pointer;min-height:66px}
#kg .kgnav button small{font-size:11.5px;font-weight:800;letter-spacing:.5px;text-transform:uppercase;color:var(--mute)}
#kg .kgnav button b{font-size:14.5px;line-height:1.3}
#kg .kgnav button.n{text-align:right;grid-column:2}
#kg .kgsr{display:grid;gap:10px}
#kg .kgsr .kgc mark{background:color-mix(in srgb,#FFD166 60%,transparent);color:inherit;border-radius:3px;padding:0 1px}
#kg .kgemp{text-align:center;color:var(--mute);padding:30px 10px}
#kgback{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 128px);transform:translateX(-50%);z-index:85;display:flex;align-items:center;gap:8px;height:44px;padding:0 18px 0 8px;border-radius:99px;border:0;color:#fff;font:700 14.5px var(--font,system-ui),system-ui,sans-serif;cursor:pointer;background:linear-gradient(135deg,#7B61FF,#FF5C8A);box-shadow:0 14px 30px -10px rgba(123,97,255,.75);animation:kgIn .3s}
#kgback i{width:30px;height:30px;border-radius:50%;background:rgba(255,255,255,.22);display:grid;place-items:center;font-style:normal}
#kgback svg{width:16px;height:16px;fill:none;stroke:#fff;stroke-width:2.5}
#kgback .x{margin-left:4px;opacity:.8;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;background:rgba(0,0,0,.12)}
#kgback .x svg{width:12px;height:12px}
@media(min-width:821px){#kgback{bottom:24px}}
.kgwn{position:fixed;inset:0;z-index:95;display:grid;place-items:end center;background:rgba(10,8,30,.45);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);animation:kgFade .25s}
@keyframes kgFade{from{opacity:0}}
.kgwn .kws{width:min(520px,100%);max-height:92dvh;overflow:auto;background:var(--panel,#fff);color:var(--ink);border-radius:28px 28px 0 0;padding:0 0 calc(env(safe-area-inset-bottom,0px) + 18px);animation:kgUp .4s cubic-bezier(.2,.9,.2,1);font-family:var(--font,system-ui),system-ui,sans-serif}
@media(min-width:600px){.kgwn{place-items:center}.kgwn .kws{border-radius:28px;padding-bottom:18px}}
@keyframes kgUp{from{transform:translateY(60px);opacity:.4}}
.kgwn .kwh{position:relative;padding:28px 24px 26px;color:#fff;background:radial-gradient(80% 90% at 0% 100%,rgba(34,225,195,.55),transparent 60%),linear-gradient(135deg,#7B61FF,#B24BF3 52%,#FF5C8A);overflow:hidden}
.kgwn .kwh svg.lg{width:56px;height:56px;border-radius:15px;box-shadow:0 12px 26px -10px rgba(0,0,0,.45)}
.kgwn .kwh small{display:block;margin-top:14px;font-size:12px;font-weight:800;letter-spacing:.8px;text-transform:uppercase;opacity:.9}
.kgwn .kwh h2{margin:4px 0 0;font-size:28px;letter-spacing:-.8px;line-height:1.1;font-family:var(--hfont,inherit),sans-serif}
.kgwn ul{list-style:none;margin:0;padding:16px 20px 4px;display:grid;gap:14px}
.kgwn li{display:flex;gap:14px;align-items:flex-start}
.kgwn li i{width:40px;height:40px;border-radius:13px;display:grid;place-items:center;flex:none;color:#fff}
.kgwn li i svg{width:20px;height:20px;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.kgwn li b{display:block;font-size:15.5px;letter-spacing:-.2px}
.kgwn li span{display:block;font-size:14px;line-height:1.45;color:var(--mute);margin-top:2px}
.kgwn .kwa{display:grid;gap:8px;padding:16px 20px 0}
.kgwn .kwa button{height:50px;border-radius:15px;border:0;font:inherit;font-weight:800;font-size:16px;cursor:pointer}
.kgwn .kwa .kwp{color:#fff;background:linear-gradient(135deg,#7B61FF,#FF5C8A);box-shadow:0 14px 26px -14px rgba(123,97,255,.8)}
.kgwn .kwa .kwq{background:var(--hover,#F3F1FC);color:var(--ink)}
.hlearn{display:flex;align-items:center;gap:14px;width:100%;margin:16px 0 4px;padding:16px;border-radius:22px;border:0;font:inherit;text-align:left;cursor:pointer;color:var(--ink);background:linear-gradient(135deg,color-mix(in srgb,#7B61FF 14%,var(--panel,#fff)),color-mix(in srgb,#FF5C8A 12%,var(--panel,#fff)));box-shadow:0 1px 2px rgba(30,20,90,.05),0 12px 26px -18px rgba(123,97,255,.6)}
.hlearn .li{width:50px;height:50px;border-radius:16px;flex:none;display:grid;place-items:center;background:linear-gradient(135deg,#7B61FF,#FF5C8A);box-shadow:0 10px 20px -10px rgba(123,97,255,.9)}
.hlearn .li svg{width:25px;height:25px;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.hlearn b{display:block;font-size:15.5px;letter-spacing:-.2px}
.hlearn small{display:block;font-size:13px;color:var(--mute);margin-top:2px;line-height:1.4}
.hlearn .lp{display:block;height:6px;border-radius:99px;background:color-mix(in srgb,var(--line) 80%,transparent);margin-top:8px;overflow:hidden}
.hlearn .lp i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#7B61FF,#FF5C8A)}
.hlearn .go{width:32px;height:32px;border-radius:50%;flex:none;display:grid;place-items:center;background:var(--panel,#fff)}
.hlearn .go svg{width:16px;height:16px;fill:none;stroke:var(--ink);stroke-width:2.5}
`;
const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

/* ------------------------------------------------------------------ rendering */
const readSet = () => new Set(LSG('kambi-guide-read', []));
const markRead = id => { const s = readSet(); if (!s.has(id)) { s.add(id); LSS('kambi-guide-read', [...s]); } };
const logo = () => { const l = document.querySelector('.logo svg'); return l ? l.outerHTML.replace(/width="\d+" height="\d+"/, 'width="34" height="34"') : ''; };
const blockHTML = b => {
  const [k, a, x, y] = b;
  if (k === 'lead') return `<p class="lead">${a}</p>`;
  if (k === 'p') return `<p>${a}</p>`;
  if (k === 'h') return `<h3>${a}</h3>`;
  if (k === 'ill') return ill(a);
  if (k === 'list') return `<ul>${a.map(t => `<li>${t}</li>`).join('')}</ul>`;
  if (k === 'steps') return `<ol>${a.map(t => `<li>${t}</li>`).join('')}</ol>`;
  if (k === 'tip' || k === 'note' || k === 'warn') return `<div class="kgbox kgt-${k}">${ic(k === 'tip' ? 'sparkle' : k === 'note' ? 'help' : 'shield')}<div><b class="lab">${k === 'tip' ? 'Tip' : k === 'note' ? 'Good to know' : 'Important'}</b>${a}</div></div>`;
  if (k === 'tbl') return `<div class="kgtb${a.length > 2 ? ' st' : ''}"><table><thead><tr>${a.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${x.map(r => `<tr>${r.map((c, j) => `<td data-l="${E(a[j])}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  if (k === 'qa') return `<div class="kgqa">${a.map(([q, ans]) => `<details><summary>${q}</summary><p>${ans}</p></details>`).join('')}</div>`;
  if (k === 'try') return `<button class="kgtry" data-try="${E(x)}" data-arg="${E(y || '')}"><i class="pl">${ic('play')}</i><span>${a}</span>${ic('next')}</button>`;
  return '';
};
const plain = c => (c.t + ' ' + c.s + ' ' + c.b.map(b => [b[1], b[2]].flat(3).join(' ')).join(' ')).replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const cardHTML = (c, read) => `<button class="kgc" data-ch="${c.id}" style="--c:${c.c}"><span class="kgci" style="background:linear-gradient(135deg,${c.c},color-mix(in srgb,${c.c} 55%,#FF5C8A))">${ic(c.i)}</span><span><b>${E(c.t)}</b><small>${E(c.s)}</small><em>${ic('clock')}${c.m} min read</em></span>${read.has(c.id) ? `<span class="kgok" aria-label="Read">${ic('check')}</span>` : c.id === 'new' ? '<span class="kgnew">NEW</span>' : ''}</button>`;

let root = null, cur = null, q = '';
function shell() {
  if (root) return root;
  root = document.createElement('div'); root.id = 'kg'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Kam BI guide');
  document.body.appendChild(root);
  root.addEventListener('click', onClick);
  root.addEventListener('keydown', e => { if (e.key === 'Escape') { cur ? hub() : close(); } });
  return root;
}
function hub(keepScroll) {
  cur = null; const read = readSet(); const n = G.filter(c => read.has(c.id)).length;
  const sc = root && root.querySelector('.kgsc'); const top = keepScroll && sc ? sc.scrollTop : 0;
  const body = q ? searchHTML() : GROUPS.map(([g, l]) => { const cs = G.filter(c => c.g === g); return `<div class="kggh"><h2>${l}</h2><span>${cs.length} chapter${cs.length > 1 ? 's' : ''}</span></div><div class="kgl">${cs.map(c => cardHTML(c, read)).join('')}</div>`; }).join('');
  shell().innerHTML = `<div class="kgsc"><div class="kgbar"><button class="kgib" data-k="close" aria-label="Close the guide">${ic('x')}</button><b>Kam BI guide</b></div><div class="kgw">
    <section class="kghero"><div class="kglg">${logo()}<span>KAM BI ${VERSION}</span></div><h1>Turn numbers into answers</h1><p>Everything you need to know, from your first report to formulas, forecasts and sharing. ${G.length} short chapters with steps you can try straight away.</p>
    <label class="kgs">${IC.search ? `<svg viewBox="0 0 24 24">${IC.search}</svg>` : ''}<input id="kgq" type="search" placeholder="Search the guide, e.g. forecast" value="${E(q)}" aria-label="Search the guide" autocomplete="off"></label>
    <div class="kgpr"><span>${n} of ${G.length} read</span><i><b style="width:${(n / G.length * 100).toFixed(0)}%"></b></i></div>
    ${q ? '' : `<button class="kgstart" data-ch="${n ? (G.find(c => !read.has(c.id)) || G[0]).id : 'welcome'}"><svg viewBox="0 0 24 24">${IC.play}</svg>${n ? (n === G.length ? 'Read again' : 'Carry on reading') : 'Start here'}</button>`}</section>
    <div id="kgbody">${body}</div></div></div>`;
  const inp = root.querySelector('#kgq'); inp.oninput = () => { q = inp.value.trim(); root.querySelector('#kgbody').innerHTML = q ? searchHTML() : ''; if (!q) hub(); };
  if (top) root.querySelector('.kgsc').scrollTop = top;
}
function searchHTML() {
  const t = q.toLowerCase(), words = t.split(/\s+/).filter(Boolean), read = readSet();
  const hits = G.map(c => { const p = plain(c), lp = p.toLowerCase(); let sc = 0; for (const w of words) { const n = lp.split(w).length - 1; if (!n) return null; sc += n + (c.t.toLowerCase().includes(w) ? 20 : 0); } const i = lp.indexOf(words[0]); const snip = p.slice(Math.max(0, i - 50), i + 110); return { c, sc, snip }; }).filter(Boolean).sort((a, b) => b.sc - a.sc);
  if (!hits.length) return `<div class="kgemp">Nothing found for “${E(q)}”. Try a simpler word, such as <b>chart</b>, <b>date</b> or <b>share</b>.</div>`;
  const hl = s => E(s).replace(new RegExp('(' + words.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi'), '<mark>$1</mark>');
  return `<div class="kggh"><h2>${hits.length} result${hits.length > 1 ? 's' : ''}</h2></div><div class="kgsr">${hits.map(({ c, snip }) => `<button class="kgc" data-ch="${c.id}" style="--c:${c.c}"><span class="kgci" style="background:linear-gradient(135deg,${c.c},color-mix(in srgb,${c.c} 55%,#FF5C8A))">${ic(c.i)}</span><span><b>${E(c.t)}</b><small>…${hl(snip)}…</small></span>${read.has(c.id) ? `<span class="kgok">${ic('check')}</span>` : ''}</button>`).join('')}</div>`;
}
function chapter(id) {
  const i = GI[id]; if (i == null) return hub(); const c = G[i]; cur = id; markRead(id);
  const prev = G[i - 1], next = G[i + 1], grp = (GROUPS.find(g => g[0] === c.g) || [])[1];
  shell().innerHTML = `<div class="kgsc" style="--c:${c.c}"><div class="kgbar"><button class="kgib" data-k="hub" aria-label="All chapters">${ic('back')}</button><b>${E(c.t)}</b><button class="kgib" data-k="close" aria-label="Close the guide">${ic('x')}</button></div><div class="kgw">
    <header class="kgch"><span class="kgci">${ic(c.i)}</span><small>Chapter ${i + 1} of ${G.length} · ${E(grp)}</small><h1>${E(c.t)}</h1><p>${E(c.s)}</p><div class="kgmeta"><span>${ic('clock')}${c.m} min read</span></div></header>
    <article>${c.b.map(blockHTML).join('')}</article>
    <nav class="kgnav">${prev ? `<button data-ch="${prev.id}"><small>← Previous</small><b>${E(prev.t)}</b></button>` : ''}${next ? `<button class="n" data-ch="${next.id}"><small>Next →</small><b>${E(next.t)}</b></button>` : `<button class="n" data-k="hub"><small>Finished</small><b>Back to all chapters</b></button>`}</nav>
  </div></div>`;
  root.querySelector('.kgsc').scrollTop = 0; const h = root.querySelector('h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
}
function onClick(e) {
  const ch = e.target.closest('[data-ch]'); if (ch) { chapter(ch.dataset.ch); return; }
  const k = e.target.closest('[data-k]'); if (k) { if (k.dataset.k === 'close') close(); else { q = ''; hub(); } return; }
  const tr = e.target.closest('[data-try]'); if (tr) doTry(tr.dataset.try, tr.dataset.arg);
}
function doTry(a, arg) {
  const back = cur; close(true);
  try {
    if (a === 'sample') window.KB.sample(arg);
    else if (a === 'getdata') { setView('report'); getData(); }
    else if (a === 'view') setView(arg);
    else if (a === 'sheet') { setView('report'); setTimeout(() => { const b = document.querySelector('#mnav [data-m=' + arg + ']'); if (b && getComputedStyle(document.getElementById('mnav')).display !== 'none') b.click(); }, 60); }
    else if (a === 'cmd') { setView('report'); const b = document.querySelector('#ribbon [data-cmd=' + arg + ']'); if (b) b.click(); }
    else if (a === 'appearance') appearance();
    else if (a === 'keys') shortcuts();
    else if (a === 'talk') { setTimeout(() => window.KTalk && KTalk.open(), 50); }
  } catch (err) { console.error(err); }
  showBack(back);
}
function showBack(id) {
  let b = document.getElementById('kgback'); if (b) b.remove();
  b = document.createElement('button'); b.id = 'kgback'; b.innerHTML = `<i><svg viewBox="0 0 24 24">${IC.book}</svg></i>Back to the guide<span class="x" data-x aria-label="Dismiss"><svg viewBox="0 0 24 24">${IC.x}</svg></span>`;
  b.onclick = e => { b.remove(); if (e.target.closest('[data-x]')) return; open(id); };
  document.body.appendChild(b);
}
function open(id) { const b = document.getElementById('kgback'); if (b) b.remove(); shell(); if (id) chapter(id); else hub(); document.documentElement.style.overflow = 'hidden'; }
function close(keep) { if (root) { root.remove(); root = null; } cur = null; document.documentElement.style.overflow = ''; if (!keep) { const b = document.getElementById('kgback'); if (b) b.remove(); } try { if (window.KB && KB.view() === 'home') renderHome(); } catch (e) { } }

/* ------------------------------------------------------------------ What's new sheet */
function whatsNew(force) {
  if (!force && LSG('kambi-seen', '') === VERSION) return; LSS('kambi-seen', VERSION);
  const items = [['sparkle', '#B24BF3', 'A beautiful new look', 'A brand new logo, the Aurora style and brighter charts in light and dark mode.'],
    ['chat', '#FF4F8B', 'Talk to Kam BI', 'Type “sales by region as a pie chart” or “make a dashboard”, tap Go and watch it appear.'],
    ['brush', '#FFB020', 'Your own colours', 'Any colour for any chart, value or word, so colour explains your story.'],
    ['db', '#00B8A9', 'Ready when you are', 'Saved reports open with their data, Google Sheets stay live, and big files load fast.'],
    ['phone', '#2D9CDB', 'On every device', IOSAPP ? 'iPhone, iPad and Mac, with your reports moving between them.' : 'iPhone, iPad, Mac, Windows and Android.'],
    ['home', '#FF5C8A', 'A Home screen that briefs you', 'Your main number, its trend, insights in plain English and key numbers at a glance.'],
    ['target', '#20BF6B', 'Goals', 'Set a target for any key number and watch the progress bar fill.'],
    ['back', '#3D63F5', 'Easier to get around', 'A back arrow on every screen, and choose Follow my phone, Light always or Dark always.'],
    ['book', '#7B61FF', 'A complete guide', 'A step-by-step walk-through from importing a file to a finished dashboard, and ' + G.length + ' chapters in all.']];
  const w = document.createElement('div'); w.className = 'kgwn'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-label', 'What is new in Kam BI ' + VERSION);
  w.innerHTML = `<div class="kws"><div class="kwh">${logo().replace('width="34" height="34"', 'width="56" height="56" class="lg"')}<small>What is new · Version ${VERSION}</small><h2>Kam BI, more beautiful and more helpful</h2></div>
    <ul>${items.map(([k, c, t, d]) => `<li><i style="background:linear-gradient(135deg,${c},color-mix(in srgb,${c} 55%,#FF5C8A))"><svg viewBox="0 0 24 24">${IC[k]}</svg></i><div><b>${t}</b><span>${d}</span></div></li>`).join('')}</ul>
    <div class="kwa"><button class="kwp" data-w="guide">Explore the guide</button><button class="kwq" data-w="ok">Start using Kam BI</button></div></div>`;
  document.body.appendChild(w);
  w.onclick = e => { const b = e.target.closest('[data-w]'); if (!b && e.target !== w) return; w.remove(); if (b && b.dataset.w === 'guide') open('new'); };
  const f = w.querySelector('.kwp'); if (f) f.focus({ preventScroll: true }); const sh = w.querySelector('.kws'); if (sh) sh.scrollTop = 0;
}

/* ------------------------------------------------------------------ Home banner */
function learnHTML() {
  const n = readSet().size, done = G.filter(c => readSet().has(c.id)).length;
  return `<button class="hlearn" data-learn><span class="li"><svg viewBox="0 0 24 24">${IC.book}</svg></span><span style="flex:1;min-width:0"><b>${done ? (done === G.length ? 'You have read the whole guide' : 'Keep learning Kam BI') : 'Learn Kam BI'}</b><small>${done ? `${done} of ${G.length} chapters read` : `${G.length} short chapters: build, calculate, forecast and share`}</small><span class="lp"><i style="width:${(done / G.length * 100).toFixed(0)}%"></i></span></span><span class="go"><svg viewBox="0 0 24 24">${IC.next}</svg></span></button>`;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-learn]'); if (b) { e.stopPropagation(); open(); } }, true);

/* ------------------------------------------------------------------ press and hold on charts (touch) */
(function () {
  let t = null, sx = 0, sy = 0, fired = false;
  const clear = () => { if (t) { clearTimeout(t); t = null; } };
  document.addEventListener('touchstart', e => {
    fired = false; clear(); if (e.touches.length !== 1) return;
    const tg = e.target; const host = tg.closest && tg.closest('.vis .vb'); if (!host) return;
    const p = e.touches[0]; sx = p.clientX; sy = p.clientY;
    t = setTimeout(() => {
      t = null; fired = true;
      const el = document.elementFromPoint(sx, sy) || tg;
      const ev = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: sx, clientY: sy, button: 2, view: window });
      let done = false;
      try {
        const dom = el.closest('[_echarts_instance_]'); const inst = dom && window.echarts && echarts.getInstanceByDom(dom);
        if (inst) {
          const zr = inst.getZr(), r = dom.getBoundingClientRect(); ev.zrX = sx - r.left; ev.zrY = sy - r.top; ev.zrByTouch = true;
          const hov = zr.handler.findHover(ev.zrX, ev.zrY);
          if (hov && hov.target) { zr.handler.dispatchToElement(hov, 'contextmenu', ev); done = true; }
          else done = true;
        }
      } catch (x) { console.warn(x); }
      if (!done) el.dispatchEvent(ev);
      if (navigator.vibrate) try { navigator.vibrate(10); } catch (x) { }
    }, 520);
  }, { passive: true });
  document.addEventListener('touchmove', e => { if (!t) return; const p = e.touches[0]; if (Math.hypot(p.clientX - sx, p.clientY - sy) > 10) clear(); }, { passive: true });
  document.addEventListener('touchend', e => { clear(); if (fired) { e.preventDefault(); const stop = ev => { ev.stopPropagation(); ev.preventDefault(); }; document.addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => document.removeEventListener('click', stop, { capture: true }), 600); } }, { passive: false });
  document.addEventListener('touchcancel', clear, { passive: true });
})();


/* ------------------------------------------------------------------ Talk to Kam BI */
const KTalk = (function () {
  const IDEAS = ['Make a dashboard', 'Sales by region as a pie chart', 'Show sales over time', 'Top 5 products by profit', 'Make Laptops purple', 'Add a slicer for Region', 'Show only London', 'Make it orange', 'New page', 'Open the coffee template', 'Import a file'];
  const css = `
  .ktk{position:fixed;inset:0;z-index:96;display:grid;place-items:end center;background:rgba(8,6,28,.5);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);animation:kgFade .2s;font-family:var(--font,system-ui),system-ui,sans-serif}
  .ktk .kt-ks{width:min(560px,100%);max-height:94dvh;overflow:auto;border-radius:30px 30px 0 0;color:#fff;padding:22px 20px calc(env(safe-area-inset-bottom,0px) + 20px);background:radial-gradient(90% 60% at 0% 100%,rgba(34,225,195,.35),transparent 60%),radial-gradient(80% 60% at 100% 0%,rgba(255,79,139,.35),transparent 60%),linear-gradient(160deg,#241B5C,#0E0B2A);animation:kgUp .35s cubic-bezier(.2,.9,.2,1);box-shadow:0 -20px 60px -20px rgba(0,0,0,.6)}
  @media(min-width:600px){.ktk{place-items:center}.ktk .kt-ks{border-radius:30px}}
  .ktk .kt-kh{display:flex;align-items:center;gap:10px}.ktk .kt-kh b{flex:1;font-size:19px;letter-spacing:-.3px;font-family:var(--hfont,inherit),sans-serif}
  .ktk .kt-kx{width:36px;height:36px;border-radius:12px;border:0;background:rgba(255,255,255,.12);color:#fff;display:grid;place-items:center;cursor:pointer}.ktk .kt-kx svg{width:18px;height:18px;fill:none;stroke:#fff;stroke-width:2.4}
  .ktk .kt-ksub{margin:6px 0 0;font-size:14px;line-height:1.5;color:rgba(255,255,255,.78)}
  .ktk .kt-kmic{position:relative;display:grid;place-items:center;margin:22px auto 10px;width:112px;height:112px;border-radius:50%;border:0;cursor:pointer;color:#fff;background:linear-gradient(140deg,#7B61FF,#B24BF3 50%,#FF4F8B);box-shadow:0 20px 40px -14px rgba(178,75,243,.9)}
  .ktk .kt-kmic svg{width:44px;height:44px;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round}
  .ktk .kt-kmic:before,.ktk .kt-kmic:after{content:"";position:absolute;inset:-10px;border-radius:50%;border:2px solid rgba(255,255,255,.35);opacity:0}
  .ktk.on .kt-kmic:before{animation:ktR 1.6s infinite}.ktk.on .kt-kmic:after{animation:ktR 1.6s .55s infinite}
  @keyframes ktR{from{transform:scale(.9);opacity:.9}to{transform:scale(1.5);opacity:0}}
  .ktk .kt-kst{text-align:center;font-size:13.5px;font-weight:700;color:rgba(255,255,255,.85);min-height:20px}
  .ktk .kt-kin{display:flex;gap:8px;margin-top:14px}
  .ktk .kt-kin textarea{flex:1;background:rgba(255,255,255,.1)!important;color:#fff!important;-webkit-appearance:none;appearance:none;box-shadow:none;min-height:52px;max-height:120px;resize:none;border-radius:16px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.1);color:#fff;font:inherit;font-size:16px;line-height:1.4;padding:13px 14px;outline:none}
  .ktk .kt-kin textarea::placeholder{color:rgba(255,255,255,.6)}
  .ktk .kt-kgo{width:56px;border-radius:16px;border:0;background:#fff;color:#4B2FD6;font:inherit;font-weight:800;font-size:15px;cursor:pointer}
  .ktk .kt-ktip{margin:10px 2px 0;font-size:12.5px;color:rgba(255,255,255,.7);line-height:1.45}
  .ktk .kt-kch{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}
  .ktk .kt-kch button{border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.08);color:#fff;border-radius:99px;padding:8px 12px;font:inherit;font-size:13px;font-weight:600;cursor:pointer}
  .ktk .kt-kch button.on{background:#fff;color:#4B2FD6;border-color:#fff}
  @keyframes ktPulse{0%{box-shadow:0 0 0 0 rgba(255,255,255,.7)}100%{box-shadow:0 0 0 14px rgba(255,255,255,0)}}.ktk .kt-pulse{animation:ktPulse 1s ease-out 2}
  .ktk .kt-krep{margin-top:14px;padding:12px 14px;border-radius:14px;background:rgba(34,225,195,.16);border:1px solid rgba(34,225,195,.35);font-size:14.5px;font-weight:600;display:none}
  .ktk .kt-krep.show{display:block}.ktk .kt-krep.bad{background:rgba(255,79,139,.16);border-color:rgba(255,79,139,.4)}
  .ktk .kt-kprv{margin:12px 2px 0;font-size:11.5px;color:rgba(255,255,255,.55);line-height:1.45}
  #ktfab{position:fixed;right:16px;bottom:calc(env(safe-area-inset-bottom,0px) + 136px);z-index:70;width:54px;height:54px;border-radius:50%;border:0;display:grid;place-items:center;cursor:pointer;background:linear-gradient(140deg,#7B61FF,#B24BF3 50%,#FF4F8B);box-shadow:0 14px 28px -10px rgba(178,75,243,.9)}
  #ktfab svg{width:24px;height:24px;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round}
  body.athome #ktfab,body:has(#panes.open) #ktfab,body:has(.ov) #ktfab{display:none}
  @media(min-width:821px){#ktfab{bottom:28px;right:28px}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const MIC = '<svg viewBox="0 0 24 24"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4h0A2.5 2.5 0 0 1 4 13.5z"/><path d="M8.5 8.5h7M8.5 11.5h4.5"/></svg>';
  let el = null;
  function close() { if (el) { el.remove(); el = null; } }
  function run(text) {
    let r; try { r = window.KB.talk(text); } catch (e) { r = 'Sorry, that did not work: ' + (e.message || e); }
    const rep = el && el.querySelector('.kt-krep'); if (rep) { rep.textContent = r; rep.className = 'kt-krep show' + (/not|could not|did not|first|sorry/i.test(r) ? ' bad' : ''); }
    try { const h = JSON.parse(localStorage.getItem('kambi-talk') || '[]'); h.unshift(text); localStorage.setItem('kambi-talk', JSON.stringify([...new Set(h)].slice(0, 6))); } catch (e) { }
    if (!/not|could not|did not|first|sorry|choose|name your/i.test(r)) setTimeout(close, 1100);
  }
  function open() {
    close(); let hist = []; try { hist = JSON.parse(localStorage.getItem('kambi-talk') || '[]'); } catch (e) { }
    el = document.createElement('div'); el.className = 'ktk'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Talk to Kam BI');
    el.innerHTML = `<div class="kt-ks"><div class="kt-kh"><button class="kt-kx" data-kx aria-label="Back"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" stroke-linecap="round" stroke-linejoin="round"/></svg></button><b>Talk to Kam BI</b></div>
      <p class="kt-ksub">Type what you want to see, in your own words. Kam BI builds it.</p>
      <div class="kt-kst" aria-live="polite" style="text-align:left;margin:14px 0 8px;font-weight:500;opacity:.85">Type what you want, or tap a suggestion, then tap Go.</div>
      <div class="kt-kin"><textarea rows="1" placeholder="Type what you want" aria-label="What do you want?" enterkeyhint="go"></textarea><button class="kt-kgo" data-kgo>Go</button></div>
      <div class="kt-krep" role="status"></div>
      <div class="kt-kch">${[...hist.slice(0, 3), ...IDEAS].filter((x, i, a) => a.indexOf(x) === i).slice(0, 10).map(t => `<button data-kc="${E(t)}">${E(t)}</button>`).join('')}</div>
      <p class="kt-kprv">Kam BI understands your words with simple rules on this device, not artificial intelligence.</p></div>`;
    document.body.appendChild(el);
    const ta = el.querySelector('textarea');
    el.addEventListener('click', e => {
      if (e.target === el || e.target.closest('[data-kx]')) { close(); return; }
      if (e.target.closest('[data-kgo]')) { if (ta.value.trim()) run(ta.value.trim()); else ta.focus(); return; }
      const c = e.target.closest('[data-kc]'); if (c) { ta.value = c.dataset.kc; el.querySelectorAll('[data-kc]').forEach(b => b.classList.toggle('on', b === c)); const g = el.querySelector('[data-kgo]'); if (g) { g.classList.remove('kt-pulse'); void g.offsetWidth; g.classList.add('kt-pulse'); } const st = el.querySelector('.kt-kst'); if (st) st.textContent = 'Now tap Go'; }
    });
    ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (ta.value.trim()) run(ta.value.trim()); } if (e.key === 'Escape') close(); });
    setTimeout(() => ta.focus(), 150);
  }
  const fab = document.createElement('button'); fab.id = 'ktfab'; fab.setAttribute('aria-label', 'Talk to Kam BI'); fab.title = 'Talk to Kam BI'; fab.innerHTML = MIC; fab.onclick = open;
  const addFab = () => { if (!document.getElementById('ktfab')) document.body.appendChild(fab); }; addFab();
  return { open, close };
})();
window.KTalk = KTalk;

window.KGuide = { open, close, whatsNew, learnHTML, chapters: G };
setTimeout(() => { try { whatsNew(); } catch (e) { } }, 900);
})();
