import { useState } from 'react';
import { Play, Sparkles, Smile, Flame, ShieldAlert, Award } from 'lucide-react';
import { SoundboardPhrase } from '../types';

interface SoundboardProps {
  onPhraseSelected: (phrase: SoundboardPhrase) => void;
  activePhraseId: string | null;
}

export const SOUNDBOARD_PHRASES: SoundboardPhrase[] = [
  // Encouragements
  {
    id: 'enc_1',
    type: 'encouragement',
    text: '¡Vales más que un potosí!',
    soundEffect: '¡SUBIDÓN!',
    comicQuote: '¡Escúchame bien, zagal! No te dejes amedrentar por nada ni nadie. ¡Tú llevas sangre de campeones y vales más que un potosí entero! Guarda esto en el pecho y vuela alto.'
  },
  {
    id: 'enc_2',
    type: 'encouragement',
    text: 'Con paciencia y saliva...',
    soundEffect: '¡ELIXIR!',
    comicQuote: 'Como siempre decía mi abuelo: Con paciencia y saliva, el caracol subió a la ortiga. Así que calma, constante y buena letra. ¡Que vas a poder con todo!'
  },
  {
    id: 'enc_3',
    type: 'encouragement',
    text: '¡No te apures, campeón!',
    soundEffect: '¡MÁXIMA FE!',
    comicQuote: '¡Arriba ese ánimo! El que mucho corre, pronto para; y el que no corre, no llega. Tómate tu tiempo, respira y saca el coraje que llevas dentro.'
  },
  {
    id: 'enc_4',
    type: 'encouragement',
    text: 'Siempre orgulloso de ti',
    soundEffect: '¡ABRAZO TÉRMICO!',
    comicQuote: 'Hagas lo que hagas, falles o triunfes, debes saber que tu abuelo siempre estará en la grada vitoreando tu nombre. ¡Eres mi mayor orgullo!'
  },

  // Superpowers
  {
    id: 'pow_1',
    type: 'power',
    text: 'Abrazo de Uranio',
    soundEffect: '¡FUSIÓN NUCLEAR!',
    comicQuote: '¡Cuidado! Mi Súper Abrazo de Uranio emite ondas de cariño nuclear capaces de soldar cualquier costilla fracturada, curar la tristeza y recargar tu batería emocional al 200% instantly.'
  },
  {
    id: 'pow_2',
    type: 'power',
    text: 'Súper-Sopa Reparadora',
    soundEffect: '¡ALQUIMIA!',
    comicQuote: 'Un plato de mi Legendaria Sopa Súper-Nutritiva contiene suficientes minerales cósmicos para purgar virus, reparar el WiFi de tu smartphone y darte la fuerza de diez titanes.'
  },
  {
    id: 'pow_3',
    type: 'power',
    text: 'Radar de Calcetines',
    soundEffect: '¡BIP... BIP... BIP!',
    comicQuote: 'Activando mi Súper Radar Ocular de Calcetines Perdidos. Puedo ver a través de las dimensiones espaciales para rescatar esa prenda que se tragó la lavadora.'
  },
  {
    id: 'pow_4',
    type: 'power',
    text: 'Zapatilla Teledirigida',
    soundEffect: '¡ZAS... EN TODA LA BOCA!',
    comicQuote: 'No hay rincón donde puedas esconderte de mi Zapatilla Guiada por Infrarrojos. Dispone de curvas aerodinámicas perfectas y un 100% de probabilidad de impacto corrector educativo.'
  },
  {
    id: 'pow_5',
    type: 'power',
    text: 'Dedo de Saliva Purificadora',
    soundEffect: '¡SHHH-CLEANING!',
    comicQuote: 'Mi Súper Dedo humedecido con saliva desinfectante molecular limpia cualquier mancha de chocolate o suciedad en tu mejilla en menos de 0.05 segundos.'
  },

  // Phrases traditional/funny
  {
    id: 'fun_1',
    type: 'funny',
    text: '¡Que te quedas en los huesos!',
    soundEffect: '¡CÓMETELO TODO!',
    comicQuote: '¿Te has visto en el espejo? ¡Estás transparente, te vas a quedar en el chasis! Anda, cómete esta bandeja de croquetas y repite de albóndigas, que te sopla el viento y te lleva.'
  },
  {
    id: 'fun_2',
    type: 'funny',
    text: '¿Quién se cree que somos? ¿Iberdrola?',
    soundEffect: '¡ZAP-APAGÓN!',
    comicQuote: '¿Dejar la luz del pasillo encendida? ¡Pero bueno! ¿Quién se cree el jovencito este que somos, los dueños de Iberdrola? ¡Apaga eso ya o te cobro el impuesto de corriente!'
  },
  {
    id: 'fun_3',
    type: 'funny',
    text: 'En mis tiempos lidiábamos...',
    soundEffect: '¡ÉPICO RETRO!',
    comicQuote: 'La juventud os quejáis por nada. En la época del Pleistoceno andábamos 35 kilómetros descalzos cuesta arriba bajo la nieve, cargando vacas para ir a la escuela, ¡y volvíamos cantando!'
  },
  {
    id: 'fun_4',
    type: 'funny',
    text: 'Como vaya yo y lo encuentre...',
    soundEffect: '¡TENSION EXTREMA!',
    comicQuote: '¿Que no encuentras las llaves? A ver... Como vaya yo y lo encuentre en su sitio de siempre, ¡se va a liar una gorda en este cómic!'
  },
  {
    id: 'fun_5',
    type: 'funny',
    text: 'Pregúntale a tu madre',
    soundEffect: '¡BALÓN FUERA!',
    comicQuote: 'A mí no me mires con esa carita de cordero degollado para ir al cine tarde. ¡Tú pregúntale a tu madre a ver qué opina, y si ella dice que sí... pues ya veremos!'
  },
  // Novedades para el Superabuelo 3000
  {
    id: 'enc_5',
    type: 'encouragement',
    text: '¡Espíritu de acero templado!',
    soundEffect: '¡INVICTOR!',
    comicQuote: '¡Levántate, mofletudo amigo! Tu espíritu es más duro que el acero templado de mi bastón sónico. Si yo sobreviví a pescar pulpos en mitad de una tormenta sin calcetines de lana, ¡tú puedes con este examen o lo que sea!'
  },
  {
    id: 'pow_6',
    type: 'power',
    text: '¡La Súper Tortilla Cósmica!',
    soundEffect: '¡GASTRONÓMICO!',
    comicQuote: '¿Qué se puede esperar de un tazón de cereales insulsos? ¡Mi superpoder es hacer las mejores tortillas de patatas con cebolla del multiverso de abuelos! Una sola porción cura el reumatismo cósmico, repara tu autoestima de un plumazo y te da energía infinita.'
  },
  {
    id: 'custom_1',
    type: 'funny',
    text: '[Reserva 1: Tu frase libre]',
    soundEffect: '¡BOOM-CÓMIC!',
    comicQuote: '¡ESPACIO RESERVADO PARA TU PRIMERA FRASE DE ABUE HEROICO! Cuando estés listo, haz tu aportación en el laboratorio de héroes y actualizaremos los hornos de la imprenta para inmortalizar tu lema.'
  },
  {
    id: 'custom_2',
    type: 'funny',
    text: '[Reserva 2: Tu frase libre]',
    soundEffect: '¡CRASH-MISTERIO!',
    comicQuote: '¡SALIENDO DE LA IMPRENTA! Este espacio está reservado para la segunda genialidad que decidas ponerle a tu personaje. Será más mítica que jugar al dominó a ciegas.'
  },
  {
    id: 'custom_3',
    type: 'funny',
    text: '[Reserva 3: Tu frase libre]',
    soundEffect: '¡POW-FUTURO!',
    comicQuote: '¡RESERVA CÓSMICA DE SABIDURÍA! El tercer compartimento secreto espera tu grandiosa ocurrencia. ¡Piensa en algo tan gracioso como las batallitas de militares del abuelo Aurelio!'
  }
];

export default function Soundboard({ onPhraseSelected, activePhraseId }: SoundboardProps) {
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'encouragement' | 'power' | 'funny'>('all');

  const filteredPhrases = SOUNDBOARD_PHRASES.filter(
    (p) => selectedCategory === 'all' || p.type === selectedCategory
  );

  return (
    <div id="soundboard-container" className="bg-yellow-300 p-6 border-8 border-black relative shadow-[10px_10px_0px_0px_rgba(30,144,255,1)] paper-texture rounded-2xl">
      <div className="absolute -top-4 -right-4 bg-red-600 text-white font-black px-4 py-1.5 border-4 border-black rotate-[3deg] uppercase z-20 font-comic-display text-sm tracking-wide shadow-[3px_3px_0px_rgba(0,0,0,1)]">
        🔊 AUDIO-METER 3000
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 border-b-6 border-black pb-4">
        <div>
          <h3 className="font-comic-display text-4xl text-black tracking-wide flex items-center gap-2">
            🔊 CONSOLA DE SONIDOS Y LECCIONES
          </h3>
          <p className="text-xs font-black uppercase text-zinc-800 font-sans">
            ¡Pulsa cualquier botón para activar el impacto sonoro y su mítica frase de abuelo!
          </p>
        </div>
        
        {/* Category Filters */}
        <div className="flex flex-wrap gap-2">
          <button
            id="filter-all"
            onClick={() => setSelectedCategory('all')}
            className={`px-4 py-1.5 text-xs font-black uppercase rounded-lg border-4 border-black transition-all cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-black text-white translate-y-[2px]'
                : 'bg-white text-black hover:bg-zinc-100 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]'
            }`}
          >
            Todos
          </button>
          <button
            id="filter-encouragement"
            onClick={() => setSelectedCategory('encouragement')}
            className={`px-4 py-1.5 text-xs font-black uppercase rounded-lg border-4 border-black flex items-center gap-1 transition-all cursor-pointer ${
              selectedCategory === 'encouragement'
                ? 'bg-green-500 text-black translate-y-[2px]'
                : 'bg-white text-black hover:bg-green-50 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]'
            }`}
          >
            <Award size={12} /> Ánimos
          </button>
          <button
            id="filter-power"
            onClick={() => setSelectedCategory('power')}
            className={`px-4 py-1.5 text-xs font-black uppercase rounded-lg border-4 border-black flex items-center gap-1 transition-all cursor-pointer ${
              selectedCategory === 'power'
                ? 'bg-blue-400 text-black translate-y-[2px]'
                : 'bg-white text-black hover:bg-blue-50 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]'
            }`}
          >
            <Flame size={12} /> Súperpoderes
          </button>
          <button
            id="filter-funny"
            onClick={() => setSelectedCategory('funny')}
            className={`px-4 py-1.5 text-xs font-black uppercase rounded-lg border-4 border-black flex items-center gap-1 transition-all cursor-pointer ${
              selectedCategory === 'funny'
                ? 'bg-[#FF4500] text-white translate-y-[2px]'
                : 'bg-white text-black hover:bg-amber-50 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]'
            }`}
          >
            <Smile size={12} /> Batallitas
          </button>
        </div>
      </div>

      {/* Buttons Grid */}
      <div id="soundboard-grid" className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {filteredPhrases.map((phrase) => {
          const isSelected = activePhraseId === phrase.id;
          
          let btnColor = 'bg-white';
          if (phrase.type === 'encouragement') {
            btnColor = 'bg-green-400 hover:bg-green-300';
          } else if (phrase.type === 'power') {
            btnColor = 'bg-cyan-300 hover:bg-cyan-200';
          } else {
            btnColor = 'bg-[#FF4500] hover:bg-red-500 text-white';
          }

          return (
            <button
              key={phrase.id}
              id={`sound-btn-${phrase.id}`}
              onClick={() => onPhraseSelected(phrase)}
              className={`p-3 rounded-xl border-4 border-black text-left font-sans font-bold flex flex-col justify-between items-start transition-all cursor-pointer relative overflow-hidden ${btnColor} ${
                isSelected 
                  ? 'translate-x-[4px] translate-y-[4px] shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] border-black' 
                  : 'shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1'
              }`}
            >
              {/* Halftone bubble indicator */}
              <div className="absolute right-1 bottom-1 opacity-25 pointer-events-none text-black font-extrabold text-2xl font-comic-display">
                {phrase.soundEffect.substring(0, 4)}
              </div>
              
              <div className="flex items-center gap-1 mb-2 text-xs text-black uppercase tracking-wider font-black font-sans">
                {phrase.type === 'encouragement' && <Sparkles size={12} className="text-black" />}
                {phrase.type === 'power' && <Flame size={12} className="text-black" />}
                {phrase.type === 'funny' && <Smile size={12} className="text-white" />}
                <span>{phrase.type === 'encouragement' ? 'Ánimo' : phrase.type === 'power' ? 'Súper' : 'Mítico'}</span>
              </div>
              
              <span className={`text-sm font-black leading-tight mb-2 min-h-[36px] ${phrase.type === 'funny' ? 'text-white font-sans' : 'text-black font-sans'}`}>
                {phrase.text}
              </span>

              <span className="text-[10px] uppercase font-comic-display bg-black text-white px-2 py-0.5 rounded border border-white tracking-wider self-stretch text-center font-black">
                {phrase.soundEffect}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
