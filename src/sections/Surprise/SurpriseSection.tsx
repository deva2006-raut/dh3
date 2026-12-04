import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Eye, Gift, Heart, RotateCcw } from 'lucide-react';
import { SectionWrapper } from '../../components/SectionWrapper';
import { useLanguage } from '../../hooks/useLanguage';

export const SurpriseSection: React.FC = () => {
  const { t } = useLanguage();
  const shouldReduceMotion = useReducedMotion();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const strokeCountRef = useRef(0);
  const [revealed, setRevealed] = useState(false);

  const drawScratchLayer = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, width, height);

    // Opaque pastel card base so hidden text never peeks out before scratching
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, '#FFF8EF');
    bgGrad.addColorStop(1, '#FCE4EC');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Draw heart-shaped scratch area
    ctx.save();
    ctx.beginPath();
    const cx = width / 2;
    const topY = height * 0.28;
    ctx.moveTo(cx, height * 0.88);
    ctx.bezierCurveTo(width * 0.08, height * 0.63, width * 0.02, topY, width * 0.27, height * 0.12);
    ctx.bezierCurveTo(width * 0.42, height * 0.04, cx, height * 0.18, cx, height * 0.29);
    ctx.bezierCurveTo(cx, height * 0.18, width * 0.58, height * 0.04, width * 0.73, height * 0.12);
    ctx.bezierCurveTo(width * 0.98, topY, width * 0.92, height * 0.63, cx, height * 0.88);
    ctx.closePath();

    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#F7C9D4');
    grad.addColorStop(0.5, '#E49DB2');
    grad.addColorStop(1, '#DCD4F5');
    ctx.fillStyle = grad;
    ctx.fill();

    // Subtle sparkle dots inside heart
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    for (let i = 0; i < 18; i++) {
      const px = ((i * 53) % (width - 60)) + 30;
      const py = ((i * 37) % (height - 70)) + 35;
      ctx.beginPath();
      ctx.arc(px, py, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 14px "Plus Jakarta Sans", "Noto Sans Devanagari", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(t.sections.surprise.scratchPrompt, cx, height * 0.52);
    ctx.restore();

    strokeCountRef.current = 0;
  }, [t.sections.surprise.scratchPrompt]);

  useEffect(() => {
    if (!revealed) {
      drawScratchLayer();
    }
  }, [revealed, drawScratchLayer]);

  const checkRevealProgress = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let totalOpaque = 0;
    // Sample every 16th pixel for smooth performance on mobile
    for (let i = 3; i < imageData.length; i += 64) {
      if (imageData[i] > 80) totalOpaque++;
    }
    const sampledTotal = imageData.length / 64;
    const remainingRatio = totalOpaque / sampledTotal;

    // Full card starts opaque; reveal once at least ~36% has been scratched off
    if (remainingRatio < 0.64) {
      setRevealed(true);
    }
  }, []);

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 24, 0, Math.PI * 2);
    ctx.fill();

    strokeCountRef.current += 1;
    if (strokeCountRef.current % 8 === 0) {
      checkRevealProgress();
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (revealed) return;
    isDrawingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    scratchAt(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || revealed) return;
    scratchAt(e.clientX, e.clientY);
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    checkRevealProgress();
  };

  const handleReset = () => {
    setRevealed(false);
    window.setTimeout(() => {
      drawScratchLayer();
    }, 30);
  };

  return (
    <SectionWrapper
      id="surprise"
      className="bg-gradient-to-b from-cream via-soft-pink/35 to-cream"
    >
      <div className="mx-auto max-w-xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3.5 py-1 text-xs font-medium text-deep-rose shadow-sm">
          <Gift className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.sections.surprise.eyebrow}</span>
        </span>
        <h2 className="mt-3 font-serif-display text-3xl font-semibold text-ink-rose sm:text-4xl">
          {t.sections.surprise.heading} 🎁
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-soft-text sm:text-base">
          {t.sections.surprise.subtitle}
        </p>

        <div className="glass-card-warm mx-auto mt-9 max-w-sm rounded-3xl p-6 shadow-rose-soft sm:p-8">
          <div className="relative mx-auto flex h-[260px] w-[280px] items-center justify-center rounded-2xl bg-white/80 p-4 shadow-inner">
            {/* Hidden message underneath */}
            <motion.div
              animate={
                revealed && !shouldReduceMotion ? { scale: [0.96, 1.03, 1] } : undefined
              }
              transition={{ duration: 0.45 }}
              className="flex max-w-[220px] flex-col items-center justify-center text-center"
            >
              <Heart className="mb-3 h-8 w-8 fill-blush text-deep-rose" aria-hidden="true" />
              <p className="font-serif-display text-xl font-semibold leading-snug text-ink-rose">
                {t.sections.surprise.revealMessage}
              </p>
              <p className="mt-2 text-xs text-soft-text">
                {t.sections.surprise.revealedNote}
              </p>
            </motion.div>

            {/* Scratch Canvas */}
            {!revealed && (
              <canvas
                ref={canvasRef}
                width={280}
                height={260}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                style={{ touchAction: 'none' }}
                aria-label={t.sections.surprise.scratchPrompt}
                className="absolute inset-0 h-full w-full cursor-pointer rounded-2xl"
              />
            )}
          </div>

          <div className="mt-5 flex justify-center">
            {!revealed ? (
              <button
                type="button"
                onClick={() => setRevealed(true)}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-blush bg-white px-5 py-2 text-xs font-semibold text-deep-rose shadow-sm transition hover:bg-soft-pink"
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.sections.surprise.accessibleReveal}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-blush bg-white px-5 py-2 text-xs font-semibold text-deep-rose shadow-sm transition hover:bg-soft-pink"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.sections.surprise.resetButton}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
};
