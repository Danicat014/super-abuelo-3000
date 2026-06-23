import { AnimalProfile } from '../types';

interface AnimalVisualProps {
  animal: AnimalProfile;
  className?: string;
}

export default function AnimalVisual({ animal, className = '' }: AnimalVisualProps) {
  // Helper to adjust color hex for light/shadow
  const adjustColor = (hex: string, percent: number) => {
    try {
      const num = parseInt(hex.replace("#", ""), 16);
      const amt = Math.round(2.55 * percent);
      const R = (num >> 16) + amt;
      const G = (num >> 8 & 0x00FF) + amt;
      const B = (num & 0x0000FF) + amt;
      const rClamped = Math.max(0, Math.min(255, R));
      const gClamped = Math.max(0, Math.min(255, G));
      const bClamped = Math.max(0, Math.min(255, B));
      return "#" + (0x1000000 + rClamped * 0x10000 + gClamped * 0x100 + bClamped).toString(16).slice(1);
    } catch (e) {
      return hex;
    }
  };

  // Convert tailwind outfit classes to beautiful fills for cape/clothes
  const getOutfitHex = () => {
    const cls = animal.outfitColor || 'bg-red-600';
    if (cls.includes('red-600') || cls.includes('rose-500')) return '#e11d48';
    if (cls.includes('blue-600') || cls.includes('cyan-400')) return '#2563eb';
    if (cls.includes('emerald-600')) return '#10b981';
    if (cls.includes('purple-600')) return '#8b5cf6';
    if (cls.includes('zinc-800')) return '#3f3f46';
    return '#f59e0b'; // golden default
  };

  const outfitHex = getOutfitHex();

  // Parameterized accessory renderers for absolute anatomical precision
  const renderCape = (x: number, y: number, scale: number = 1) => (
    <g id="animal-accessory-cape" transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Swirling comical cape */}
      <path 
        d="M -45,-15 C -85,-10 -90,45 -65,60 C -45,72 -22,45 -30,10 Z" 
        fill={animal.accessory === 'capa-roja' ? 'url(#animal-cape-grad)' : '#2563eb'} 
        stroke="#000" 
        strokeWidth="4" 
        strokeLinejoin="round" 
        className="animate-pulse"
      />
      <path 
        d="M 45,-15 C 85,-10 90,45 65,60 C 45,72 22,45 30,10 Z" 
        fill={animal.accessory === 'capa-roja' ? 'url(#animal-cape-grad)' : '#2563eb'} 
        stroke="#000" 
        strokeWidth="4" 
        strokeLinejoin="round" 
      />
    </g>
  );

  const renderBowtie = (x: number, y: number, scale: number = 1) => (
    <g id="animal-accessory-bowtie" transform={`translate(${x}, ${y}) scale(${scale})`}>
      <polygon points="-16,-6 -16,14 0,4 16,14 16,-6 0,4" fill="url(#animal-gold-grad)" stroke="#000" strokeWidth="3.5" />
      <circle cx="0" cy="4" r="5" fill="#ea580c" stroke="#000" strokeWidth="2.5" />
    </g>
  );

  const renderScarf = (x: number, y: number, scale: number = 1) => (
    <g id="animal-accessory-scarf" transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Cozy thick plaid neck-scarf */}
      <rect x="-35" y="-5" width="70" height="13" rx="5" fill="#b91c1c" stroke="#000" strokeWidth="3.5" />
      {/* Hanging scarf tail */}
      <path d="M 12,2 L 24,34 L 8,34 Z" fill="#b91c1c" stroke="#000" strokeWidth="3" strokeLinejoin="round" />
      {/* Fringe details */}
      <line x1="10" y1="34" x2="10" y2="40" stroke="#facc15" strokeWidth="2" />
      <line x1="16" y1="34" x2="16" y2="40" stroke="#facc15" strokeWidth="2" />
      <line x1="22" y1="34" x2="22" y2="40" stroke="#facc15" strokeWidth="2" />
    </g>
  );

  const renderGlasses = (x: number, y: number, scale: number = 1, rotate: number = 0, isProfilePigeon: boolean = false) => {
    return (
      <g id="animal-glasses-set" transform={`translate(${x}, ${y}) scale(${scale}) rotate(${rotate})`}>
        {animal.glasses === 'redondas' && (
          isProfilePigeon ? (
            <g>
              <circle cx="0" cy="0" r="18" fill="none" stroke="#d97706" strokeWidth="5" />
              <circle cx="0" cy="0" r="15" fill="url(#glass-specular-grad)" stroke="none" />
              <line x1="-15" y1="0" x2="-35" y2="-5" stroke="#d97706" strokeWidth="4" />
            </g>
          ) : (
            <g>
              <circle cx="-16" cy="-2" r="18" fill="none" stroke="#d97706" strokeWidth="4.5" />
              <circle cx="16" cy="-2" r="18" fill="none" stroke="#d97706" strokeWidth="4.5" />
              <circle cx="-16" cy="-2" r="15" fill="url(#glass-specular-grad)" stroke="none" />
              <circle cx="16" cy="-2" r="15" fill="url(#glass-specular-grad)" stroke="none" />
              <line x1="-3" y1="-2" x2="3" y2="-2" stroke="#d97706" strokeWidth="4.5" />
            </g>
          )
        )}

        {animal.glasses === 'sol-retro' && (
          isProfilePigeon ? (
            <g>
              <polygon points="-24,-12 12,-12 6,11 -18,11" fill="#111827" stroke="#000" strokeWidth="4" />
              <line x1="-24" y1="-2" x2="-45" y2="-6" stroke="#111827" strokeWidth="4.5" />
              <line x1="-15" y1="-6" x2="-6" y2="6" stroke="#fff" strokeWidth="3" opacity="0.8" />
            </g>
          ) : (
            <g>
              <polygon points="-36,-12 -4,-12 -8,11 -32,11" fill="#111827" stroke="#000" strokeWidth="4" />
              <polygon points="4,-12 36,-12 32,11 8,11" fill="#111827" stroke="#000" strokeWidth="4" />
              <line x1="-4" y1="-4" x2="4" y2="-4" stroke="#111827" strokeWidth="4" />
              <line x1="-28" y1="-6" x2="-20" y2="6" stroke="#fff" strokeWidth="2.5" opacity="0.8" />
              <line x1="12" y1="-6" x2="20" y2="6" stroke="#fff" strokeWidth="2.5" opacity="0.8" />
            </g>
          )
        )}

        {animal.glasses === 'antifaz' && (
          isProfilePigeon ? (
            <g>
              <path 
                d="M -24,-10 Q 0,-26 22,-8 Q 12,14 -4,6 Q -18,14 -24,-10 Z" 
                fill="url(#animal-cape-grad)" 
                stroke="#000" 
                strokeWidth="4" 
                strokeLinejoin="round" 
              />
              <circle cx="0" cy="-4" r="7" fill="#fff" />
              <circle cx="1" cy="-4" r="3" fill="#000" />
            </g>
          ) : (
            <g>
              <path 
                d="M -38,-10 Q -15,-28 0,-14 Q 15,-28 38,-10 Q 25,12 0,-2 Q -25,12 -38,-10 Z" 
                fill="url(#animal-cape-grad)" 
                stroke="#000" 
                strokeWidth="4" 
                strokeLinejoin="round" 
              />
              <circle cx="-16" cy="-6" r="7" fill="#fff" />
              <circle cx="-15" cy="-6" r="3" fill="#000" />
              <circle cx="16" cy="-6" r="7" fill="#fff" />
              <circle cx="15" cy="-6" r="3" fill="#000" />
            </g>
          )
        )}

        {animal.glasses === 'monoculo' && (
          <g>
            <circle cx="0" cy="0" r="18" fill="none" stroke="url(#animal-gold-grad)" strokeWidth="5" />
            <circle cx="0" cy="0" r="15" fill="url(#glass-specular-grad)" stroke="none" />
            <path d="M -14,-2 Q -30,15 -32,35" fill="none" stroke="url(#animal-gold-grad)" strokeWidth="2.5" strokeDasharray="3,3" />
          </g>
        )}
      </g>
    );
  };

  const renderWeapon = (x: number, y: number, scale: number = 1, rotate: number = 0) => (
    <g id="animal-weapon" transform={`translate(${x}, ${y}) scale(${scale}) rotate(${rotate})`}>
      {animal.weapon === 'bocadillo' && (
        <g id="custom-sandwich" transform="rotate(-10)">
          <path d="M -15,-15 L 15,-15 C 10,-8 10,2 15,10 L -15,15 C -18,0 -12,-8 -15,-15 Z" fill="#fef3c7" stroke="#000" strokeWidth="3" />
          <path d="M -14,-15 C -12,-8 -12,2 -14,15" fill="none" stroke="#ea580c" strokeWidth="3.5" />
          <path d="M -4,-13 Q 5,-4 12,-11" fill="none" stroke="#22c55e" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="15" cy="0" r="8" fill="#e0f2fe" opacity="1" />
          <path d="M 10,-8 A 8,8 0 0, 0 10,8" fill="none" stroke="#000" strokeWidth="3" />
          <circle cx="28" cy="4" r="2" fill="#d97706" />
          <circle cx="24" cy="-8" r="1.5" fill="#d97706" />
        </g>
      )}

      {animal.weapon === 'rayo-laser' && (
        <g id="custom-laser-blaster" className="animate-pulse">
          <line x1="-30" y1="0" x2="35" y2="-20" stroke="#22d3ee" strokeWidth="6" strokeLinecap="round" />
          <line x1="-30" y1="0" x2="35" y2="-20" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
          <circle cx="35" cy="-20" r="7" fill="#22d3ee" />
          <circle cx="35" cy="-20" r="3" fill="#ffffff" />
        </g>
      )}

      {animal.weapon === 'varita-magica' && (
        <g id="custom-wand">
          <line x1="-20" y1="20" x2="15" y2="-15" stroke="#1e293b" strokeWidth="5" strokeLinecap="round" />
          <rect x="7" y="-23" width="10" height="10" transform="rotate(45 12 -18)" fill="#ffffff" stroke="#000" strokeWidth="1.5" />
          <path d="M 15,-25 L 18,-18 L 25,-18 L 20,-13 L 22,-6 L 15,-10 L 8,-6 L 10,-13 L 5,-18 L 12,-18 Z" fill="url(#animal-gold-grad)" stroke="#000" strokeWidth="2" />
        </g>
      )}

      {animal.weapon === 'mini-baston' && (
        <g id="custom-wood-cane">
          <path d="M 0,25 L 0,-15 C 0,-25 -10,-25 -10,-18" fill="none" stroke="url(#animal-gold-grad)" strokeWidth="6.5" strokeLinecap="round" />
          <circle cx="-10" cy="-18" r="3" fill="#991b1b" stroke="#000" strokeWidth="1.5" />
        </g>
      )}
    </g>
  );

  return (
    <div id="animal-avatar-canvas" className={`relative flex flex-col items-center justify-end border-8 border-black bg-cyan-50 rounded-3xl w-full aspect-square overflow-visible max-w-[400px] mx-auto shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] z-10 ${className}`}>
      
      {/* Background patterns */}
      <div className="absolute inset-0 rounded-[14px] overflow-hidden bg-cyan-50 z-0 pointer-events-none">
        <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
          {/* Cosmic radial blast */}
          <svg viewBox="0 0 100 100" className="w-[150%] h-[150%] absolute top-[-25%] left-[-25%] animate-[spin_100s_linear_infinite] text-sky-200 opacity-65">
            <path fill="currentColor" d="M50 0 L55 35 L90 10 L65 45 L100 50 L65 55 L90 90 L55 65 L50 100 L45 65 L10 90 L35 55 L0 50 L35 45 L10 10 L45 35 Z" stroke="#000" strokeWidth="0.5" />
          </svg>
          {/* Halftone dots */}
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#000_15%,transparent_16%)] bg-[length:14px_14px]" />
        </div>
      </div>

      {/* Retro sticker badge for the companion */}
      <div className="absolute -top-3 -left-3 rotate-[-8deg] z-20 bg-rose-500 border-4 border-black text-[10px] font-black uppercase text-white px-2.5 py-1 rounded shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] tracking-tight leading-none text-center font-mono">
        ¡MASCOTA!<br/>
        <span className="text-yellow-300 text-xs">HEROICA</span>
      </div>

      <svg viewBox="0 0 220 280" className="absolute -bottom-5 w-[124%] h-[124%] z-10 drop-shadow-[5px_5px_0px_rgba(0,0,0,0.2)] select-none overflow-visible">
        <defs>
          <linearGradient id="animal-cape-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={adjustColor(outfitHex, 40)} />
            <stop offset="50%" stopColor={outfitHex} />
            <stop offset="100%" stopColor={adjustColor(outfitHex, -40)} />
          </linearGradient>

          <linearGradient id="animal-gold-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fffbeb" />
            <stop offset="40%" stopColor="#facc15" />
            <stop offset="100%" stopColor="#a16207" />
          </linearGradient>

          <linearGradient id="animal-pigeon-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f1f5f9" />
            <stop offset="50%" stopColor="#94a3b8" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>

          <radialGradient id="gum-3d-gradient" cx="50%" cy="40%" r="50%">
            <stop offset="0%" stopColor="#f87171" />
            <stop offset="80%" stopColor="#dc2626" />
            <stop offset="100%" stopColor="#991b1b" />
          </radialGradient>

          {/* Lens refraction for animal glasses */}
          <linearGradient id="glass-specular-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.8" />
            <stop offset="30%" stopColor="#38bdf8" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#0284c7" stopOpacity="0.05" />
          </linearGradient>
        </defs>

        {/* ======================================= */}
        {/* ANIMAL CUSTOM SHAPE DIRECT COMPILATION   */}
        {/* ======================================= */}
        {animal.type === 'gato' && (
          <g id="animal-cat" transform="translate(110, 140)">
            {/* Cape behind body */}
            {(animal.accessory === 'capa-roja' || animal.accessory === 'capa-azul') && renderCape(0, 10, 1.0)}

            {/* Tail */}
            <path d="M 35,45 C 55,55 70,30 65,10 C 62,0 52,10 55,20" fill="none" stroke="#f97316" strokeWidth="12" strokeLinecap="round" />
            <path d="M 35,45 C 55,55 70,30 65,10 C 62,0 52,10 55,20" fill="none" stroke="#000" strokeWidth="4" strokeLinecap="round" />

            {/* Back Legs / Feet (Seated pose style) */}
            <ellipse cx="-45" cy="52" rx="14" ry="10" fill="#f97316" stroke="#000" strokeWidth="4" />
            <ellipse cx="45" cy="52" rx="14" ry="10" fill="#f97316" stroke="#000" strokeWidth="4" />
            {/* Front Paws */}
            <ellipse cx="-15" cy="62" rx="12" ry="9" fill="#fff" stroke="#000" strokeWidth="4" />
            <ellipse cx="15" cy="62" rx="12" ry="9" fill="#fff" stroke="#000" strokeWidth="4" />

            {/* Fat round cat torso container */}
            <ellipse cx="0" cy="15" rx="55" ry="48" fill="#f97316" stroke="#000" strokeWidth="4" />
            {/* White belly plate */}
            <ellipse cx="0" cy="20" rx="35" ry="26" fill="#ffffff" stroke="#000" strokeWidth="3" />

            {/* Cat ears */}
            <polygon points="-42,-35 -52,-70 -16,-46" fill="#f97316" stroke="#000" strokeWidth="4" strokeLinejoin="round" />
            <polygon points="-38,-38 -45,-60 -21,-44" fill="#fbcfe8" />
            
            <polygon points="42,-35 52,-70 16,-46" fill="#f97316" stroke="#000" strokeWidth="4" strokeLinejoin="round" />
            <polygon points="38,-38 45,-60 21,-44" fill="#fbcfe8" />

            {/* Big Cat Head */}
            <ellipse cx="0" cy="-35" rx="46" ry="38" fill="#f97316" stroke="#000" strokeWidth="4.5" />

            {/* Bowtie or Scarf on throat/collar */}
            {animal.accessory === 'corbatin-oro' && renderBowtie(0, -12, 1.0)}
            {animal.accessory === 'bufanda-tartan' && renderScarf(0, -12, 1.0)}

            {/* Cute rosy cheeks background */}
            <ellipse cx="-26" cy="-24" rx="11" ry="6" fill="#feca1d" opacity="0.65" />
            <ellipse cx="26" cy="-24" rx="11" ry="6" fill="#feca1d" opacity="0.65" />

            {/* Two giant comical cat eyes */}
            <ellipse cx="-16" cy="-38" rx="11" ry="16" fill="#ffffff" stroke="#000" strokeWidth="3.5" />
            <ellipse cx="16" cy="-38" rx="11" ry="16" fill="#ffffff" stroke="#000" strokeWidth="3.5" />
            
            {/* Eyewear perfectly Centered on the eyes */}
            {animal.glasses !== 'ninguna' && renderGlasses(0, -38, 1.0, 0, false)}

            {/* Excited crossed oval pupils */}
            <ellipse cx="-12" cy="-36" rx="4" ry="9" fill="#000000" />
            <ellipse cx="12" cy="-36" rx="4" ry="9" fill="#000000" />
            
            <circle cx="-13" cy="-40" r="1.5" fill="#ffffff" />
            <circle cx="11" cy="-40" r="1.5" fill="#ffffff" />

            {/* Nose & Whiskers */}
            <polygon points="0,-27 -5,-31 5,-31" fill="#f43f5e" stroke="#000" strokeWidth="1.5" />
            {/* Cats cheeky muzzle lines */}
            <path d="M -8,-22 Q 0,-20 0,-24 Q 0,-20 8,-22" fill="none" stroke="#000" strokeWidth="3" strokeLinecap="round" />

            {/* Whisker hairs */}
            <line x1="-32" y1="-26" x2="-54" y2="-29" stroke="#000" strokeWidth="2.5" />
            <line x1="-34" y1="-21" x2="-56" y2="-21" stroke="#000" strokeWidth="2.5" />
            <line x1="32" y1="-26" x2="54" y2="-29" stroke="#000" strokeWidth="2.5" />
            <line x1="34" y1="-21" x2="56" y2="-21" stroke="#000" strokeWidth="2.5" />

            {/* Weapon held by rightpaw */}
            {animal.weapon !== 'ninguno' && renderWeapon(25, 45, 0.95, -10)}
          </g>
        )}

        {animal.type === 'paloma' && (
          <g id="animal-pigeon" transform="translate(110, 140)">
            {/* Cape behind body */}
            {(animal.accessory === 'capa-roja' || animal.accessory === 'capa-azul') && renderCape(-22, 12, 0.9)}

            {/* Legs with orange scale lines */}
            <path d="M -15,45 L -15,68 L -24,74" fill="none" stroke="#ea580c" strokeWidth="5" strokeLinecap="round" />
            <line x1="-15" y1="56" x2="-21" y2="59" stroke="#000" strokeWidth="1.5" />
            
            <path d="M 15,45 L 15,68 L 6,74" fill="none" stroke="#ea580c" strokeWidth="5" strokeLinecap="round" />
            <line x1="15" y1="56" x2="9" y2="59" stroke="#000" strokeWidth="1.5" />

            {/* Tail feathers */}
            <path d="M -50,15 L -65,35 L -45,45 Z" fill="url(#animal-pigeon-grad)" stroke="#000" strokeWidth="3.5" />

            {/* Pigeon body */}
            <ellipse cx="0" cy="10" rx="48" ry="42" fill="url(#animal-pigeon-grad)" stroke="#000" strokeWidth="4.5" />
            
            {/* Shiny green breast badge for that authentic Spanish city pigeon look */}
            <path d="M -24,4 C -30,22 15,22 10,0 Z" fill="#10b981" fillOpacity="0.8" stroke="#000" strokeWidth="2" />

            {/* Side Wing */}
            <path d="M -30,6 Q -10,-4 10,18 Q -12,38 -30,20 Z" fill="#475569" stroke="#000" strokeWidth="4" />
            <line x1="-18" y1="12" x2="-4" y2="24" stroke="#334155" strokeWidth="3" />

            {/* Head neck connector */}
            <path d="M 15,-10 L 35,-32 Q 10,-40 -2,-28 L 0,-10 Z" fill="url(#animal-pigeon-grad)" />

            {/* Head */}
            <circle cx="20" cy="-35" r="28" fill="url(#animal-pigeon-grad)" stroke="#000" strokeWidth="4.5" />

            {/* Bowtie or Scarf on neck */}
            {animal.accessory === 'corbatin-oro' && renderBowtie(15, -14, 0.82)}
            {animal.accessory === 'bufanda-tartan' && renderScarf(13, -15, 0.8)}

            {/* Large round yellow comical pigeon eyes */}
            <circle cx="12" cy="-42" r="11" fill="#facc15" stroke="#000" strokeWidth="3" />
            <circle cx="12" cy="-42" r="5" fill="#000000" />
            <circle cx="13.5" cy="-44" r="1.5" fill="#ffffff" />

            {/* Profile Eyewear precisely aligned with pigeon eye */}
            {animal.glasses !== 'ninguna' && renderGlasses(12, -42, 0.72, 8, true)}

            {/* Comic Orange Beak */}
            <polygon points="36,-38 58,-31 34,-25" fill="#ea580c" stroke="#000" strokeWidth="3" strokeLinejoin="round" />

            {/* Weapon held in beak */}
            {animal.weapon !== 'ninguno' && renderWeapon(46, -26, 0.8, -15)}
          </g>
        )}

        {animal.type === 'perro' && (
          <g id="animal-dog" transform="translate(110, 140)">
            {/* Cape behind body */}
            {(animal.accessory === 'capa-roja' || animal.accessory === 'capa-azul') && renderCape(0, 15, 1.05)}

            {/* Floppy tail */}
            <path d="M -40,32 Q -55,42 -45,12" fill="none" stroke="#d97706" strokeWidth="10" strokeLinecap="round" />
            <path d="M -40,32 Q -55,42 -45,12" fill="none" stroke="#000" strokeWidth="3" strokeLinecap="round" />

            {/* Paws */}
            <ellipse cx="-35" cy="55" rx="13" ry="9" fill="#78350f" stroke="#000" strokeWidth="3.5" />
            <ellipse cx="35" cy="55" rx="13" ry="9" fill="#78350f" stroke="#000" strokeWidth="3.5" />
            <ellipse cx="-12" cy="60" rx="12" ry="8" fill="#fff" stroke="#000" strokeWidth="4" />
            <ellipse cx="12" cy="60" rx="12" ry="8" fill="#fff" stroke="#000" strokeWidth="4" />

            {/* Dog chubby body */}
            <ellipse cx="0" cy="12" rx="52" ry="46" fill="#d97706" stroke="#000" strokeWidth="4.5" />
            <ellipse cx="0" cy="18" rx="28" ry="24" fill="#fef3c7" stroke="#000" strokeWidth="2.5" />

            {/* Hanging floppy Ears */}
            <path d="M -38,-42 C -58,-40 -52,-15 -32,-25 Z" fill="#78350f" stroke="#000" strokeWidth="4" strokeLinejoin="round" />
            <path d="M 38,-42 C 58,-40 52,-15 32,-25 Z" fill="#78350f" stroke="#000" strokeWidth="4" strokeLinejoin="round" />

            {/* Boxy head */}
            <rect x="-38" y="-55" width="76" height="64" rx="24" fill="#d97706" stroke="#000" strokeWidth="4.5" />

            {/* Bowtie or Scarf nicely visible beneath chin */}
            {animal.accessory === 'corbatin-oro' && renderBowtie(0, 14, 1.15)}
            {animal.accessory === 'bufanda-tartan' && renderScarf(0, 10, 1.12)}

            {/* Comical saggy cheek jowls */}
            <ellipse cx="-16" cy="-10" rx="18" ry="14" fill="#d97706" stroke="#000" strokeWidth="3.5" />
            <ellipse cx="16" cy="-10" rx="18" ry="14" fill="#d97706" stroke="#000" strokeWidth="3.5" />

            {/* Eyes */}
            <ellipse cx="-15" cy="-35" rx="12" ry="16" fill="#ffffff" stroke="#000" strokeWidth="3.5" />
            <ellipse cx="15" cy="-35" rx="12" ry="16" fill="#ffffff" stroke="#000" strokeWidth="3.5" />
            {/* Goofy pupils */}
            <circle cx="-11" cy="-33" r="4.5" fill="#000" />
            <circle cx="11" cy="-33" r="4.5" fill="#000" />
            <circle cx="-12" cy="-35" r="1.5" fill="#fff" />
            <circle cx="10" cy="-35" r="1.5" fill="#fff" />

            {/* Eyewear centered on the eyes */}
            {animal.glasses !== 'ninguna' && renderGlasses(0, -35, 1.0, 0, false)}

            {/* Black button snout nose */}
            <ellipse cx="0" cy="-18" rx="12" ry="8" fill="#1e293b" stroke="#000" strokeWidth="2" />
            <circle cx="-3" cy="-20" r="1.5" fill="#fff" />

            {/* Hanging tongue */}
            <path d="M -4,-4 C -4,12 8,12 8,-4 Z" fill="#f43f5e" stroke="#000" strokeWidth="2.5" />

            {/* Weapon held near right side */}
            {animal.weapon !== 'ninguno' && renderWeapon(35, 34, 0.95, 5)}
          </g>
        )}

        {animal.type === 'loro' && (
          <g id="animal-parrot" transform="translate(110, 135)">
            {/* Cape behind body */}
            {(animal.accessory === 'capa-roja' || animal.accessory === 'capa-azul') && renderCape(0, 15, 0.95)}

            {/* Dark twig branches under feet */}
            <rect x="-70" y="55" width="140" height="12" rx="4" fill="#451a03" stroke="#000" strokeWidth="3" />

            {/* Bird claws */}
            <path d="M -20,40 L -25,56 L -15,56" fill="none" stroke="#facc15" strokeWidth="5" strokeLinecap="round" />
            <path d="M 20,40 L 15,56 L 25,56" fill="none" stroke="#facc15" strokeWidth="5" strokeLinecap="round" />

            {/* Giant rainbow tail feathers */}
            <polygon points="-12,30 -25,85 -8,88" fill="#ef4444" stroke="#000" strokeWidth="3" />
            <polygon points="12,30 25,85 8,88" fill="#3b82f6" stroke="#000" strokeWidth="3" />

            {/* Round parrot core body */}
            <ellipse cx="0" cy="15" rx="44" ry="46" fill="#ef4444" stroke="#000" strokeWidth="4.5" />
            {/* Yellow chest plate */}
            <ellipse cx="0" cy="18" rx="26" ry="28" fill="#facc15" stroke="#000" strokeWidth="3" />

            {/* Left and right wings */}
            <path d="M -34,6 C -55,10 -58,36 -32,45" fill="#3b82f6" stroke="#000" strokeWidth="3.5" />
            <path d="M 34,6 C 55,10 58,36 32,45" fill="#3b82f6" stroke="#000" strokeWidth="3.5" />

            {/* Tuft feather crown on head */}
            <path d="M -15,-52 C -22,-80 5,-72 0,-52" fill="#ef4444" stroke="#000" strokeWidth="3" strokeLinecap="round" />
            <path d="M 15,-52 C 22,-80 -5,-72 0,-52" fill="#facc15" stroke="#000" strokeWidth="3" strokeLinecap="round" />

            {/* Head */}
            <circle cx="0" cy="-35" r="30" fill="#ef4444" stroke="#000" strokeWidth="4.5" />

            {/* Bowtie or Scarf around collar */}
            {animal.accessory === 'corbatin-oro' && renderBowtie(0, -10, 0.88)}
            {animal.accessory === 'bufanda-tartan' && renderScarf(0, -12, 0.85)}

            {/* Large expressive white eye patches */}
            <circle cx="-11" cy="-40" r="11" fill="#ffffff" stroke="#000" strokeWidth="3.5" />
            <circle cx="11" cy="-40" r="11" fill="#ffffff" stroke="#000" strokeWidth="3.5" />
            {/* Crazy tiny pupils */}
            <circle cx="-9" cy="-38" r="4.5" fill="#1e3a8a" />
            <circle cx="-9" cy="-38" r="2.5" fill="#000000" />
            <circle cx="9" cy="-38" r="4.5" fill="#1e3a8a" />
            <circle cx="9" cy="-38" r="2.5" fill="#000000" />

            {/* Eyewear custom-scaled for parrot's closely placed eyes */}
            {animal.glasses !== 'ninguna' && renderGlasses(0, -40, 0.78, 0, false)}

            {/* Massive friendly curved parrot bill / beak */}
            <path d="M -10,-28 Q 0,-15 10,-28 Q 15,-35 0,-35 Q -15,-35 -10,-28" fill="#fcd34d" />
            <path d="M 0,-32 C 16,-32 24,-10 6,-8 C -1,-8 -6,-14 -6,-24" fill="#f59e0b" stroke="#000" strokeWidth="3.5" strokeLinejoin="round" />

            {/* Weapon held by side wing */}
            {animal.weapon !== 'ninguno' && renderWeapon(32, 20, 0.85, -10)}
          </g>
        )}

        {animal.type === 'dentadura' && (
          <g id="animal-dentures-hero" transform="translate(110, 130) scale(1.6)">
            {/* Cape behind body */}
            {(animal.accessory === 'capa-roja' || animal.accessory === 'capa-azul') && renderCape(0, 8, 0.62)}

            {/* Flying retro wings */}
            <path d="M -16,-8 C -36,-22 -44,-4 -24,4 C -18,6 -16,0 -16,-8 Z" fill="url(#glass-specular-grad)" fillOpacity="0.85" stroke="#000" strokeWidth="3.5" strokeLinejoin="round" />
            <path d="M -24,-6 C -30,-10 -32,-6 -26,-2" fill="none" stroke="#000" strokeWidth="2" />
            
            <path d="M 16,-8 C 36,-22 44,-4 24,4 C 18,6 16,0 16,-8 Z" fill="url(#glass-specular-grad)" fillOpacity="0.85" stroke="#000" strokeWidth="3.5" strokeLinejoin="round" />
            <path d="M 24,-6 C 30,-10 32,-6 26,-2" fill="none" stroke="#000" strokeWidth="2" />

            {/* Upper gum with premium 3D red gum gradient */}
            <path d="M -22,-6 C -22,-20 22,-20 22,-6 C 22,2 16,4 -16,4 Z" fill="url(#gum-3d-gradient)" stroke="#000" strokeWidth="4.5" strokeLinejoin="round" />
            
            {/* Bowtie or Scarf comically styled under teeth */}
            {animal.accessory === 'corbatin-oro' && renderBowtie(0, 26, 0.72)}
            {animal.accessory === 'bufanda-tartan' && renderScarf(0, 22, 0.7)}

            {/* Pearly comic teeth with dentist polish shine */}
            <rect x="-16" y="-6" width="5" height="8" rx="1.5" fill="#fff" stroke="#000" strokeWidth="2.5" />
            <rect x="-9" y="-6" width="5" height="8" rx="1.5" fill="#fff" stroke="#000" strokeWidth="2.5" />
            <rect x="-2" y="-6" width="5" height="8" rx="1.5" fill="#fff" stroke="#000" strokeWidth="2.5" />
            <rect x="5" y="-6" width="5" height="8" rx="1.5" fill="#fff" stroke="#000" strokeWidth="2.5" />
            <rect x="12" y="-6" width="5" height="8" rx="1.5" fill="#fff" stroke="#000" strokeWidth="2.5" />

            {/* Lower gum */}
            <path d="M -22,14 C -22,28 22,28 22,14 C 22,10 16,6 -16,6 Z" fill="url(#gum-3d-gradient)" stroke="#000" strokeWidth="4.5" strokeLinejoin="round" />
            
            {/* Lower teeth */}
            <rect x="-16" y="11" width="5" height="8" rx="1.5" fill="#fff" stroke="#000" strokeWidth="2.5" />
            <rect x="-9" y="11" width="5" height="8" rx="1.5" fill="#fff" stroke="#000" strokeWidth="2.5" />
            <rect x="-2" y="11" width="5" height="8" rx="1.5" fill="#fff" stroke="#000" strokeWidth="2.5" />
            <rect x="5" y="11" width="5" height="8" rx="1.5" fill="#fff" stroke="#000" strokeWidth="2.5" />
            <rect x="12" y="11" width="5" height="8" rx="1.5" fill="#fff" stroke="#000" strokeWidth="2.5" />

            {/* Cartoon eyes mounted on top of the gums */}
            <circle cx="-8" cy="-22" r="10" fill="#fff" stroke="#000" strokeWidth="3.5" />
            <circle cx="-7" cy="-21" r="4.5" fill="#000" />
            <circle cx="-8.5" cy="-23" r="1.5" fill="#fff" />

            <circle cx="8" cy="-22" r="10" fill="#fff" stroke="#000" strokeWidth="3.5" />
            <circle cx="7" cy="-21" r="4.5" fill="#000" />
            <circle cx="5.5" cy="-23" r="1.5" fill="#fff" />

            {/* Eyewear scaled perfectly down for dentures bulging eyes */}
            {animal.glasses !== 'ninguna' && renderGlasses(0, -22, 0.52, 0, false)}

            {/* Weapon hovering dynamically beside flying denture */}
            {animal.weapon !== 'ninguno' && renderWeapon(25, 4, 0.7, 15)}
          </g>
        )}
      </svg>
    </div>
  );
}
