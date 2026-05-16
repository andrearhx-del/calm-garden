"use client";
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles } from 'lucide-react';

export default function XPToast({ show, amount = 10 }) {
  return (
    <AnimatePresence>
      {show && (
        // We move it to the top center and use a "Slide Down" animation
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 20 }}
          exit={{ opacity: 0, y: -20 }}
          className="fixed top-0 left-1/2 -translate-x-1/2 z-[100] pointer-events-none"
        >
          <div className="bg-white/80 backdrop-blur-md border border-calm-primary/20 px-6 py-3 rounded-full shadow-xl flex items-center gap-3">
            <div className="bg-calm-primary p-1 rounded-full text-white">
              <Sparkles size={16} />
            </div>
            <span className="font-bold text-calm-text text-sm tracking-tight">
              Gained <span className="text-calm-primary">+{amount} XP</span> for your garden
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}