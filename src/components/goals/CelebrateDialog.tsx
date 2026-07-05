"use client";

// ============================================================
// CelebrateDialog — Shown when a saving goal is completed
// Sprint 7: Saving Goals
// ============================================================

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface CelebrateDialogProps {
  goalTitle: string;
  targetAmount: number;
  onClose: () => void;
}

const CONFETTI_COUNT = 60;
const CONFETTI_COLORS = [
  "#7c3aed", "#f97316", "#10b981", "#ef4444",
  "#0ea5e9", "#facc15", "#a78bfa", "#fdba74",
];

function randomBetween(a: number, b: number) {
  return a + Math.random() * (b - a);
}

const PARTICLES = Array.from({ length: CONFETTI_COUNT }, (_, i) => ({
  id: i,
  x: randomBetween(0, 100),
  color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
  delay: randomBetween(0, 0.8),
  duration: randomBetween(2, 3.5),
  size: randomBetween(6, 12),
}));

export function CelebrateDialog({ goalTitle, targetAmount, onClose }: CelebrateDialogProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="celebrate-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
    >
      {/* Confetti */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {PARTICLES.map((p) => (
          <div
            key={p.id}
            className="absolute rounded-full opacity-80"
            style={{
              left: `${p.x}%`,
              top: "-20px",
              width: p.size,
              height: p.size,
              backgroundColor: p.color,
              animation: `confetti-fall ${p.duration}s ease-in ${p.delay}s forwards`,
            }}
          />
        ))}
      </div>

      <Card className="relative w-full max-w-sm p-8 text-center">
        {/* Emojis */}
        <div className="text-6xl mb-4">🎉</div>

        <h2 id="celebrate-dialog-title" className="text-xl font-bold text-text mb-2">Goal Reached!</h2>
        <p className="text-text-secondary text-sm mb-4">
          Congratulations! You&apos;ve reached your goal
        </p>

        <div className="bg-surface-hover rounded-xl p-4 mb-6">
          <p className="font-bold text-text text-lg">{goalTitle}</p>
          <p className="text-sm text-muted mt-1">
            {new Intl.NumberFormat("id-ID").format(targetAmount)}
          </p>
        </div>

        <Button onClick={onClose} className="w-full">
          Awesome!
        </Button>
      </Card>

      <style>{`
        @keyframes confetti-fall {
          0% { transform: translateY(0) rotate(0deg); opacity: 1; }
          100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
        }
      `}</style>
    </div>
  );
}
