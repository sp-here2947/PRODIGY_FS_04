import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

export function Lightbox({ src, onClose }: { src: string | null; onClose: () => void }) {
  useEffect(() => {
    if (!src) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [src, onClose]);

  return (
    <AnimatePresence>
      {src && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[95] flex items-center justify-center bg-plum-900/85 p-4 backdrop-blur-md sm:p-8"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Photo preview"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close photo preview"
            className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-cream transition-colors hover:bg-white/25 sm:right-7 sm:top-7"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
          <motion.figure
            initial={{ opacity: 0, scale: 0.92, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: 'spring', stiffness: 280, damping: 26 }}
            className="max-h-[88dvh] max-w-full rounded-[26px] border-[6px] border-white bg-white p-1.5 shadow-pop"
            onClick={(event) => event.stopPropagation()}
          >
            <img
              src={src}
              alt="Shared photo enlarged"
              className="max-h-[80dvh] max-w-full rounded-[19px] object-contain"
            />
          </motion.figure>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
