import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Camera, 
  Upload, 
  Sparkles, 
  RotateCcw, 
  Trophy, 
  Trash2, 
  X, 
  Loader2, 
  Check, 
  ThumbsUp, 
  AlertCircle 
} from 'lucide-react';

interface Achievement {
  id: string;
  date: string;
  image: string; // base64
  title: string;
  soundEffect: string;
  feedback: string;
  funnyScore: string;
}

interface AchievementCameraProps {
  gender: 'abuelo' | 'abuela';
  heroName: string;
  onNotification: (text: string, effect: string) => void;
}

const FUN_LOADING_PHRASES = [
  "Buscando la lupa mística de leer el periódico...",
  "Invocando el poder secreto de la croqueta cósmica...",
  "Soplando la pantalla para quitarle el polvo de los años 80...",
  "Analizando molecularmente el logro con tecnología de tubo...",
  "Consultando con el gato de la suerte de la repisa...",
  "Preparando un refrán legendario para la ocasión...",
  "Sacudiendo el delantal para aplaudirte mejor..."
];

export default function AchievementCamera({ gender, heroName, onNotification }: AchievementCameraProps) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingPhrase, setLoadingPhrase] = useState(FUN_LOADING_PHRASES[0]);
  const [evaluation, setEvaluation] = useState<{
    title: string;
    soundEffect: string;
    feedback: string;
    funnyScore: string;
  } | null>(null);

  // History/Gallery of Achievements
  const [history, setHistory] = useState<Achievement[]>(() => {
    const saved = localStorage.getItem('superabuelo_achievements_history');
    return saved ? JSON.parse(saved) : [];
  });

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Cycle loading phrases
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLoading) {
      let idx = 0;
      interval = setInterval(() => {
        idx = (idx + 1) % FUN_LOADING_PHRASES.length;
        setLoadingPhrase(FUN_LOADING_PHRASES[idx]);
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  // Persist history
  useEffect(() => {
    localStorage.setItem('superabuelo_achievements_history', JSON.stringify(history));
  }, [history]);

  // Handle webcam stream start
  const startCamera = async () => {
    try {
      setSelectedImage(null);
      setEvaluation(null);
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      setCameraStream(stream);
      setIsCameraActive(true);
      onNotification("Sintonizando la cámara retro. ¡Pon tu hazaña delante!", "¡SÚPER FOTO! 📸");
    } catch (err) {
      console.error("Camera error:", err);
      onNotification("No se pudo activar la cámara. Usa la opción de subir archivo o comprueba los permisos.", "¡VAYA! ⚠️");
    }
  };

  // Automatically attach the webcam stream to the video element when both are ready
  useEffect(() => {
    if (isCameraActive && cameraStream && videoRef.current) {
      videoRef.current.srcObject = cameraStream;
    }
  }, [isCameraActive, cameraStream]);

  // Stop webcam
  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    setIsCameraActive(false);
  };

  // Snapshot from video stream
  const captureSnapshot = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      
      if (ctx) {
        // Set canvas to video size
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
        
        // Draw video frame
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        // Get base64 jpeg
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        setSelectedImage(dataUrl);
        stopCamera();
        onNotification("¡Capturada tu hazaña cósmica con éxito! Listo para evaluar.", "¡CLICK! 📸");
      }
    }
  };

  // File Upload Handlers
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      setSelectedImage(reader.result as string);
      setEvaluation(null);
      stopCamera();
      onNotification(`Foto "${file.name}" cargada de lujo. Listo para evaluar.`, "¡CARGADA! 📁");
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  // Call API for Evaluation
  const submitToAsistente = async () => {
    if (!selectedImage) return;
    setIsLoading(true);
    setEvaluation(null);
    onNotification("Enviando foto al laboratorio del Súper Asistente...", "¡RUM-RUM! ⚙️");

    try {
      const response = await fetch('/api/evaluate-achievement', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          image: selectedImage,
          mimeType: 'image/jpeg',
          gender,
          heroName
        })
      });

      if (!response.ok) {
        throw new Error("Error en la sintonía del visor del Súper Asistente.");
      }

      const data = await response.json();
      setEvaluation(data);

      // Trigger dialogue bubble inside the header
      onNotification(data.feedback, data.soundEffect || "¡GENIAL!");

      // Add to achievements gallery list
      const newAchievement: Achievement = {
        id: Date.now().toString(),
        date: new Date().toLocaleDateString('es-ES', { 
          day: 'numeric', 
          month: 'short', 
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        }),
        image: selectedImage,
        title: data.title,
        soundEffect: data.soundEffect,
        feedback: data.feedback,
        funnyScore: data.funnyScore
      };

      setHistory(prev => [newAchievement, ...prev]);

    } catch (err) {
      console.error(err);
      onNotification("La máquina de analizar fotos tuvo un percance. ¡Pero yo sé que lo has hecho de cine!", "¡CHOFF! ⚠️");
    } finally {
      setIsLoading(false);
    }
  };

  // Reset current selection
  const handleReset = () => {
    setSelectedImage(null);
    setEvaluation(null);
    stopCamera();
    onNotification("Lienzo despejado. ¿Qué otra hazaña tienes para mí?", "¡REINICIO! 🔄");
  };

  // Remove a historical item
  const deleteFromHistory = (id: string, name: string) => {
    setHistory(prev => prev.filter(item => item.id !== id));
    onNotification(`Hazaña "${name}" retirada de la vitrina.`, "¡BORRADO! 🧹");
  };

  return (
    <div id="achievement-camera-panel" className="bg-cyan-50 border-8 border-black shadow-[10px_10px_0px_rgba(0,0,0,1)] rounded-3xl p-6 relative overflow-hidden text-black mt-8">
      {/* Halftone / Comic Accents */}
      <div className="absolute top-4 right-4 bg-[#FF4500] text-white font-comic-display text-xs px-3 py-1 border-3 border-black rotate-[6deg] uppercase z-10 shadow-[2px_2px_0px_rgba(0,0,0,1)]">
        ¡NUEVO APARTADO!
      </div>

      {/* Decorative Title Badge */}
      <div className="bg-purple-600 border-4 border-black p-4 inline-block rotate-[-1deg] shadow-[4px_4px_0px_rgba(0,0,0,1)] mb-6">
        <h2 className="font-comic-display text-lg sm:text-2xl uppercase tracking-wider text-white flex items-center gap-2">
          🏆 Súper Cámara de Hazañas y Elogios
        </h2>
        <p className="font-sans text-[11px] text-yellow-300 font-black tracking-widest uppercase mt-1">
          ¡Hazle una foto a lo que has hecho para que tu Súper Asistente lo valore!
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: Input camera view or preview (Lg: 7/12) */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          
          {/* Main Visual box */}
          <div className="bg-white border-4 border-black rounded-2xl p-4 shadow-[4px_4px_0px_rgba(0,0,0,1)] relative min-h-[300px] flex flex-col items-center justify-center">
            
            <AnimatePresence mode="wait">
              {/* 1. Video stream active */}
              {isCameraActive && (
                <motion.div 
                  key="webcam-view"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="w-full relative flex flex-col items-center"
                >
                  <div className="relative border-4 border-black rounded-xl overflow-hidden aspect-video w-full max-w-lg bg-black">
                    <video 
                      ref={videoRef} 
                      autoPlay 
                      playsInline 
                      className="w-full h-full object-cover"
                    />
                    
                    {/* Viewfinder crosshairs overlay */}
                    <div className="absolute inset-0 border border-white/25 pointer-events-none flex items-center justify-center">
                      <div className="w-12 h-12 border-2 border-dashed border-yellow-400 rounded-full animate-spin"></div>
                    </div>
                  </div>

                  <div className="flex gap-3 mt-4">
                    <button
                      type="button"
                      onClick={captureSnapshot}
                      className="font-comic-display text-xs sm:text-sm font-black uppercase border-3 border-black bg-red-500 hover:bg-red-400 text-white py-2 px-6 rounded-xl cursor-pointer transition-all shadow-[2px_2px_0px_rgba(0,0,0,1)] active:translate-y-0.5"
                    >
                      📸 ¡Disparar Foto!
                    </button>
                    <button
                      type="button"
                      onClick={stopCamera}
                      className="font-comic-display text-xs sm:text-sm font-black uppercase border-3 border-black bg-zinc-500 hover:bg-zinc-400 text-white py-2 px-4 rounded-xl cursor-pointer transition-all shadow-[2px_2px_0px_rgba(0,0,0,1)] active:translate-y-0.5"
                    >
                      Cancelar
                    </button>
                  </div>
                </motion.div>
              )}

              {/* 2. Image Preview of Captured or uploaded photo */}
              {!isCameraActive && selectedImage && (
                <motion.div 
                  key="image-preview"
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="w-full flex flex-col items-center"
                >
                  <div className="relative border-4 border-black rounded-xl overflow-hidden w-full max-w-sm aspect-square bg-zinc-100 flex items-center justify-center shadow-[2px_2px_0px_rgba(0,0,0,0.15)]">
                    <img 
                      src={selectedImage} 
                      alt="Tu hazaña" 
                      className="max-h-full max-w-full object-contain"
                      referrerPolicy="no-referrer"
                    />
                    
                    {/* Visual Stamp Ribbon */}
                    <div className="absolute bottom-2 right-2 bg-yellow-400 text-black border-2 border-black font-comic-display text-[9px] font-black uppercase px-2 py-0.5 rounded shadow-[1px_1px_0px_rgba(0,0,0,1)] rotate-[-2deg]">
                      🛡️ Tu Hazaña
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2.5 mt-4 justify-center">
                    {!isLoading && (
                      <button
                        type="button"
                        onClick={submitToAsistente}
                        className="font-comic-display text-xs sm:text-sm font-black uppercase border-3 border-black bg-emerald-500 hover:bg-emerald-400 text-white py-2.5 px-6 rounded-xl cursor-pointer transition-all shadow-[3px_3px_0px_rgba(0,0,0,1)] active:translate-y-0.5"
                      >
                        💬 ¡Preguntar al Súper asistente!
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleReset}
                      disabled={isLoading}
                      className="font-comic-display text-xs sm:text-sm font-black uppercase border-3 border-black bg-yellow-400 hover:bg-yellow-300 text-black py-2.5 px-4 rounded-xl cursor-pointer transition-all shadow-[2px_2px_0px_rgba(0,0,0,1)] active:translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      🔄 Repetir Foto
                    </button>
                  </div>
                </motion.div>
              )}

              {/* 3. Empty selector view (No camera or image loaded) */}
              {!isCameraActive && !selectedImage && (
                <motion.div 
                  key="empty-view"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  className={`w-full h-full flex flex-col items-center justify-center p-6 border-4 border-dashed rounded-xl transition-colors cursor-default ${
                    dragActive ? 'border-purple-500 bg-purple-50' : 'border-zinc-400 hover:bg-zinc-50'
                  }`}
                >
                  <Trophy size={48} className="text-purple-600 mb-3 animate-bounce" />
                  
                  <h4 className="font-comic-display text-sm uppercase text-black text-center mb-1">
                    ¿Qué gran cosa has hecho hoy?
                  </h4>
                  <p className="font-sans text-[11px] text-zinc-550 text-center max-w-sm mb-4 leading-normal">
                    ¿Has ordenado tu cuarto? ¿Tomado tu pastilla? ¿Caminado un rato? ¿Hecho un rico plato? ¡Sácale foto o súbela aquí para recibir tus merecidos elogios!
                  </p>

                  <div className="flex flex-col sm:flex-row gap-3 w-full justify-center max-w-md">
                    <button
                      type="button"
                      onClick={startCamera}
                      className="flex-1 py-3 px-4 font-comic-display text-xs sm:text-sm font-black uppercase border-3 border-black bg-purple-600 hover:bg-purple-500 text-white rounded-xl cursor-pointer transition-all flex items-center justify-center gap-1.5 shadow-[2.5px_2.5px_0px_rgba(0,0,0,1)] active:translate-y-0.5"
                    >
                      <Camera size={16} />
                      Usar Súper Cámara
                    </button>

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex-1 py-3 px-4 font-comic-display text-xs sm:text-sm font-black uppercase border-3 border-black bg-amber-400 hover:bg-amber-300 text-black rounded-xl cursor-pointer transition-all flex items-center justify-center gap-1.5 shadow-[2.5px_2.5px_0px_rgba(0,0,0,1)] active:translate-y-0.5"
                    >
                      <Upload size={16} />
                      Subir Foto/Archivo
                    </button>
                  </div>

                  <input 
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment" // direct camera access on mobile
                    className="hidden"
                    onChange={handleFileChange}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Hidden canvas for snapshot captures */}
            <canvas ref={canvasRef} className="hidden" />

            {/* Loading Cover over preview during API review */}
            {isLoading && (
              <div className="absolute inset-0 bg-white/95 border-4 border-black rounded-xl flex flex-col items-center justify-center p-6 text-center z-10 animate-pulse">
                <Loader2 size={42} className="animate-spin text-purple-600 mb-3" />
                <h4 className="font-comic-display text-base text-black uppercase mb-1">
                  ¡SÚPER ANALIZADOR ACTIVADO!
                </h4>
                <div className="bg-yellow-200 border-2 border-black p-2.5 rounded-lg text-xs font-black uppercase inline-block shadow-[2px_2px_0px_rgba(0,0,0,1)] max-w-xs animate-bounce mt-2">
                  ⏳ "{loadingPhrase}"
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Interactive review bubble feedback from Grandpa (Lg: 5/12) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          
          {/* Main Review Display */}
          <div className="bg-white border-4 border-black p-5 rounded-2xl shadow-[5px_5px_0px_rgba(0,0,0,1)] relative flex flex-col gap-4 min-h-[300px]">
            <span className="absolute -top-3 left-4 bg-yellow-400 text-black text-[9px] font-black uppercase px-2 py-0.5 border-2 border-black rotate-[-1.5deg]">
              📢 EL VERDICTO DEL SÚPER ASISTENTE
            </span>

            {evaluation ? (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col gap-3.5 h-full"
              >
                {/* Comic sound stamp badge */}
                <div className="self-start bg-red-600 text-yellow-300 font-comic-display text-2xl px-4 py-1.5 border-3 border-black rotate-[-4deg] uppercase tracking-wider shadow-[3.5px_3.5px_0px_rgba(0,0,0,1)]">
                  {evaluation.soundEffect || "¡PAM!"}
                </div>

                <div className="mt-1">
                  <h3 className="font-comic-display text-base sm:text-lg text-purple-950 uppercase border-b-2 border-black pb-1 mb-2 font-black leading-tight">
                    ★ {evaluation.title} ★
                  </h3>
                  
                  {/* Speaking Bubble Box */}
                  <div className="bg-yellow-50 border-3 border-black p-4 rounded-xl relative shadow-[3px_3px_0px_rgba(0,0,0,1)] italic text-sm font-medium leading-relaxed">
                    "{evaluation.feedback}"
                  </div>
                </div>

                {/* Score badge at the bottom */}
                <div className="mt-auto bg-cyan-100 border-3 border-black p-3 rounded-xl flex items-center justify-between gap-2 shadow-[2.5px_2.5px_0px_rgba(0,0,0,1)]">
                  <span className="text-[10px] font-black uppercase text-zinc-650 font-sans">
                    PUNTUACIÓN DE HOY:
                  </span>
                  <span className="bg-purple-600 text-white font-comic-display text-xs px-2.5 py-1 border-2 border-black uppercase rotate-[1deg] font-extrabold shadow-[1.5px_1.5px_0px_rgba(0,0,0,1)] truncate max-w-[200px]">
                    ⭐ {evaluation.funnyScore}
                  </span>
                </div>
              </motion.div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-zinc-400">
                <ThumbsUp size={36} className="text-zinc-300 mb-2 animate-pulse" />
                <p className="font-comic-display text-xs uppercase font-black text-zinc-500">
                  Esperando tu hazaña...
                </p>
                <p className="font-sans text-[10px] text-zinc-500 mt-1 max-w-xs leading-normal">
                  Saca o sube una foto de algo magnífico que hayas hecho hoy (un plato, ejercicio, lectura, tomar tus pastillas, orden) y pídele opinión a tu Súper Asistente para llenarte de motivación.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* HISTORICAL VITRINA / TROPHY WALL OF PREVIOUS ACHIEVEMENTS */}
      {history.length > 0 && (
        <div className="border-t-4 border-dashed border-black mt-8 pt-6">
          <h3 className="font-comic-display text-sm sm:text-base text-purple-950 uppercase mb-4 flex items-center gap-1.5">
            🖼️ Vitrina de Hazañas Evaluadas ({history.length})
          </h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {history.map((item) => (
              <motion.div 
                key={item.id}
                layout
                className="bg-white border-4 border-black rounded-xl p-3 shadow-[3px_3px_0px_rgba(0,0,0,1)] flex flex-col justify-between gap-3 relative hover:-translate-y-0.5 transition-transform"
              >
                <div className="flex gap-3">
                  {/* Little Preview */}
                  <div className="w-16 h-16 border-2 border-black rounded-lg overflow-hidden shrink-0 bg-zinc-100 flex items-center justify-center">
                    <img 
                      src={item.image} 
                      alt={item.title} 
                      className="max-h-full max-w-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  {/* Text details */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="font-sans text-[8px] font-black text-zinc-400 uppercase">
                        📅 {item.date}
                      </span>
                      <button
                        type="button"
                        onClick={() => deleteFromHistory(item.id, item.title)}
                        className="text-zinc-400 hover:text-red-500 transition-colors p-0.5 cursor-pointer"
                        title="Borrar de la vitrina"
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>
                    
                    <h4 className="font-comic-display text-[11px] font-black text-purple-900 truncate uppercase mt-0.5">
                      {item.title}
                    </h4>

                    {/* Fun score stamp */}
                    <span className="inline-block bg-yellow-200 text-black border border-black font-sans text-[8px] font-black px-1.5 py-0.2 rounded mt-1 truncate max-w-full">
                      ⭐ {item.funnyScore}
                    </span>
                  </div>
                </div>

                <div className="bg-zinc-50 border border-zinc-300 p-2 rounded text-[11px] leading-relaxed text-zinc-700 font-medium">
                  "{item.feedback.length > 110 ? item.feedback.substring(0, 110) + '...' : item.feedback}"
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
