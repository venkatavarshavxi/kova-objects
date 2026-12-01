import {useEffect, useState} from 'react';
import type {FinishTone, ProductVariant} from '../types/store';

interface FinishPreviewImageProps {
  src: string;
  alt: string;
  category: string;
  variant?: ProductVariant;
  className?: string;
}

const recolorCache = new Map<string, string>();

function clampByte(value: number): number {
  return value < 0 ? 0 : value > 255 ? 255 : Math.round(value);
}

function clamp01(value: number): number {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [120, 120, 120];
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return [r, g, b];
}

function recolorForegroundToDataUrl(
  img: HTMLImageElement,
  tone: FinishTone,
  finishHex: string,
): string | null {
  try {
    const maxW = 720;
    const scale = img.naturalWidth > maxW ? maxW / img.naturalWidth : 1;
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.drawImage(img, 0, 0, w, h);
    const frame = ctx.getImageData(0, 0, w, h);
    const data = frame.data;

    // Sample outer top & edge studio backdrop colour so background pixels remain untouched
    let bgR = 0;
    let bgG = 0;
    let bgB = 0;
    let samples = 0;

    for (let y = 0; y < Math.max(2, Math.floor(h * 0.08)); y += 2) {
      for (let x = 0; x < w; x += 4) {
        const idx = (y * w + x) * 4;
        bgR += data[idx];
        bgG += data[idx + 1];
        bgB += data[idx + 2];
        samples++;
      }
    }
    for (let y = Math.floor(h * 0.1); y < Math.floor(h * 0.6); y += 4) {
      for (const x of [4, 12, w - 12, w - 4]) {
        if (x >= 0 && x < w) {
          const idx = (y * w + x) * 4;
          bgR += data[idx];
          bgG += data[idx + 1];
          bgB += data[idx + 2];
          samples++;
        }
      }
    }

    if (samples > 0) {
      bgR /= samples;
      bgG /= samples;
      bgB /= samples;
    } else {
      bgR = 220;
      bgG = 216;
      bgB = 208;
    }

    const bgLum = 0.299 * bgR + 0.587 * bgG + 0.114 * bgB;
    const [targetR, targetG, targetB] = hexToRgb(finishHex);
    const targetLum = 0.299 * targetR + 0.587 * targetG + 0.114 * targetB;

    for (let y = 0; y < h; y++) {
      const ny = y / h;
      for (let x = 0; x < w; x++) {
        const nx = x / w;
        const centerDist = Math.hypot((nx - 0.5) / 0.4, (ny - 0.52) / 0.4);
        const spatialMask = clamp01(1.18 - centerDist);
        if (spatialMask <= 0.02) continue;

        const idx = (y * w + x) * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];

        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        const bgDist = Math.hypot(r - bgR, g - bgG, b - bgB);
        const lumDiff = Math.abs(lum - bgLum);

        // Foreground mask: pixels inside subject region that differ significantly from wall/backdrop
        const fgWeight = clamp01((Math.max(bgDist * 0.9, lumDiff) - 22) / 48) * spatialMask;
        if (fgWeight <= 0.02) continue;

        let nextR = r;
        let nextG = g;
        let nextB = b;

        if (tone === 'chalk' || tone === 'warm') {
          // Lift darker surfaces toward the light target finish while preserving shading texture
          const shade = clamp01(0.38 + (lum / 255) * 0.95);
          const liftedLum = Math.max(lum, targetLum * 0.65);
          const blendR = (targetR * shade + liftedLum * 0.25) / 1.1;
          const blendG = (targetG * shade + liftedLum * 0.25) / 1.1;
          const blendB = (targetB * shade + liftedLum * 0.25) / 1.1;
          nextR = r + (blendR - r) * fgWeight * 0.85;
          nextG = g + (blendG - g) * fgWeight * 0.85;
          nextB = b + (blendB - b) * fgWeight * 0.85;
        } else if (tone === 'obsidian' || tone === 'slate') {
          // Darken object toward anodized graphite / obsidian keeping specular highlights
          const lumFactor = tone === 'obsidian' ? 0.42 : 0.62;
          const darkR = lum * lumFactor * 0.85 + targetR * 0.35;
          const darkG = lum * lumFactor * 0.86 + targetG * 0.35;
          const darkB = lum * lumFactor * 0.9 + targetB * 0.35;
          nextR = r + (darkR - r) * fgWeight * 0.88;
          nextG = g + (darkG - g) * fgWeight * 0.88;
          nextB = b + (darkB - b) * fgWeight * 0.88;
        } else if (tone === 'bronze') {
          const lumScale = clamp01(lum / 180 + 0.22);
          const bronzeR = targetR * lumScale * 1.15;
          const bronzeG = targetG * lumScale * 1.05;
          const bronzeB = targetB * lumScale * 0.95;
          nextR = r + (bronzeR - r) * fgWeight * 0.85;
          nextG = g + (bronzeG - g) * fgWeight * 0.85;
          nextB = b + (bronzeB - b) * fgWeight * 0.85;
        }

        data[idx] = clampByte(nextR);
        data[idx + 1] = clampByte(nextG);
        data[idx + 2] = clampByte(nextB);
      }
    }

    ctx.putImageData(frame, 0, 0);
    return canvas.toDataURL('image/jpeg', 0.9);
  } catch {
    return null;
  }
}

export function FinishPreviewImage({
  src,
  alt,
  category,
  variant,
  className = '',
}: FinishPreviewImageProps) {
  const [imgError, setImgError] = useState(false);
  const directSrc = variant?.imageUrl ?? src;
  const needsCanvasRecolor =
    !variant?.imageUrl && Boolean(variant?.tone && variant.tone !== 'default');
  const cacheKey = variant
    ? `${src}::${variant.id}::${variant.tone ?? 'default'}::${variant.finishHex}`
    : src;

  const [recoloredSrc, setRecoloredSrc] = useState<string | null>(() =>
    needsCanvasRecolor ? recolorCache.get(cacheKey) ?? null : null,
  );

  useEffect(() => {
    setImgError(false);
  }, [directSrc]);

  useEffect(() => {
    if (!needsCanvasRecolor || !variant?.tone) {
      setRecoloredSrc(null);
      return;
    }

    const cached = recolorCache.get(cacheKey);
    if (cached) {
      setRecoloredSrc(cached);
      return;
    }

    let cancelled = false;
    const loader = new Image();
    loader.crossOrigin = 'anonymous';
    loader.onload = () => {
      if (cancelled) return;
      const result = recolorForegroundToDataUrl(loader, variant.tone!, variant.finishHex);
      if (!cancelled && result) {
        recolorCache.set(cacheKey, result);
        setRecoloredSrc(result);
      }
    };
    loader.src = src;

    return () => {
      cancelled = true;
    };
  }, [cacheKey, needsCanvasRecolor, src, variant]);

  if (imgError) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-slate-100 text-slate-500">
        <span className="text-sm font-medium text-slate-700">{alt}</span>
        <span className="text-xs mt-1">{category}</span>
      </div>
    );
  }

  const finalSrc = variant?.imageUrl ? variant.imageUrl : recoloredSrc ?? src;

  return (
    <div className="relative w-full h-full overflow-hidden bg-slate-100">
      <img
        src={finalSrc}
        alt={variant ? `${alt} — ${variant.name}` : alt}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`w-full h-full object-cover transition-transform duration-300 ${className}`}
      />
    </div>
  );
}
