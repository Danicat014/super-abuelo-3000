export interface HeroStats {
  cariño: number;     // 0 - 100 (Abuelo's level of love/croquetas)
  sabiduria: number;   // 0 - 100 (Experience, stories & sayings)
  coraje: number;      // 0 - 100 (Bravery in bad currents of air/fresco)
  pantuflaSpeed: number; // 0 - 100 (Projectile precision speed)
}

export interface ComicLookConfig {
  gender: 'abuelo' | 'abuela';
  mustache: string;       // name of mustache type (dalí, clark, gigante, trenzado, none)
  hair: string;           // calvo, pelazo, moño, boina, corona, rulos, pelo-punk, gorro-lana, cinta
  cape: string;           // roja, azul, tartán, ganchillo, None, delantal
  weapon: string;         // 'bastón sónico', 'zapatilla guiada', 'bolsa de la compra', 'abanico nuclear', 'ninguno', 'cachaba-rayo', 'periodico', 'matamoscas'
  outfitColor: string;    // color class (bg-rose-500, bg-amber-500, bg-emerald-500, etc.)
  accentColor: string;    // secondary color
  glasses: 'redondas' | 'rectangulares' | 'modernas' | 'ninguna' | 'antifaz' | 'sol-retro' | 'monoculo';
  accessory?: string;      // optional: 'tirantes', 'medalla', 'ninguno'
  companion?: string;      // optional: 'dentadura', 'paloma', 'gato', 'ninguno'
}

export interface HeroProfile {
  heroName: string;
  superpower: string;
  superpowerDescription: string;
  backstory: string;
  stats: HeroStats;
  actionPhrase: string;
  look: ComicLookConfig;
}

export interface AnimalProfile {
  name: string;
  type: 'gato' | 'paloma' | 'perro' | 'loro' | 'dentadura';
  glasses: 'ninguna' | 'redondas' | 'sol-retro' | 'antifaz' | 'monoculo';
  accessory: 'ninguno' | 'capa-roja' | 'capa-azul' | 'bufanda-tartan' | 'corbatin-oro';
  weapon: 'ninguno' | 'bocadillo' | 'rayo-laser' | 'varita-magica' | 'mini-baston';
  outfitColor: string; // colors: bg-red-600, etc.
  actionPhrase: string;
  backstory: string;
}

export interface DialogueLine {
  speaker: string;
  text: string;
}

export interface ComicAdviceResponse {
  soundEffect: string;
  advice: string;
  comicScript: DialogueLine[];
}

export interface SoundboardPhrase {
  id: string;
  type: 'encouragement' | 'power' | 'funny' | 'warning';
  text: string;
  soundEffect: string; // "¡ZAS!", "¡PAF!", "¡KA-POW!", etc.
  comicQuote: string;  // Detailed quote from grandpa
}

export interface PillReminder {
  id: string;
  name: string;
  dosage: string;
  time: string;
  frequency: string; // e.g. "Diario", "Cada 8 horas"
  takenToday: boolean;
  notes?: string;
  color: string; // bg-red-400, bg-yellow-400, bg-blue-400, bg-emerald-400
  days?: string[]; // Active days of the week (e.g. ['Lunes', 'Miércoles'])
}

