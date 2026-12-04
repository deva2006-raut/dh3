import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Camera, Heart } from 'lucide-react';
import { PhotoFrame } from '../../components/PhotoFrame';
import { SectionWrapper } from '../../components/SectionWrapper';
import { siteConfig } from '../../config/siteConfig';
import { useLanguage } from '../../hooks/useLanguage';

export const MemoriesSection: React.FC = () => {
  const { t } = useLanguage();
  const shouldReduceMotion = useReducedMotion();

  const extraPhotos = siteConfig.memoryPhotos.slice(1);

  return (
    <SectionWrapper
      id="memories"
      className="bg-gradient-to-b from-cream via-lavender/20 to-cream"
    >
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3.5 py-1 text-xs font-medium text-deep-rose shadow-sm">
          <Camera className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.sections.memories.eyebrow}</span>
        </span>
        <h2 className="mt-3 font-serif-display text-3xl font-semibold text-ink-rose sm:text-4xl">
          {t.sections.memories.heading} 📸
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-soft-text sm:text-base">
          {t.sections.memories.subtitle}
        </p>
      </div>

      {/* Scrapbook Polaroid Grid */}
      <div className="mt-12 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:gap-8">
        {/* Card 1: d1.jpg */}
        <motion.article
          whileHover={shouldReduceMotion ? undefined : { y: -4, rotate: -0.5 }}
          transition={{ duration: 0.25 }}
          className="paper-texture relative rounded-2xl border border-white p-4 pb-6 shadow-polaroid sm:rotate-[-1deg]"
        >
          <span
            aria-hidden="true"
            className="absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 rotate-[-2deg] rounded-sm bg-blush/65 shadow-sm"
          />
          <div className="mb-3 flex items-center justify-between">
            <span className="inline-flex items-center gap-1 rounded-full bg-soft-pink px-2.5 py-0.5 text-[11px] font-semibold text-deep-rose">
              <Heart className="h-3 w-3 fill-deep-rose" aria-hidden="true" />
              {t.sections.memories.realPhotoTag}
            </span>
            <span className="text-[11px] text-soft-text/75">
              {t.sections.memories.realPhotoDate}
            </span>
          </div>

          <PhotoFrame
            src={siteConfig.memoryPhotos[0]}
            alt={t.sections.memories.realPhotoCaption}
            aspectClassName="aspect-[4/5]"
          />

          <p className="mt-4 font-handwriting text-xl text-ink-rose sm:text-2xl">
            {t.sections.memories.realPhotoCaption}
          </p>
        </motion.article>

        {/* Cards 2-4: dh4.jpg, dh5.jpg, dh6.jpg */}
        {t.sections.memories.placeholders.map((item, idx) => (
          <motion.article
            key={idx}
            whileHover={
              shouldReduceMotion ? undefined : { y: -4, rotate: idx % 2 === 0 ? 0.8 : -0.6 }
            }
            transition={{ duration: 0.25 }}
            className={`paper-texture relative flex flex-col justify-between rounded-2xl border border-white p-4 pb-6 shadow-polaroid ${
              idx % 2 === 0 ? 'sm:rotate-[1deg]' : 'sm:rotate-[-0.8deg]'
            }`}
          >
            <span
              aria-hidden="true"
              className="absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 rotate-[2deg] rounded-sm bg-lavender/75 shadow-sm"
            />
            <div className="mb-3 flex items-center justify-between">
              <span className="inline-flex items-center gap-1 rounded-full bg-soft-pink px-2.5 py-0.5 text-[11px] font-semibold text-deep-rose">
                <Heart className="h-3 w-3 fill-deep-rose" aria-hidden="true" />
                {t.sections.memories.realPhotoTag}
              </span>
              <span aria-hidden="true" className="text-base">
                {item.sticker}
              </span>
            </div>

            <PhotoFrame
              src={extraPhotos[idx] || siteConfig.mainPhoto.src}
              alt={item.title}
              aspectClassName="aspect-[4/5]"
            />

            <div className="mt-4">
              <p className="font-handwriting text-xl text-ink-rose sm:text-2xl">
                {item.sticker} {item.title}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-soft-text">{item.caption}</p>
            </div>
          </motion.article>
        ))}
      </div>

      <p className="mt-8 text-center text-xs italic text-soft-text/80">
        {t.sections.memories.noteFooter}
      </p>
    </SectionWrapper>
  );
};
