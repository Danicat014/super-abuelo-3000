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
import { HeroProfile, ComicLookConfig, SoundboardPhrase, DialogueLine, ComicAdviceResponse } from './types';
import Soundboard, { SOUNDBOARD_PHRASES } from './components/Soundboard';
import HeroVisual from './components/HeroVisual';
import ComicPanel from './components/ComicPanel';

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

  // Active loaded Soundboard phrase
  const [selectedPhraseId, setSelectedPhraseId] = useState<string | null>(null);



  // Custom AI Situation Advisory States
  const [userSituation, setUserSituation] = useState('');
  const [aiAdviceResponse, setAiAdviceResponse] = useState<ComicAdviceResponse | null>(null);
  const [isGeneratingAdvice, setIsGeneratingAdvice] = useState(false);
  const [isGeneratingHero, setIsGeneratingHero] = useState(false);

  // Notification / encouragement status toasts
  const [comicToast, setComicToast] = useState<string | null>(null);

  // Side Effect: Save hero to local storage
  useEffect(() => {
    localStorage.setItem('superabuelo_hero', JSON.stringify(hero));
  }, [hero]);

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

  // Soundboard press interaction
  const handleSoundboardPress = (phrase: SoundboardPhrase) => {
    setSelectedPhraseId(phrase.id);
    triggerBubble(phrase.comicQuote, phrase.soundEffect);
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

      <main className="max-w-7xl mx-auto px-4 mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 relative z-10">
        
        {/* LEFT COLUMN: THE SUPER-GRANDPA CARD & COMIC DIALOGUE BOX (Lg: 5/12) */}
        <div id="profile-container" className="lg:col-span-5 flex flex-col gap-6">
          
          {/* Main Comic Page Panel representing the Hero Status */}
          <div className="bg-white p-6 rounded-2xl border-8 border-black shadow-[10px_10px_0px_0px_rgba(30,144,255,1)] flex flex-col items-center gap-6 relative paper-texture">
            
            {/* Absolute badge sticker representing "Tu Identidad / Ficha" inside the layout concept */}
            <div className="absolute -top-4 -left-4 bg-red-600 text-white font-black px-4 py-1.5 border-4 border-black rotate-[-3deg] uppercase z-20 font-comic-display text-sm tracking-wide shadow-[3px_3px_0px_rgba(0,0,0,1)]">
              ¡CARNÉ DE HÉROE!
            </div>

            {/* Header name plate */}
            <div className="w-full text-center bg-[#FFD700] p-4 border-4 border-black rotate-[0.5deg] shadow-[4px_4px_0px_rgba(0,0,0,1)] mt-2">
              <h2 className="font-comic-display text-3xl sm:text-4xl uppercase tracking-wider text-black">
                {hero.heroName}
              </h2>
              <div className="text-xs font-black uppercase text-zinc-800 tracking-wider">
                Súperpoder: <span className="text-red-600 underline font-black">{hero.superpower}</span>
              </div>
            </div>

            {/* Character Live visual avatar drawing */}
            <HeroVisual look={hero.look} className="my-8 sm:my-10" />

            {/* The Speaking Comic Speech Bubble showing grandpa's reaction styled after the Right Panel in the mock */}
            <div className="w-full bg-[#1E90FF] border-8 border-black p-6 relative flex flex-col items-center justify-center overflow-hidden shadow-[8px_8px_0px_0px_rgba(255,69,0,1)] rounded-2xl">
              <div className="bg-white border-4 border-black rounded-[40px] p-6 w-full relative">
                {/* Tail of the bubble */}
                <div className="absolute -bottom-5 left-12 w-6 h-6 bg-white border-r-4 border-b-4 border-black rotate-45"></div>
                
                {/* Micro badge representing narrator */}
                <span className="absolute -top-3 left-6 text-[10px] font-black uppercase bg-black text-white px-2 py-0.5 border-2 border-white rotate-[-1deg] z-10 shadow-[2px_2px_0px_rgba(0,0,0,1)] font-sans">
                  🗣️ EL HÉROE EXCLAMA:
                </span>
                
                <p id="comic-text" className="font-comic-hand text-black text-base sm:text-xl font-black text-center leading-tight italic uppercase pt-2">
                  "{bubbleText}"
                </p>
              </div>
              <div className="absolute top-1 right-2 text-3xl font-black text-yellow-300 opacity-25 select-none font-comic-display">¡ZAP!</div>
              <div className="absolute bottom-1 left-2 text-3xl font-black text-red-500 opacity-25 select-none font-comic-display">¡POW!</div>
              
              <div className="absolute right-4 bottom-2 text-xs font-black font-comic-display bg-yellow-400 text-black border-2 border-black px-1.5 rounded rotate-3">
                ⚡ {bubbleSoundEffect}
              </div>
            </div>



            {/* Backstory text */}
            <div className="w-full bg-slate-100 p-3 rounded-xl border-2 border-black text-xs font-sans mt-2">
              <span className="font-extrabold text-black uppercase block border-b border-zinc-300 pb-1 mb-1">
                🎬 LEYENDA DEL ORIGEN:
              </span>
              <p className="text-zinc-700 italic leading-snug">
                {hero.backstory}
              </p>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: HERO CREATOR & ADVICE GENERATOR & STREET MISSIONS (Lg: 7/12) */}
        <div id="builder-container" className="lg:col-span-7 flex flex-col gap-6">
          
          {/* TAB SECTION: HERO CREATOR WORKBENCH */}
          <div className="bg-white p-6 border-8 border-black relative shadow-[10px_10px_0px_0px_rgba(30,144,255,1)] paper-texture rounded-2xl">
            <div className="absolute -top-4 -left-4 bg-blue-600 text-white font-black px-4 py-1.5 border-4 border-black rotate-[-3deg] uppercase z-20 font-comic-display text-sm shadow-[3px_3px_0px_rgba(0,0,0,1)]">
              ¡Tu Identidad!
            </div>

            <h3 className="font-comic-display text-3xl text-black flex items-center gap-2 border-b-6 border-black pb-2 mb-6 mt-2">
              🛠️ LABORATORIO DE SÚPER HÉROES ABUE
            </h3>
            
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

            {/* Live Costume Customizer Accordion Panel */}
            <div id="look-customizer" className="mt-6 pt-5 border-t-2 border-dashed border-zinc-300">
              <h4 className="font-comic-display text-xl text-black mb-3">
                👗 PERSONALIZACIÓN VISUAL DEL TRAJE CÓMICO:
              </h4>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-black">
                {/* Gender */}
                <div>
                  <label className="block text-[10px] text-zinc-500 uppercase mb-1">Identidad Base</label>
                  <div className="flex gap-1">
                    <button
                      id="gender-abuelo"
                      onClick={() => updateLookField('gender', 'abuelo')}
                      className={`flex-1 py-1 px-2 border-2 rounded ${hero.look.gender === 'abuelo' ? 'bg-black text-white border-black' : 'bg-white text-black border-zinc-300'}`}
                    >
                      Abuelo 👴
                    </button>
                    <button
                      id="gender-abuela"
                      onClick={() => updateLookField('gender', 'abuela')}
                      className={`flex-1 py-1 px-2 border-2 rounded ${hero.look.gender === 'abuela' ? 'bg-black text-white border-black' : 'bg-white text-black border-zinc-300'}`}
                    >
                      Abuela 👵
                    </button>
                  </div>
                </div>

                {/* Glasses selection */}
                <div>
                  <label className="block text-[10px] text-zinc-500 uppercase mb-1">Lentes / Gafas</label>
                  <select
                    id="select-glasses"
                    value={lookGlasses}
                    onChange={(e) => updateLookField('glasses', e.target.value)}
                    className="w-full p-1 border-2 border-black bg-white rounded text-xs font-bold font-sans"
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
                <div>
                  <label className="block text-[10px] text-zinc-500 uppercase mb-1">Sombrero / Pelo</label>
                  <select
                    id="select-hair"
                    value={lookHair}
                    onChange={(e) => updateLookField('hair', e.target.value)}
                    className="w-full p-1 border-2 border-black bg-white rounded text-xs font-bold font-sans"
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
                <div>
                  <label className="block text-[10px] text-zinc-500 uppercase mb-1">Súper Arma de Mano</label>
                  <select
                    id="select-weapon"
                    value={lookWeapon}
                    onChange={(e) => updateLookField('weapon', e.target.value)}
                    className="w-full p-1 border-2 border-black bg-white rounded text-xs font-bold font-sans"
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
                  <div>
                    <label className="block text-[10px] text-zinc-500 uppercase mb-1">Bigotón Místico</label>
                    <select
                      id="select-mustache"
                      value={lookMustache}
                      onChange={(e) => updateLookField('mustache', e.target.value)}
                      className="w-full p-1 border-2 border-black bg-white rounded text-xs font-bold font-sans"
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
                <div>
                  <label className="block text-[10px] text-zinc-500 uppercase mb-1">Capa de Combate</label>
                  <select
                    id="select-cape"
                    value={lookCape}
                    onChange={(e) => updateLookField('cape', e.target.value)}
                    className="w-full p-1 border-2 border-black bg-white rounded text-xs font-bold font-sans"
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
                <div>
                  <label className="block text-[10px] text-zinc-500 uppercase mb-1">Accesorio de Pecho</label>
                  <select
                    id="select-accessory"
                    value={lookAccessory}
                    onChange={(e) => updateLookField('accessory', e.target.value)}
                    className="w-full p-1 border-2 border-black bg-white rounded text-xs font-bold font-sans"
                  >
                    <option value="ninguno">Ninguno ❌</option>
                    <option value="tirantes">Tirantes Retro 🪵</option>
                    <option value="medalla">Medalla de Súper-Abuelo 🎖️</option>
                  </select>
                </div>

                {/* Comic companion Select */}
                <div>
                  <label className="block text-[10px] text-zinc-500 uppercase mb-1">Ayudante de Cómic</label>
                  <select
                    id="select-companion"
                    value={lookCompanion}
                    onChange={(e) => updateLookField('companion', e.target.value)}
                    className="w-full p-1 border-2 border-black bg-white rounded text-xs font-bold font-sans"
                  >
                    <option value="ninguno">Solo contra el mundo ✊</option>
                    <option value="dentadura">Dentadura Voladora 🦷</option>
                    <option value="paloma">Paloma con Antifaz 🐦</option>
                    <option value="gato">Gatito de la Suerte 🐱</option>
                  </select>
                </div>

                {/* Outfit Suit Color */}
                <div>
                  <label className="block text-[10px] text-zinc-500 uppercase mb-1">Color del Traje</label>
                  <div className="flex gap-1.5 flex-wrap">
                    {OUTFIT_COLORS.map((c) => (
                      <button
                        key={c.class}
                        onClick={() => updateLookField('outfitColor', c.class)}
                        title={c.name}
                        className={`w-5 h-5 rounded-full border border-black cursor-pointer transition-transform ${c.class} ${
                          hero.look.outfitColor === c.class ? 'scale-125 ring-2 ring-white ring-offset-1 ring-offset-black' : 'hover:scale-110'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Accent Secondary highlight */}
                <div>
                  <label className="block text-[10px] text-zinc-500 uppercase mb-1">Color de Insignia</label>
                  <div className="flex gap-1.5 flex-wrap">
                    {ACCENT_COLORS.map((c) => (
                      <button
                        key={c.class}
                        onClick={() => updateLookField('accentColor', c.class)}
                        title={c.name}
                        className={`w-5 h-5 rounded-full border border-black cursor-pointer transition-transform ${c.class} ${
                          hero.look.accentColor === c.class ? 'scale-125 ring-2 ring-black' : 'hover:scale-110'
                        }`}
                      />
                    ))}
                  </div>
                </div>

              </div>
            </div>
          </div>



          {/* AI INTERACTIVE ORACLE: ASK QUESTIONS & GET RETRO COMIC PANEL RESPONSES */}
          <div id="oracle-board" className="bg-white p-6 border-8 border-black relative shadow-[10px_10px_0px_0px_rgba(255,215,0,1)] paper-texture rounded-2xl">
            <div className="absolute -top-4 -left-4 bg-[#FFD700] text-black border-4 border-black font-black px-4 py-1.5 rotate-[-2deg] uppercase z-20 font-comic-display text-sm tracking-wide shadow-[3px_3px_0px_rgba(0,0,0,1)]">
              ¡PREGUNTA AL ORÁCULO!
            </div>

            <h3 className="font-comic-display text-3xl text-black flex items-center gap-2 border-b-6 border-black pb-2 mb-4 mt-2">
              🔮 ORÁCULO DE SABIDURÍA CON INTELIGENCIA ARTIFICIAL
            </h3>
            <p className="text-xs font-semibold text-zinc-600 mb-6 font-sans leading-relaxed">
              ¿Tienes un problema de juventud o estrés moderno? Plantéalo en el cajetín de abajo. ¡La Inteligencia Artificial de Gemini simulará los diálogos de tu súper abuelo/a solucionándolo con un consejo legendario en forma de tira cómica!
            </p>

            <form onSubmit={handleConsultAdvice} className="flex gap-2">
              <input
                id="input-youth-situation"
                type="text"
                placeholder="Ej: Tengo examen mañana y no dormido / Mi tostadora saca chispas..."
                value={userSituation}
                onChange={(e) => setUserSituation(e.target.value)}
                className="flex-grow border-4 border-black p-3 text-base bg-yellow-50 focus:outline-none focus:bg-yellow-101 font-sans font-bold text-black shadow-[3px_3px_0px_rgba(0,0,0,1)]"
              />
              <button
                id="btn-submit-situation"
                type="submit"
                disabled={isGeneratingAdvice || !userSituation.trim()}
                className="px-6 py-3 bg-[#FF4500] hover:bg-red-500 text-white font-comic-display text-lg border-4 border-black rounded-lg shadow-[4px_4px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-sm cursor-pointer disabled:opacity-50"
              >
                {isGeneratingAdvice ? (
                  <Loader2 className="animate-spin" size={20} />
                ) : (
                  <>
                    <Send size={18} /> ESCUCHAR CONSEJO SÚPER
                  </>
                )}
              </button>
            </form>

            <AnimatePresence>
              {aiAdviceResponse && (
                <motion.div 
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  id="ai-advice-view" 
                  className="mt-6 pt-5 border-t-3 border-dashed border-zinc-300"
                >
                  <div className="bg-yellow-400 border-4 border-black p-4 rounded-2xl mb-4 relative shadow-[4px_4px_0px_rgba(0,0,0,1)]">
                    <span className="absolute -top-3 left-4 bg-black text-white px-2 py-0.5 font-comic-display text-xs tracking-wider">
                      CONSEJO DIRECTO DE TU SÚPER-ABUELO ⭐
                    </span>
                    <p className="font-comic-hand text-black text-lg font-black leading-snug mt-1">
                      "{aiAdviceResponse.advice}"
                    </p>
                  </div>

                  <ComicPanel 
                    title={`CONSEJO ANTE: "${userSituation}"`}
                    soundEffect={aiAdviceResponse.soundEffect}
                    script={aiAdviceResponse.comicScript}
                    heroName={hero.heroName}
                  />

                  <div className="flex justify-end mt-2">
                    <button
                      id="btn-hide-ai-advice"
                      onClick={() => {
                        setAiAdviceResponse(null);
                        setUserSituation('');
                        handleGenericButtonClick('Consejo clasificado. ¡Te pones recto y a comer lentejas!', '¡ZAS-SABER!');
                      }}
                      className="py-1 px-3 bg-red-600 hover:bg-red-500 text-white font-black text-xs uppercase rounded border-2 border-black cursor-pointer transition-all shadow-[2px_2px_0px_rgba(0,0,0,1)]"
                    >
                      Archivar Consejo (Ocultar)
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>
      </main>

      {/* MID SECTION: SOUNDBOARD PANEL WITH PHRASES (Fulfills button -> phrase requirement beautifully) */}
      <section className="max-w-7xl mx-auto px-4 mt-8">
        <Soundboard 
          onPhraseSelected={handleSoundboardPress} 
          activePhraseId={selectedPhraseId} 
        />
      </section>

      {/* Comic Page footer */}
      <footer id="comic-footer" className="max-w-7xl mx-auto px-4 mt-12 text-center text-xs font-black text-black border-t-4 border-double border-black pt-6">
        <p className="font-comic-display text-lg tracking-wider">
          👊 CON CUALQUIER BOTÓN QUE PULSES, RECIBIRÁS UN IMPACTO EN FORMA DE FRASE LECCIÓN 👊
        </p>
        <p className="mt-2 text-zinc-600 font-mono">
          Superabuelo 3000 © 2026. Hecho para combatir la tristeza urbana con croquetas y pantuflazos guiados por IA.
        </p>
      </footer>
    </div>
  );
}
