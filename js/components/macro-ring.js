// SVG donut chart for calorie/macro display
export function renderMacroRing(current, target, { size = 120, strokeWidth = 10, color = 'var(--accent)', label = '', animate = true } = {}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.min(current / (target || 1), 1.5);
  const offset = circumference - (pct * circumference);

  const container = document.createElement('div');
  container.className = 'macro-ring';
  container.style.cssText = `width:${size}px;height:${size}px;position:relative;display:inline-flex;align-items:center;justify-content:center;`;

  container.innerHTML = `
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="transform:rotate(-90deg);position:absolute;top:0;left:0;">
      <circle cx="${size/2}" cy="${size/2}" r="${radius}"
        fill="none" stroke="var(--bg-elevated)" stroke-width="${strokeWidth}"/>
      <circle cx="${size/2}" cy="${size/2}" r="${radius}"
        fill="none" stroke="${color}" stroke-width="${strokeWidth}"
        stroke-linecap="round"
        stroke-dasharray="${circumference}"
        stroke-dashoffset="${animate ? circumference : offset}"
        style="--ring-circumference:${circumference};--ring-offset:${offset};${animate ? `animation:ringFill 800ms var(--ease-out) forwards;animation-delay:200ms;` : ''}"/>
    </svg>
    <div style="text-align:center;position:relative;z-index:1;">
      <div style="font-family:var(--font-display);font-size:${size > 100 ? 'var(--fs-lg)' : 'var(--fs-base)'};font-weight:var(--fw-bold);line-height:1;">
        ${Math.round(current)}
      </div>
      ${label ? `<div style="font-size:var(--fs-xs);color:var(--text-muted);margin-top:2px;">${label}</div>` : ''}
    </div>
  `;

  return container;
}

// Mini ring for dashboard day cards
export function renderMiniRing(current, target, color = 'var(--accent)') {
  return renderMacroRing(current, target, { size: 48, strokeWidth: 5, color, animate: false });
}

// Macro breakdown bars (horizontal)
export function renderMacroBreakdown(protein_g, carb_g, fat_g, targets) {
  const container = document.createElement('div');
  container.style.cssText = 'display:flex;flex-direction:column;gap:8px;';

  const bars = [
    { label: 'Protein', value: protein_g, target: targets.protein_g, color: 'var(--protein)', unit: 'g' },
    { label: 'Carbs', value: carb_g, target: targets.carb_g, color: 'var(--carbs)', unit: 'g' },
    { label: 'Fat', value: fat_g, target: targets.fat_g, color: 'var(--fat)', unit: 'g' }
  ];

  for (const bar of bars) {
    const pct = Math.min((bar.value / (bar.target || 1)) * 100, 100);
    container.innerHTML += `
      <div>
        <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
          <span style="font-size:var(--fs-xs);font-weight:var(--fw-medium);">${bar.label}</span>
          <span style="font-size:var(--fs-xs);color:var(--text-secondary);">${Math.round(bar.value)}${bar.unit} / ${Math.round(bar.target)}${bar.unit}</span>
        </div>
        <div class="progress-bar">
          <div class="progress-bar__fill" style="width:${pct}%;background:${bar.color};"></div>
        </div>
      </div>
    `;
  }

  return container;
}
