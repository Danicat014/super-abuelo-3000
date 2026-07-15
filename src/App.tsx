import { useState, useEffect, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Flame, 
  Compass, 
  Wand2, 
  HelpCircle, 
  ShieldAlert, 
  Play, 
  UserPlus, 
  Smile, 
  RefreshCw, 
  Check, 
  ArrowRight,
  Heart,
  Volume2,
  BookOpen,
  Send,
  Loader2
} from 'lucide-react';
import { HeroProfile, ComicLookConfig, DialogueLine, ComicAdviceResponse } from './types';
import HeroVisual from './components/HeroVisual';
import ComicPanel from './components/ComicPanel';
import PillScheduler from './components/PillScheduler';
import AnnualScheduler from './components/AnnualScheduler';
import AchievementCamera from './components/AchievementCamera';

// List of awesome retro colors for avatar suit customizer
const OUTFIT_COLORS = [
  { name: 'Rojo Carmín', class: 'bg-red-600', hover: 'hover:bg-red-500' },
  { name: 'Azul Trueno', class: 'bg-blue-600', hover: 'hover:bg-blue-500' },
  { name: 'Verde Croqueta', class: 'bg-emerald-600', hover: 'hover:bg-emerald-500' },
  { name: 'Púrpura Tute', class: 'bg-purple-600', hover: 'hover:bg-purple-500' },
  { name: 'Negro Boina', class: 'bg-zinc-800', hover: 'hover:bg-zinc-700' },
];

const ACCENT_COLORS = [
  { name: 'Amarillo Mostaza', class: 'bg-yellow-400' },
  { name: 'Naranja Caliente', class: 'bg-orange-500' },
  { name: 'Cian Sónico', class: 'bg-cyan-400' },
  { name: 'Blanco Sopa', class: 'bg-slate-100' },
];



// Initial baseline abuelo hero
const DEFAULT_HERO: HeroProfile = {
  heroName: 'Superabuelo Pantufla Loca 3000',
  superpower: 'Lanzamiento de Chancla Guiada',
  superpowerDescription: 'Dispara calzados térmicamente dirigidos a los mofletes rebeldes con un 100% de tasa de retorno.',
  backstory: 'Adquirió dones cósmicos al revolver una cacerola de sopa de la abuela a las 6:00 AM bajo un eclipse total de sol.',
  stats: {
    cariño: 98,
    sabiduria: 96,
    coraje: 89,
    pantuflaSpeed: 99
  },
  actionPhrase: '¡Como vaya yo y lo encuentre... vas a ver el superpoder de tu abuelo!',
  look: {
    gender: 'abuelo',
    mustache: 'gigante',
    hair: 'boina',
    cape: 'roja',
    weapon: 'bastón sónico',
    outfitColor: 'bg-red-600',
    accentColor: 'bg-yellow-400',
    glasses: 'redondas',
    accessory: 'ninguno',
    companion: 'ninguno'
  }
};

export default function App() {
  // Application State
  const [hero, setHero] = useState<HeroProfile>(() => {
    const saved = localStorage.getItem('superabuelo_hero');
    return saved ? JSON.parse(saved) : DEFAULT_HERO;
  });

  // Creator Form fields
  const [inputName, setInputName] = useState('');
  const [inputPersonality, setInputPersonality] = useState('Divertidamente gruñón');
  const [inputHobbies, setInputHobbies] = useState('Jugar al tute y quejarse del precio del pan');
  const [inputPower, setInputPower] = useState('');
  
  // Custom look options
  const [lookGender, setLookGender] = useState<'abuelo' | 'abuela'>(hero.look.gender);
  const [lookMustache, setLookMustache] = useState<string>(hero.look.mustache);
  const [lookHair, setLookHair] = useState<string>(hero.look.hair);
  const [lookCape, setLookCape] = useState<string>(hero.look.cape);
  const [lookWeapon, setLookWeapon] = useState<string>(hero.look.weapon);
  const [lookOutfitColor, setLookOutfitColor] = useState<string>(hero.look.outfitColor || 'bg-red-600');
  const [lookAccentColor, setLookAccentColor] = useState<string>(hero.look.accentColor || 'bg-yellow-400');
  const [lookGlasses, setLookGlasses] = useState<'redondas' | 'rectangulares' | 'modernas' | 'ninguna' | 'antifaz' | 'sol-retro' | 'monoculo'>(hero.look.glasses);
  const [lookAccessory, setLookAccessory] = useState<string>(hero.look.accessory || 'ninguno');
  const [lookCompanion, setLookCompanion] = useState<string>(hero.look.companion || 'ninguno');

  // Interaction logs / Speech bubbles states
  const [bubbleText, setBubbleText] = useState<string>(hero.actionPhrase);
  const [bubbleSoundEffect, setBubbleSoundEffect] = useState<string>('¡ZAS!');
  const [isMouthRippling, setIsMouthRippling] = useState(false);
  const [isScreenShaking, setIsScreenShaking] = useState(false);

  // Active granddaughter quote state
  const [nietaPhrase, setNietaPhrase] = useState<string | null>(null);
  const [nietaClickCount, setNietaClickCount] = useState(0);

  // Received letters list
  const [receivedLetters, setReceivedLetters] = useState<string[]>(() => {
    const saved = localStorage.getItem('nieta_received_letters');
    return saved ? JSON.parse(saved) : [];
  });

  // Active sub-tab for granddaughter's letters section
  const [activeNietaTab, setActiveNietaTab] = useState<'button' | 'mailbox'>('button');
  const [showClearLettersConfirm, setShowClearLettersConfirm] = useState(false);



  // Custom AI Situation Advisory States
  const [userSituation, setUserSituation] = useState('');
  const [aiAdviceResponse, setAiAdviceResponse] = useState<ComicAdviceResponse | null>(null);
  const [isGeneratingAdvice, setIsGeneratingAdvice] = useState(false);
  const [isGeneratingHero, setIsGeneratingHero] = useState(false);

  // Notification / encouragement status toasts
  const [comicToast, setComicToast] = useState<string | null>(null);

  // Toggle for look customizer next to avatar
  const [showCustomizer, setShowCustomizer] = useState(false);

  // Active Main tab: default to 'scheduler' (medicamentos y doctor consultas)
  const [activeMainTab, setActiveMainTab] = useState<'scheduler' | 'alarm' | 'superheroe' | 'afecto' | 'logros'>('scheduler');

  // Welcome/Start screen entered state
  const [hasEntered, setHasEntered] = useState(false);
  
  // Real-time clock for the startup screen
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Side Effect: Save hero to local storage
  useEffect(() => {
    localStorage.setItem('superabuelo_hero', JSON.stringify(hero));
  }, [hero]);

  // Side Effect: Save granddaughter's received letters to local storage
  useEffect(() => {
    localStorage.setItem('nieta_received_letters', JSON.stringify(receivedLetters));
  }, [receivedLetters]);

  // Synchronize component form values with loaded hero Look
  useEffect(() => {
    setLookGender(hero.look.gender);
    setLookMustache(hero.look.mustache);
    setLookHair(hero.look.hair);
    setLookCape(hero.look.cape);
    setLookWeapon(hero.look.weapon);
    setLookOutfitColor(hero.look.outfitColor || 'bg-red-600');
    setLookAccentColor(hero.look.accentColor || 'bg-yellow-400');
    setLookGlasses(hero.look.glasses);
    setLookAccessory(hero.look.accessory || 'ninguno');
    setLookCompanion(hero.look.companion || 'ninguno');
  }, [hero]);

  // Trigger Comic speech bubbles and sound impact feedback for ANY actions
  const triggerBubble = (text: string, sound: string = '¡PUM!') => {
    setBubbleText(text);
    setBubbleSoundEffect(sound);
    setIsMouthRippling(true);
    setIsScreenShaking(true);
    
    // Set a quick auto-disappearing visual toast
    setComicToast(sound);

    setTimeout(() => {
      setIsMouthRippling(false);
      setIsScreenShaking(false);
    }, 600);

    setTimeout(() => {
      setComicToast(null);
    }, 1500);
  };

  // Helper to click on the granddaughter's encouragement button
  const handleNietaEncouragement = () => {
    const NIETA_PHRASES = [
      `¡Abuelito de mi corazón! Recuerda que eres el mejor del universo entero. ¡Nadie tiene tanta sabiduría ni mola tanto como tú! Con todo el amor de tu nieta favorita. ❤️`,
      `Tus superpoderes diarios (¡y tus ganas de vivir de acero!) iluminan mi vida entera. ¡Arriba ese ánimo, súper abuelo de mi alma! Te adora tu nieta favorita. 👵✨`,
      `¡No te apures por nada en este mundo, abuelito! Eres un gigante del cariño y mi héroe favorito de carne y hueso. Firma: Tu nieta favorita que siempre te lleva en el pecho. 🎖️`,
      `¡Mantén firme la boina y la sonrisa bien alta! Siente este súper abrazo térmico que cura absolutamente todo. ¡Te quiero infinito! Todo el cariño de tu nieta favorita. 💌`,
      `¡Ay, abuelo! Que sepas que presumo de ti por todos lados. Tu coraje, tu bondad y tus grandes batallitas son pura magia cósmica. ¡Te adoro de verdad! De parte de tu nieta favorita. 🌟`,
      `Si la vida te da un revés, ¡saca tu superpantufla sónica! Pero sobre todo recuerda que tu nieta favorita te quiere con locura y está súper orgullosa de ti hoy y siempre. 💕`
    ];
    
    // Choose a phrase and make sure it has the gender customized beautifully
    const rawPhrase = NIETA_PHRASES[nietaClickCount % NIETA_PHRASES.length];
    const customizedPhrase = hero.look.gender === 'abuela' 
      ? rawPhrase.replaceAll('abuelito', 'abuelita').replaceAll('abuelo', 'abuela')
      : rawPhrase;
      
    setNietaPhrase(customizedPhrase);
    setNietaClickCount(prev => prev + 1);
    
    // Add to received letters if not already in the list to avoid duplicate entries
    setReceivedLetters(prev => {
      if (prev.includes(customizedPhrase)) {
        return prev;
      }
      return [customizedPhrase, ...prev];
    });
    
    // Trigger action bubble so the abuelo talks and reacts online beautifully
    triggerBubble("¡Ohhh! Mi receptor sónico ha captado una infusión de amor puro de mi nieta favorita.", "¡AMOR-NIETA! ❤️");
  };

  // Update Look Real-Time Handler
  const updateLookField = (field: keyof ComicLookConfig, value: any) => {
    const updatedLook = { ...hero.look, [field]: value };
    
    // Auto synchronize clean details (e.g., if abuela, mustache is none by default, etc)
    if (field === 'gender' && value === 'abuela') {
      updatedLook.mustache = 'none';
      if (updatedLook.hair === 'boina') updatedLook.hair = 'moño';
    } else if (field === 'gender' && value === 'abuelo') {
      updatedLook.mustache = 'gigante';
      if (updatedLook.hair === 'moño' || updatedLook.hair === 'rulos') updatedLook.hair = 'boina';
    }

    const updatedHero = {
      ...hero,
      look: updatedLook
    };
    setHero(updatedHero);
    
    // Interactive humorous phrases for look swaps
    const lookSayingsMap: Record<string, string> = {
      gender: '¡Cerebro duplicado y genes heróicos actualizados!',
      mustache: '¡Este bigote sónico intimida a cualquier villano moderno!',
      hair: '¡Un buen peinado o boina resguarda las ideas de oro del abuelo!',
      cape: '¡Con esta capa o atuendo aerodinámico las corrientes de aire fresco me la pelan!',
      weapon: '¡Equipando arsenal legendario de combate callejero!',
      glasses: '¡Foco calibrado! Detecto un garbanzo crudo a cien metros.',
      outfitColor: '¡Moda pop cósmica combinada para el dominó heróico!',
      accessory: '¡Tirantes y insignias de honor para combatir con elegancia de tebeo!',
      companion: '¡Ayudante de cómic invocado! Nos guardará la espalda con picardía.'
    };
    
    triggerBubble(lookSayingsMap[field] || '¡Look de superhéroe re-configurado con éxito!', '¡ZAP!');
  };



  // Submit the Form to AI Generator
  const handleGenerateHeroWithAI = async (e: FormEvent) => {
    e.preventDefault();
    setIsGeneratingHero(true);
    triggerBubble('¡Invocando los hornos secretos de la sabiduría de abuelos...', '¡HOLA-SÚPER!');

    try {
      const response = await fetch('/api/generate-hero', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: inputName,
          personality: inputPersonality,
          hobbies: inputHobbies,
          customizedPower: inputPower
        })
      });

      if (!response.ok) {
        throw new Error('No se pudo comunicar con el laboratorio heróico.');
      }

      const generatedData = await response.json();
      
      // Merge AI content with active visual configuration looking nice
      const completeHero: HeroProfile = {
        ...generatedData,
        look: hero.look // preserve custom clothes
      };

      setHero(completeHero);
      triggerBubble(`¡ABUELO CREADO EXITOSAMENTE! ¡Demos la bienvenida a: ${completeHero.heroName}!`, '¡FANTÁSTICO!');
    } catch (err: any) {
      console.error(err);
      triggerBubble('¡Vaya! La sopa de pollo del servidor ardió. He recurrido a mis reservas locales.', '¡MECACHIS!');
    } finally {
      setIsGeneratingHero(false);
    }
  };

  // Consult Custom Advice from grand-AI oracle
  const handleConsultAdvice = async (e: FormEvent) => {
    e.preventDefault();
    if (!userSituation.trim()) return;

    setIsGeneratingAdvice(true);
    triggerBubble(`¡Consultando tu problema "${userSituation.substring(0, 15)}..." al súper abuelo!`, '¡RUM-RUM!');

    try {
      const response = await fetch('/api/generate-wisdom', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          situation: userSituation,
          heroProfile: hero
        })
      });

      if (!response.ok) {
        throw new Error('Servidor de consejos sobrecalentado.');
      }

      const data = await response.json();
      setAiAdviceResponse(data);
      triggerBubble(`¡CONSEJO OBTENIDO! "${data.advice.substring(0, 30)}..."`, data.soundEffect || '¡ZAS!');
    } catch (err: any) {
      console.error(err);
      triggerBubble(`¡Ay caramba! No hay consulta online. Pero te digo: ¡No te preocupes que todo se arregla con una siesta!`, '¡CHOFF!');
    } finally {
      setIsGeneratingAdvice(false);
    }
  };



  // Button generic sound feedback helper to enforce instructions:
  // "I also want that each time you give a button, you put a phrase"
  const handleGenericButtonClick = (phrase: string, noise: string = '¡CLICK!') => {
    triggerBubble(phrase, noise);
  };

  return (
    <div id="superabuelo-root" className={`min-h-screen bg-[#fdfdfd] text-black font-sans pb-16 relative border-[12px] border-black p-4 select-none ${isScreenShaking ? 'animate-[shake_0.4s_ease-in-out]' : ''}`}>
      
      {/* Halftone Overlay Pattern matching the design template */}
      <div className="absolute inset-0 opacity-10 pointer-events-none z-0" style={{ backgroundImage: 'radial-gradient(#000 2px, transparent 0)', backgroundSize: '15px 15px' }}></div>

      {/* Floating global Comic Sound Exclamation Badge Toast */}
      <AnimatePresence>
        {comicToast && (
          <motion.div
            initial={{ scale: 0, rotate: -30 }}
            animate={{ scale: 1.2, rotate: 15 }}
            exit={{ scale: 0, opacity: 0 }}
            className="fixed top-24 left-1/2 -translate-x-1/2 z-50 bg-red-600 text-yellow-300 font-comic-display text-4xl sm:text-6xl px-6 py-3 border-4 border-black rounded-xl shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] uppercase tracking-wide pointer-events-none select-none"
          >
            {comicToast}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {!hasEntered ? (
          <motion.div
            key="welcome-screen"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.25 }}
            className="relative z-10 max-w-4xl mx-auto flex flex-col items-center justify-center min-h-[calc(100vh-140px)] py-8 px-4"
          >
            {/* Comic Header in Welcome page */}
            <div className="bg-[#FFD700] border-8 border-black p-6 w-full text-center shadow-[10px_10px_0px_rgba(0,0,0,1)] rounded-3xl relative overflow-hidden mb-8">
              <div className="absolute inset-0 opacity-10 pointer-events-none z-0" style={{ backgroundImage: 'radial-gradient(#000 2px, transparent 0)', backgroundSize: '15px 15px' }}></div>
              <div className="absolute top-2 right-2 bg-red-600 text-white font-comic-display text-xs px-3 py-1 border-2 border-black rotate-[5deg] uppercase shadow-[2px_2px_0px_rgba(0,0,0,1)]">
                ¡BIENVENIDO!
              </div>
              
              <div className="bg-white border-4 border-black px-6 py-3 inline-block rotate-[-1deg] shadow-[4px_4px_0px_rgba(255,69,0,1)] mb-4">
                <h1 className="text-3xl sm:text-5xl font-black italic uppercase tracking-tighter text-black font-comic-display">
                  ★ SUPERABUELO 3000 ★
                </h1>
              </div>
              <p className="text-black font-black text-xs sm:text-sm uppercase font-comic-display tracking-widest">
                EL CENTRO DE OPERACIONES MÁSTICAS PARA TU SALUD Y LOGROS
              </p>
            </div>

            {/* Central Dashboard Card: Avatar left, Clock & Start button right */}
            <div className="bg-white border-8 border-black w-full rounded-3xl p-6 sm:p-8 shadow-[10px_10px_0px_rgba(0,0,0,1)] grid grid-cols-1 md:grid-cols-12 gap-8 items-center relative overflow-hidden">
              <div className="absolute top-4 right-4 bg-purple-600 text-white font-comic-display text-[10px] sm:text-xs px-2 py-1 border-2 border-black rotate-[-3deg] shadow-[2px_2px_0px_rgba(0,0,0,1)] z-10">
                SISTEMA EN LÍNEA
              </div>

              {/* LEFT SIDE: Avatar presentation */}
              <div className="col-span-1 md:col-span-5 flex flex-col items-center">
                <div className="bg-[#FFD700] border-4 border-black p-2.5 rounded-xl shadow-[4px_4px_0px_rgba(0,0,0,1)] text-center w-full max-w-[260px] mb-4">
                  <span className="font-comic-display text-xs font-black uppercase text-black block truncate">
                    🦸 {hero.heroName}
                  </span>
                </div>
                <div className="bg-yellow-50 border-4 border-black p-3 rounded-2xl shadow-[4px_4px_0px_rgba(0,0,0,0.15)] w-full max-w-[260px] relative aspect-square flex items-center justify-center">
                  <HeroVisual look={hero.look} className="w-full h-full" />
                </div>
              </div>

              {/* RIGHT SIDE: Clock and Enter Action */}
              <div className="col-span-1 md:col-span-7 flex flex-col justify-center items-center text-center md:items-start md:text-left gap-6 w-full">
                {/* Dynamic Clock Section */}
                <div className="w-full bg-cyan-50 border-4 border-black p-5 rounded-2xl shadow-[5px_5px_0px_rgba(0,0,0,1)] text-center">
                  <span className="bg-red-600 text-white font-comic-display text-[10px] font-black uppercase px-2 py-0.5 border-2 border-black rotate-[-1.5deg] inline-block mb-3">
                    ⏰ HORA DE NUESTROS HÉROES
                  </span>
                  
                  {/* Big Live Digital Clock */}
                  <div className="font-mono text-4xl sm:text-5xl font-extrabold tracking-widest text-black flex items-center justify-center gap-1">
                    <span className="bg-black text-yellow-300 px-3 py-1.5 rounded-xl border-2 border-zinc-700 shadow-inner">
                      {currentTime.toLocaleTimeString('es-ES', { hour: '2-digit', hour12: false })}
                    </span>
                    <span className="animate-pulse text-zinc-900 font-bold">:</span>
                    <span className="bg-black text-yellow-300 px-3 py-1.5 rounded-xl border-2 border-zinc-700 shadow-inner">
                      {currentTime.toLocaleTimeString('es-ES', { minute: '2-digit' })}
                    </span>
                    <span className="animate-pulse text-zinc-900 font-bold">:</span>
                    <span className="bg-black text-red-500 px-2 py-1 rounded-lg border-2 border-zinc-700 shadow-inner text-2xl sm:text-3xl">
                      {currentTime.toLocaleTimeString('es-ES', { second: '2-digit' })}
                    </span>
                  </div>

                  {/* Complete Day Date */}
                  <div className="mt-3 text-[11px] sm:text-xs font-black uppercase text-zinc-800 tracking-wider font-comic-display">
                    📅 {currentTime.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                  </div>
                </div>

                {/* Súper Asistente Dialog balloon */}
                <div className="bg-amber-50 border-3 border-black p-4 rounded-xl relative shadow-[3px_3px_0px_rgba(0,0,0,1)] italic text-xs font-semibold leading-relaxed w-full">
                  <span className="absolute -top-2.5 left-4 bg-amber-400 text-black text-[9px] font-black uppercase px-2 py-0.2 border-2 border-black">
                    🤖 SÚPER ASISTENTE
                  </span>
                  "¡Mi Súper! Son exactamente las {currentTime.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}. Todo el panel táctil de salud, pastilleros y la súper cámara de logros están listos para la acción. ¡Adelante!"
                </div>

                {/* START ENTER BUTTON */}
                <button
                  type="button"
                  onClick={() => {
                    setHasEntered(true);
                    handleGenericButtonClick('¡Súper Sistemas Activados! Todo en marcha, mi capitán.', '¡DESPEGUE! 🚀');
                  }}
                  className="w-full py-4 px-6 font-comic-display text-base sm:text-xl font-black uppercase border-4 border-black bg-emerald-500 hover:bg-emerald-400 text-white rounded-2xl cursor-pointer transition-all shadow-[6px_6px_0px_rgba(0,0,0,1)] active:translate-y-1 active:shadow-none animate-bounce hover:animate-none flex items-center justify-center gap-2"
                >
                  ⚡ ¡ABRIR LA APLICACIÓN!
                </button>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="main-app"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="w-full flex flex-col"
          >
            {/* Retro comic header top bar */}
            <header id="comic-header-bar" className="relative z-10 flex flex-col sm:flex-row justify-between items-center bg-[#FFD700] border-8 border-black p-4 mb-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] gap-4">
        <div className="bg-white border-4 border-black px-6 py-2 rotate-[-1.5deg] shadow-[4px_4px_0px_0px_rgba(255,69,0,1)]">
          <h1 className="text-3xl sm:text-5xl font-black italic uppercase tracking-tighter text-black flex items-center gap-2 font-comic-display">
            ★ SUPERABUELO 3000 ★
          </h1>
        </div>
        
        {/* Presets + Subtitles */}
        <div className="flex flex-col sm:items-end gap-2 w-full sm:w-auto">
          <div className="flex flex-wrap items-center gap-2 justify-center sm:justify-end">
            <span className="bg-red-600 text-white font-black text-xs px-2.5 py-1 border-2 border-black uppercase rotate-[1deg] shadow-[2px_2px_0px_rgba(0,0,0,1)]">
              Edición de Oro
            </span>
          </div>
          <p className="text-black font-black text-xs uppercase text-center sm:text-right font-comic-display tracking-widest">
            Vol. 1 • No. 01 • {new Date().getFullYear()} • LAS BUENAS COSTUMBRES MÍSTICAS
          </p>
        </div>
      </header>

      {/* Pestañas de Navegación Principal */}
      <nav id="main-navigation-tabs" className="relative z-10 max-w-7xl mx-auto px-4 mb-4">
        <div className="flex flex-col md:flex-row gap-3 border-4 border-black p-2 bg-yellow-50 rounded-2xl shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
          <button
            id="tab-btn-scheduler"
            type="button"
            onClick={() => {
              setActiveMainTab('scheduler');
              handleGenericButtonClick('Abriendo tu pastillero y consultas médicas cósmicas.', '¡SALUD! 🩺');
            }}
            className={`flex-1 py-3 px-4 font-comic-display text-sm sm:text-base font-black uppercase text-center border-4 border-black transition-all cursor-pointer rounded-xl flex items-center justify-center gap-2 shadow-[4px_4px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none ${
              activeMainTab === 'scheduler'
                ? 'bg-emerald-400 hover:bg-emerald-300 text-black translate-y-0.5 shadow-[2px_2px_0px_rgba(244,63,94,1)]'
                : 'bg-white hover:bg-zinc-100 text-black'
            }`}
          >
            <span className="text-xl">🩺</span> Tu Pastillero y Consultas
          </button>

          <button
            id="tab-btn-alarm"
            type="button"
            onClick={() => {
              setActiveMainTab('alarm');
              handleGenericButtonClick('Abriendo la sintonía de tu alarma móvil de salud.', '¡ALARMA! ⏰');
            }}
            className={`flex-1 py-3 px-4 font-comic-display text-sm sm:text-base font-black uppercase text-center border-4 border-black transition-all cursor-pointer rounded-xl flex items-center justify-center gap-2 shadow-[4px_4px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none ${
              activeMainTab === 'alarm'
                ? 'bg-amber-400 hover:bg-amber-350 text-black translate-y-0.5 shadow-[2px_2px_0px_rgba(217,119,6,1)]'
                : 'bg-white hover:bg-zinc-100 text-black'
            }`}
          >
            <span className="text-xl">⏰</span> Alarma Móvil de Salud
          </button>
          
          <button
            id="tab-btn-superheroe"
            type="button"
            onClick={() => {
              setActiveMainTab('superheroe');
              handleGenericButtonClick('Activando el laboratorio sastre y creador de héroe.', '¡SÚPER! 🦸');
            }}
            className={`flex-1 py-3 px-4 font-comic-display text-sm sm:text-base font-black uppercase text-center border-4 border-black transition-all cursor-pointer rounded-xl flex items-center justify-center gap-2 shadow-[4px_4px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none ${
              activeMainTab === 'superheroe'
                ? 'bg-blue-600 hover:bg-blue-500 text-white translate-y-0.5 shadow-[2px_2px_0px_rgba(0,0,0,1)]'
                : 'bg-white hover:bg-zinc-100 text-black'
            }`}
          >
            <span className="text-xl">🦸</span> Traje Súper Héroe
          </button>
          
          <button
            id="tab-btn-afecto"
            type="button"
            onClick={() => {
              setActiveMainTab('afecto');
              handleGenericButtonClick('Abriendo la correspondencia y correo cósmico de amor.', '¡CARIÑO! ❤️');
            }}
            className={`flex-1 py-3 px-4 font-comic-display text-sm sm:text-base font-black uppercase text-center border-4 border-black transition-all cursor-pointer rounded-xl flex items-center justify-center gap-2 shadow-[4px_4px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none ${
              activeMainTab === 'afecto'
                ? 'bg-red-600 hover:bg-red-500 text-white translate-y-0.5 shadow-[2px_2px_0px_rgba(0,0,0,1)]'
                : 'bg-white hover:bg-zinc-100 text-black'
            }`}
          >
            <span className="text-xl">❤️</span> Cartas de tu Nieta
          </button>

          <button
            id="tab-btn-logros"
            type="button"
            onClick={() => {
              setActiveMainTab('logros');
              handleGenericButtonClick('Abriendo la súper cámara de hazañas y logros.', '¡FOTO-ELOGIOS! 🏆');
            }}
            className={`flex-1 py-3 px-4 font-comic-display text-sm sm:text-base font-black uppercase text-center border-4 border-black transition-all cursor-pointer rounded-xl flex items-center justify-center gap-2 shadow-[4px_4px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none ${
              activeMainTab === 'logros'
                ? 'bg-cyan-400 hover:bg-cyan-300 text-black translate-y-0.5 shadow-[2px_2px_0px_rgba(0,0,0,1)]'
                : 'bg-white hover:bg-zinc-100 text-black'
            }`}
          >
            <span className="text-xl">🏆</span> ¡Tus Logros!
          </button>
        </div>
      </nav>

      <AnimatePresence mode="wait">
        {activeMainTab === 'scheduler' && (
          <motion.div
            key="scheduler-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="space-y-8 relative z-10"
          >
            {/* SECTION: MEDICATION SCHEDULER (El pastillero místico) */}
            <section className="max-w-5xl mx-auto px-4 mt-4">
              <PillScheduler 
                activeView="pills"
                gender={hero.look.gender}
                onNotification={(text, effect) => triggerBubble(text, effect)}
              />
            </section>

            {/* SECTION: ANNUAL CHECKUPS SCHEDULER (Planificador de Consultas Médicas Anuales) */}
            <section className="max-w-5xl mx-auto px-4 pb-8">
              <AnnualScheduler 
                gender={hero.look.gender}
                onNotification={(text, effect) => triggerBubble(text, effect)}
              />
            </section>
          </motion.div>
        )}

        {activeMainTab === 'alarm' && (
          <motion.div
            key="alarm-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="space-y-8 relative z-10"
          >
            {/* SECTION: HEALTH MOBILE ALARM */}
            <section className="max-w-5xl mx-auto px-4 mt-4">
              <PillScheduler 
                activeView="alarm"
                gender={hero.look.gender}
                onNotification={(text, effect) => triggerBubble(text, effect)}
              />
            </section>
          </motion.div>
        )}

        {activeMainTab === 'superheroe' && (
          <motion.div
            key="superheroe-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <main className="max-w-7xl mx-auto px-4 mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 relative z-10">
        
        {/* LEFT COLUMN: DUAL COMIC VIGNETTES STRIP SHOWING SUPER-HERO & SUPER-ANIMAL (Lg: 6/12) */}
        <div id="profile-container" className="lg:col-span-6 flex flex-col gap-6">
          
          {/* Main Comic Strip Container representing both characters sheet */}
          <div className="bg-white p-6 rounded-2xl border-8 border-black shadow-[10px_10px_0px_0px_rgba(30,144,255,1)] flex flex-col items-center gap-6 relative paper-texture">
            
            {/* Absolute sticker stamp badge */}
            <div className="absolute -top-4 -left-4 bg-red-600 text-white font-black px-4 py-1.5 border-4 border-black rotate-[-3deg] uppercase z-20 font-comic-display text-sm tracking-wide shadow-[3px_3px_0px_rgba(0,0,0,1)]">
              ¡HÉROE LEGENDARIO!
            </div>

            {/* Header name plate */}
            <div className="w-full text-center bg-[#FFD700] p-4 border-4 border-black rotate-[0.5deg] shadow-[4px_4px_0px_rgba(0,0,0,1)] mt-2">
              <h2 className="font-comic-display text-2xl sm:text-3xl uppercase tracking-wider text-black">
                ★ {hero.heroName} ★
              </h2>
              <div className="text-xs font-black uppercase text-zinc-800 tracking-wider">
                Súper Poder: <span className="text-red-600 font-black">{hero.superpower}</span>
              </div>
            </div>

            {/* VIGNETTE DISPLAY */}
            <div className="w-full text-black">
              <div className="flex flex-col items-center p-4 border-4 border-black bg-yellow-50 rounded-xl relative shadow-[3px_3px_0px_rgba(30,144,255,1)]">
                <span className="absolute -top-3 left-4 bg-black text-white text-[10px] font-black uppercase px-2 py-0.5 border-2 border-white rotate-[-1.5deg] shadow-[1.5px_1.5px_0px_rgba(0,0,0,1)]">
                  VIÑETA DEL HÉROE • {hero.look.gender.toUpperCase()}
                </span>
                
                <h3 className="font-comic-display text-center text-sm text-black border-b border-black w-full pb-1.5 mb-3 mt-2 truncate max-w-full">
                  👴 {hero.heroName}
                </h3>

                {/* Main Avatar and Action Layout - Prominently larger container */}
                <div className="relative bg-white border-4 border-black p-2.5 rounded-xl shadow-[4px_4px_0px_rgba(0,0,0,0.15)] max-w-[330px] sm:max-w-[350px] w-full mx-auto my-3 transition-all duration-300">
                  <HeroVisual look={hero.look} className="w-full aspect-square" />
                  
                  {/* Floating Action Buttons overlaid gracefully on the corners of the avatar container */}
                  <button
                    id="btn-toggle-customizer"
                    type="button"
                    onClick={() => {
                      setShowCustomizer(!showCustomizer);
                      triggerBubble(
                        !showCustomizer 
                          ? '¡Sastre cósmico activado! ¿Qué traje probamos hoy?' 
                          : '¡Atuendo fijado y listo para repartir estopa!', 
                        '¡ZAP!'
                      );
                    }}
                    title={showCustomizer ? "Guardar Traje" : "Personalizar Traje"}
                    className={`absolute -bottom-3 -right-3 w-11 h-11 rounded-full border-4 border-black flex items-center justify-center cursor-pointer transition-all shadow-[2px_2px_0px_rgba(0,0,0,1)] z-10 ${
                      showCustomizer 
                        ? 'bg-purple-600 text-white rotate-12 hover:scale-110 active:scale-95' 
                        : 'bg-[#FFD700] hover:bg-yellow-400 text-black hover:scale-110 active:scale-95'
                    }`}
                  >
                    <span className="text-xl select-none">{showCustomizer ? '💾' : '🎨'}</span>
                  </button>

                  {/* Dice / Random aspect button overlay on top-right */}
                  <button
                    id="btn-random-aspect"
                    type="button"
                    onClick={() => {
                      const genders = ['abuelo', 'abuela'];
                      const glassesList = ['redondas', 'rectangulares', 'modernas', 'antifaz', 'sol-retro', 'monoculo', 'ninguna'];
                      const hairList = ['boina', 'moño', 'rulos', 'pelazo', 'pelo-punk', 'gorro-lana', 'cinta', 'corona', 'calvo'];
                      const weaponsList = ['bastón sónico', 'zapatilla guiada', 'bolsa de la compra', 'abanico nuclear', 'cachaba-rayo', 'periodico', 'matamoscas', 'ninguno'];
                      const mustachesList = ['gigante', 'dalí', 'clark', 'trenzado', 'none'];
                      const capesList = ['roja', 'azul', 'tartán', 'ganchillo', 'delantal', 'None'];
                      const accessoriesList = ['ninguno', 'tirantes', 'medalla'];
                      const companionList = ['ninguno', 'dentadura', 'paloma', 'gato'];
                      
                      const randomGender = genders[Math.floor(Math.random() * genders.length)];
                      const randomGlasses = glassesList[Math.floor(Math.random() * glassesList.length)];
                      const randomHair = hairList[Math.floor(Math.random() * hairList.length)];
                      const randomWeapon = weaponsList[Math.floor(Math.random() * weaponsList.length)];
                      const randomMustache = mustachesList[Math.floor(Math.random() * mustachesList.length)];
                      const randomCape = capesList[Math.floor(Math.random() * capesList.length)];
                      const randomAccessory = accessoriesList[Math.floor(Math.random() * accessoriesList.length)];
                      const randomCompanion = companionList[Math.floor(Math.random() * companionList.length)];
                      const randomOutfitColor = OUTFIT_COLORS[Math.floor(Math.random() * OUTFIT_COLORS.length)].class;
                      const randomAccentColor = ACCENT_COLORS[Math.floor(Math.random() * ACCENT_COLORS.length)].class;
                      
                      setHero(prev => ({
                        ...prev,
                        look: {
                          gender: randomGender as 'abuelo' | 'abuela',
                          glasses: randomGlasses as any,
                          hair: randomHair,
                          weapon: randomWeapon,
                          mustache: randomMustache,
                          cape: randomCape,
                          accessory: randomAccessory,
                          companion: randomCompanion,
                          outfitColor: randomOutfitColor,
                          accentColor: randomAccentColor,
                        }
                      }));
                      
                      triggerBubble('¡ZAP! ¡He cambiado de ropajes mágicos!', '¡PLOOP!');
                    }}
                    title="Aspecto al Azar"
                    className="absolute -top-3 -right-3 w-8 h-8 rounded-full border-2 border-black bg-white hover:bg-zinc-100 text-black flex items-center justify-center shadow-[1.5px_1.5px_0px_rgba(0,0,0,1)] hover:scale-110 active:scale-95 transition-transform cursor-pointer z-10"
                  >
                    <span className="text-sm select-none">🎲</span>
                  </button>
                  
                  {showCustomizer && (
                    <span className="absolute -top-2.5 -left-2.5 bg-purple-600 text-white font-mono text-[9px] font-bold px-1.5 py-0.5 border-2 border-black rounded -rotate-6 animate-pulse uppercase select-none z-10">
                      🔧 editando
                    </span>
                  )}
                </div>

                {/* Collapsible Look Customizer nested below */}
                <AnimatePresence>
                  {showCustomizer && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden w-full border-t-4 border-dashed border-black mt-4 pt-4"
                    >
                      <h4 className="font-comic-display text-sm text-black mb-3 text-center sm:text-left">
                        👗 ARMARIO DE ACCESORIOS SÚPER:
                      </h4>
                      
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-[10px] font-black">
                        {/* Gender */}
                        <div className="bg-white p-2 border-2 border-black rounded shadow-[2px_2px_0px_rgba(0,0,0,1)]">
                          <label className="block text-[9px] text-zinc-500 uppercase mb-1">Identidad Base</label>
                          <div className="flex gap-1">
                            <button
                              id="edit-gender-abuelo"
                              type="button"
                              onClick={() => updateLookField('gender', 'abuelo')}
                              className={`flex-1 py-1 px-1 border-2 text-[10px] font-black rounded cursor-pointer ${hero.look.gender === 'abuelo' ? 'bg-black text-white border-black' : 'bg-zinc-50 text-black border-zinc-300'}`}
                            >
                              Abuelo 👴
                            </button>
                            <button
                              id="edit-gender-abuela"
                              type="button"
                              onClick={() => updateLookField('gender', 'abuela')}
                              className={`flex-1 py-1 px-1 border-2 text-[10px] font-black rounded cursor-pointer ${hero.look.gender === 'abuela' ? 'bg-black text-white border-black' : 'bg-zinc-50 text-black border-zinc-300'}`}
                            >
                              Abuela 👵
                            </button>
                          </div>
                        </div>

                        {/* Glasses selection */}
                        <div className="bg-white p-2 border-2 border-black rounded shadow-[2px_2px_0px_rgba(0,0,0,1)]">
                          <label className="block text-[9px] text-zinc-500 uppercase mb-1">Gafas / Anteojos</label>
                          <select
                            id="edit-select-glasses"
                            value={lookGlasses}
                            onChange={(e) => updateLookField('glasses', e.target.value)}
                            className="w-full p-1 border border-zinc-400 bg-white rounded text-[10px] font-bold font-sans cursor-pointer"
                          >
                            <option value="redondas">Gafas de Pasta 🥽</option>
                            <option value="rectangulares">Gafas Lupa 👓</option>
                            <option value="modernas">Gafas X-Ray 🕶️</option>
                            <option value="antifaz">Antifaz Heróico 🎭</option>
                            <option value="sol-retro">Gafas Thug Life 😎</option>
                            <option value="monoculo">Monóculo Elegante 🧐</option>
                            <option value="ninguna">Sin gafas 👁️</option>
                          </select>
                        </div>

                        {/* Hair styles */}
                        <div className="bg-white p-2 border-2 border-black rounded shadow-[2px_2px_0px_rgba(0,0,0,1)]">
                          <label className="block text-[9px] text-zinc-500 uppercase mb-1">Sombrero / Pelo</label>
                          <select
                            id="edit-select-hair"
                            value={lookHair}
                            onChange={(e) => updateLookField('hair', e.target.value)}
                            className="w-full p-1 border border-zinc-400 bg-white rounded text-[10px] font-bold font-sans cursor-pointer"
                          >
                            <option value="boina">Boina Tradicional 🦧</option>
                            <option value="moño">Moño de Plata 👵</option>
                            <option value="rulos">Rulos de Tarde 💈</option>
                            <option value="pelazo">Ondulante Clásico 🏔️</option>
                            <option value="pelo-punk">Cresta Mohicana 🦹</option>
                            <option value="gorro-lana">Gorro de Lana 🧶</option>
                            <option value="cinta">Cinta de Tenis 80s 🛹</option>
                            <option value="corona">Corona Real 👑</option>
                            <option value="calvo">Brillo despejado ☄️</option>
                          </select>
                        </div>

                        {/* Weapons Selection */}
                        <div className="bg-white p-2 border-2 border-black rounded shadow-[2px_2px_0px_rgba(0,0,0,1)]">
                          <label className="block text-[9px] text-zinc-500 uppercase mb-1">Súper Arma de Mano</label>
                          <select
                            id="edit-select-weapon"
                            value={lookWeapon}
                            onChange={(e) => updateLookField('weapon', e.target.value)}
                            className="w-full p-1 border border-zinc-400 bg-white rounded text-[10px] font-bold font-sans cursor-pointer"
                          >
                            <option value="bastón sónico">Bastón Atómico 🦯</option>
                            <option value="zapatilla guiada">Pantufla Balística 🩴</option>
                            <option value="bolsa de la compra">Bolsa del Súper 🛍️</option>
                            <option value="abanico nuclear">Abanico Magnético 🪭</option>
                            <option value="cachaba-rayo">Cachaba de Rayos ⚡</option>
                            <option value="periodico">Periódico Justiciero 🗞️</option>
                            <option value="matamoscas">Matamoscas Digital 🦟</option>
                            <option value="ninguno">A puño limpio ✊</option>
                          </select>
                        </div>

                        {/* Mustache Style Options */}
                        {hero.look.gender === 'abuelo' && (
                          <div className="bg-white p-2 border-2 border-black rounded shadow-[2px_2px_0px_rgba(0,0,0,1)]">
                            <label className="block text-[9px] text-zinc-500 uppercase mb-1">Bigotón Místico</label>
                            <select
                              id="edit-select-mustache"
                              value={lookMustache}
                              onChange={(e) => updateLookField('mustache', e.target.value)}
                              className="w-full p-1 border border-zinc-400 bg-white rounded text-[10px] font-bold font-sans cursor-pointer"
                            >
                              <option value="gigante">Bigote Algodón ☁️</option>
                              <option value="dalí">Espíritu Salvador ➰</option>
                              <option value="clark">Franja clásica 🎟️</option>
                              <option value="trenzado">Guerrero Rural 🌾</option>
                              <option value="none">Afeitar 🪒</option>
                            </select>
                          </div>
                        )}

                        {/* Cloak Select */}
                        <div className="bg-white p-2 border-2 border-black rounded shadow-[2px_2px_0px_rgba(0,0,0,1)]">
                          <label className="block text-[9px] text-zinc-500 uppercase mb-1">Capa de Combate</label>
                          <select
                            id="edit-select-cape"
                            value={lookCape}
                            onChange={(e) => updateLookField('cape', e.target.value)}
                            className="w-full p-1 border border-zinc-400 bg-white rounded text-[10px] font-bold font-sans cursor-pointer"
                          >
                            <option value="roja">Capa Escarlata 🧣</option>
                            <option value="azul">Capa Eléctrica 🪁</option>
                            <option value="tartán">Bufanda de Plaid 🛖</option>
                            <option value="ganchillo">Manta Costura 🧶</option>
                            <option value="delantal">Delantal de Cocina 🍳</option>
                            <option value="None">Sin Capa 👕</option>
                          </select>
                        </div>

                        {/* Chest/Torso Accessory Select */}
                        <div className="bg-white p-2 border-2 border-black rounded shadow-[2px_2px_0px_rgba(0,0,0,1)]">
                          <label className="block text-[9px] text-zinc-500 uppercase mb-1">Accesorio de Pecho</label>
                          <select
                            id="edit-select-accessory"
                            value={lookAccessory}
                            onChange={(e) => updateLookField('accessory', e.target.value)}
                            className="w-full p-1 border border-zinc-400 bg-white rounded text-[10px] font-bold font-sans cursor-pointer"
                          >
                            <option value="ninguno">Ninguno ❌</option>
                            <option value="tirantes">Tirantes Retro 🪵</option>
                            <option value="medalla">Medalla de Súper-Abuelo 🎖️</option>
                          </select>
                        </div>

                        {/* Comic companion Select */}
                        <div className="bg-white p-2 border-2 border-black rounded shadow-[2px_2px_0px_rgba(0,0,0,1)]">
                          <label className="block text-[9px] text-zinc-500 uppercase mb-1">Ayudante de Cómic</label>
                          <select
                            id="edit-select-companion"
                            value={lookCompanion}
                            onChange={(e) => updateLookField('companion', e.target.value)}
                            className="w-full p-1 border border-zinc-400 bg-white rounded text-[10px] font-bold font-sans cursor-pointer"
                          >
                            <option value="ninguno">Solo contra el mundo ✊</option>
                            <option value="dentadura">Dentadura Voladora 🦷</option>
                            <option value="paloma">Paloma con Antifaz 🐦</option>
                            <option value="gato">Gatito de la Suerte 🐱</option>
                          </select>
                        </div>

                        {/* Outfit Suit Color */}
                        <div className="bg-white p-2 border-2 border-black rounded shadow-[2px_2px_0px_rgba(0,0,0,1)] flex flex-col justify-center">
                          <label className="block text-[9px] text-zinc-500 uppercase mb-1">Color del Traje</label>
                          <div className="flex gap-1 flex-wrap justify-center">
                            {OUTFIT_COLORS.map((c) => (
                              <button
                                key={c.class}
                                type="button"
                                onClick={() => updateLookField('outfitColor', c.class)}
                                title={c.name}
                                className={`w-3.5 h-3.5 rounded-full border border-black cursor-pointer transition-transform ${c.class} ${
                                  hero.look.outfitColor === c.class ? 'scale-125 ring-2 ring-black' : 'hover:scale-110'
                                }`}
                              />
                            ))}
                          </div>
                        </div>

                        {/* Accent Secondary highlight */}
                        <div className="bg-white p-2 border-2 border-black rounded shadow-[2px_2px_0px_rgba(0,0,0,1)] flex flex-col justify-center">
                          <label className="block text-[9px] text-zinc-500 uppercase mb-1">Color de Insignia</label>
                          <div className="flex gap-1 flex-wrap justify-center">
                            {ACCENT_COLORS.map((c) => (
                              <button
                                key={c.class}
                                type="button"
                                onClick={() => updateLookField('accentColor', c.class)}
                                title={c.name}
                                className={`w-3.5 h-3.5 rounded-full border border-black cursor-pointer transition-transform ${c.class} ${
                                  hero.look.accentColor === c.class ? 'scale-125 ring-2 ring-black' : 'hover:scale-110'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
                
                <div className="bg-yellow-200/50 border border-black rounded p-2 mt-2 w-full text-xs text-black font-semibold text-center leading-snug min-h-[42px] flex items-center justify-center">
                  "{hero.actionPhrase}"
                </div>
              </div>
            </div>

            {/* The Speaking Comic Speech Bubble showing joint reactions */}
            <div className="w-full bg-[#1E90FF] border-8 border-black p-5 relative flex flex-col items-center justify-center overflow-hidden shadow-[6px_6px_0px_0px_rgba(255,69,0,1)] rounded-2xl">
              <div className="bg-white border-4 border-black rounded-[30px] p-5 w-full relative">
                {/* Tail of the bubble */}
                <div className="absolute -bottom-5 left-12 w-6 h-6 bg-white border-r-4 border-b-4 border-black rotate-45"></div>
                
                {/* Micro badge representing narrator */}
                <span className="absolute -top-3 left-6 text-[10px] font-black uppercase bg-black text-white px-2 py-0.5 border-2 border-white rotate-[-1deg] z-10 shadow-[2px_2px_0px_rgba(0,0,0,1)] font-sans">
                  🗣️ EL SUPERABUELO EXCLAMA:
                </span>
                
                <p id="comic-text" className="font-comic-hand text-black text-base sm:text-lg font-black text-center leading-tight italic uppercase pt-2">
                  "{bubbleText}"
                </p>
              </div>
              <div className="absolute top-1 right-2 text-3xl font-black text-yellow-300 opacity-25 select-none font-comic-display">¡ZAP!</div>
              <div className="absolute bottom-1 left-2 text-3xl font-black text-red-500 opacity-25 select-none font-comic-display">¡POW!</div>
              
              <div className="absolute right-4 bottom-2 text-xs font-black font-comic-display bg-yellow-400 text-black border-2 border-black px-1.5 rounded rotate-3">
                ⚡ {bubbleSoundEffect}
              </div>
            </div>

            {/* Biographic backstory summary */}
            <div className="w-full text-[11px] font-sans">
              <div className="bg-slate-100 p-3 rounded-lg border border-zinc-400">
                <span className="font-extrabold text-black uppercase block border-b border-zinc-400 pb-1 mb-1.5">
                  🎬 LEYENDA DE ORIGEN DEL HÉROE:
                </span>
                <p className="text-zinc-700 italic leading-snug text-xs">
                  {hero.backstory}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: HERO CREATOR & ADVICE GENERATOR & STREET MISSIONS (Lg: 6/12) */}
        <div id="builder-container" className="lg:col-span-6 flex flex-col gap-6">
          
          {/* TAB SECTION: HERO CREATOR WORKBENCH */}
          <div className="bg-white p-6 border-8 border-black relative shadow-[10px_10px_0px_0px_rgba(30,144,255,1)] paper-texture rounded-2xl">
            <div className="absolute -top-4 -left-4 bg-blue-600 text-white font-black px-4 py-1.5 border-4 border-black rotate-[-3deg] uppercase z-20 font-comic-display text-sm shadow-[3px_3px_0px_rgba(0,0,0,1)] font-sans">
              ¡Tu Identidad!
            </div>

            <h3 className="font-comic-display text-2xl sm:text-3xl text-black flex items-center gap-2 border-b-6 border-black pb-2 mb-6 mt-2">
              🛠️ LABORATORIO DE CREACIÓN DE SÚPER HÉROE
            </h3>

            <div className="mt-2">
                {/* Form to submit customized traits */}
                <form onSubmit={handleGenerateHeroWithAI} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-black uppercase text-black mb-1">
                  Nombre Paternal / Real del Abuelo
                </label>
                <input
                  id="input-grandfather-name"
                  type="text"
                  placeholder="Ej: Eusebio, Gertrudis, Lola..."
                  value={inputName}
                  onChange={(e) => setInputName(e.target.value)}
                  className="w-full border-4 border-black p-3 text-base bg-yellow-50 focus:outline-none focus:bg-yellow-100/30 font-sans font-bold text-black shadow-[3px_3px_0px_rgba(0,0,0,1)]"
                />
              </div>

              <div>
                <label className="block text-xs font-black uppercase text-black mb-1">
                  SuperPoder Favorito o Deseado
                </label>
                <input
                  id="input-grandfather-power"
                  type="text"
                  placeholder="Ej: Abrazo nuclear, Súper Oreja..."
                  value={inputPower}
                  onChange={(e) => setInputPower(e.target.value)}
                  className="w-full border-4 border-black p-3 text-base bg-yellow-50 focus:outline-none focus:bg-yellow-100/30 font-sans font-bold text-black shadow-[3px_3px_0px_rgba(0,0,0,1)]"
                />
              </div>

              <div>
                <label className="block text-xs font-black uppercase text-black mb-1">
                  Su Personalidad
                </label>
                <input
                  id="input-personality"
                  type="text"
                  placeholder="Ej: Muy cariñoso pero terco, Alegre aventurero"
                  value={inputPersonality}
                  onChange={(e) => setInputPersonality(e.target.value)}
                  className="w-full border-4 border-black p-3 text-base bg-yellow-50 focus:outline-none focus:bg-yellow-100/30 font-sans font-bold text-black shadow-[3px_3px_0px_rgba(0,0,0,1)]"
                />
              </div>

              <div>
                <label className="block text-xs font-black uppercase text-black mb-1">
                  Hobbies / Sus Manías
                </label>
                <input
                  id="input-hobbies"
                  type="text"
                  placeholder="Ej: Ver las obras del ayuntamiento, Dar sopa"
                  value={inputHobbies}
                  onChange={(e) => setInputHobbies(e.target.value)}
                  className="w-full border-4 border-black p-3 text-base bg-yellow-50 focus:outline-none focus:bg-yellow-100/30 font-sans font-bold text-black shadow-[3px_3px_0px_rgba(0,0,0,1)]"
                />
              </div>

              <div className="md:col-span-2 flex justify-end mt-4">
                <button
                  id="btn-ai-generate-hero"
                  type="submit"
                  disabled={isGeneratingHero}
                  className="w-full bg-green-500 hover:bg-green-400 text-black border-4 border-black py-4 font-black text-2xl uppercase shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 active:shadow-none transition-all flex items-center justify-center gap-2 font-comic-display cursor-pointer disabled:opacity-50"
                >
                  {isGeneratingHero ? (
                    <>
                      <Loader2 className="animate-spin" /> HORNEANDO PERFIL CON INTELIGENCIA COGNITIVA...
                    </>
                  ) : (
                    <>
                      <Wand2 /> ⚡ INVENTAR NOMBRE DE SUPERHEROE Y ATRIBUTOS CON GEMINI
                    </>
                  )}
                </button>
              </div>
            </form>

          </div>
        </div>

      </div>
    </main>
          </motion.div>
        )}

        {activeMainTab === 'afecto' && (
          <motion.div
            key="afecto-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {/* MID SECTION: CUTE GIANT RED BUTTON FROM THE FAVORITE GRANDDAUGHTER (With Persistent Saved Letters Tab!) */}
            <section className="max-w-5xl mx-auto px-4 mt-4">
              <div 
                id="granddaughter-love-panel" 
                className="bg-red-50 p-6 border-8 border-black shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] rounded-3xl relative text-center flex flex-col items-center justify-center overflow-hidden"
              >
          {/* Halftone / Comic decorations */}
          <div className="absolute top-0 right-0 bg-red-600 text-white font-comic-display text-[10px] sm:text-xs font-black px-3 py-1 border-b-4 border-l-4 border-black uppercase rotate-2 tracking-wider z-10 shadow-[2px_2px_0px_rgba(0,0,0,1)] z-10">
            💌 SÚPER-CORREO DE AFECTO
          </div>
          <div className="absolute bottom-2 left-2 text-red-200 text-7xl font-comic-display select-none pointer-events-none opacity-40">
            ♥
          </div>

          <div className="mb-6 max-w-2xl text-center">
            <h3 className="font-comic-display text-2xl sm:text-3xl text-black tracking-wide uppercase flex items-center justify-center gap-2">
              🔴 EL GRAN RECEPTOR DE CARIÑO DE TU NIETA FAVORITA 🔴
            </h3>
            <p className="text-[11px] sm:text-xs font-black uppercase text-zinc-700 font-sans mt-1">
              ¡Disfruta de las cartas de amor cósmico y palabras de aliento enviadas desde el corazón!
            </p>
          </div>

          {/* Sub Tab Navigation for Letters */}
          <div className="flex border-4 border-black bg-white rounded-xl p-1 mb-6 shadow-[3px_3px_0px_rgba(0,0,0,1)] w-full max-w-md mx-auto z-10">
            <button
              id="tab-nieta-pulsador"
              type="button"
              onClick={() => setActiveNietaTab('button')}
              className={`flex-1 py-2 px-3 text-xs sm:text-sm font-comic-display uppercase font-black transition-all cursor-pointer rounded-lg flex items-center justify-center gap-1.5 ${
                activeNietaTab === 'button'
                  ? 'bg-red-600 text-white shadow-[2px_2px_0px_rgba(0,0,0,1)]'
                  : 'bg-transparent text-black hover:bg-zinc-100'
              }`}
            >
              🔴 RECIBIR CARTA
            </button>
            <button
              id="tab-nieta-historial"
              type="button"
              onClick={() => setActiveNietaTab('mailbox')}
              className={`flex-1 py-2 px-3 text-xs sm:text-sm font-comic-display uppercase font-black transition-all cursor-pointer rounded-lg flex items-center justify-center gap-1.5 ${
                activeNietaTab === 'mailbox'
                  ? 'bg-purple-600 text-white shadow-[2px_2px_0px_rgba(0,0,0,1)]'
                  : 'bg-transparent text-black hover:bg-zinc-100'
              }`}
            >
              📬 BUZÓN ({receivedLetters.length})
            </button>
          </div>

          {/* Tab Content 1: Giant Pulsator & Current Speech Bubble */}
          <AnimatePresence mode="wait">
            {activeNietaTab === 'button' && (
              <motion.div
                key="tab-button-content"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="w-full flex flex-col items-center"
              >
                {/* Huge Red Button */}
                <div className="relative my-4 flex justify-center items-center">
                  <div className="absolute -inset-1 rounded-full bg-red-500 blur-md opacity-30 animate-ping pointer-events-none" />
                  
                  <button
                    id="giant-red-button"
                    type="button"
                    onClick={handleNietaEncouragement}
                    className="w-36 h-36 sm:w-40 sm:h-40 rounded-full border-8 border-black bg-red-600 hover:bg-red-500 font-comic-display text-white text-base sm:text-lg font-black flex flex-col items-center justify-center gap-1 cursor-pointer select-none active:translate-y-2.5 active:shadow-[0px_4px_0px_rgba(0,0,0,1)] shadow-[0px_14px_0px_rgba(0,0,0,1)] transition-all duration-150 group"
                  >
                    <span className="text-3xl sm:text-4xl animate-bounce group-hover:scale-125 transition-transform">❤️</span>
                    <span className="tracking-wide text-center">¡PULSAR!</span>
                    <span className="text-[9px] font-mono tracking-widest text-red-200 mt-1 uppercase">De: Tu Nieta Favorita</span>
                  </button>
                </div>

                {/* Encouraging Phrase Bubble Component */}
                <AnimatePresence mode="wait">
                  {nietaPhrase ? (
                    <motion.div
                      key={nietaPhrase}
                      initial={{ opacity: 0, scale: 0.9, y: 15 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9, y: -15 }}
                      className="mt-6 w-full max-w-2xl bg-white border-4 border-black p-5 rounded-2xl relative shadow-[5px_5px_0px_rgba(0,0,0,1)]"
                    >
                      {/* Speech Bubble Arrow */}
                      <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-b-[12px] border-b-black" />
                      <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-b-[10px] border-b-white z-10" />

                      <div className="flex flex-col items-center gap-1.5 mb-2">
                        <span className="font-comic-display text-[10px] bg-red-100 text-red-600 border border-red-300 font-extrabold px-3 py-1 rounded-full uppercase tracking-widest flex items-center gap-1.5">
                          ♥ CARTA RECIBIDA Y GUARDADA ❤️
                        </span>
                      </div>

                      <p className="font-comic-hand text-left sm:text-center text-black text-lg sm:text-xl font-bold leading-relaxed italic">
                        "{nietaPhrase}"
                      </p>

                      <div className="mt-3 flex items-center justify-center gap-4 text-[10px] font-black font-sans text-zinc-500 uppercase border-t border-zinc-200 pt-3">
                        <span>De: La Nieta Más Guapa y Favorita</span>
                        <span>•</span>
                        <span>Para: El Héroe de la Casa</span>
                      </div>
                    </motion.div>
                  ) : (
                    <p className="mt-8 font-comic-display text-zinc-400 text-sm italic">
                      👇 ¡Pulsa arriba para inaugurar el buzón cósmico de amor! 👇
                    </p>
                  )}
                </AnimatePresence>
              </motion.div>
            )}

            {/* Tab Content 2: Mailbox / History of received letters */}
            {activeNietaTab === 'mailbox' && (
              <motion.div
                key="tab-mailbox-content"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="w-full flex flex-col items-center"
              >
                {receivedLetters.length === 0 ? (
                  <div className="bg-white border-4 border-black p-6 rounded-2xl max-w-lg shadow-[4px_4px_0px_rgba(0,0,0,1)] my-6">
                    <span className="text-4xl block mb-2">📭</span>
                    <p className="font-comic-display text-sm text-black">
                      ¡Tu buzón de cartas está vacío!
                    </p>
                    <p className="font-sans text-[11px] text-zinc-600 mt-2 font-semibold">
                      Pulsa el gran botón rojo en la pestaña de <strong className="text-red-600">"RECIBIR CARTA"</strong> para recibir tu primer mensaje de cariño sincero. ¡Se archivarán aquí automáticamente!
                    </p>
                  </div>
                ) : (
                  <div className="w-full">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full text-left my-4">
                      {receivedLetters.map((letter, idx) => (
                        <div 
                          key={idx} 
                          className="bg-white border-4 border-black p-4 rounded-xl relative shadow-[3px_3px_0px_rgba(0,0,0,1)] hover:-translate-y-1 transition-transform flex flex-col justify-between min-h-[140px]"
                        >
                          {/* Stamps and visual detail */}
                          <div className="absolute top-2.5 right-2.5 w-10 h-10 border-2 border-dashed border-red-500 rounded-lg flex items-center justify-center text-[10px] font-black text-red-600 bg-red-50 rotate-12 select-none leading-none">
                            ❤️ #{receivedLetters.length - idx}
                          </div>

                          <div>
                            <div className="flex items-center gap-1 text-[9px] font-black text-red-500 uppercase tracking-widest mb-2 border-b border-dashed border-zinc-200 pb-1 mr-8">
                              <span>Carta #{receivedLetters.length - idx}</span>
                              <span>•</span>
                              <span>Nieta Favorita 💌</span>
                            </div>
                            
                            <p className="font-comic-hand text-black text-sm sm:text-base font-bold leading-relaxed italic pr-8">
                              "{letter}"
                            </p>
                          </div>

                          <div className="mt-3 text-[9px] font-mono text-zinc-400 uppercase text-right border-t border-zinc-100 pt-1">
                            CON TODO MI CARIÑO NATURAL ♥
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-col items-center justify-center mt-6">
                      {!showClearLettersConfirm ? (
                        <button
                          type="button"
                          onClick={() => setShowClearLettersConfirm(true)}
                          className="font-sans text-[10px] font-black uppercase text-red-600 border-2 border-red-300 bg-white hover:bg-neutral-100 py-1.5 px-4 shadow-[2.5px_2.5px_0px_rgba(239,68,68,1)] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
                        >
                          🧹 Vaciar Súper Buzón
                        </button>
                      ) : (
                        <div className="bg-red-50 border-4 border-black p-4 rounded-xl max-w-sm text-center shadow-[4px_4px_0px_rgba(0,0,0,1)] flex flex-col items-center gap-3">
                          <p className="font-comic-display text-xs text-red-700 uppercase font-black tracking-wide">
                            ⚠️ ¿Estás seguro de que quieres borrar todas tus cartas de amor?
                          </p>
                          <div className="flex gap-2.5">
                            <button
                              type="button"
                              onClick={() => {
                                setReceivedLetters([]);
                                setNietaPhrase(null);
                                triggerBubble("¡Buzón purgado de amor! Listo para recibir tu cariño de nuevo.", "¡LIMPIO! 🧹");
                                setShowClearLettersConfirm(false);
                              }}
                              className="font-sans text-[10px] font-black uppercase text-white bg-red-600 hover:bg-red-700 py-1.5 px-3 rounded border-2 border-black cursor-pointer shadow-[2px_2px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none"
                            >
                              SÍ, BORRAR TODO 🧹
                            </button>
                            <button
                              type="button"
                              onClick={() => setShowClearLettersConfirm(false)}
                              className="font-sans text-[10px] font-black uppercase text-black bg-white hover:bg-zinc-100 py-1.5 px-3 rounded border-2 border-black cursor-pointer shadow-[2px_2px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none"
                            >
                              ¡NO! CONSERVAR ❤️
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
          </motion.div>
        )}

        {activeMainTab === 'logros' && (
          <motion.div
            key="logros-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="space-y-8 relative z-10"
          >
            <section className="max-w-5xl mx-auto px-4 mt-4">
              <AchievementCamera 
                gender={hero.look.gender}
                heroName={hero.heroName}
                onNotification={(text, effect) => triggerBubble(text, effect)}
              />
            </section>
          </motion.div>
        )}
      </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Comic Page footer */}
      <footer id="comic-footer" className="max-w-7xl mx-auto px-4 mt-12 text-center text-xs font-black text-black border-t-4 border-double border-black pt-6">
        <p className="font-comic-display text-lg tracking-wider">
          🔴 ¡PULSA EL BOTÓN ROJO CÓSMICO PARA RECIBIR LA ENERGÍA DE TU NIETA FAVORITA! 🔴
        </p>
        <p className="mt-2 text-zinc-600 font-mono">
          Superabuelo 3000 © 2026. Hecho para combatir la tristeza urbana con croquetas, cariño sincero y pantuflazos guiados por IA.
        </p>
      </footer>
    </div>
  );
}
