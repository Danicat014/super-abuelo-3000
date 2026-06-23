import { ComicLookConfig } from '../types';

interface HeroVisualProps {
  look: ComicLookConfig;
  className?: string;
}

export default function HeroVisual({ look, className = '' }: HeroVisualProps) {
  // Setup color mapping for Outfit
  const outfitColorClass = look.outfitColor || 'bg-blue-600';
  const accentColorClass = look.accentColor || 'bg-yellow-400';

  // Map tailwind color classes to actual hex colors for the inline SVG fills
  const getOutfitHex = () => {
    if (outfitColorClass.includes('blue-600')) return '#1e40af'; // Classic Superlópez Blue
    if (outfitColorClass.includes('emerald-600')) return '#047857';
    if (outfitColorClass.includes('purple-600')) return '#7e22ce';
    if (outfitColorClass.includes('rose-500')) return '#f43f5e';
    if (outfitColorClass.includes('amber-600')) return '#d97706';
    if (outfitColorClass.includes('orange-500')) return '#ea580c';
    if (outfitColorClass.includes('slate-700')) return '#334155';
    // Fallback based on tailwind names
    return '#1d4ed8';
  };

  const getAccentHex = () => {
    if (accentColorClass.includes('yellow-400')) return '#facc15';
    if (accentColorClass.includes('orange-500')) return '#f97316';
    if (accentColorClass.includes('cyan-400')) return '#22d3ee';
    if (accentColorClass.includes('pink-400')) return '#f472b6';
    if (accentColorClass.includes('emerald-400')) return '#34d399';
    return '#facc15';
  };

  const outfitHex = getOutfitHex();
  const accentHex = getAccentHex();

  // Helper to lighten/darken hex colors dynamically for realistic volume styling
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

  // Determine cape color
  const getCapeColor = () => {
    if (look.cape === 'roja') return '#e11d48'; // Bright Retro Red
    if (look.cape === 'azul') return '#2563eb';
    if (look.cape === 'tartán') return '#b91c1c'; // Red-green check combo
    if (look.cape === 'ganchillo') return '#ea580c'; // Warm grandmother orange
    return 'none';
  };

  const capeColor = getCapeColor();

  return (
    <div id="hero-avatar-canvas" className={`relative flex flex-col items-center justify-end border-8 border-black bg-yellow-50 rounded-3xl w-full aspect-square overflow-visible max-w-[400px] mx-auto shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] z-10 ${className}`}>
      
      {/* Absolute background wrapper with overflow-hidden to crop background halftone patterns inside the black borders */}
      <div className="absolute inset-0 rounded-[14px] overflow-hidden bg-yellow-50 z-0 pointer-events-none">
        {/* Old school comic "Halftone" dot patterns & radiant ray background */}
        <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
          {/* Sunburst background effect */}
          <svg viewBox="0 0 100 100" className="w-[150%] h-[150%] absolute top-[-25%] left-[-25%] animate-[spin_80s_linear_infinite] text-amber-200 opacity-60">
            <path fill="currentColor" d="M50 0 L55 35 L90 10 L65 45 L100 50 L65 55 L90 90 L55 65 L50 100 L45 65 L10 90 L35 55 L0 50 L35 45 L10 10 L45 35 Z" />
          </svg>
          {/* Subtle halftone overlay */}
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#000_15%,transparent_16%)] bg-[length:12px_12px]" />
        </div>
      </div>

      {/* Retro yellow-red price stamp / comic seal */}
      <div className="absolute -top-3 -right-3 rotate-[12deg] z-20 bg-[#ffea00] border-4 border-black text-[10px] font-black uppercase text-black px-2.5 py-1 rounded shadow-[3px_3px_0px_0px_rgba(225,29,72,1)] tracking-tight leading-none text-center font-mono">
        ¡ABUELO!<br/>
        <span className="text-red-600 text-xs">A-OK</span>
      </div>

      {/* Main Character SVG Canvas designed for amazing full-body proportions with generous overflow popout */}
      <svg viewBox="0 0 220 280" className="absolute -bottom-5 w-[124%] h-[124%] z-10 drop-shadow-[5px_5px_0px_rgba(0,0,0,0.2)] select-none overflow-visible">
        
        {/* DEFINITIONS FOR RETRO FILTERS */}
        <defs>
          {/* Halftone patterned fillings inside special items if needed */}
          <pattern id="tartan-grid" width="16" height="16" patternUnits="userSpaceOnUse">
            <rect width="16" height="16" fill="#b91c1c" />
            <line x1="0" y1="8" x2="16" y2="8" stroke="#047857" strokeWidth="3" />
            <line x1="8" y1="0" x2="8" y2="16" stroke="#047857" strokeWidth="3" strokeOpacity="0.7" />
            <line x1="0" y1="16" x2="16" y2="0" stroke="#facc15" strokeWidth="1" strokeDasharray="2,2" />
          </pattern>

          {/* Dynamic 3D Volumetric Gradient for the Main Superhero Suit */}
          <linearGradient id="suit-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={adjustColor(outfitHex, 40)} />
            <stop offset="35%" stopColor={outfitHex} />
            <stop offset="100%" stopColor={adjustColor(outfitHex, -35)} />
          </linearGradient>

          {/* Dynamic 3D Volumetric Gradient for the Emblem Accent Gold/Yellow or custom colors */}
          <linearGradient id="accent-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={adjustColor(accentHex, 45)} />
            <stop offset="45%" stopColor={accentHex} />
            <stop offset="100%" stopColor={adjustColor(accentHex, -35)} />
          </linearGradient>

          {/* Dynamic 3D Volumetric Gradient for the Dynamic Cape */}
          <linearGradient id="cape-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={adjustColor(capeColor !== 'none' ? capeColor : '#e11d48', 45)} />
            <stop offset="50%" stopColor={capeColor !== 'none' ? capeColor : '#e11d48'} />
            <stop offset="100%" stopColor={adjustColor(capeColor !== 'none' ? capeColor : '#e11d48', -45)} />
          </linearGradient>

          {/* Realistic 3D Organic Skin Tone Shading (Radial to convey round head volume) */}
          <radialGradient id="skin-gradient" cx="45%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#fff3ec" />
            <stop offset="55%" stopColor="#ffd5c6" />
            <stop offset="100%" stopColor="#f59a81" />
          </radialGradient>

          {/* Realistic Neck and Crease Shadow Shading */}
          <linearGradient id="skin-shadow-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#e2947d" />
            <stop offset="100%" stopColor="#bf735c" />
          </linearGradient>

          {/* 3D Realistic Bulbous Potato Nose Sphere Lighting */}
          <radialGradient id="nose-3d-gradient" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="25%" stopColor="#ffefea" />
            <stop offset="65%" stopColor="#ffd5c6" />
            <stop offset="100%" stopColor="#e28c73" />
          </radialGradient>

          {/* Realistic Metallic Gold for Embellishments (e.g., medals, buckles) */}
          <linearGradient id="gold-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fffbeb" />
            <stop offset="35%" stopColor="#fef08a" />
            <stop offset="75%" stopColor="#ca8a04" />
            <stop offset="100%" stopColor="#854d0e" />
          </linearGradient>

          {/* Walnut/Mahogany wooden texture gradient for organic realistic staff/sticks */}
          <linearGradient id="wood-cane-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#b45309" />
            <stop offset="50%" stopColor="#78350f" />
            <stop offset="100%" stopColor="#451a03" />
          </linearGradient>

          {/* Textile shader for fuzzy guided slipper */}
          <linearGradient id="pantufla-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffd6e8" />
            <stop offset="40%" stopColor="#f472b6" />
            <stop offset="100%" stopColor="#be185d" />
          </linearGradient>

          {/* Realistic Glass Lens Glare / Light Refraction for a beautiful reflection look */}
          <linearGradient id="lens-shine" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
            <stop offset="25%" stopColor="#22d3ee" stopOpacity="0.4" />
            <stop offset="70%" stopColor="#0891b2" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>

          {/* Realistic Feather shade for bird */}
          <linearGradient id="pigeon-feathers" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f1f5f9" />
            <stop offset="50%" stopColor="#94a3b8" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>

          {/* Red gum and teeth gloss gradients for mouth and realistic companion dentistry */}
          <linearGradient id="gum-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fda4af" />
            <stop offset="40%" stopColor="#f43f5e" />
            <stop offset="100%" stopColor="#9f1239" />
          </linearGradient>
          <radialGradient id="dentist-shine" cx="30%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="85%" stopColor="#f1f5f9" />
            <stop offset="100%" stopColor="#cbd5e1" />
          </radialGradient>
        </defs>

        {/* ========================================================= */}
        {/* LAYER 1: CAPE (Slightly asymmetrical, sweeping to the left) */}
        {/* ========================================================= */}
        {look.cape !== 'None' && capeColor !== 'none' && (
          <g id="retro-cape-dynamic">
            <path 
              d="M 68,105 
                 C 20,115 10,170 12,235 
                 C 25,255 58,250 82,245 
                 C 95,240 105,210 100,165 Z" 
              fill={look.cape === 'tartán' ? 'url(#tartan-grid)' : 'url(#cape-gradient)'} 
              stroke="#000" 
              strokeWidth="4.5" 
              strokeLinejoin="round" 
            />
            {/* Swishing fold lines to add movement */}
            <path d="M 45,130 C 32,165 30,205 38,238" fill="none" stroke="#000" strokeWidth="2.5" opacity="0.45" />
            <path d="M 62,135 C 58,170 56,205 68,235" fill="none" stroke="#000" strokeWidth="2.5" opacity="0.45" />

            {/* Crochet design loops for grandma's ganchillo cape */}
            {look.cape === 'ganchillo' && (
              <g stroke="#fed7aa" strokeWidth="2" strokeDasharray="3,4" fill="none" opacity="0.75">
                <path d="M 28,145 Q 40,165 24,195 Q 36,215 28,235" />
                <path d="M 48,145 Q 60,165 44,195 Q 56,215 48,232" />
              </g>
            )}
          </g>
        )}

        {/* ========================================================= */}
        {/* LAYER 2: LEGS (Accordion wrinkled pants & oversized boots) */}
        {/* ========================================================= */}
        <g id="retro-comical-legs">
          {/* Left Wrinkly Leg (Super skinny to look comical) */}
          {/* We model sequential creases that represent wrinkly clothing */}
          <path 
            d="M 82,205 
               L 75,215 C 70,218 78,222 72,226 C 68,230 76,236 68,245
               L 80,248 
               L 88,225
               L 92,205 Z" 
            fill="url(#suit-gradient)"
            stroke="#000"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          
          {/* Right Wrinkly Leg (Skinny, slightly bent outward) */}
          <path 
            d="M 124,205 
               L 128,214 C 134,218 126,222 132,227 C 136,231 128,237 136,246
               L 122,249 
               L 114,225
               L 112,205 Z" 
            fill="url(#suit-gradient)"
            stroke="#000"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />

          {/* Crease line folds */}
          <path d="M 76,218 L 86,216" stroke="#000" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
          <path d="M 72,228 L 82,227" stroke="#000" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
          <path d="M 126,218 L 118,217" stroke="#000" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
          <path d="M 130,229 L 120,228" stroke="#000" strokeWidth="3" strokeLinecap="round" opacity="0.8" />

          {/* LEFT BOOT (Big, rounded comic boot - facing left) */}
          <path 
            d="M 74,245 
               C 62,244 50,248 46,256 
               C 44,264 56,268 76,268 
               C 85,268 89,258 88,248 Z" 
            fill="url(#suit-gradient)"
            stroke="#000"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          {/* Boot Sole layer */}
          <path d="M 48,266 Q 66,269 82,266" fill="none" stroke="#000" strokeWidth="3" />

          {/* RIGHT BOOT (Facing right) */}
          <path 
            d="M 126,246 
               C 138,245 150,249 154,257 
               C 156,265 144,269 124,269 
               C 115,269 111,259 112,249 Z" 
            fill="url(#suit-gradient)"
            stroke="#000"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          {/* Boot Sole layer */}
          <path d="M 152,267 Q 134,270 118,267" fill="none" stroke="#000" strokeWidth="3" />
        </g>

        {/* ========================================================= */}
        {/* LAYER 3: TORSO / CHEST EMBLAZONED WITH "S" */}
        {/* ========================================================= */}
        <g id="retro-hero-torso">
          {/* The chest leans slightly forward and to the right, very heroic */}
          <path 
            d="M 72,112 
               C 56,128 58,162 64,195 
               L 138,195 
               C 146,162 144,128 130,112 
               Z" 
            fill="url(#suit-gradient)"
            stroke="#000"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />

          {/* Traditional thick red hero belt with golden buckle */}
          <rect x="62" y="190" width="78" height="15" fill="#e11d48" stroke="#000" strokeWidth="4.5" rx="2" />
          <rect x="91" y="186" width="20" height="23" fill="url(#gold-gradient)" stroke="#000" strokeWidth="4" rx="3" />
          {/* Inner buckle hole */}
          <rect x="97" y="193" width="8" height="9" fill="#000" rx="1" />

          {/* Large Yellow Comic Emblem Shield (Classic tilted circle shield) */}
          <ellipse 
            cx="101" 
            cy="150" 
            rx="24" 
            ry="24" 
            fill="url(#accent-gradient)" 
            stroke="#000" 
            strokeWidth="4.5" 
          />
          
          {/* Dynamic handcrafted thick typography "S" to resemble classic Bruguera cover design! */}
          <g transform="translate(101, 150) scale(1.1)">
            {/* Elegant thick letter representation */}
            <text 
              x="0" 
              y="9" 
              textAnchor="middle" 
              className="font-comic-display text-[26px] font-black select-none italic" 
              fill="#000"
              stroke="#000"
              strokeWidth="1.5"
            >
              S
            </text>
          </g>
          
          {/* Comic collar stitch highlight */}
          <path d="M 88,112 L 101,124 L 114,112" fill="none" stroke="#000" strokeWidth="4" />

          {/* APRON (If selected under capes) */}
          {look.cape === 'delantal' && (
            <g id="abuela-apron">
              <path 
                d="M 85,116 
                   L 117,116 
                   L 114,140 
                   C 126,145 130,165 125,188 
                   L 77,188 
                   C 72,165 76,145 88,140 Z" 
                fill="#fdf2f8" 
                stroke="#000" 
                strokeWidth="4" 
                strokeLinejoin="round" 
              />
              {/* Ties on high neck */}
              <path d="M 85,116 Q 74,105 70,113" fill="none" stroke="#000" strokeWidth="3.5" />
              <path d="M 117,116 Q 128,105 132,113" fill="none" stroke="#000" strokeWidth="3.5" />
              {/* Cute pink polka dots or flowers inside the apron */}
              <circle cx="88" cy="155" r="3" fill="#f43f5e" />
              <circle cx="114" cy="155" r="3" fill="#f43f5e" />
              <circle cx="101" cy="175" r="3" fill="#f43f5e" />
              <circle cx="89" cy="178" r="3" fill="#f43f5e" />
              <circle cx="113" cy="178" r="3" fill="#f43f5e" />
              <circle cx="101" cy="143" r="3" fill="#fecdd3" />
            </g>
          )}

          {/* CHEST ACCESSORIES */}
          {look.accessory === 'tirantes' && (
            <g id="torso-suspenders">
              {/* Left Suspenders leg */}
              <line x1="84" y1="112" x2="84" y2="190" stroke="#0f172a" strokeWidth="5" />
              <rect x="81" y="160" width="6" height="6" fill="#cbd5e1" stroke="#000" strokeWidth="1.5" />
              {/* Right Suspenders leg */}
              <line x1="118" y1="112" x2="118" y2="190" stroke="#0f172a" strokeWidth="5" />
              <rect x="115" y="160" width="6" height="6" fill="#cbd5e1" stroke="#000" strokeWidth="1.5" />
            </g>
          )}

          {look.accessory === 'medalla' && (
            <g id="torso-medal">
              {/* Red ribbon forming a V */}
              <polygon points="101,114 91,126 111,126" fill="#ef4444" stroke="#000" strokeWidth="2.5" />
              {/* Shining golden medallion */}
              <circle cx="101" cy="132" r="9" fill="url(#gold-gradient)" stroke="#000" strokeWidth="3" />
              {/* Number 1 inside the medal */}
              <text x="101" y="135" textAnchor="middle" className="text-[9px] font-black font-mono select-none" fill="#000">1</text>
            </g>
          )}
        </g>

        {/* ========================================================= */}
        {/* LAYER 4: HANDS AND ARMS ("The Superlópez Pose") */}
        {/* ========================================================= */}
        {/* LEFT HAND ON HIP */}
        <g id="left-arm-hip-pose">
          {/* Comic sleeve */}
          <path 
            d="M 132,126 
               Q 160,136 156,165 
               Q 148,172 138,175" 
            fill="none" 
            stroke="url(#suit-gradient)" 
            strokeWidth="14" 
            strokeLinecap="round" 
          />
          <path 
            d="M 132,126 
               Q 160,136 156,165 
               Q 148,172 138,175" 
            fill="none" 
            stroke="#000" 
            strokeWidth="4.5" 
            strokeLinecap="round" 
            strokeLinejoin="round"
          />
          {/* Fist rests on hip (Red glove) */}
          <path 
            d="M 132,176 C 128,170 128,188 138,188 Q 146,182 140,174 Z" 
            fill="url(#cape-gradient)" 
            stroke="#000" 
            strokeWidth="3.5" 
          />
          {/* Fist knuckles */}
          <circle cx="134" cy="180" r="3" fill="url(#cape-gradient)" stroke="#000" strokeWidth="2" />
          <circle cx="138" cy="181" r="3" fill="url(#cape-gradient)" stroke="#000" strokeWidth="2" />
        </g>

        {/* RIGHT ARM POINTING ENERGETICALLY TO CHEST */}
        <g id="right-arm-posing-to-chest">
          {/* Sleeve curves in to point at emblem */}
          <path 
            d="M 70,126 
               Q 36,140 50,166 
               Q 56,172 74,162" 
            fill="none" 
            stroke="url(#suit-gradient)" 
            strokeWidth="14" 
            strokeLinecap="round" 
          />
          <path 
            d="M 70,126 
               Q 36,140 50,166 
               Q 56,172 74,162" 
            fill="none" 
            stroke="#000" 
            strokeWidth="4.5" 
            strokeLinecap="round" 
            strokeLinejoin="round"
          />
          
          {/* The Pointing Glove! */}
          {/* Hand positioned pointing finger right at the S emblem */}
          <g transform="translate(68, 155)">
            {/* Glove base */}
            <circle cx="2" cy="4" r="9" fill="url(#cape-gradient)" stroke="#000" strokeWidth="4" />
            
            {/* Expressive long pointing index finger */}
            <path 
              d="M 2,-2 L 18,-6 C 22,-7 22,-1 18,1 L 4,3 Z" 
              fill="url(#cape-gradient)" 
              stroke="#000" 
              strokeWidth="3.5" 
              strokeLinejoin="round" 
            />
            {/* Folded knuckles */}
            <path d="M 0,0 C 4,12 -2,10 -4,6" fill="none" stroke="#000" strokeWidth="3" />
            <path d="M -1,-1 L -1,5" stroke="#000" strokeWidth="2" />
          </g>
        </g>

        {/* ========================================================= */}
        {/* LAYER 5: CHARACTER HEAD & THE FAMOUS POTATO NOSE */}
        {/* ========================================================= */}
        {/* Neck */}
        <path d="M 91,95 L 111,95 L 105,116 L 95,116 Z" fill="url(#skin-shadow-gradient)" stroke="#000" strokeWidth="4" />

        <g id="retro-comical-head">
          {/* Big funny cartoon ears */}
          <circle cx="68" cy="74" r="11" fill="url(#skin-gradient)" stroke="#000" strokeWidth="4.5" />
          {/* Ear inside line */}
          <path d="M 66,74 A 5,5 0 0,0 72,77" fill="none" stroke="#000" strokeWidth="2.5" />

          <circle cx="134" cy="74" r="11" fill="url(#skin-gradient)" stroke="#000" strokeWidth="4.5" />
          {/* Ear inside line */}
          <path d="M 136,74 A 5,5 0 0,1 130,77" fill="none" stroke="#000" strokeWidth="2.5" />

          {/* Main Head Contour Base */}
          <path 
            d="M 72,78 
               C 65,48 137,48 130,78 
               C 130,102 118,110 101,110 
               C 84,110 72,102 72,78 Z" 
            fill="url(#skin-gradient)" 
            stroke="#000" 
            strokeWidth="4.5" 
            strokeLinejoin="round" 
          />

          {/* Forest of Forehead wrinkleys for authentic Abuelo look */}
          <path d="M 92,44 C 96,41 106,41 110,44" stroke="#000" strokeWidth="2" fill="none" opacity="0.45" strokeLinecap="round" />
          <path d="M 95,48 C 98,45 104,45 107,48" stroke="#000" strokeWidth="1.8" fill="none" opacity="0.35" strokeLinecap="round" />

          {/* DYNAMIC RETRO-COMIC RED BLUSH LINES (Manuel Alvarez Signature Cheek Blush) */}
          {/* Left cheek lines */}
          <line x1="74" y1="81" x2="78" y2="86" stroke="#f43f5e" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
          <line x1="77" y1="80" x2="81" y2="85" stroke="#f43f5e" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
          {/* Right cheek lines */}
          <line x1="126" y1="81" x2="122" y2="86" stroke="#f43f5e" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
          <line x1="123" y1="80" x2="119" y2="85" stroke="#f43f5e" strokeWidth="2" strokeLinecap="round" opacity="0.8" />

          {/* TWO GIANT EXAGGERATED COMIC EYES (Vertically-stretched ovals, overlapping slightly in the center for that distinct AlaBatcueva look!) */}
          <ellipse cx="88" cy="62" rx="14" ry="22" fill="#ffffff" stroke="#000" strokeWidth="4.5" />
          <ellipse cx="112" cy="62" rx="14" ry="22" fill="#ffffff" stroke="#000" strokeWidth="4.5" />

          {/* Vertical Oval Pupils (Very expressive and slightly crossed/goofy and alive!) */}
          <ellipse cx="91" cy="64" rx="4" ry="10" fill="#000000" />
          <ellipse cx="109" cy="64" rx="4" ry="10" fill="#000000" />
          
          {/* Sparkly reflection dots inside pupils (Giving life and depth!) */}
          <circle cx="91" cy="60" r="1.5" fill="#ffffff" />
          <circle cx="109" cy="60" r="1.5" fill="#ffffff" />
          <circle cx="92.5" cy="67" r="0.7" fill="#ffffff" />
          <circle cx="110.5" cy="67" r="0.7" fill="#ffffff" />

          {/* EYE DETAILS / EXCITED BAGS BOTTOM LINES (Gives that slightly sleepy/funny middle-aged comic vibe) */}
          <path d="M 77,84 Q 88,88 94,82" fill="none" stroke="#000" strokeWidth="2" opacity="0.65" strokeLinecap="round" />
          <path d="M 125,84 Q 114,88 108,82" fill="none" stroke="#000" strokeWidth="2" opacity="0.65" strokeLinecap="round" />

          {/* LARGE EXTREMELY EXPRESSIVE COMIC EYEBROWS */}
          <path d="M 72,44 Q 88,32 101,47" fill="none" stroke="#000000" strokeWidth="6" strokeLinecap="round" />
          <path d="M 101,47 Q 114,32 129,44" fill="none" stroke="#000000" strokeWidth="6" strokeLinecap="round" />

          {/* OPTIONAL GLASSES CONFIGURATION */}
          {look.glasses !== 'ninguna' && (
            <g id="retro-frames" className="z-20">
              {look.glasses === 'redondas' && (
                <>
                  <circle cx="88" cy="62" r="17" fill="none" stroke="#d97706" strokeWidth="4.5" />
                  <circle cx="112" cy="62" r="17" fill="none" stroke="#d97706" strokeWidth="4.5" />
                  <circle cx="88" cy="62" r="14" fill="url(#lens-shine)" stroke="none" pointerEvents="none" />
                  <circle cx="112" cy="62" r="14" fill="url(#lens-shine)" stroke="none" pointerEvents="none" />
                  <path d="M 98,62 L 102,62" stroke="#d97706" strokeWidth="4.5" />
                </>
              )}
              {look.glasses === 'rectangulares' && (
                <>
                  <rect x="71" y="44" width="31" height="34" rx="4" fill="none" stroke="#1e293b" strokeWidth="4.5" />
                  <rect x="100" y="44" width="31" height="34" rx="4" fill="none" stroke="#1e293b" strokeWidth="4.5" />
                  <rect x="73" y="46" width="27" height="30" rx="3" fill="url(#lens-shine)" stroke="none" pointerEvents="none" />
                  <rect x="102" y="46" width="27" height="30" rx="3" fill="url(#lens-shine)" stroke="none" pointerEvents="none" />
                  <path d="M 96,62 L 104,62" stroke="#1e293b" strokeWidth="4.5" />
                </>
              )}
              {look.glasses === 'modernas' && (
                <polygon 
                  points="68,42 134,42 126,76 76,76" 
                  fill="url(#lens-shine)" 
                  fillOpacity="0.75" 
                  stroke="#000" 
                  strokeWidth="4" 
                />
              )}
              {look.glasses === 'antifaz' && (
                <>
                  {/* Domino mask tailored for tall comic eyes */}
                  <path 
                    d="M 68,58 
                       Q 88,38 101,53 
                       Q 114,38 134,58 
                       Q 123,86 101,68 
                       Q 79,86 68,58 Z" 
                    fill="url(#cape-gradient)" 
                    stroke="#000" 
                    strokeWidth="4.5" 
                    strokeLinejoin="round"
                  />
                  {/* Eye openings inside domino mask */}
                  <ellipse cx="88" cy="62" rx="10" ry="15" fill="#fff" stroke="#000" strokeWidth="3.5" />
                  <ellipse cx="112" cy="62" rx="10" ry="15" fill="#fff" stroke="#000" strokeWidth="3.5" />
                  {/* Pupils redrawn to stay crisp inside mask holes */}
                  <ellipse cx="91" cy="64" rx="4" ry="9" fill="#000" />
                  <ellipse cx="109" cy="64" rx="4" ry="9" fill="#000" />
                  <circle cx="91" cy="60" r="1.5" fill="#fff" />
                  <circle cx="109" cy="60" r="1.5" fill="#fff" />
                </>
              )}
              {look.glasses === 'sol-retro' && (
                <>
                  {/* Cyber thug look glasses */}
                  <polygon points="70,48 98,48 94,76 74,74" fill="#111827" stroke="#000" strokeWidth="4" />
                  <polygon points="102,48 130,48 126,76 106,74" fill="#111827" stroke="#000" strokeWidth="4" />
                  <path d="M 97,60 L 103,60" stroke="#111827" strokeWidth="4" />
                  <line x1="74" y1="52" x2="84" y2="68" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity="0.85" />
                  <line x1="106" y1="52" x2="116" y2="68" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity="0.85" />
                </>
              )}
              {look.glasses === 'monoculo' && (
                <>
                  <circle cx="88" cy="62" r="17" fill="none" stroke="url(#gold-gradient)" strokeWidth="5.5" />
                  <circle cx="88" cy="62" r="14" fill="url(#lens-shine)" stroke="none" pointerEvents="none" />
                  <path d="M 73,62 Q 62,80 60,100" fill="none" stroke="url(#gold-gradient)" strokeWidth="2.5" strokeDasharray="3,3" />
                  <path d="M 94,54 A 10,10 0 0, 1 96,66" fill="none" stroke="#fff" strokeWidth="2" opacity="0.75" />
                </>
              )}
            </g>
          )}

          {/* BRIGHT WIDE RUBBER-HOSE STYLE LAUGHING MOUTH */}
          <g id="retro-crooked-mouth">
            {/* Back open mouth with deep red gradient */}
            <path 
              d="M 75,86 C 72,107 129,107 126,86 C 122,83 79,83 75,86 Z" 
              fill="url(#gum-gradient)" 
              stroke="#000" 
              strokeWidth="4.5" 
              strokeLinejoin="round" 
            />
            {/* Two funny individual cartoon rounded gap teeth at the top like Donald/Mickey comic style! */}
            <rect x="85" y="84" width="10" height="7" fill="url(#dentist-shine)" stroke="#000" strokeWidth="2.5" rx="1.8" />
            <rect x="106" y="84" width="10" height="7" fill="url(#dentist-shine)" stroke="#000" strokeWidth="2.5" rx="1.8" />
            {/* Cute fat happy tongue */}
            <path 
              d="M 85,97 C 88,91 114,91 117,97 C 114,103 88,103 85,97 Z" 
              fill="#f43f5e" 
              stroke="#000" 
              strokeWidth="1.5" 
            />
          </g>

          {/* MUSTACHE TYPE CONFIGURATIONS */}
          {look.mustache !== 'none' && (
            <g id="grandpa-mustaches">
              {look.mustache === 'dalí' && (
                <>
                  <path d="M 88,88 Q 101,87 114,88" stroke="#111827" strokeWidth="4.5" fill="none" strokeLinecap="round" />
                  <path d="M 85,88 C 65,88 64,68 70,68 M 117,88 C 137,88 138,68 132,68" fill="none" stroke="#111827" strokeWidth="4.5" strokeLinecap="round" />
                </>
              )}
              {look.mustache === 'clark' && (
                <rect x="86" y="85" width="28" height="8" fill="#111827" stroke="#000" strokeWidth="3.2" rx="1.5" />
              )}
              {look.mustache === 'gigante' && (
                <path 
                  d="M 74,86 Q 101,81 128,86 C 132,100 122,103 101,98 C 80,103 70,100 74,86 Z" 
                  fill="#111827" 
                  stroke="#000" 
                  strokeWidth="4" 
                  strokeLinejoin="round" 
                />
              )}
              {look.mustache === 'trenzado' && (
                <path d="M 76,86 Q 101,83 126,86 Q 132,102 126,114 M 76,86 Q 70,102 76,114" fill="none" stroke="#111827" strokeWidth="5" strokeLinecap="round" />
              )}
            </g>
          )}

          {/* CORE MASTERPIECE: THE BULBOUS POTATO NOSE (Overlaps eyes and mouth beautifully but within a smaller scale) */}
          <g id="retro-pear-nose">
            {/* Sleek, smaller comic-style bulbous nose */}
            <path 
              d="M 91,77 
                 C 81,77 82,94 101,94 
                 C 120,94 121,77 111,77 
                 C 110,68 92,68 91,77 Z" 
              fill="url(#nose-3d-gradient)" 
              stroke="#000" 
              strokeWidth="4.5" 
              strokeLinejoin="round" 
            />
            {/* White reflection circle shine */}
            <ellipse cx="96" cy="72" rx="4" ry="2.5" fill="#ffffff" opacity="0.55" />
            {/* Comic shading line */}
            <path d="M 87,83 C 91,87 95,88 98,87" fill="none" stroke="#000" strokeWidth="2" opacity="0.3" />
          </g>
        </g>

        {/* ========================================================= */}
        {/* LAYER 6: HAIR CONFIGURATIONS (Perfect Cowlick Style) */}
        {/* ========================================================= */}
        <g id="retro-hair-styles">
          {look.hair === 'pelazo' && (
            <>
              {/* Sleek black comic hair with dynamic Cowlick hair line */}
              <path 
                d="M 70,52 
                   C 60,25 74,12 101,15 
                   C 128,12 142,25 132,52 
                   C 122,44 112,43 101,43 
                   C 90,43 80,44 70,52 Z" 
                fill="#111827" 
                stroke="#000" 
                strokeWidth="4.5" 
                strokeLinejoin="round" 
              />
              {/* Beautiful retro cowlick strand (curly loop sticking up directly) */}
              <path 
                d="M 92,15 
                   C 94,-2 114,-2 107,16 Z" 
                fill="#111827" 
                stroke="#000" 
                strokeWidth="4.5" 
                strokeLinejoin="round" 
              />
            </>
          )}
          {look.hair === 'boina' && (
            <g>
              <path d="M 64,48 C 64,20 138,20 138,48 Z" fill="#374151" stroke="#000" strokeWidth="4.5" />
              {/* Beret little stalk/stub on top */}
              <rect x="99" y="12" width="4" height="8" rx="1.5" fill="#111827" stroke="#000" strokeWidth="2.5" />
            </g>
          )}
          {look.hair === 'moño' && (
            <g>
              {/* Lovely gray grandma hair bun */}
              <circle cx="101" cy="12" r="14" fill="#94a3b8" stroke="#000" strokeWidth="4.5" />
              <path d="M 70,52 C 68,22 134,22 132,52 Z" fill="#cbd5e1" stroke="#000" strokeWidth="4.5" />
            </g>
          )}
          {look.hair === 'calvo' && (
            <g>
              {/* Cute comical gray wings of hair for baldi look */}
              <path d="M 72,55 C 62,64 62,74 68,80" fill="none" stroke="#cbd5e1" strokeWidth="5" strokeLinecap="round" />
              <path d="M 130,55 C 140,64 140,74 134,80" fill="none" stroke="#cbd5e1" strokeWidth="5" strokeLinecap="round" />
              {/* Three funny wisps of side hair */}
              <path d="M 66,66 C 58,68 58,72 64,74" fill="none" stroke="#94a3b8" strokeWidth="3" />
              <path d="M 136,66 C 144,68 144,72 138,74" fill="none" stroke="#94a3b8" strokeWidth="3" />
            </g>
          )}
          {look.hair === 'corona' && (
            <g>
              {/* Superabuelo crown */}
              <polygon points="68,44 78,12 101,30 124,12 134,44" fill="url(#gold-gradient)" stroke="#000" strokeWidth="4.5" />
              <circle cx="101" cy="30" r="3" fill="#dc2626" />
              <circle cx="78" cy="12" r="4.5" fill="#2563eb" stroke="#000" strokeWidth="2" />
              <circle cx="124" cy="12" r="4.5" fill="#2563eb" stroke="#000" strokeWidth="2" />
            </g>
          )}
          {look.hair === 'rulos' && (
            <g>
              <rect x="73" y="24" width="16" height="12" rx="3.5" fill="#f472b6" stroke="#000" strokeWidth="3.2" />
              <rect x="93" y="19" width="16" height="12" rx="3.5" fill="#22d3ee" stroke="#000" strokeWidth="3.2" />
              <rect x="113" y="24" width="16" height="12" rx="3.5" fill="#f472b6" stroke="#000" strokeWidth="3.2" />
            </g>
          )}
          {look.hair === 'pelo-punk' && (
            <g id="punk-hair">
              {/* Green/cyan spiky mohican */}
              <polygon points="101,8 86,22 83,38 119,38 116,22" fill="#06b6d4" stroke="#000" strokeWidth="4.5" />
              <polygon points="101,-3 92,15 110,15" fill="#22c55e" stroke="#000" strokeWidth="4" />
              <polygon points="86,18 78,32 94,30" fill="#06b6d4" stroke="#000" strokeWidth="3.5" />
              <polygon points="116,18 124,32 108,30" fill="#22c55e" stroke="#000" strokeWidth="3.5" />
            </g>
          )}
          {look.hair === 'gorro-lana' && (
            <g id="wool-beanie">
              {/* Cozy red/pink wool hat with a big funny white fluffy pompom */}
              <path d="M 68,48 C 68,18 134,18 134,48 Z" fill="#ec4899" stroke="#000" strokeWidth="4.5" />
              <rect x="66" y="38" width="70" height="12" rx="4" fill="#f43f5e" stroke="#000" strokeWidth="4" />
              <circle cx="101" cy="14" r="9" fill="#ffffff" stroke="#000" strokeWidth="3.5" strokeDasharray="3,3" />
            </g>
          )}
          {look.hair === 'cinta' && (
            <g id="sport-sweatband">
              {/* Sporty sweatband */}
              <path d="M 72,55 C 62,64 62,74 68,80" fill="none" stroke="#cbd5e1" strokeWidth="5" strokeLinecap="round" />
              <path d="M 130,55 C 140,64 140,74 134,80" fill="none" stroke="#cbd5e1" strokeWidth="5" strokeLinecap="round" />
              <rect x="70" y="44" width="62" height="11" rx="2" fill="#ef4444" stroke="#000" strokeWidth="4" />
              <rect x="70" y="47" width="62" height="4" fill="#ffffff" />
            </g>
          )}
        </g>

        {/* ========================================================= */}
        {/* LAYER 7: FLOATING CHARACTER WEAPONS (With comic style actions) */}
        {/* ========================================================= */}
        {look.weapon !== 'ninguno' && (
          <g id="retro-comical-weapon" transform="translate(14, -6)">
            {look.weapon === 'bastón sónico' && (
              <g transform="translate(138, 120) rotate(-14)">
                {/* Sonical grandpa staff with wood shader */}
                <path d="M 5,95 L 5,0 C 5,-15 -12,-15 -12,-5" fill="none" stroke="url(#wood-cane-grad)" strokeWidth="7" strokeLinecap="round" />
                <circle cx="5" cy="0" r="16" fill="none" stroke="#22d3ee" strokeWidth="3" strokeDasharray="4,4" className="animate-pulse" />
                <circle cx="-12" cy="-5" r="5" fill="url(#cape-gradient)" stroke="#000" strokeWidth="2.5" />
              </g>
            )}
            {look.weapon === 'zapatilla guiada' && (
              <g transform="translate(140, 130) rotate(12)">
                {/* Guided pantufla flying through the sky with smoke particles and fabric gradient */}
                <path d="M -5,0 C -5,-15 26,-15 26,0 C 26,10 16,12 11,12 C 6,12 -5,10 -5,0 Z" fill="url(#pantufla-grad)" stroke="#000" strokeWidth="4" />
                <path d="M -5,0 C 0,5 21,5 26,0" fill="none" stroke="#000" strokeWidth="3" />
                <circle cx="11" cy="-6" r="8" fill="#ffffff" stroke="#000" strokeWidth="3" />
                {/* Comical smoke speed lines */}
                <path d="M -12,-5 Q -24,-8 -12,-11" fill="none" stroke="#e2e8f0" strokeWidth="3.5" strokeLinecap="round" />
                <path d="M -16,5 Q -28,8 -16,11" fill="none" stroke="#e2e8f0" strokeWidth="3.5" strokeLinecap="round" />
              </g>
            )}
            {look.weapon === 'bolsa de la compra' && (
              <g transform="translate(134, 126) rotate(-4)">
                {/* Green classic shopping bag with baguettes sticking out */}
                <path d="M 5,10 Q 13,-6 21,10" fill="none" stroke="#000" strokeWidth="4" />
                <rect x="0" y="10" width="28" height="26" rx="4" fill="url(#suit-gradient)" stroke="#000" strokeWidth="3.5" />
                {/* Stick baguettes with baked gold gradients */}
                <rect x="4" y="-14" width="8" height="28" rx="2" fill="url(#gold-gradient)" stroke="#000" strokeWidth="3.2" transform="rotate(-15)" />
                <rect x="15" y="-12" width="7" height="23" rx="1.5" fill="url(#gold-gradient)" stroke="#000" strokeWidth="2.5" transform="rotate(18)" />
              </g>
            )}
            {look.weapon === 'abanico nuclear' && (
              <g transform="translate(136, 126) rotate(10)" className="animate-[pulse_1.5s_infinite]">
                {/* Nuclear high-tech fan with radioactive logo and hot pink/red paper folds */}
                <path d="M -2,25 C -2,5 28,5 28,25 Z" fill="url(#cape-gradient)" stroke="#000" strokeWidth="4" />
                <line x1="13" y1="25" x2="3" y2="12" stroke="#000" strokeWidth="3" />
                <line x1="13" y1="25" x2="13" y2="8" stroke="#000" strokeWidth="3" />
                <line x1="13" y1="25" x2="23" y2="12" stroke="#000" strokeWidth="3" />
                <circle cx="13" cy="16" r="4.5" fill="url(#gold-gradient)" stroke="#000" strokeWidth="1.5" />
              </g>
            )}
            {look.weapon === 'cachaba-rayo' && (
              <g transform="translate(138, 120) rotate(-14)">
                {/* Traditional wooden shepherd crook cane shooting energy sparks */}
                <path d="M 5,95 L 5,10 C 5,-8 -12,-8 -12,0" fill="none" stroke="url(#wood-cane-grad)" strokeWidth="7" strokeLinecap="round" />
                <path d="M 5,30 L -18,20 L -3,10 L -25,-5" fill="none" stroke="#22d3ee" strokeWidth="3" className="animate-pulse" />
                <path d="M 5,60 L 25,55 L 10,45 L 30,35" fill="none" stroke="#22d3ee" strokeWidth="3.5" className="animate-pulse" strokeLinecap="round" />
                <circle cx="-12" cy="0" r="1.5" fill="url(#gold-gradient)" />
              </g>
            )}
            {look.weapon === 'periodico' && (
              <g transform="translate(132, 122) rotate(-5)">
                {/* Handheld rolled newspaper of justice with real newsprint gradient */}
                <rect x="0" y="5" width="40" height="14" rx="2" fill="url(#pigeon-feathers)" stroke="#000" strokeWidth="3.5" transform="rotate(-30)" />
                <line x1="5" y1="-8" x2="35" y2="-25" stroke="#94a3b8" strokeWidth="2" />
                <line x1="10" y1="-2" x2="33" y2="-15" stroke="#94a3b8" strokeWidth="2" />
                <text x="7" y="-12" className="text-[6px] font-black select-none font-mono" transform="rotate(-30)" fill="#1e293b">TEBEO</text>
              </g>
            )}
            {look.weapon === 'matamoscas' && (
              <g transform="translate(134, 126) rotate(15)">
                {/* Cyber fly swatter with glassy translucent mesh */}
                <line x1="0" y1="40" x2="0" y2="0" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
                <rect x="-10" y="-18" width="20" height="18" fill="url(#lens-shine)" fillOpacity="0.85" stroke="#000" strokeWidth="3" />
                <line x1="-5" y1="-18" x2="-5" y2="0" stroke="#000" strokeWidth="1.5" />
                <line x1="0" y1="-18" x2="0" y2="0" stroke="#000" strokeWidth="1.5" />
                <line x1="5" y1="-18" x2="5" y2="0" stroke="#000" strokeWidth="1.5" />
                <line x1="-10" y1="-12" x2="10" y2="-12" stroke="#000" strokeWidth="1.5" />
                <line x1="-10" y1="-6" x2="10" y2="-6" stroke="#000" strokeWidth="1.5" />
                <circle cx="-13" cy="-14" r="2" fill="url(#gold-gradient)" stroke="#000" strokeWidth="1" className="animate-ping" />
                <circle cx="14" cy="-3" r="1.5" fill="url(#gold-gradient)" stroke="#000" strokeWidth="1" className="animate-ping" />
              </g>
            )}
          </g>
        )}

        {/* ========================================================= */}
        {/* LAYER 8: FLOATING RETRO COMIC COMPANIONS (SITTING SIDEWAYS) */}
        {/* ========================================================= */}
        {look.companion && look.companion !== 'ninguno' && (
          <g id="retro-comical-companion">
            {look.companion === 'dentadura' && (
              <g id="companion-dentures" transform="translate(28, 232) scale(1.45)">
                {/* Chattering Dentures styled beautifully */}
                {/* Upper gum with premium 3D red gum gradient */}
                <path d="M -16,-4 C -16,-14 16,-14 16,-4 C 16,0 12,2 -12,2 Z" fill="url(#gum-gradient)" stroke="#000" strokeWidth="3.5" strokeLinejoin="round" />
                
                {/* Pearly comic teeth with dentist polish shine */}
                <rect x="-11" y="-4" width="4" height="6" rx="1" fill="url(#dentist-shine)" stroke="#000" strokeWidth="2" />
                <rect x="-6" y="-4" width="4" height="6" rx="1" fill="url(#dentist-shine)" stroke="#000" strokeWidth="2" />
                <rect x="-1" y="-4" width="4" height="6" rx="1" fill="url(#dentist-shine)" stroke="#000" strokeWidth="2" />
                <rect x="4" y="-4" width="4" height="6" rx="1" fill="url(#dentist-shine)" stroke="#000" strokeWidth="2" />
                <rect x="9" y="-4" width="4" height="6" rx="1" fill="url(#dentist-shine)" stroke="#000" strokeWidth="2" />

                {/* Lower gum */}
                <path d="M -16,10 C -16,20 16,20 16,10 C 16,6 12,4 -12,4 Z" fill="url(#gum-gradient)" stroke="#000" strokeWidth="3.5" strokeLinejoin="round" />
                {/* Lower teeth */}
                <rect x="-11" y="8" width="4" height="6" rx="1" fill="url(#dentist-shine)" stroke="#000" strokeWidth="2" />
                <rect x="-6" y="8" width="4" height="6" rx="1" fill="url(#dentist-shine)" stroke="#000" strokeWidth="2" />
                <rect x="-1" y="8" width="4" height="6" rx="1" fill="url(#dentist-shine)" stroke="#000" strokeWidth="2" />
                <rect x="4" y="8" width="4" height="6" rx="1" fill="url(#dentist-shine)" stroke="#000" strokeWidth="2" />
                <rect x="9" y="8" width="4" height="6" rx="1" fill="url(#dentist-shine)" stroke="#000" strokeWidth="2" />

                {/* Two super cute, big cartoon eyes sitting directly on top of the gums! */}
                <circle cx="-6" cy="-16" r="7" fill="#fff" stroke="#000" strokeWidth="3" />
                <circle cx="-5" cy="-16" r="2.5" fill="#000" />
                <circle cx="6" cy="-16" r="7" fill="#fff" stroke="#000" strokeWidth="3" />
                <circle cx="5" cy="-16" r="2.5" fill="#000" />

                {/* Flying cute retro wings with lens gloss reflections */}
                {/* Left wing */}
                <path d="M -16,-8 C -28,-18 -34,-4 -24,2 C -20,4 -16,0 -16,-8 Z" fill="url(#lens-shine)" fillOpacity="0.8" stroke="#000" strokeWidth="3" strokeLinejoin="round" />
                <path d="M -22,-6 C -26,-10 -28,-6 -24,-2" fill="none" stroke="#000" strokeWidth="1.5" />
                {/* Right wing */}
                <path d="M 16,-8 C 28,-18 34,-4 24,2 C 20,4 16,0 16,-8 Z" fill="url(#lens-shine)" fillOpacity="0.8" stroke="#000" strokeWidth="3" strokeLinejoin="round" />
                <path d="M 22,-6 C 26,-10 28,-6 24,-2" fill="none" stroke="#000" strokeWidth="1.5" />

                {/* Action / sound comic text */}
                <text x="0" y="-26" textAnchor="middle" className="text-[9px] font-black font-sans uppercase tracking-tight select-none" fill="#dc2626" stroke="#fff" strokeWidth="3" paintOrder="stroke">
                  ¡ÑAM-ÑAM!
                </text>
              </g>
            )}
            {look.companion === 'paloma' && (
              <g id="companion-pigeon" transform="translate(28, 222) scale(1.45)">
                {/* Chubby comic pigeon with realistic feathers */}
                {/* Body */}
                <ellipse cx="0" cy="6" rx="16" ry="14" fill="url(#pigeon-feathers)" stroke="#000" strokeWidth="3.5" />
                {/* Head */}
                <circle cx="8" cy="-10" r="10" fill="url(#pigeon-feathers)" opacity="0.95" stroke="#000" strokeWidth="3.5" />
                {/* Tiny green breast chest detail */}
                <path d="M -10,3 C -10,13 6,13 4,0 Z" fill="#10b981" stroke="#000" strokeWidth="2.5" opacity="0.8" />
                
                {/* Super cute little retro yellow boots / legs */}
                <path d="M -5,18 L -5,24 L -9,26" fill="none" stroke="#ea580c" strokeWidth="3" strokeLinecap="round" />
                <path d="M 3,18 L 3,24 L -1,26" fill="none" stroke="#ea580c" strokeWidth="3" strokeLinecap="round" />

                {/* Cute wing on the side with feather layers */}
                <path d="M -15,4 Q -7,0 0,9 Q -8,18 -15,10 Z" fill="url(#pigeon-feathers)" stroke="#000" strokeWidth="3" />
                <path d="M -10,6 Q -5,4 0,9" fill="none" stroke="#475569" strokeWidth="2" />

                {/* Superhero Domino Mask on the pigeon head! */}
                <path d="M 1,-13 Q 8,-5 16,-12 Q 13,-18 4,-16 Z" fill="url(#cape-gradient)" stroke="#000" strokeWidth="2.5" />
                {/* Eye cutouts on mask */}
                <circle cx="6" cy="-11" r="3" fill="#fff" />
                <circle cx="6" cy="-11" r="1.5" fill="#000" />
                <circle cx="12" cy="-12" r="3" fill="#fff" />
                <circle cx="11.5" cy="-12" r="1.5" fill="#000" />

                {/* Cute little beak */}
                <polygon points="15,-10 21,-7 14,-5" fill="url(#gold-gradient)" stroke="#000" strokeWidth="2" />

                {/* Comic speech or coo label above */}
                <text x="0" y="-23" textAnchor="middle" className="text-[9px] font-black font-sans select-none" fill="#0284c7" stroke="#fff" strokeWidth="2.5" paintOrder="stroke">
                  ¡PRU-PRU!
                </text>
              </g>
            )}
            {look.companion === 'gato' && (
              <g id="companion-cloud-cat" transform="translate(28, 230) scale(1.45)">
                {/* Kitten with tiny hero cape */}
                {/* Tiny flowing Red Cape behind cat */}
                <path d="M -12,2 C -24,-2 -22,12 -12,14 Z" fill="url(#cape-gradient)" stroke="#000" strokeWidth="3" strokeLinejoin="round" />
                
                {/* Chubby round body styled with bright golden feline fur */}
                <ellipse cx="-2" cy="7" rx="14" ry="11" fill="url(#gold-gradient)" stroke="#000" strokeWidth="3.5" />
                {/* Tail */}
                <path d="M -14,6 C -20,4 -22,0 -18,-4" fill="none" fillOpacity="0" stroke="url(#gold-gradient)" strokeWidth="4.5" strokeLinecap="round" />
                <path d="M -14,6 C -20,4 -22,0 -18,-4" fill="none" stroke="#000" strokeWidth="1.5" strokeLinecap="round" />

                {/* Adorable Head */}
                <circle cx="6" cy="-1" r="10" fill="url(#gold-gradient)" stroke="#000" strokeWidth="3.5" />
                {/* White chubby cheeks */}
                <ellipse cx="2" cy="4" rx="4.5" ry="3.5" fill="#fff" />
                <ellipse cx="9" cy="4" rx="4.5" ry="3.5" fill="#fff" />

                {/* Ears with pink interior */}
                <polygon points="-1,-8 -3,-18 5,-10" fill="url(#gold-gradient)" stroke="#000" strokeWidth="3" />
                <polygon points="0,-9 -1,-15 4,-10" fill="#fbcfe8" />

                <polygon points="12,-8 15,-18 7,-10" fill="url(#gold-gradient)" stroke="#000" strokeWidth="3" />
                <polygon points="11,-9 12,-15 8,-10" fill="#fbcfe8" />

                {/* Big, shining anime-comic eyes! */}
                <circle cx="2" cy="-2" r="3" fill="#000" />
                <circle cx="1.5" cy="-3" r="1" fill="#fff" />
                <circle cx="9" cy="-2" r="3" fill="#000" />
                <circle cx="8.5" cy="-3" r="1" fill="#fff" />

                {/* Heart-shaped tiny pink nose & happy mouth */}
                <polygon points="5.5,1 4.5,2.5 6.5,2.5" fill="#f43f5e" />
                <path d="M 3.5,4 Q 5.5,6 7.5,4" fill="none" stroke="#000" strokeWidth="2.5" strokeLinecap="round" />

                {/* Cute tiny whiskers */}
                <line x1="-2" y1="3" x2="-8" y2="1" stroke="#000" strokeWidth="1.5" />
                <line x1="-2" y1="5" x2="-9" y2="4" stroke="#000" strokeWidth="1.5" />
                <line x1="13" y1="3" x2="19" y2="1" stroke="#000" strokeWidth="1.5" />
                <line x1="13" y1="5" x2="20" y2="4" stroke="#000" strokeWidth="1.5" />

                {/* Tiny paws */}
                <ellipse cx="1" cy="16" rx="3.5" ry="2.5" fill="#fff" stroke="#000" strokeWidth="2" />
                <ellipse cx="8" cy="16" rx="3.5" ry="2.5" fill="#fff" stroke="#000" strokeWidth="2" />

                {/* Miau action cloud */}
                <text x="5" y="-21" textAnchor="middle" className="text-[9px] font-black font-sans select-none" fill="#ea580c" stroke="#fff" strokeWidth="2.5" paintOrder="stroke">
                  ¡MIAU!
                </text>
              </g>
            )}
          </g>
        )}

      </svg>
    </div>
  );
}
