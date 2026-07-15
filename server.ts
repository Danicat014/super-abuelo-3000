import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Lazy initialization of Gemini client
let aiInstance: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY environment variable is not set.");
    }
    aiInstance = new GoogleGenAI({
      apiKey: apiKey || "MOCK_API_KEY_FALLBACK",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiInstance;
}

// Fallback arrays for offline/fallback mode (if key is missing or invalid)
const FALLBACK_HUMOROUS_SUB_POWERS = [
  { name: "Súper-Sopa Reparadora de Wifi", desc: "Su caldo de pollo es curativo y además emite señal de Wifi 6G ultra-veloz a todos sus nietos." },
  { name: "Radar de Calcetines Perdidos", desc: "Encuentra de forma mística cualquier prenda extraviada a menos de 5 kilómetros." },
  { name: "Lanzamiento de Pantufla Teledirigida", desc: "Un calzado balístico con un 100% de precisión y retorno automático de bumerán." },
  { name: "La Mirada de 'A que voy yo y lo encuentro'", desc: "Poder telequinético que hace aparecer cualquier objeto perdido de la nada." },
  { name: "Super-Apretón de Moflete de Titanio", desc: "Aumenta la autoestima de cualquier nieto un 200% y estira la piel hasta eliminar arrugas." }
];

const FALLBACK_HERO_NAMES = [
  "Abisabuelo Relámpago",
  "El Defensor Dominguero",
  "Capitán Pantufla",
  "Súper-Abu Croqueta",
  "General Tute",
  "Don Siesta Atómica"
];

const FALLBACK_BACKSTORIES = [
  "Fue mordido por una radio de transistores radiactiva mientras escuchaba el partido de las 4.",
  "Estaba removiendo una sopa legendaria de cocido a las 5:00 AM cuando un rayo cósmico golpeó su olla de presión.",
  "Mutó tras beber su descafeinado de sobre a las 6:30 AM bajo los efectos de un eclipse lunar solar.",
  "Obtuvo sus dones al derrotar a una horda de jóvenes ruidosos armados únicamente con un bastón y una mirada fija."
];

// Endpoint to generate superhero grandpa
app.post("/api/generate-hero", async (req, res) => {
  const { name, personality, hobbies, customizedPower, lookConfig } = req.body;
  
  const hasValidApiKey = process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY";

  if (!hasValidApiKey) {
    // Return mock creative superhero grandpa so application works flawlessly even without valid key!
    const heroName = name ? `Súper-Abuelo ${name}` : FALLBACK_HERO_NAMES[Math.floor(Math.random() * FALLBACK_HERO_NAMES.length)];
    const selectedPower = customizedPower || FALLBACK_HUMOROUS_SUB_POWERS[Math.floor(Math.random() * FALLBACK_HUMOROUS_SUB_POWERS.length)].name;
    const powerDesc = customizedPower 
      ? `Canaliza la fuerza pura de ${customizedPower} para combatir el aburrimiento y corregir a los jóvenes.`
      : FALLBACK_HUMOROUS_SUB_POWERS[Math.floor(Math.random() * FALLBACK_HUMOROUS_SUB_POWERS.length)].desc;
    
    return res.json({
      heroName: `${heroName} 3000`,
      superpower: selectedPower,
      superpowerDescription: powerDesc,
      backstory: `Originario de un pacífico banco de parque. ${FALLBACK_BACKSTORIES[Math.floor(Math.random() * FALLBACK_BACKSTORIES.length)]} Sus pasatiempos favoritos son: ${hobbies || "dominar el dominó o dar de comer a las palomas"}.`,
      stats: {
        cariño: Math.floor(Math.random() * 20) + 81,
        sabiduria: Math.floor(Math.random() * 15) + 86,
        coraje: Math.floor(Math.random() * 30) + 71,
        pantuflaSpeed: Math.floor(Math.random() * 25) + 76
      },
      actionPhrase: "¡Con paciencia y saliva, este súper abuelo te espabila!"
    });
  }

  try {
    const ai = getGeminiClient();
    
    const prompt = `Crea un abuelo superhéroe en español de cómic cómico e hilarante basándote en estos datos que proporcione (o invéntatelo creativamente si están vacíos):
    - Nombre base sugerido por el usuario: "${name || ''}"
    - Personalidad: "${personality || ''}"
    - Aficiones/Hobbies: "${hobbies || ''}"
    - Superpoder preferido: "${customizedPower || ''}"
    
    Genera un perfil cómico y entrañable con un estilo de cómic retro clásico (dibujos de los 70/80 de humor, mamporros, sonidos fuertes ¡PAM!, ¡PUM!). Devuelve obligatoriamente un JSON que siga este esquema:
    {
      "heroName": "El nombre superheroico (ej: Súper Abuelo Cascarrabias, Capitán Tacataca, Iron Abue)",
      "superpower": "El súperpoder hilarante que tenga relación con abuelos o lo aportado",
      "superpowerDescription": "Una descripción muy detallada y cómica de cómo funciona el superpoder",
      "backstory": "Una leyenda de origen surrealista y disparatada con humor español/latino tradicional",
      "stats": {
        "cariño": valor entero del 0 al 100 estimando su nivel de amor y croquetas,
        "sabiduria": valor entero del 0 al 100 estimando sus consejos y batallitas,
        "coraje": valor entero del 0 al 100 de valentía ante las corrientes de aire,
        "pantuflaSpeed": valor entero del 0 al 100 de velocidad al lanzar calzado balístico
      },
      "actionPhrase": "Una frase mítica de superhéroe-abuelo que use al saltar a la acción (fuerte, graciosa y llena de sabiduría)"
    }`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["heroName", "superpower", "superpowerDescription", "backstory", "stats", "actionPhrase"],
          properties: {
            heroName: { type: Type.STRING },
            superpower: { type: Type.STRING },
            superpowerDescription: { type: Type.STRING },
            backstory: { type: Type.STRING },
            stats: {
              type: Type.OBJECT,
              required: ["cariño", "sabiduria", "coraje", "pantuflaSpeed"],
              properties: {
                cariño: { type: Type.INTEGER },
                sabiduria: { type: Type.INTEGER },
                coraje: { type: Type.INTEGER },
                pantuflaSpeed: { type: Type.INTEGER },
              }
            },
            actionPhrase: { type: Type.STRING }
          }
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json(parsedData);
  } catch (err: any) {
    console.error("Gemini invocation error:", err);
    res.status(500).json({ error: "Error de comunicación con la factoría de súper abuelos.", details: err.message });
  }
});

// Endpoint to generate superhero grandfather advice for a practical situation
app.post("/api/generate-wisdom", async (req, res) => {
  const { situation, heroProfile, animalProfile } = req.body;
  const hasValidApiKey = process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY";

  const defaultHeroName = heroProfile?.heroName || "Súperabuelo 3000";
  const defaultPower = heroProfile?.superpower || "Brazos de Algodón y Oro";
  const defaultAnimalName = animalProfile?.name || "Capitán Bigotes";
  const defaultAnimalType = animalProfile?.type || "gato";
  const defaultAnimalPhrase = animalProfile?.actionPhrase || "¡Miau sónico!";

  if (!hasValidApiKey) {
    // Generate funny local dialogue
    const localPhrases = [
      "¡Uy! Eso que me cuentas es pan comido. Deja que te diga una cosa: ¡el que tiene prisa tiene la muerte atrás! Respira hondo y tómate un chocolate caliente.",
      "Para solucionar esto, no hay nada mejor que un plato de cocido bien cargado. ¡Eso reinstala tu sistema inmunológico y te llena de forces!",
      "La juventud de hoy se ahoga en un vaso de agua... En mis tiempos lidiábamos con dinosaurios camino a la escuela. ¡Ponte recto, saca pecho y soluciona el día!",
      "He visto problemas peores en la cola del consultorio. ¿Te cuento la historia de cuando combatí al frío gélido tan solo tapándome el pecho? Recuerda: ¡Un abuelo vale por diez!",
      "Tranquilo, campeón. Si las cosas se ponen feas, activaré mi súper lanzamiento de pantufla para espantar tus penas."
    ];
    const index = Math.floor(Math.random() * localPhrases.length);
    return res.json({
      soundEffect: "¡PUM! ¡CHAF! ¡CRAC!",
      advice: localPhrases[index],
      comicScript: [
        { speaker: "Nieto/a Preocupado/a", text: `Abuelo... tengo un problema: "${situation || "Se me ha quemado la comida"}"` },
        { speaker: defaultHeroName, text: "¡Sujétame la boina, que voy a darte un consejo nuclear!" },
        { speaker: `${defaultAnimalName} (${defaultAnimalType})`, text: defaultAnimalPhrase },
        { speaker: defaultHeroName, text: localPhrases[index] }
      ]
    });
  }

  try {
    const ai = getGeminiClient();
    const prompt = `Imagina que estás en un cómic retro superheróico. El súper abuelo se llama "${defaultHeroName}" y su súper poder principal es "${defaultPower}".
    Su fiel súper mascota de apoyo se llama "${defaultAnimalName}", es un/a "${defaultAnimalType}" y suele exclamar "${defaultAnimalPhrase}".
    El nieto o nieta le plantea un problema cotidiano o situación seria/graciosa: "${situation || "Tengo un examen muy difícil y estoy nervioso"}"
    
    Genera un consejo desternillante pero con un fondo entrañable y motivador. El súper abuelo y la súper mascota de apoyo deben opinar o colaborar secuencialmente en los bocadillos de diálogo cómico.
    Devuelve un JSON con este esquema obligatoriamente:
    {
      "soundEffect": "Una onomatopeya de impacto del cómic en mayúsculas (ej: ¡ZAS!, ¡BUM!, ¡KABOOM!)",
      "advice": "El consejo principal directo cargado de gracia, amor y refranes de abuelo",
      "comicScript": [
        { "speaker": "Nombre de quien habla", "text": "Frase corta y expresiva tipo bocadillo de cómic" },
        { "speaker": "Nombre de quien habla", "text": "Frase corta y expresiva..." }
      ]
    }`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["soundEffect", "advice", "comicScript"],
          properties: {
            soundEffect: { type: Type.STRING },
            advice: { type: Type.STRING },
            comicScript: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["speaker", "text"],
                properties: {
                  speaker: { type: Type.STRING },
                  text: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json(parsedData);
  } catch (err: any) {
    console.error("Gemini invocation error in /api/generate-wisdom:", err);
    res.status(500).json({ error: "No se pudo invocar al oráculo de abuelos.", details: err.message });
  }
});

// Endpoint to evaluate an achievement photo and give warm, epic feedback
app.post("/api/evaluate-achievement", async (req, res) => {
  const { image, mimeType, gender, heroName } = req.body;
  
  if (!image) {
    return res.status(400).json({ error: "No se proporcionó ninguna imagen." });
  }

  const hasValidApiKey = process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY";

  if (!hasValidApiKey) {
    // Return a hilarious and inspiring mock response so things work offline
    const fallbacks = [
      {
        title: "¡LA OBRA MAESTRA DEL SIGLO!",
        soundEffect: "¡ALUCINANTE!",
        feedback: `¡Impresionante, mi Súper! He analizado la fotografía de su hazaña de hoy y mis circuitos se han derretido de admiración. Como su fiel Súper Asistente, confirmo que su constancia y vitalidad de Súper ${gender === 'abuela' ? 'Abuela' : 'Abuelo'}, ${heroName || 'Superabuelo 3000'}, superan cualquier récord galáctico. ¡Es usted un ejemplo de oro!`,
        funnyScore: "100/10 en Súper-Vitalidad Atómica"
      },
      {
        title: "¡LA CATEDRAL DE LA CONSTANCIA!",
        soundEffect: "¡ZAS!",
        feedback: `¡Sujétese la boina, mi Súper! He pasado la foto por el escáner cuántico y los niveles de destreza de ${heroName || 'nuestra leyenda'} están por las nubes. ¡Qué pulso, qué orden, qué maestría! Como su Súper Asistente personal, me quito el sombrero ante usted. ¡Su nieto/nieta va a presumir de tener a la mejor leyenda viva de la galaxia!`,
        funnyScore: "1000/10 en Destreza Absoluta"
      },
      {
        title: "¡EL MONUMENTO AL TRABAJO BIEN HECHO!",
        soundEffect: "¡PUM!",
        feedback: `¡Pero bueno, qué barbaridad, mi Súper! Esto demuestra que a su lado, la juventud de hoy en día no tiene nada que hacer. ¡Qué esmero y qué salud de hierro! Como su leal asistente de ${heroName || 'Súper Héroe'}, declaro que esta proeza merece un aplauso cósmico. ¡Su energía es verdaderamente infinita!`,
        funnyScore: "999/10 en Orgullo y Vitalidad"
      }
    ];
    const randomIndex = Math.floor(Math.random() * fallbacks.length);
    return res.json(fallbacks[randomIndex]);
  }

  try {
    const ai = getGeminiClient();
    
    // Clean base64 header
    const cleanBase64 = image.replace(/^data:image\/\w+;base64,/, "");
    const imagePart = {
      inlineData: {
        mimeType: mimeType || "image/jpeg",
        data: cleanBase64,
      },
    };

    const textPart = {
      text: `Analiza esta foto de algo magnífico que ha logrado o hecho nuestro Súper héroe (el abuelo o la abuela, que es el usuario). Puede ser una comida deliciosa, un paseo saludable, haber ordenado su casa, haber tomado sus medicamentos a tiempo, una manualidad, etc.
      Actúa con el rol de un "Súper Asistente" tecnológico, divertido, cariñoso, leal y entusiasmado de cómic retro, cuya única misión en la vida es asistir, elogiar y motivar al abuelo o la abuela (su Súper). Su nombre de superhéroe es "${heroName || 'Superabuelo 3000'}".
      
      Dirígete DIRECTAMENTE al abuelo/abuela (tratándole de usted o de forma sumamente cariñosa y respetuosa como "mi Súper", "mi querido/a Súper ${gender === 'abuela' ? 'Abuela' : 'Abuelo'}", etc.). El elogio y el mensaje debe estar dirigido al abuelo o abuela, NUNCA al nieto o nieta.
      Felicítale efusivamente por lo que muestra la imagen, destacando su vitalidad, su arte, su esfuerzo o su salud de hierro, y explícales por qué es una hazaña magnífica digna de la vitrina de héroes.
      
      Devuelve obligatoriamente un JSON que siga este esquema:
      {
        "title": "Un título entusiasmado de cómic en mayúsculas (ej: ¡LA MAESTRÍA SUPREMA DE NUESTRO SÚPER!, ¡UN MANJAR DE ORO COLECTIVO!)",
        "soundEffect": "Una onomatopeya de impacto de cómic en mayúsculas (ej: ¡ZAS!, ¡BUM!, ¡WOW!, ¡BRUTAL!)",
        "feedback": "Comentario sumamente elogioso, cariñoso e ingenioso del Súper Asistente felicitando efusivamente a su Súper (el abuelo o abuela) por su logro con orgullo de asistente.",
        "funnyScore": "Una puntuación humorística y disparatada con temática de héroe veterano (ej: 10/10 en Vitalidad Radiactiva, 100/10 en Orden Absoluto, 120% en Energía de Acero)"
      }`,
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: { parts: [imagePart, textPart] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["title", "soundEffect", "feedback", "funnyScore"],
          properties: {
            title: { type: Type.STRING },
            soundEffect: { type: Type.STRING },
            feedback: { type: Type.STRING },
            funnyScore: { type: Type.STRING },
          }
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json(parsedData);
  } catch (err: any) {
    console.error("Gemini image analysis error in /api/evaluate-achievement:", err);
    res.status(500).json({ error: "Error al analizar la imagen cósmica.", details: err.message });
  }
});

// Setup Vite & static assets
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Superabuelo 3000 Server] running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
