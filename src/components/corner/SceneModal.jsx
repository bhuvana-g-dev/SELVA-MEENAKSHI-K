import { lazy, Suspense, useEffect } from "react";
import { motion } from "framer-motion";

// three.js is only downloaded when this card is opened.
const scenes = {
  game: lazy(() => import("./CoupleScene")),
  sunflower: lazy(() => import("./SunflowerGarden")),
};

export default function SceneModal({ card, onClose }) {
  const Scene = scenes[card.type];
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center px-3 py-6"
      style={{ background: "rgba(107,81,80,0.45)", backdropFilter: "blur(16px)" }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="relative w-full max-w-3xl rounded-3xl p-3 sm:p-5 shadow-glass"
        style={{ background: `linear-gradient(145deg, ${card.bgFrom || "#fff8f0"}, #fff8f0)` }}
        initial={{ scale: 0.8, opacity: 0, y: 24 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.85, opacity: 0, y: 16 }}
        transition={{ type: "spring", damping: 22, stiffness: 280 }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute -top-4 -right-3 z-10 w-9 h-9 rounded-full bg-white/90 shadow-soft border border-white/60 flex items-center justify-center text-ink/70 hover:text-ink text-sm"
        >
          ✕
        </button>
        <h4 className="font-display text-xl text-blush-deep text-center mb-3">
          {card.title} {card.icon}
        </h4>
        <Suspense
          fallback={
            <div className="h-64 flex items-center justify-center font-hand text-lg text-ink/50">
              loading… 🌸
            </div>
          }
        >
          <Scene messages={card.gardenMessages} />
        </Suspense>
      </motion.div>
    </motion.div>
  );
}
