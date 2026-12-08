import { doc, sky, text, tw, P, W } from '../svg.mjs';

const H = 290;

// Placeholder rows: coloured marks and grey bars, never real names or numbers.
const bar = (x, y, w, c = 'rgba(255,255,255,.16)', h = 6) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${c}"/>`;

function ringArc(cx, cy, r, frac, color, w = 5) {
  const C = 2 * Math.PI * r;
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="${w}"/>
<circle class="fill" cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${(C * frac).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 ${cx} ${cy})" style="--c:${C.toFixed(1)}"/>`;
}

function phone() {
  const x = 96;
  const y = 18;
  const w = 150;
  const h = 254;
  const sx = x + 9;
  const sy = y + 9;
  const sw = w - 18;
  const today = [P.teal, P.gold, P.violet]
    .map((c, i) => `<rect x="${sx + 14}" y="${sy + 52 + i * 16}" width="3" height="10" rx="1.5" fill="${c}"/>${bar(sx + 22, sy + 54 + i * 16, [64, 48, 72][i])}${bar(sx + sw - 34, sy + 54 + i * 16, 20, 'rgba(255,255,255,.1)')}`)
    .join('');
  const icons = [P.sky, P.rose, P.gold, P.teal]
    .map((c, i) => `<rect x="${sx + 12 + i * 29}" y="${sy + h - 62}" width="22" height="22" rx="7" fill="${c}" opacity=".85"/>`)
    .join('');
  return `
<circle cx="${x + w / 2}" cy="${y + h / 2}" r="160" fill="url(#glowV)"/>
<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="26" fill="#0B1130" stroke="rgba(160,170,255,.25)" stroke-width="2"/>
<rect x="${sx}" y="${sy}" width="${sw}" height="${h - 18}" rx="19" fill="url(#wall)"/>
<rect x="${x + w / 2 - 22}" y="${sy + 6}" width="44" height="12" rx="6" fill="#0B1130"/>
<!-- large widget: today's classes -->
<rect x="${sx + 8}" y="${sy + 28}" width="${sw - 16}" height="82" rx="12" fill="rgba(19,27,56,.85)" stroke="${P.edge}"/>
${text(sx + 16, sy + 44, 'Today', { size: 10, weight: 600 })}
${today}
<!-- small widgets: attendance ring and next class -->
<rect x="${sx + 8}" y="${sy + 118}" width="${(sw - 24) / 2}" height="62" rx="12" fill="rgba(19,27,56,.85)" stroke="${P.edge}"/>
${ringArc(sx + 8 + (sw - 24) / 4, sy + 149, 17, 0.82, P.teal)}
<rect x="${sx + 16 + (sw - 24) / 2}" y="${sy + 118}" width="${(sw - 24) / 2}" height="62" rx="12" fill="rgba(19,27,56,.85)" stroke="${P.edge}"/>
<circle cx="${sx + 16 + (sw - 24) / 2 + 16}" cy="${sy + 136}" r="7" fill="none" stroke="${P.gold}" stroke-width="1.6"/>
<path d="M${sx + 16 + (sw - 24) / 2 + 16} ${sy + 132}v4h3" stroke="${P.gold}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
${bar(sx + 24 + (sw - 24) / 2, sy + 152, 40)}${bar(sx + 24 + (sw - 24) / 2, sy + 164, 28, 'rgba(255,255,255,.1)')}
${icons}
<!-- notification that slides down from the top -->
<g clip-path="url(#screen)"><g class="notif">
  <rect x="${sx + 6}" y="${sy + 24}" width="${sw - 12}" height="34" rx="10" fill="#26315C" stroke="rgba(160,170,255,.3)"/>
  <rect x="${sx + 12}" y="${sy + 31}" width="20" height="20" rx="6" fill="${P.gold}"/>
  <path d="M${sx + 18} ${sy + 45}h8l-1-2v-4a3 3 0 0 0-6 0v4z" fill="#26315C"/>
  ${bar(sx + 38, sy + 34, 54, 'rgba(255,255,255,.55)', 5)}${bar(sx + 38, sy + 44, 74, 'rgba(255,255,255,.25)', 5)}
</g></g>`;
}

// Widgets that have left the phone, drifting beside it.
function floatingWidgets() {
  const card = (x, y, w, h, d, inner) =>
    `<g class="float" style="animation-delay:-${d}s"><g class="pop" style="animation-delay:${(0.4 + d / 4).toFixed(2)}s"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${P.panel}" stroke="${P.edge}"/>${inner}</g></g>`;
  const timetable = [P.teal, P.violet, P.gold, P.sky]
    .map((c, i) => `<rect x="${306}" y="${62 + i * 18}" width="3" height="11" rx="1.5" fill="${c}"/>${bar(316, 64 + i * 18, [70, 52, 82, 60][i])}${bar(418, 64 + i * 18, 26, 'rgba(255,255,255,.1)')}`)
    .join('');
  return `
<path d="M246 90C268 80 280 74 296 72" fill="none" stroke="rgba(160,170,255,.3)" stroke-dasharray="2 5"/>
<path d="M246 180C270 190 290 196 312 198" fill="none" stroke="rgba(160,170,255,.3)" stroke-dasharray="2 5"/>
${card(296, 32, 162, 112, 0, `${text(306, 51, 'Timetable', { size: 11, weight: 600 })}<circle class="live" cx="446" cy="47" r="3.5" fill="${P.live}"/>${timetable}`)}
${card(312, 160, 146, 82, 1.6, `${ringArc(346, 201, 20, 0.76, P.gold, 6)}${text(376, 194, 'Attendance', { size: 11, weight: 600 })}${bar(376, 204, 56)}${bar(376, 216, 38, 'rgba(255,255,255,.1)')}`)}`;
}

function facts() {
  const x = 540;
  const big = '16,000+';
  const bigW = tw(big, 60, { font: 'd' });
  const pill = (px, label, icon) => {
    const w = tw(label, 12, { weight: 600 }) + 38;
    return `<g><rect x="${px}" y="166" width="${w}" height="28" rx="14" fill="${P.panel}" stroke="${P.edge}"/>${icon(px + 16, 180)}${text(px + 28, 184.3, label, { size: 12, weight: 600 })}</g>`;
  };
  const android = (cx, cy) => `<path d="M${cx - 6} ${cy + 3}a6 6 0 0 1 12 0z" fill="${P.live}"/><circle cx="${cx - 2.5}" cy="${cy}" r=".9" fill="${P.panel}"/><circle cx="${cx + 2.5}" cy="${cy}" r=".9" fill="${P.panel}"/>`;
  const apple = (cx, cy) => `<circle cx="${cx}" cy="${cy + 1}" r="5" fill="${P.text}"/><rect x="${cx - 0.6}" y="${cy - 7}" width="2" height="4" rx="1" fill="${P.text}" transform="rotate(20 ${cx} ${cy - 5})"/>`;
  const aw = tw('Android', 12, { weight: 600 }) + 38;
  return `
<g class="rise" style="animation-delay:.3s">
  ${text(x, 70, 'CAMPUS SUPER-APP', { size: 10.5, font: 'm', fill: P.teal, ls: 2.2 })}
  ${text(x - 2, 128, big, { size: 60, font: 'd', fill: 'url(#goldText)' })}
  ${text(x, 150, 'students at SASTRA University', { size: 13.5, fill: P.text2 })}
</g>
<g class="rise" style="animation-delay:.5s">${pill(x, 'Android', android)}${pill(x + aw + 8, 'iOS', apple)}</g>
<g class="rise" style="animation-delay:.7s">
  <g transform="translate(${x + 9} 226)"><g class="spin"><path d="M-6 -2a6 6 0 0 1 11 -2M6 2a6 6 0 0 1 -11 2" fill="none" stroke="${P.teal}" stroke-width="1.6" stroke-linecap="round"/><path d="M5 -7v3h-3M-5 7v-3h3" fill="none" stroke="${P.teal}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></g></g>
  ${text(x + 24, 230.5, 'Real-time academic data', { size: 12.5, fill: P.text2 })}
</g>
<defs><linearGradient id="goldText" gradientUnits="userSpaceOnUse" x1="${x}" y1="0" x2="${x + bigW}" y2="0"><stop offset="0" stop-color="${P.gold}"/><stop offset="1" stop-color="#FFE29A"/></linearGradient></defs>`;
}

export function sastranet() {
  const body = `
${sky(W, H, { seed: 23 })}
${phone()}
${floatingWidgets()}
${facts()}
`;
  const defs = `
<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3B2A7A"/><stop offset=".55" stop-color="#1A2456"/><stop offset="1" stop-color="#0F2A44"/></linearGradient>
<clipPath id="screen"><rect x="105" y="27" width="132" height="236" rx="19"/></clipPath>`;
  const css = `
.notif{animation:notif 6s cubic-bezier(.2,.8,.2,1) infinite}
@keyframes notif{0%,12%{transform:translateY(-70px)}22%,62%{transform:translateY(0)}74%,100%{transform:translateY(-70px)}}
.fill{animation:fill 1.6s cubic-bezier(.2,.8,.2,1) .4s both}
@keyframes fill{from{stroke-dasharray:0 var(--c)}}
.live{animation:pulse 1.6s ease-in-out infinite}
@keyframes pulse{0%,100%{opacity:.35}50%{opacity:1}}`;
  return doc({
    w: W,
    h: H,
    title: 'SASTRANET: a campus super-app for 16,000+ students',
    desc: 'A phone home screen with timetable, attendance and next-class widgets; widgets float out beside it and a notification slides in. Native on Android and iOS, with real-time academic data.',
    defs,
    css,
    body,
  });
}
