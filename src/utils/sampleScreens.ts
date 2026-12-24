export interface SampleScreen {
  id: string;
  label: string;
  kind: 'desktop' | 'mobile';
  description: string;
  render: () => string;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawAnalyticsDark(): string {
  const w = 1440;
  const h = 900;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Base background
  ctx.fillStyle = '#0c0d11';
  ctx.fillRect(0, 0, w, h);

  // Subtle top ambient wash
  const glow = ctx.createRadialGradient(780, -40, 60, 780, 120, 760);
  glow.addColorStop(0, 'rgba(99, 102, 241, 0.16)');
  glow.addColorStop(1, 'rgba(12, 13, 17, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, 420);

  // Sidebar
  ctx.fillStyle = '#101218';
  ctx.fillRect(0, 0, 248, h);
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(248.5, 0);
  ctx.lineTo(248.5, h);
  ctx.stroke();

  // Brand mark
  roundRect(ctx, 28, 30, 30, 30, 8);
  const logoGrad = ctx.createLinearGradient(28, 30, 58, 60);
  logoGrad.addColorStop(0, '#6366f1');
  logoGrad.addColorStop(1, '#38bdf8');
  ctx.fillStyle = logoGrad;
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Northstar', 70, 51);

  const navItems = [
    { name: 'Overview', active: true },
    { name: 'Revenue', active: false },
    { name: 'Customers', active: false },
    { name: 'Funnels', active: false },
    { name: 'Campaigns', active: false },
    { name: 'Billing', active: false },
    { name: 'Settings', active: false },
  ];
  navItems.forEach((item, idx) => {
    const ny = 104 + idx * 44;
    if (item.active) {
      roundRect(ctx, 18, ny - 10, 212, 36, 9);
      ctx.fillStyle = 'rgba(255,255,255,0.07)';
      ctx.fill();
      ctx.fillStyle = '#ffffff';
    } else {
      ctx.fillStyle = '#8e95a5';
    }
    roundRect(ctx, 32, ny + 3, 10, 10, 3);
    ctx.fillStyle = item.active ? '#818cf8' : 'rgba(148,163,184,0.35)';
    ctx.fill();
    ctx.fillStyle = item.active ? '#f4f4f5' : '#94a3b8';
    ctx.font = item.active ? '600 14px "DM Sans", sans-serif' : '500 14px "DM Sans", sans-serif';
    ctx.fillText(item.name, 54, ny + 13);
  });

  // Sidebar footer profile
  roundRect(ctx, 20, h - 76, 208, 54, 12);
  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(46, h - 49, 15, 0, Math.PI * 2);
  ctx.fillStyle = '#4f46e5';
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('ML', 37, h - 45);
  ctx.font = '600 13px "DM Sans", sans-serif';
  ctx.fillStyle = '#e4e4e7';
  ctx.fillText('Maya Lin', 72, h - 52);
  ctx.font = '400 11px "DM Sans", sans-serif';
  ctx.fillStyle = '#71717a';
  ctx.fillText('Growth Team', 72, h - 36);

  // Header area
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Revenue Overview', 288, 58);
  ctx.fillStyle = '#71717a';
  ctx.font = '400 14px "DM Sans", sans-serif';
  ctx.fillText('Quarter-to-date recurring performance · Updated 2 min ago', 288, 84);

  // Date selector pill button
  roundRect(ctx, 1188, 34, 122, 38, 9);
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.09)';
  ctx.stroke();
  ctx.fillStyle = '#e4e4e7';
  ctx.font = '500 13px "DM Sans", sans-serif';
  ctx.fillText('Last 90 days', 1210, 58);

  roundRect(ctx, 1322, 34, 82, 38, 9);
  ctx.fillStyle = '#6366f1';
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '600 13px "DM Sans", sans-serif';
  ctx.fillText('Export', 1342, 58);

  // KPI row
  const kpis = [
    { label: 'Monthly Recurring', val: '$184,920', delta: '+18.4%', color: '#34d399' },
    { label: 'Net Retention', val: '126.2%', delta: '+4.1%', color: '#34d399' },
    { label: 'Active Workspaces', val: '4,218', delta: '+312', color: '#818cf8' },
    { label: 'Avg. Deal Size', val: '$1,480', delta: '+9.7%', color: '#38bdf8' },
  ];
  kpis.forEach((k, i) => {
    const x = 288 + i * 283;
    const y = 118;
    roundRect(ctx, x, y, 267, 122, 16);
    ctx.fillStyle = '#141720';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.07)';
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 13px "DM Sans", sans-serif';
    ctx.fillText(k.label, x + 22, y + 34);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 30px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(k.val, x + 22, y + 78);

    ctx.fillStyle = k.color;
    ctx.font = '600 13px "JetBrains Mono", monospace';
    ctx.fillText(k.delta + ' vs last qtr', x + 22, y + 104);
  });

  // Main chart card
  roundRect(ctx, 288, 266, 760, 396, 18);
  ctx.fillStyle = '#141720';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.07)';
  ctx.stroke();

  ctx.fillStyle = '#f4f4f5';
  ctx.font = '600 17px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('MRR Trajectory', 316, 308);
  ctx.fillStyle = '#71717a';
  ctx.font = '400 13px "DM Sans", sans-serif';
  ctx.fillText('Enterprise vs Self-Serve subscriptions', 316, 330);

  // Grid lines
  for (let g = 0; g < 5; g++) {
    const gy = 374 + g * 58;
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(316, gy);
    ctx.lineTo(1018, gy);
    ctx.stroke();
  }

  // Area curve
  const pts = [
    [316, 560],
    [388, 535],
    [460, 502],
    [532, 514],
    [604, 466],
    [676, 448],
    [748, 418],
    [820, 428],
    [892, 392],
    [964, 376],
    [1018, 360],
  ];
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    const prev = pts[i - 1];
    const curr = pts[i];
    const cx = (prev[0] + curr[0]) / 2;
    ctx.bezierCurveTo(cx, prev[1], cx, curr[1], curr[0], curr[1]);
  }
  ctx.lineTo(1018, 606);
  ctx.lineTo(316, 606);
  ctx.closePath();
  const areaGrad = ctx.createLinearGradient(0, 355, 0, 610);
  areaGrad.addColorStop(0, 'rgba(99, 102, 241, 0.36)');
  areaGrad.addColorStop(1, 'rgba(99, 102, 241, 0.0)');
  ctx.fillStyle = areaGrad;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    const prev = pts[i - 1];
    const curr = pts[i];
    const cx = (prev[0] + curr[0]) / 2;
    ctx.bezierCurveTo(cx, prev[1], cx, curr[1], curr[0], curr[1]);
  }
  ctx.strokeStyle = '#818cf8';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Secondary cyan curve
  const pts2 = [
    [316, 590],
    [388, 578],
    [460, 566],
    [532, 558],
    [604, 540],
    [676, 534],
    [748, 518],
    [820, 508],
    [892, 492],
    [964, 484],
    [1018, 466],
  ];
  ctx.beginPath();
  ctx.moveTo(pts2[0][0], pts2[0][1]);
  for (let i = 1; i < pts2.length; i++) {
    const prev = pts2[i - 1];
    const curr = pts2[i];
    const cx = (prev[0] + curr[0]) / 2;
    ctx.bezierCurveTo(cx, prev[1], cx, curr[1], curr[0], curr[1]);
  }
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Highlight point
  ctx.beginPath();
  ctx.arc(892, 392, 6, 0, Math.PI * 2);
  ctx.fillStyle = '#0c0d11';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#818cf8';
  ctx.stroke();

  // Months
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];
  ctx.fillStyle = '#64748b';
  ctx.font = '500 12px "JetBrains Mono", monospace';
  months.forEach((m, i) => {
    ctx.fillText(m, 308 + i * 68, 636);
  });

  // Right card: Top channels
  roundRect(ctx, 1072, 266, 332, 396, 18);
  ctx.fillStyle = '#141720';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.07)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = '#f4f4f5';
  ctx.font = '600 17px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Acquisition Channels', 1100, 308);

  const channels = [
    { name: 'Organic Search', pct: 0.78, val: '$74.2k', color: '#818cf8' },
    { name: 'Partner Referrals', pct: 0.56, val: '$48.9k', color: '#38bdf8' },
    { name: 'Product Hunt', pct: 0.42, val: '$32.4k', color: '#34d399' },
    { name: 'Paid Social', pct: 0.28, val: '$19.1k', color: '#f59e0b' },
    { name: 'Direct Traffic', pct: 0.19, val: '$10.3k', color: '#c084fc' },
  ];
  channels.forEach((ch, idx) => {
    const cy = 362 + idx * 58;
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '500 13px "DM Sans", sans-serif';
    ctx.fillText(ch.name, 1100, cy);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 13px "JetBrains Mono", monospace';
    ctx.fillText(ch.val, 1322, cy);
    roundRect(ctx, 1100, cy + 12, 276, 8, 4);
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    ctx.fill();
    roundRect(ctx, 1100, cy + 12, 276 * ch.pct, 8, 4);
    ctx.fillStyle = ch.color;
    ctx.fill();
  });

  // Bottom activity table
  roundRect(ctx, 288, 686, 1116, 180, 18);
  ctx.fillStyle = '#141720';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.07)';
  ctx.stroke();

  ctx.fillStyle = '#f4f4f5';
  ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Recent Expansions', 316, 724);

  const rows = [
    ['Kestrel Studio', 'Enterprise Plan', '+$2,400 / mo', 'Annual', 'Completed'],
    ['Monarch Audio', 'Scale Plan', '+$890 / mo', 'Monthly', 'Completed'],
    ['Atelier Nord', 'Enterprise Plan', '+$3,600 / mo', 'Annual', 'Processing'],
  ];
  rows.forEach((row, r) => {
    const ry = 766 + r * 36;
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    if (r > 0) {
      ctx.fillRect(316, ry - 22, 1060, 1);
    }
    ctx.fillStyle = '#f1f5f9';
    ctx.font = '600 13px "DM Sans", sans-serif';
    ctx.fillText(row[0], 316, ry);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '400 13px "DM Sans", sans-serif';
    ctx.fillText(row[1], 590, ry);
    ctx.fillStyle = '#34d399';
    ctx.font = '600 13px "JetBrains Mono", monospace';
    ctx.fillText(row[2], 820, ry);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '400 13px "DM Sans", sans-serif';
    ctx.fillText(row[3], 1060, ry);
    ctx.fillStyle = row[4] === 'Completed' ? '#34d399' : '#fbbf24';
    ctx.font = '500 13px "DM Sans", sans-serif';
    ctx.fillText(row[4], 1280, ry);
  });

  return canvas.toDataURL('image/png');
}

function drawEditorialLight(): string {
  const w = 1440;
  const h = 900;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#faf9f7';
  ctx.fillRect(0, 0, w, h);

  // Subtle top bar
  ctx.fillStyle = '#141413';
  ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Verve Press', 76, 62);
  const links = ['Product', 'Customers', 'Pricing', 'Journal'];
  ctx.font = '500 15px "DM Sans", sans-serif';
  ctx.fillStyle = '#57534e';
  links.forEach((l, i) => ctx.fillText(l, 540 + i * 110, 62));

  roundRect(ctx, 1244, 36, 120, 42, 99);
  ctx.fillStyle = '#141413';
  ctx.fill();
  ctx.fillStyle = '#faf9f7';
  ctx.font = '600 14px "DM Sans", sans-serif';
  ctx.fillText('Start Free', 1272, 62);

  // Hero Headline
  ctx.fillStyle = '#78716c';
  ctx.font = '500 15px "DM Sans", sans-serif';
  ctx.fillText('Design systems · Built for product teams', 76, 198);

  ctx.fillStyle = '#141413';
  ctx.font = '700 72px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Ship clearer', 76, 286);
  ctx.fillText('interfaces faster.', 76, 366);

  ctx.fillStyle = '#57534e';
  ctx.font = '400 21px "DM Sans", sans-serif';
  ctx.fillText('Unify tokens, component specs, and live release reviews', 76, 434);
  ctx.fillText('in a calm workspace built for modern design engineering.', 76, 466);

  // Buttons
  roundRect(ctx, 76, 514, 186, 54, 12);
  ctx.fillStyle = '#141413';
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '600 16px "DM Sans", sans-serif';
  ctx.fillText('Create workspace', 104, 546);

  roundRect(ctx, 278, 514, 166, 54, 12);
  ctx.strokeStyle = '#d6d3d1';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#141413';
  ctx.font = '600 16px "DM Sans", sans-serif';
  ctx.fillText('Read the guide', 306, 546);

  // Visual feature block on right
  roundRect(ctx, 780, 152, 584, 592, 28);
  const cardGrad = ctx.createLinearGradient(780, 152, 1364, 744);
  cardGrad.addColorStop(0, '#e7e5e4');
  cardGrad.addColorStop(0.5, '#f5f0e8');
  cardGrad.addColorStop(1, '#d6ccc2');
  ctx.fillStyle = cardGrad;
  ctx.fill();

  // Floating inner UI card
  ctx.save();
  ctx.shadowColor = 'rgba(20,20,19,0.14)';
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 24;
  roundRect(ctx, 844, 232, 456, 432, 22);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = '#1c1917';
  ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Design Tokens', 884, 288);
  ctx.fillStyle = '#78716c';
  ctx.font = '400 14px "DM Sans", sans-serif';
  ctx.fillText('Synced across Figma, iOS, and Web', 884, 314);

  const swatches = [
    ['Obsidian', '#18181b'],
    ['Alabaster', '#f4f4f0'],
    ['Indigo Core', '#4f46e5'],
    ['Sage Mist', '#4d7c6f'],
  ];
  swatches.forEach(([name, hex], i) => {
    const sy = 360 + i * 70;
    roundRect(ctx, 884, sy, 48, 48, 12);
    ctx.fillStyle = hex;
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.08)';
    ctx.stroke();
    ctx.fillStyle = '#1c1917';
    ctx.font = '600 15px "DM Sans", sans-serif';
    ctx.fillText(name, 950, sy + 20);
    ctx.fillStyle = '#78716c';
    ctx.font = '400 13px "JetBrains Mono", monospace';
    ctx.fillText(hex, 950, sy + 40);
  });

  // Footer strip stats
  ctx.strokeStyle = '#e7e5e4';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(76, 780);
  ctx.lineTo(1364, 780);
  ctx.stroke();

  const metrics = [
    ['18,400+', 'Product teams shipping weekly'],
    ['4.2×', 'Faster handoff from spec to PR'],
    ['99.98%', 'Token sync reliability'],
  ];
  metrics.forEach(([num, label], i) => {
    const mx = 76 + i * 440;
    ctx.fillStyle = '#141413';
    ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(num, mx, 830);
    ctx.fillStyle = '#78716c';
    ctx.font = '400 14px "DM Sans", sans-serif';
    ctx.fillText(label, mx, 856);
  });

  return canvas.toDataURL('image/png');
}

function drawCodeEditor(): string {
  const w = 1440;
  const h = 900;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0d1117';
  ctx.fillRect(0, 0, w, h);

  // Top tab strip
  ctx.fillStyle = '#090c10';
  ctx.fillRect(0, 0, w, 54);
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fillRect(0, 54, w, 1);

  // Left file tree
  ctx.fillStyle = '#0b0e14';
  ctx.fillRect(0, 55, 280, h - 55);
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fillRect(280, 55, 1, h - 55);

  const tabs = ['canvasEngine.ts', 'colorMatch.ts', 'presets.ts'];
  tabs.forEach((tab, i) => {
    const tx = 280 + i * 190;
    if (i === 0) {
      ctx.fillStyle = '#0d1117';
      ctx.fillRect(tx, 0, 190, 55);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(tx, 52, 190, 2);
      ctx.fillStyle = '#f1f5f9';
    } else {
      ctx.fillStyle = '#64748b';
    }
    ctx.font = '500 14px "JetBrains Mono", monospace';
    ctx.fillText(tab, tx + 24, 33);
  });

  ctx.fillStyle = '#64748b';
  ctx.font = '600 12px "DM Sans", sans-serif';
  ctx.fillText('EXPLORER', 28, 92);

  const files = [
    ['src', 0, '#94a3b8'],
    ['engine', 1, '#94a3b8'],
    ['canvasEngine.ts', 2, '#38bdf8'],
    ['colorMatch.ts', 2, '#cbd5e1'],
    ['projection.ts', 2, '#cbd5e1'],
    ['components', 1, '#94a3b8'],
    ['Viewport.tsx', 2, '#cbd5e1'],
    ['Inspector.tsx', 2, '#cbd5e1'],
    ['DeviceFrame.tsx', 2, '#cbd5e1'],
    ['package.json', 0, '#cbd5e1'],
  ] as const;

  files.forEach(([name, indent, color], idx) => {
    const fy = 128 + idx * 36;
    if (name === 'canvasEngine.ts') {
      roundRect(ctx, 14, fy - 20, 252, 30, 6);
      ctx.fillStyle = 'rgba(56,189,248,0.12)';
      ctx.fill();
    }
    ctx.fillStyle = color;
    ctx.font = '400 14px "JetBrains Mono", monospace';
    ctx.fillText(name, 28 + indent * 20, fy);
  });

  // Syntax highlighted code lines
  const lines: Array<Array<[string, string]>> = [
    [['import', '#ff7b72'], [' { ', '#c9d1d9'], ['projectQuad', '#d2a8ff'], [' } ', '#c9d1d9'], ['from', '#ff7b72'], [' \'./projection\'', '#a5d6ff']],
    [['import', '#ff7b72'], [' type ', '#ff7b72'], ['{ RenderOptions }', '#ffa657'], [' from ', '#ff7b72'], ['\'../types\'', '#a5d6ff']],
    [['', '#c9d1d9']],
    [['export async function ', '#ff7b72'], ['composeFrame', '#d2a8ff'], ['(', '#c9d1d9']],
    [['  source', '#ffa657'], [': ', '#79c0ff'], ['HTMLImageElement', '#7ee787'], [',', '#c9d1d9']],
    [['  options', '#ffa657'], [': ', '#79c0ff'], ['RenderOptions', '#7ee787']],
    [['): ', '#c9d1d9'], ['Promise', '#7ee787'], ['<', '#c9d1d9'], ['Blob', '#7ee787'], ['> {', '#c9d1d9']],
    [['  const ', '#ff7b72'], ['scale', '#79c0ff'], [' = options.pixelRatio ?? ', '#c9d1d9'], ['2', '#a5d6ff']],
    [['  const ', '#ff7b72'], ['canvas', '#79c0ff'], [' = document.', '#c9d1d9'], ['createElement', '#d2a8ff'], ['(\'canvas\')', '#a5d6ff']],
    [['  canvas.width = options.width * scale', '#c9d1d9']],
    [['  canvas.height = options.height * scale', '#c9d1d9']],
    [['', '#c9d1d9']],
    [['  const ', '#ff7b72'], ['ctx', '#79c0ff'], [' = canvas.', '#c9d1d9'], ['getContext', '#d2a8ff'], ['(\'2d\')!', '#a5d6ff']],
    [['  ctx.', '#c9d1d9'], ['scale', '#d2a8ff'], ['(scale, scale)', '#c9d1d9']],
    [['', '#c9d1d9']],
    [['  // Render studio gradient & film grain', '#8b949e']],
    [['  await ', '#ff7b72'], ['drawBackdrop', '#d2a8ff'], ['(ctx, options.background)', '#c9d1d9']],
    [['  drawAmbientShadow', '#d2a8ff'], ['(ctx, options.shadow)', '#c9d1d9']],
    [['', '#c9d1d9']],
    [['  // Apply perspective transform mesh', '#8b949e']],
    [['  return ', '#ff7b72'], ['projectQuad', '#d2a8ff'], ['(ctx, source, {', '#c9d1d9']],
    [['    rotateX: options.tilt.x,', '#c9d1d9']],
    [['    rotateY: options.tilt.y,', '#c9d1d9']],
    [['    radius: options.cornerRadius', '#c9d1d9']],
    [['  })', '#c9d1d9']],
    [['}', '#c9d1d9']],
  ];

  lines.forEach((tokens, i) => {
    const ly = 112 + i * 30;
    ctx.fillStyle = '#484f58';
    ctx.font = '400 16px "JetBrains Mono", monospace';
    ctx.fillText(String(i + 1).padStart(2, ' '), 316, ly);

    let x = 368;
    tokens.forEach(([text, color]) => {
      ctx.fillStyle = color;
      ctx.fillText(text, x, ly);
      x += ctx.measureText(text).width;
    });
  });

  return canvas.toDataURL('image/png');
}

function drawMobileFinance(): string {
  const w = 900;
  const h = 1950;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#09090d';
  ctx.fillRect(0, 0, w, h);

  // Subtle top glow
  const g = ctx.createRadialGradient(450, 120, 40, 450, 180, 620);
  g.addColorStop(0, 'rgba(56, 189, 248, 0.22)');
  g.addColorStop(1, 'rgba(9, 9, 13, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, 700);

  // Status bar
  ctx.fillStyle = '#f8fafc';
  ctx.font = '600 32px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('9:41', 78, 76);

  // Greeting
  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 30px "DM Sans", sans-serif';
  ctx.fillText('Total Balance', 64, 210);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 94px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('$42,816', 64, 310);
  ctx.fillStyle = '#34d399';
  ctx.font = '600 30px "JetBrains Mono", monospace';
  ctx.fillText('+$3,412 this month', 64, 366);

  // Virtual Card
  roundRect(ctx, 64, 430, 772, 464, 46);
  const cardGrad = ctx.createLinearGradient(64, 430, 836, 894);
  cardGrad.addColorStop(0, '#1e293b');
  cardGrad.addColorStop(0.45, '#312e81');
  cardGrad.addColorStop(1, '#0f172a');
  ctx.fillStyle = cardGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = '700 34px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('MERIDIAN', 124, 514);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.font = '500 28px "JetBrains Mono", monospace';
  ctx.fillText('••••  ••••  ••••  4829', 124, 728);
  ctx.fillStyle = '#f8fafc';
  ctx.font = '600 28px "DM Sans", sans-serif';
  ctx.fillText('ELENA ROSSI', 124, 818);
  ctx.fillText('09 / 29', 648, 818);

  // Action row
  const actions = ['Send', 'Add', 'Swap', 'More'];
  actions.forEach((a, i) => {
    const ax = 64 + i * 200;
    roundRect(ctx, ax, 954, 172, 114, 28);
    ctx.fillStyle = '#15161e';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.stroke();
    ctx.fillStyle = '#f1f5f9';
    ctx.font = '600 30px "DM Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(a, ax + 86, 1022);
    ctx.textAlign = 'left';
  });

  // Recent Transactions
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 38px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Recent Activity', 64, 1170);

  const txns = [
    ['Figma Pro', 'Software · Today', '-$45.00', '#a78bfa'],
    ['Linear Labs', 'Workspace · Yesterday', '-$16.00', '#60a5fa'],
    ['Stripe Payout', 'Transfer · Oct 12', '+$4,250.00', '#34d399'],
    ['Blue Bottle Coffee', 'Dining · Oct 11', '-$7.85', '#fb923c'],
    ['Apple Cloud+', 'Storage · Oct 09', '-$9.99', '#38bdf8'],
  ];
  txns.forEach(([title, sub, amt, col], idx) => {
    const ty = 1236 + idx * 124;
    roundRect(ctx, 64, ty, 772, 104, 26);
    ctx.fillStyle = '#12131b';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(124, ty + 52, 28, 0, Math.PI * 2);
    ctx.fillStyle = col + '28';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(124, ty + 52, 12, 0, Math.PI * 2);
    ctx.fillStyle = col;
    ctx.fill();

    ctx.fillStyle = '#f8fafc';
    ctx.font = '600 30px "DM Sans", sans-serif';
    ctx.fillText(title, 180, ty + 46);
    ctx.fillStyle = '#71717a';
    ctx.font = '400 24px "DM Sans", sans-serif';
    ctx.fillText(sub, 180, ty + 80);
    ctx.textAlign = 'right';
    ctx.fillStyle = amt.startsWith('+') ? '#34d399' : '#f1f5f9';
    ctx.font = '600 30px "JetBrains Mono", monospace';
    ctx.fillText(amt, 800, ty + 62);
    ctx.textAlign = 'left';
  });

  return canvas.toDataURL('image/png');
}

function drawMobileAudio(): string {
  const w = 900;
  const h = 1950;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#1e293b');
  bg.addColorStop(0.55, '#0f172a');
  bg.addColorStop(1, '#020617');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.font = '600 32px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('9:41', 78, 76);

  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.font = '600 24px "DM Sans", sans-serif';
  ctx.fillText('PLAYING FROM ALBUM', w / 2, 186);
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 30px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Quiet Horizons', w / 2, 232);
  ctx.textAlign = 'left';

  // Album art card
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 70;
  ctx.shadowOffsetY = 36;
  roundRect(ctx, 84, 308, 732, 732, 48);
  const art = ctx.createLinearGradient(84, 308, 816, 1040);
  art.addColorStop(0, '#0ea5e9');
  art.addColorStop(0.5, '#6366f1');
  art.addColorStop(1, '#ec4899');
  ctx.fillStyle = art;
  ctx.fill();
  ctx.restore();

  // Concentric minimalist rings on album art
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 4;
  [120, 190, 260].forEach((rad) => {
    ctx.beginPath();
    ctx.arc(450, 674, rad, 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.beginPath();
  ctx.arc(450, 674, 48, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.fill();

  // Song title
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 58px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Midnight Glass', 84, 1188);
  ctx.fillStyle = 'rgba(255,255,255,0.68)';
  ctx.font = '500 34px "DM Sans", sans-serif';
  ctx.fillText('Soraia & The Studio Ensemble', 84, 1244);

  // Scrubber
  roundRect(ctx, 84, 1344, 732, 12, 6);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fill();
  roundRect(ctx, 84, 1344, 412, 12, 6);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(496, 1350, 18, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();

  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.font = '500 24px "JetBrains Mono", monospace';
  ctx.fillText('2:18', 84, 1404);
  ctx.textAlign = 'right';
  ctx.fillText('4:06', 816, 1404);
  ctx.textAlign = 'left';

  // Play circle
  ctx.beginPath();
  ctx.arc(450, 1554, 76, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  // Pause bars
  roundRect(ctx, 428, 1524, 15, 60, 6);
  ctx.fillStyle = '#0f172a';
  ctx.fill();
  roundRect(ctx, 457, 1524, 15, 60, 6);
  ctx.fill();

  // Prev / next triangles
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath();
  ctx.moveTo(270, 1522);
  ctx.lineTo(222, 1554);
  ctx.lineTo(270, 1586);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(630, 1522);
  ctx.lineTo(678, 1554);
  ctx.lineTo(630, 1586);
  ctx.closePath();
  ctx.fill();

  // Audio waveform at bottom
  const bars = 36;
  for (let i = 0; i < bars; i++) {
    const bx = 84 + i * 20.6;
    const bh = 22 + Math.abs(Math.sin(i * 0.52) * Math.cos(i * 0.21)) * 72;
    roundRect(ctx, bx, 1780 - bh / 2, 10, bh, 5);
    ctx.fillStyle = i < 20 ? 'rgba(56, 189, 248, 0.85)' : 'rgba(255,255,255,0.18)';
    ctx.fill();
  }

  return canvas.toDataURL('image/png');
}

const cache = new Map<string, string>();

export const SAMPLE_SCREENS: SampleScreen[] = [
  {
    id: 'analytics-dark',
    label: 'SaaS Dashboard',
    kind: 'desktop',
    description: 'Dark analytics workspace',
    render: drawAnalyticsDark,
  },
  {
    id: 'editorial-light',
    label: 'Landing Page',
    kind: 'desktop',
    description: 'Clean editorial hero',
    render: drawEditorialLight,
  },
  {
    id: 'code-editor',
    label: 'Code Studio',
    kind: 'desktop',
    description: 'TypeScript editor view',
    render: drawCodeEditor,
  },
  {
    id: 'mobile-finance',
    label: 'Finance App',
    kind: 'mobile',
    description: 'Dark mobile wallet UI',
    render: drawMobileFinance,
  },
  {
    id: 'mobile-audio',
    label: 'Audio Player',
    kind: 'mobile',
    description: 'Minimalist music screen',
    render: drawMobileAudio,
  },
];

export function getSampleScreenUrl(id: string): string {
  const cached = cache.get(id);
  if (cached) return cached;
  const item = SAMPLE_SCREENS.find((s) => s.id === id) ?? SAMPLE_SCREENS[0];
  const url = item.render();
  cache.set(item.id, url);
  return url;
}
