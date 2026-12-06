import { TierBoardState, TierItem } from '../types/tier';
import { getContrastTextColor } from './colorHelpers';

export interface ExportOptions {
  theme: 'dark' | 'light';
  showHeader: boolean;
  showCaptions: boolean;
  includeUnranked: boolean;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    if (!src.startsWith('data:') && !src.startsWith('/')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  if (lines.length === maxLines && words.length > 0) {
    const lastIdx = lines.length - 1;
    let last = lines[lastIdx];
    while (ctx.measureText(last + '...').width > maxWidth && last.length > 1) {
      last = last.slice(0, -1);
    }
    if (words.join(' ').length > lines.join(' ').length) {
      lines[lastIdx] = last + '…';
    }
  }
  return lines;
}

export async function renderBoardToCanvas(
  board: TierBoardState,
  options: ExportOptions
): Promise<HTMLCanvasElement> {
  const isDark = options.theme === 'dark';
  const bg = isDark ? '#0E1015' : '#F8FAFC';
  const rowBg = isDark ? '#151821' : '#FFFFFF';
  const borderCol = isDark ? 'rgba(255,255,255,0.09)' : 'rgba(15,23,42,0.12)';
  const textPrimary = isDark ? '#F1F5F9' : '#0F172A';
  const textMuted = isDark ? '#94A3B8' : '#64748B';
  const cardFallbackBg = isDark ? '#1E293B' : '#E2E8F0';

  const boardWidth = 1120;
  const padding = 32;
  const labelWidth = 112;
  const rowGap = 8;
  const cardGap = 10;
  const innerPad = 12;

  const cardWidth =
    board.cardSize === 'compact' ? 80 : board.cardSize === 'large' ? 116 : 96;
  const cardHeight =
    board.cardAspect === 'portrait'
      ? Math.round(cardWidth * 1.28)
      : board.cardAspect === 'landscape'
      ? Math.round(cardWidth * 0.74)
      : cardWidth;

  const contentAreaWidth = boardWidth - padding * 2 - labelWidth - innerPad * 2;
  const cardsPerRow = Math.max(
    1,
    Math.floor((contentAreaWidth + cardGap) / (cardWidth + cardGap))
  );

  // Preload all needed images
  const neededIds = new Set<string>();
  board.tiers.forEach((t) => t.itemIds.forEach((id) => neededIds.add(id)));
  if (options.includeUnranked) {
    board.unrankedIds.forEach((id) => neededIds.add(id));
  }

  const imageMap = new Map<string, HTMLImageElement | null>();
  await Promise.all(
    Array.from(neededIds).map(async (id) => {
      const item = board.items[id];
      if (item?.imageUrl) {
        const img = await loadImage(item.imageUrl);
        imageMap.set(id, img);
      }
    })
  );

  const computeRowHeight = (count: number) => {
    const numRows = Math.max(1, Math.ceil(count / cardsPerRow));
    return innerPad * 2 + numRows * cardHeight + (numRows - 1) * cardGap;
  };

  const headerHeight = options.showHeader ? 68 : 0;
  const tierHeights = board.tiers.map((t) =>
    Math.max(cardHeight + innerPad * 2, computeRowHeight(t.itemIds.length))
  );

  let totalHeight =
    padding * 2 +
    headerHeight +
    tierHeights.reduce((a, b) => a + b, 0) +
    Math.max(0, board.tiers.length - 1) * rowGap;

  let unrankedHeight = 0;
  if (options.includeUnranked && board.unrankedIds.length > 0) {
    unrankedHeight = 36 + computeRowHeight(board.unrankedIds.length);
    totalHeight += 24 + unrankedHeight;
  }

  const scale = 2;
  const canvas = document.createElement('canvas');
  canvas.width = boardWidth * scale;
  canvas.height = totalHeight * scale;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(scale, scale);

  // Background
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, boardWidth, totalHeight);

  let cursorY = padding;

  // Header
  if (options.showHeader) {
    ctx.fillStyle = textPrimary;
    ctx.font = '700 26px "Bricolage Grotesque", "Plus Jakarta Sans", sans-serif';
    ctx.textBaseline = 'top';
    ctx.fillText(board.title || 'Untitled Tier List', padding, cursorY);

    const rankedCount = board.tiers.reduce((acc, t) => acc + t.itemIds.length, 0);
    const metaText = `${board.tiers.length} tiers  ·  ${rankedCount} ranked items`;
    ctx.fillStyle = textMuted;
    ctx.font = '500 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(metaText, padding, cursorY + 34);
    cursorY += headerHeight;
  }

  const drawItemCard = (item: TierItem, x: number, y: number) => {
    ctx.save();
    drawRoundedRect(ctx, x, y, cardWidth, cardHeight, 8);
    ctx.clip();

    const loadedImg = item.imageUrl ? imageMap.get(item.id) : null;
    if (loadedImg) {
      // Object-fit cover crop
      const imgAspect = loadedImg.width / loadedImg.height;
      const boxAspect = cardWidth / cardHeight;
      let sx = 0,
        sy = 0,
        sw = loadedImg.width,
        sh = loadedImg.height;
      if (imgAspect > boxAspect) {
        sw = loadedImg.height * boxAspect;
        sx = (loadedImg.width - sw) / 2;
      } else {
        sh = loadedImg.width / boxAspect;
        sy = (loadedImg.height - sh) / 2;
      }
      ctx.drawImage(loadedImg, sx, sy, sw, sh, x, y, cardWidth, cardHeight);

      if (options.showCaptions && item.label) {
        const grad = ctx.createLinearGradient(x, y + cardHeight * 0.45, x, y + cardHeight);
        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(1, 'rgba(0,0,0,0.84)');
        ctx.fillStyle = grad;
        ctx.fillRect(x, y + cardHeight * 0.45, cardWidth, cardHeight * 0.55);

        ctx.fillStyle = '#FFFFFF';
        ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'bottom';
        const lines = wrapTextLines(ctx, item.label, cardWidth - 12, 2);
        lines.forEach((line, idx) => {
          const offset = (lines.length - 1 - idx) * 13;
          ctx.fillText(line, x + 6, y + cardHeight - 6 - offset);
        });
      }
    } else {
      // Typographic / Monogram card
      ctx.fillStyle = item.accentColor || cardFallbackBg;
      ctx.fillRect(x, y, cardWidth, cardHeight);

      const fg = getContrastTextColor(item.accentColor || cardFallbackBg);
      ctx.fillStyle = fg;
      ctx.textAlign = 'center';

      if (item.monogram) {
        ctx.font = '700 20px "Bricolage Grotesque", sans-serif';
        ctx.textBaseline = 'middle';
        ctx.fillText(item.monogram.slice(0, 3), x + cardWidth / 2, y + cardHeight * 0.36);

        ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
        const lines = wrapTextLines(ctx, item.label, cardWidth - 12, 2);
        lines.forEach((line, idx) => {
          ctx.fillText(line, x + cardWidth / 2, y + cardHeight * 0.64 + idx * 13);
        });
      } else {
        ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
        ctx.textBaseline = 'middle';
        const lines = wrapTextLines(ctx, item.label, cardWidth - 14, 3);
        const startY = y + cardHeight / 2 - ((lines.length - 1) * 14) / 2;
        lines.forEach((line, idx) => {
          ctx.fillText(line, x + cardWidth / 2, startY + idx * 14);
        });
      }
    }

    ctx.restore();

    // Crisp card border
    ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.14)';
    ctx.lineWidth = 1;
    drawRoundedRect(ctx, x + 0.5, y + 0.5, cardWidth - 1, cardHeight - 1, 8);
    ctx.stroke();
  };

  // Draw Tiers
  board.tiers.forEach((tier, idx) => {
    const rowH = tierHeights[idx];
    const rowX = padding;
    const rowW = boardWidth - padding * 2;

    // Row container
    ctx.fillStyle = rowBg;
    drawRoundedRect(ctx, rowX, cursorY, rowW, rowH, 10);
    ctx.fill();

    ctx.strokeStyle = borderCol;
    ctx.lineWidth = 1;
    drawRoundedRect(ctx, rowX + 0.5, cursorY + 0.5, rowW - 1, rowH - 1, 10);
    ctx.stroke();

    // Tier label block (left rounded)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(rowX + 10, cursorY);
    ctx.lineTo(rowX + labelWidth, cursorY);
    ctx.lineTo(rowX + labelWidth, cursorY + rowH);
    ctx.lineTo(rowX + 10, cursorY + rowH);
    ctx.arcTo(rowX, cursorY + rowH, rowX, cursorY + rowH - 10, 10);
    ctx.lineTo(rowX, cursorY + 10);
    ctx.arcTo(rowX, cursorY, rowX + 10, cursorY, 10);
    ctx.closePath();
    ctx.fillStyle = tier.color;
    ctx.fill();
    ctx.restore();

    // Tier label text
    ctx.fillStyle = getContrastTextColor(tier.color);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const fontSize = tier.label.length > 5 ? 16 : tier.label.length > 2 ? 20 : 28;
    ctx.font = `700 ${fontSize}px "Bricolage Grotesque", sans-serif`;
    const labelLines = wrapTextLines(ctx, tier.label, labelWidth - 16, 2);
    const labelStartY = cursorY + rowH / 2 - ((labelLines.length - 1) * (fontSize + 2)) / 2;
    labelLines.forEach((line, lIdx) => {
      ctx.fillText(line, rowX + labelWidth / 2, labelStartY + lIdx * (fontSize + 2));
    });

    // Tier items
    const gridStartX = rowX + labelWidth + innerPad;
    const gridStartY = cursorY + innerPad;
    tier.itemIds.forEach((itemId, itemIdx) => {
      const item = board.items[itemId];
      if (!item) return;
      const col = itemIdx % cardsPerRow;
      const row = Math.floor(itemIdx / cardsPerRow);
      const cx = gridStartX + col * (cardWidth + cardGap);
      const cy = gridStartY + row * (cardHeight + cardGap);
      drawItemCard(item, cx, cy);
    });

    cursorY += rowH + rowGap;
  });

  // Unranked pool if requested
  if (options.includeUnranked && board.unrankedIds.length > 0) {
    cursorY += 16;
    ctx.fillStyle = textMuted;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`Unranked (${board.unrankedIds.length})`, padding, cursorY);
    cursorY += 26;

    const poolH = computeRowHeight(board.unrankedIds.length);
    const rowW = boardWidth - padding * 2;
    ctx.fillStyle = rowBg;
    drawRoundedRect(ctx, padding, cursorY, rowW, poolH, 10);
    ctx.fill();
    ctx.strokeStyle = borderCol;
    drawRoundedRect(ctx, padding + 0.5, cursorY + 0.5, rowW - 1, poolH - 1, 10);
    ctx.stroke();

    board.unrankedIds.forEach((itemId, itemIdx) => {
      const item = board.items[itemId];
      if (!item) return;
      const col = itemIdx % cardsPerRow;
      const row = Math.floor(itemIdx / cardsPerRow);
      const cx = padding + innerPad + col * (cardWidth + cardGap);
      const cy = cursorY + innerPad + row * (cardHeight + cardGap);
      drawItemCard(item, cx, cy);
    });
  }

  return canvas;
}
