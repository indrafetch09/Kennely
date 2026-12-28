import { STAT_AXES, type QuestEvaluationResult } from '@kennely-quest/shared';
import { CAREER_SPRITES } from '@/data/careers';

export interface ExportResultPngOptions {
  result: QuestEvaluationResult;
  playerName?: string;
  isIndonesian: boolean;
  labels: {
    eyebrow: string;
    formBadge: string;
    statsTitle: string;
    whyTitle: string;
    domainLabel: string;
    domainValue: string;
    matchLabel: string;
    archetypeLabel: string;
    runnerUpsTitle: string;
    footerCta: string;
    axisNames: Record<(typeof STAT_AXES)[number], string>;
    reasons: Array<{ tag: string; text: string }>;
    fallbackReason: string;
    matchSuffix: (value: number) => string;
  };
}

const PALETTE = {
  canvas: '#141918',
  surface: '#1c2321',
  surfaceAlt: '#242d2a',
  badgeDark: '#0b0e0d',
  spriteBg: '#faf3e3',
  ink: '#f2ece0',
  muted: '#a8b3af',
  inkOnGold: '#141918',
  gold: '#e0a82e',
  goldRadar: 'rgba(224, 168, 46, 0.34)',
  sageSurface: '#26534a',
  sageText: '#5ec2af',
} as const;

const WIDTH = 1080;
const HEIGHT = 1350;
const FONT_PIXEL = '"Press Start 2P", monospace';
const FONT_MONO = '"Departure Mono", monospace';

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }

  if (current) {
    if (lines.length === maxLines - 1) {
      const remainingIdx = lines.join(' ').split(/\s+/).filter(Boolean).length;
      const tail = words.slice(remainingIdx).join(' ');
      let clipped = tail;
      while (
        clipped.length > 3 &&
        ctx.measureText(`${clipped}...`).width > maxWidth
      ) {
        clipped = clipped.slice(0, -1);
      }
      lines.push(clipped !== tail ? `${clipped.trimEnd()}...` : tail);
    } else {
      lines.push(current);
    }
  }

  return lines.slice(0, maxLines);
}

function drawBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  stroke: string = PALETTE.ink,
  lineWidth = 4
) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  if (lineWidth > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.strokeRect(
      x + lineWidth / 2,
      y + lineWidth / 2,
      w - lineWidth,
      h - lineWidth
    );
  }
}

function drawSpriteContained(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  x: number,
  y: number,
  w: number,
  h: number
) {
  if (!img || !img.naturalWidth || !img.naturalHeight) return;
  const scale = Math.min(w / img.naturalWidth, h / img.naturalHeight);
  const drawW = img.naturalWidth * scale;
  const drawH = img.naturalHeight * scale;
  const dx = x + (w - drawW) / 2;
  const dy = y + (h - drawH) / 2;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, dx, dy, drawW, drawH);
  ctx.imageSmoothingEnabled = true;
}

function drawRadar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  stats: QuestEvaluationResult['stats'],
  axisNames: Record<(typeof STAT_AXES)[number], string>
) {
  const total = STAT_AXES.length;
  const getPt = (idx: number, r: number) => {
    const angle = (Math.PI * 2 * idx) / total - Math.PI / 2;
    return {
      x: cx + Math.cos(angle) * r,
      y: cy + Math.sin(angle) * r,
    };
  };

  // Concentric rings
  for (const level of [0.25, 0.5, 0.75, 1]) {
    ctx.beginPath();
    STAT_AXES.forEach((_, idx) => {
      const pt = getPt(idx, radius * level);
      if (idx === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    });
    ctx.closePath();
    ctx.strokeStyle =
      level === 1 ? 'rgba(242, 236, 224, 0.55)' : 'rgba(242, 236, 224, 0.2)';
    ctx.lineWidth = level === 1 ? 2 : 1.5;
    ctx.stroke();
  }

  // Axis spokes
  ctx.strokeStyle = 'rgba(242, 236, 224, 0.25)';
  ctx.lineWidth = 1.5;
  STAT_AXES.forEach((_, idx) => {
    const pt = getPt(idx, radius);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  });

  // Data polygon
  const dataPts = STAT_AXES.map((axis, idx) => {
    const value = Math.max(0, Math.min(100, stats[axis]));
    return getPt(idx, (value / 100) * radius);
  });

  ctx.beginPath();
  dataPts.forEach((pt, idx) => {
    if (idx === 0) ctx.moveTo(pt.x, pt.y);
    else ctx.lineTo(pt.x, pt.y);
  });
  ctx.closePath();
  ctx.fillStyle = PALETTE.goldRadar;
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Vertex squares
  dataPts.forEach((pt) => {
    ctx.fillStyle = PALETTE.gold;
    ctx.fillRect(pt.x - 4, pt.y - 4, 8, 8);
    ctx.strokeStyle = PALETTE.inkOnGold;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(pt.x - 4, pt.y - 4, 8, 8);
  });

  // Axis labels
  const labelRadius = radius + 28;
  STAT_AXES.forEach((axis, idx) => {
    const pt = getPt(idx, labelRadius);
    const label = axisNames[axis];
    const value = Math.round(stats[axis]);
    const isTopOrBottom = Math.abs(pt.x - cx) < 12;
    ctx.textAlign = isTopOrBottom ? 'center' : pt.x > cx ? 'left' : 'right';
    ctx.textBaseline = 'middle';

    ctx.font = `14px ${FONT_MONO}`;
    const lines =
      label.length > 11 && label.includes(' ')
        ? (() => {
            const words = label.split(' ');
            const mid = Math.ceil(words.length / 2);
            return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
          })()
        : [label];

    const startY = lines.length > 1 ? pt.y - 12 : pt.y - 6;
    ctx.fillStyle = PALETTE.ink;
    lines.forEach((line, lineIdx) => {
      ctx.fillText(line, pt.x, startY + lineIdx * 17);
    });

    ctx.font = `11px ${FONT_PIXEL}`;
    ctx.fillStyle = PALETTE.sageText;
    ctx.fillText(String(value), pt.x, lines.length > 1 ? pt.y + 22 : pt.y + 13);
  });
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

/**
 * Renders the Kennely Quest career result card directly onto an offscreen 1080×1350
 * HTML5 Canvas and triggers a PNG download.
 */
export async function exportResultToPng({
  result,
  playerName,
  isIndonesian,
  labels,
}: ExportResultPngOptions): Promise<void> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    await document.fonts.ready;
  }

  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Unable to initialize canvas 2D context');
  }

  const [heroImg, ...runnerImgs] = await Promise.all([
    loadImage(CAREER_SPRITES[result.spriteId]),
    ...result.runnerUps.map((r) => loadImage(CAREER_SPRITES[r.spriteId])),
  ]);

  // Background
  ctx.fillStyle = PALETTE.canvas;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  const pad = 56;
  const contentW = WIDTH - pad * 2;

  // Top brand header
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `18px ${FONT_PIXEL}`;
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText('kennely.quest', WIDTH / 2, 54);

  // Hero card
  const heroY = 92;
  const heroH = 264;
  drawBox(ctx, pad, heroY, contentW, heroH, PALETTE.surface);

  const spriteBoxSize = 212;
  const spriteBoxX = pad + contentW - spriteBoxSize - 26;
  const spriteBoxY = heroY + (heroH - spriteBoxSize) / 2;
  drawBox(
    ctx,
    spriteBoxX,
    spriteBoxY,
    spriteBoxSize,
    spriteBoxSize,
    PALETTE.spriteBg
  );
  drawSpriteContained(
    ctx,
    heroImg,
    spriteBoxX + 16,
    spriteBoxY + 16,
    spriteBoxSize - 32,
    spriteBoxSize - 32
  );

  // Hero left text
  const textX = pad + 32;
  const textMaxW = spriteBoxX - textX - 28;
  const primaryTitle = isIndonesian ? result.careerTitle : result.careerEn;
  const secondaryTitle = isIndonesian ? result.careerEn : result.careerTitle;

  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.font = `16px ${FONT_MONO}`;
  ctx.fillStyle = PALETTE.sageText;
  ctx.fillText(
    `${labels.eyebrow} · ${result.characterArchetype}`,
    textX,
    heroY + 30
  );

  ctx.font = `26px ${FONT_PIXEL}`;
  ctx.fillStyle = PALETTE.gold;
  const titleLines = wrapText(ctx, primaryTitle, textMaxW, 3);
  titleLines.forEach((line, idx) => {
    ctx.fillText(line, textX, heroY + 66 + idx * 38);
  });

  const subY = heroY + 72 + titleLines.length * 38;
  ctx.font = `17px ${FONT_MONO}`;
  ctx.fillStyle = PALETTE.muted;
  const subLines = wrapText(ctx, secondaryTitle, textMaxW, 1);
  if (subLines[0]) {
    ctx.fillText(subLines[0], textX, subY);
  }

  // Career number badge
  const badgeY = heroY + heroH - 56;
  ctx.font = `12px ${FONT_PIXEL}`;
  const badgeW = Math.min(
    textMaxW,
    Math.ceil(ctx.measureText(labels.formBadge).width) + 28
  );
  drawBox(ctx, textX, badgeY, badgeW, 32, PALETTE.badgeDark, PALETTE.ink, 3);
  ctx.fillStyle = PALETTE.ink;
  ctx.textBaseline = 'middle';
  ctx.fillText(labels.formBadge, textX + 14, badgeY + 17);

  // Middle two-column section: Radar + Why This Career
  const midY = heroY + heroH + 28;
  const midH = 424;
  const colGap = 24;
  const colW = (contentW - colGap) / 2;

  // Left: Radar panel
  drawBox(ctx, pad, midY, colW, midH, PALETTE.surface);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.font = `14px ${FONT_PIXEL}`;
  ctx.fillStyle = PALETTE.sageText;
  ctx.fillText(labels.statsTitle, pad + colW / 2, midY + 24);
  drawRadar(
    ctx,
    pad + colW / 2,
    midY + 232,
    114,
    result.stats,
    labels.axisNames
  );

  // Right: Why This Career panel
  const rightX = pad + colW + colGap;
  drawBox(ctx, rightX, midY, colW, midH, PALETTE.sageSurface);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.font = `14px ${FONT_PIXEL}`;
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText(labels.whyTitle, rightX + 26, midY + 26);

  let reasonY = midY + 66;
  const reasonMaxW = colW - 52;
  const reasonItems = labels.reasons.slice(0, 4);
  if (reasonItems.length > 0) {
    for (const item of reasonItems) {
      if (reasonY > midY + midH - 44) break;
      ctx.font = `10px ${FONT_PIXEL}`;
      ctx.fillStyle = PALETTE.gold;
      ctx.fillText(item.tag, rightX + 26, reasonY);
      reasonY += 18;

      ctx.font = `15px ${FONT_MONO}`;
      ctx.fillStyle = PALETTE.ink;
      const lines = wrapText(ctx, item.text, reasonMaxW, 2);
      for (const line of lines) {
        ctx.fillText(line, rightX + 26, reasonY);
        reasonY += 20;
      }
      reasonY += 16;
    }
  } else {
    ctx.font = `16px ${FONT_MONO}`;
    ctx.fillStyle = PALETTE.ink;
    const lines = wrapText(ctx, labels.fallbackReason, reasonMaxW, 6);
    lines.forEach((line, idx) => {
      ctx.fillText(line, rightX + 26, reasonY + idx * 24);
    });
  }

  // Metrics strip (3 equal boxes)
  const metricsY = midY + midH + 28;
  const metricsH = 128;
  const metricGap = 20;
  const metricW = (contentW - metricGap * 2) / 3;

  const metrics = [
    { label: labels.domainLabel, value: labels.domainValue, accent: false },
    {
      label: labels.matchLabel,
      value: `${result.confidence}%`,
      accent: true,
    },
    {
      label: labels.archetypeLabel,
      value: result.characterArchetype,
      accent: false,
    },
  ];

  metrics.forEach((metric, idx) => {
    const mx = pad + idx * (metricW + metricGap);
    drawBox(ctx, mx, metricsY, metricW, metricsH, PALETTE.surface);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.font = `13px ${FONT_MONO}`;
    ctx.fillStyle = PALETTE.sageText;
    ctx.fillText(metric.label, mx + metricW / 2, metricsY + 22);

    if (metric.accent) {
      ctx.font = `34px ${FONT_PIXEL}`;
      ctx.fillStyle = PALETTE.gold;
      ctx.textBaseline = 'middle';
      ctx.fillText(metric.value, mx + metricW / 2, metricsY + 80);
    } else {
      ctx.font = `bold 17px ${FONT_MONO}`;
      ctx.fillStyle = PALETTE.ink;
      ctx.textBaseline = 'top';
      const lines = wrapText(ctx, metric.value, metricW - 28, 2);
      const startY = lines.length > 1 ? metricsY + 56 : metricsY + 68;
      lines.forEach((line, lineIdx) => {
        ctx.fillText(line, mx + metricW / 2, startY + lineIdx * 24);
      });
    }
  });

  // Runner-up careers panel
  const runnerY = metricsY + metricsH + 28;
  const runnerH = 224;
  drawBox(ctx, pad, runnerY, contentW, runnerH, PALETTE.surface);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.font = `14px ${FONT_PIXEL}`;
  ctx.fillStyle = PALETTE.sageText;
  ctx.fillText(labels.runnerUpsTitle, pad + contentW / 2, runnerY + 24);

  const runners = result.runnerUps.slice(0, 2);
  if (runners.length > 0) {
    const rGap = 24;
    const rCardW =
      (contentW - 56 - rGap * (runners.length - 1)) / runners.length;
    const rCardY = runnerY + 66;
    const rCardH = 128;

    runners.forEach((runner, idx) => {
      const rx = pad + 28 + idx * (rCardW + rGap);
      drawBox(
        ctx,
        rx,
        rCardY,
        rCardW,
        rCardH,
        PALETTE.surfaceAlt,
        PALETTE.ink,
        3
      );

      const thumbSize = 96;
      const thumbX = rx + 16;
      const thumbY = rCardY + (rCardH - thumbSize) / 2;
      drawBox(
        ctx,
        thumbX,
        thumbY,
        thumbSize,
        thumbSize,
        PALETTE.spriteBg,
        PALETTE.ink,
        3
      );
      drawSpriteContained(
        ctx,
        runnerImgs[idx] ?? null,
        thumbX + 8,
        thumbY + 8,
        thumbSize - 16,
        thumbSize - 16
      );

      const rtX = thumbX + thumbSize + 18;
      const rtMaxW = rx + rCardW - rtX - 16;
      const rTitle = isIndonesian ? runner.careerTitle : runner.careerEn;

      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.font = `bold 16px ${FONT_MONO}`;
      ctx.fillStyle = PALETTE.ink;
      const rTitleLines = wrapText(ctx, rTitle, rtMaxW, 2);
      rTitleLines.forEach((line, lineIdx) => {
        ctx.fillText(line, rtX, rCardY + 20 + lineIdx * 20);
      });

      ctx.font = `13px ${FONT_MONO}`;
      ctx.fillStyle = PALETTE.muted;
      const archLine = wrapText(ctx, runner.characterArchetype, rtMaxW, 1)[0];
      if (archLine) {
        ctx.fillText(archLine, rtX, rCardY + 66);
      }

      ctx.font = `13px ${FONT_PIXEL}`;
      ctx.fillStyle = PALETTE.sageText;
      ctx.fillText(labels.matchSuffix(runner.confidence), rtX, rCardY + 94);
    });
  }

  // Footer strip
  const footerY = HEIGHT - 72;
  drawBox(ctx, pad, footerY, contentW, 44, PALETTE.badgeDark, PALETTE.ink, 3);
  ctx.textBaseline = 'middle';
  ctx.font = `13px ${FONT_PIXEL}`;
  ctx.fillStyle = PALETTE.gold;
  ctx.textAlign = 'left';
  ctx.fillText(labels.footerCta, pad + 20, footerY + 23);

  ctx.font = `14px ${FONT_MONO}`;
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'right';
  ctx.fillText('kennely.quest', pad + contentW - 20, footerY + 23);

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/png')
  );
  if (!blob) {
    throw new Error('Failed to generate PNG blob');
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const titleSlug = slugify(result.careerEn);
  const nameSlug = playerName ? `${slugify(playerName)}-` : '';
  link.download = `kennely-quest-${nameSlug}${result.careerId.toLowerCase()}-${titleSlug}.png`;
  link.href = url;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
