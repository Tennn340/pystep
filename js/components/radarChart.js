import { CATEGORIES } from '../data/categories.js';

export function renderRadarChartSVG(mastery, size = 290, baselineMastery = null) {
  const cx = size / 2;
  const cy = size / 2;
  const maxR = size * 0.33;
  const count = CATEGORIES.length;
  const levels = [25, 50, 75, 100];

  const getPoint = (index, ratio) => {
    const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
    return {
      x: cx + Math.cos(angle) * maxR * ratio,
      y: cy + Math.sin(angle) * maxR * ratio
    };
  };

  const gridPolygons = levels
    .map((lvl) => {
      const pts = CATEGORIES.map((_, i) => {
        const p = getPoint(i, lvl / 100);
        return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      }).join(' ');
      return `<polygon points="${pts}" fill="none" stroke="#d6d3d1" stroke-width="1" />`;
    })
    .join('');

  const axes = CATEGORIES.map((_, i) => {
    const p = getPoint(i, 1);
    return `<line x1="${cx}" y1="${cy}" x2="${p.x.toFixed(1)}" y2="${p.y.toFixed(1)}" stroke="#d6d3d1" stroke-width="1" />`;
  }).join('');

  let baselinePolyHtml = '';
  if (baselineMastery) {
    const basePts = CATEGORIES.map((cat, i) => {
      const score = Math.max(6, baselineMastery[cat.id] ?? 0);
      const p = getPoint(i, score / 100);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    }).join(' ');
    baselinePolyHtml = `<polygon points="${basePts}" fill="rgba(168, 162, 158, 0.12)" stroke="#78716c" stroke-width="1.5" stroke-dasharray="4 3" />`;
  }

  const dataPoints = CATEGORIES.map((cat, i) => {
    const score = Math.max(8, mastery[cat.id] ?? 0);
    return getPoint(i, score / 100);
  });

  const dataPoly = dataPoints
    .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(' ');

  const dots = dataPoints
    .map((p, i) => {
      const score = mastery[CATEGORIES[i].id] ?? 0;
      const fill = score >= 70 ? '#15803d' : score >= 30 ? '#0052cc' : '#b91c1c';
      return `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4" fill="${fill}" stroke="#ffffff" stroke-width="1.5" />`;
    })
    .join('');

  const labels = CATEGORIES.map((cat, i) => {
    const p = getPoint(i, 1.25);
    const score = mastery[cat.id] ?? 0;
    return `
      <text x="${p.x.toFixed(1)}" y="${(p.y - 5).toFixed(1)}" text-anchor="middle" dominant-baseline="middle" font-family="IBM Plex Sans JP, sans-serif" font-size="11" font-weight="600" fill="#111827">
        ${cat.shortName}
      </text>
      <text x="${p.x.toFixed(1)}" y="${(p.y + 9).toFixed(1)}" text-anchor="middle" dominant-baseline="middle" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="600" fill="#57534e">
        ${score}%
      </text>
    `;
  }).join('');

  return `
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="Python 6分野スキルレーダーチャート">
      ${gridPolygons}
      ${axes}
      ${baselinePolyHtml}
      <polygon points="${dataPoly}" fill="rgba(0, 82, 204, 0.12)" stroke="#0052cc" stroke-width="2" stroke-linejoin="miter" />
      ${dots}
      ${labels}
    </svg>
  `;
}
