import { DialogueLine } from '../types';

interface ComicPanelProps {
  title?: string;
  soundEffect?: string;
  script: DialogueLine[];
  heroName: string;
}

const PANEL_BACKGROUNDS = [
  'bg-amber-100 halftone-bg-yellow',
  'bg-rose-100 halftone-bg',
  'bg-cyan-100 halftone-bg-blue',
  'bg-emerald-100',
  'bg-violet-100',
];

const IMPACT_SOUNDS = [
  '¡ZAS!', '¡PAF!', '¡BOOM!', '¡PUM!', '¡CRAC!', '¡ZUMP!', '¡RE-PAMPANOS!', '¡CARAMBA!', '¡AY-VA!'
];

export default function ComicPanel({ title, soundEffect, script, heroName }: ComicPanelProps) {
  return (
    <div id="comic-strip-board" className="bg-white p-5 rounded-2xl border-4 border-black shadow-[8px_8px_0px_rgba(0,0,0,1)] max-w-4xl mx-auto my-6 paper-texture relative">
      
      {/* Tape marks on top of retro page */}
      <div className="absolute -top-3 left-10 w-20 h-6 bg-yellow-200/50 border border-black/20 -rotate-3"></div>
      <div className="absolute -top-3 right-10 w-20 h-6 bg-yellow-200/50 border border-black/20 rotate-6"></div>

      {title && (
        <div id="comic-header" className="bg-black text-yellow-400 p-2 text-center mb-6 border-3 border-black -rotate-1 skew-x-1 shadow-[4px_4px_0px_rgba(234,179,8,1)]">
          <h4 className="font-comic-display text-4xl uppercase tracking-wide">
            💥 SÚPER HISTORIETA: {title} 💥
          </h4>
        </div>
      )}

      {/* Comic panels grid */}
      <div id="comic-panels-grid" className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {script.slice(0, 3).map((line, idx) => {
          const isGrandpa = line.speaker.toLowerCase().includes('abuelo') || 
                            line.speaker.toLowerCase().includes('abu') || 
                            line.speaker.toLowerCase().includes(heroName.toLowerCase().split(' ')[0]);
          
          const panelBg = PANEL_BACKGROUNDS[idx % PANEL_BACKGROUNDS.length];
          const randomImpact = IMPACT_SOUNDS[idx % IMPACT_SOUNDS.length];

          return (
            <div
              key={idx}
              id={`comic-panel-box-${idx}`}
              className={`p-4 rounded-xl border-4 border-black flex flex-col justify-between min-h-[220px] relative transition-transform hover:scale-102 ${panelBg} shadow-[4px_4px_0px_rgba(0,0,0,1)] ${
                idx % 2 === 0 ? 'rotate-1' : '-rotate-1'
              }`}
            >
              {/* Comic Box Label (Frame indicator) */}
              <div className="absolute top-0 left-0 bg-black text-white px-2 py-0.5 font-mono text-[10px] uppercase font-black tracking-widest rounded-br-lg border-r-2 border-b-2 border-black">
                VIÑETA {idx + 1}
              </div>

              {/* Random loud sound label at top right */}
              {idx === 1 && (
                <div className="absolute -top-3 -right-3 rotate-12 bg-red-500 text-white font-comic-display text-xl px-2 py-1 rounded border-2 border-black shadow-[2px_2px_0px_rgba(0,0,0,1)] z-10 animate-bounce">
                  {soundEffect || randomImpact}
                </div>
              )}

              {/* Character dialog bubble content */}
              <div className="mt-6 flex-grow flex flex-col justify-center">
                <div className="bg-white p-3 rounded-xl border-3 border-black relative bubble-pointer-bottom shadow-[3px_3px_0px_rgba(0,0,0,0.15)] mb-4">
                  <p className="font-sans font-bold text-black text-sm text-center leading-snug">
                    "{line.text}"
                  </p>
                </div>
              </div>

              {/* Speaker character tag */}
              <div className="flex justify-between items-center bg-black text-white px-3 py-1 rounded-md border border-white self-stretch text-xs">
                <span className="font-comic-display text-[13px] tracking-wider text-yellow-300 font-extrabold uppercase">
                  {isGrandpa ? '⚡ ' + line.speaker : '👤 ' + line.speaker}
                </span>
                <span className="text-[10px] text-zinc-400">
                  {isGrandpa ? 'SÚPERHÉROE' : 'CIUDADANO'}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 text-zinc-500 text-[10px] font-mono text-right uppercase font-black">
        ★ FIN DE LA VIÑETA DE HOY ★ ¡Sigue defendiendo las croquetas! ★
      </div>
    </div>
  );
}
