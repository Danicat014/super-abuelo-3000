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
