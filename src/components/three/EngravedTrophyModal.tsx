import React, { useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { Award, RotateCw, X } from 'lucide-react';
import { OcaiTrophySculpture, type ScrollState, type TrophyEngraving } from './TrophyStage';

interface EngravedTrophyModalProps {
  engraving: TrophyEngraving;
  onClose: () => void;
}

export const EngravedTrophyModal: React.FC<EngravedTrophyModalProps> = ({
  engraving,
  onClose,
}) => {
  const scrollStateRef = useRef<ScrollState>({ progress: 0, mouseX: 0, mouseY: 0 });

  return (
    <div className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-3xl glass-panel rounded-3xl overflow-hidden gold-border-glow">
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Award className="w-5 h-5 text-gold-300" />
            <div>
              <h2 className="font-display text-lg font-bold text-slate-50">
                Personalized 3D OCAI Trophy
              </h2>
              <p className="font-mono text-[11px] text-gold-300">{engraving.nominationId}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300"
            aria-label="Close 3D trophy modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="relative h-[460px] bg-[radial-gradient(circle_at_center,rgba(106,25,64,0.45),#09050B_75%)] cursor-grab active:cursor-grabbing">
          <Canvas
            dpr={[1, 2]}
            camera={{ position: [0, 0.65, 6.8], fov: 38, near: 0.1, far: 50 }}
            gl={{ antialias: true, alpha: true }}
          >
            <OcaiTrophySculpture
              scrollStateRef={scrollStateRef}
              reducedMotion={false}
              interactiveOrbit={true}
              centered={true}
              engraving={engraving}
              accentColor="#E8A317"
            />
          </Canvas>

          <div className="pointer-events-none absolute bottom-4 inset-x-0 flex justify-center">
            <div className="glass-panel rounded-full px-4 py-1.5 text-xs text-gold-200 flex items-center gap-2">
              <RotateCw className="w-3.5 h-3.5 text-gold-400" />
              Drag to orbit and inspect the engraved base plaque for{' '}
              <strong>{engraving.nomineeName}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
