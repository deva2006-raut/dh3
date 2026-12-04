import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface SectionWrapperProps {
  id: string;
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
}

export const SectionWrapper: React.FC<SectionWrapperProps> = ({
  id,
  children,
  className = '',
  innerClassName = '',
}) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      id={id}
      className={`relative scroll-mt-20 px-4 py-16 sm:px-6 sm:py-24 ${className}`}
    >
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className={`mx-auto max-w-4xl ${innerClassName}`}
      >
        {children}
      </motion.div>
    </section>
  );
};
