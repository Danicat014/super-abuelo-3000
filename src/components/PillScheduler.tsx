import React, { useState, useEffect, useRef } from 'react';
import { Calendar, Plus, Trash2, Check, RefreshCw, Heart, Sparkles, Shield, Clock, Pill, Pencil, Bell, BellOff, Volume2 } from 'lucide-react';
import { PillReminder } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface PillSchedulerProps {
  gender: 'abuelo' | 'abuela';
  onNotification: (text: string, effect: string) => void;
}

const PILL_COLORS = [
  { name: 'Rojo Energía', class: 'bg-red-400' },
  { name: 'Azul Calma', class: 'bg-sky-400' },
  { name: 'Amarillo Chute', class: 'bg-amber-400' },
  { name: 'Verde Salud', class: 'bg-emerald-400' },
  { name: 'Morado Vital', class: 'bg-purple-400' }
];

const DAYS_OF_WEEK = [
  { key: 'Lunes', label: 'Lun', prefix: 'L' },
  { key: 'Martes', label: 'Mar', prefix: 'M' },
  { key: 'Miércoles', label: 'Mié', prefix: 'X' },
  { key: 'Jueves', label: 'Jue', prefix: 'J' },
  { key: 'Viernes', label: 'Vie', prefix: 'V' },
  { key: 'Sábado', label: 'Sáb', prefix: 'S' },
  { key: 'Domingo', label: 'Dom', prefix: 'D' }
];

const PRESETS = [
  { name: '⚡ Super Vitaminas', dosage: '1 cápsula masticable', days: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'], notes: '¡Chute vitamínico rejuvenecedor directo al reactor gástrico!', color: 'bg-amber-400' },
  { name: '🫀 Pastilla de la Tensión', dosage: 'Media pastilla blanca', days: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'], notes: 'Mantiene la presión de combate en niveles seguros y estables.', color: 'bg-red-400' },
  { name: '🦴 Protector de Bisagras (Calcio)', dosage: '1 pastilla gigante', days: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'], notes: 'Para bailar jotas y caminar al supermercado a velocidad supersónica.', color: 'bg-emerald-400' },
  { name: '☕ Infusión de Amor Místico', dosage: '1 taza calentita', days: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'], notes: 'Sana el reuma, asienta el alma y alegra el corazón del superhéroe.', color: 'bg-purple-400' }
];

const playAlarmSound = () => {
  if (typeof window === 'undefined') return { stop: () => {} };
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return { stop: () => {} };
    const ctx = new AudioContextClass();
    
    let isPlaying = true;
    const interval = setInterval(() => {
      if (!isPlaying) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.15, ctx.currentTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    }, 500);

    return {
      stop: () => {
        isPlaying = false;
        clearInterval(interval);
        ctx.close();
      }
    };
  } catch (err) {
    console.error("Web Audio not supported or failed to start", err);
    return { stop: () => {} };
  }
};

const COMMON_RESIDENCES = [
  { name: 'Madrid, España 🇪🇸', tz: 'Europe/Madrid' },
  { name: 'Barcelona, España 🇪🇸', tz: 'Europe/Madrid' },
  { name: 'Las Palmas, Canarias 🇪🇸', tz: 'Atlantic/Canary' },
  { name: 'Buenos Aires, Argentina 🇦🇷', tz: 'America/Argentina/Buenos_Aires' },
  { name: 'Ciudad de México, México 🇲🇽', tz: 'America/Mexico_City' },
  { name: 'Bogotá, Colombia 🇨🇴', tz: 'America/Bogota' },
  { name: 'Santiago, Chile 🇨🇱', tz: 'America/Santiago' },
  { name: 'Lima, Perú 🇵🇪', tz: 'America/Lima' },
  { name: 'Caracas, Venezuela 🇻🇪', tz: 'America/Caracas' },
  { name: 'Montevideo, Uruguay 🇺🇾', tz: 'America/Montevideo' },
  { name: 'Quito, Ecuador 🇪🇨', tz: 'America/Quito' },
  { name: 'San José, Costa Rica 🇨🇷', tz: 'America/Costa_Rica' },
  { name: 'San Juan, Puerto Rico 🇵🇷', tz: 'America/Puerto_Rico' },
  { name: 'Miami, Estados Unidos 🇺🇸', tz: 'America/New_York' }
];

const COMMON_TIMEZONES = [
  { value: 'Europe/Madrid', label: 'España Peninsular (CET/CEST)' },
  { value: 'Atlantic/Canary', label: 'Canarias / Portugal (WET/WEST)' },
  { value: 'America/Argentina/Buenos_Aires', label: 'Argentina / Uruguay (GMT-3)' },
  { value: 'America/Santiago', label: 'Chile (GMT-4/GMT-3)' },
  { value: 'America/Mexico_City', label: 'México/Central (GMT-6)' },
  { value: 'America/Mazatlan', label: 'México/Pacífico (GMT-7)' },
  { value: 'America/Tijuana', label: 'México/Noroeste (GMT-8)' },
  { value: 'America/Bogota', label: 'Colombia / Ecuador (GMT-5)' },
  { value: 'America/Lima', label: 'Perú (GMT-5)' },
  { value: 'America/Caracas', label: 'Venezuela (GMT-4)' },
  { value: 'America/La_Paz', label: 'Bolivia (GMT-4)' },
  { value: 'America/Asuncion', label: 'Paraguay (GMT-4/GMT-3)' },
  { value: 'America/Panama', label: 'Panamá (GMT-5)' },
  { value: 'America/Costa_Rica', label: 'Costa Rica (GMT-6)' },
  { value: 'America/Guatemala', label: 'Guatemala (GMT-6)' },
  { value: 'America/El_Salvador', label: 'El Salvador (GMT-6)' },
  { value: 'America/New_York', label: 'EE.UU./Este (EST/EDT)' },
  { value: 'America/Los_Angeles', label: 'EE.UU./Pacífico (PST/PDT)' },
  { value: 'UTC', label: 'Tiempo Universal Coordinado (UTC)' }
];

const getLocalTimeInTimeZone = (tz: string) => {
  try {
    const now = new Date();
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
      hour12: false
    });
    const parts = formatter.formatToParts(now);
    const partVal = (type: string) => parts.find(p => p.type === type)?.value || '';
    
    const year = parseInt(partVal('year'), 10);
    const month = parseInt(partVal('month'), 10) - 1;
    const day = parseInt(partVal('day'), 10);
    const hour = parseInt(partVal('hour'), 10);
    const minute = parseInt(partVal('minute'), 10);
    const second = parseInt(partVal('second'), 10);
    
    if (!isNaN(year) && !isNaN(month) && !isNaN(day) && !isNaN(hour) && !isNaN(minute)) {
      return new Date(year, month, day, hour, minute, second);
    }
  } catch (e) {
    console.error("Format timezone failed, fallback", e);
  }
  return new Date();
};

export default function PillScheduler({ gender, onNotification }: PillSchedulerProps) {
  // Load pills from LocalStorage or fallback to empty array (totalmente desde cero)
  const [pills, setPills] = useState<PillReminder[]>(() => {
    const saved = localStorage.getItem('superabuelo_pills_v3');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Error parsing pills from localStorage', e);
      }
    }
    return []; // Completely empty on first start
  });

  const browserTimezone = typeof window !== 'undefined' ? (Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Madrid') : 'Europe/Madrid';

  const [userTimezone, setUserTimezone] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('superabuelo_user_timezone') || browserTimezone;
    }
    return 'Europe/Madrid';
  });

  const [userResidence, setUserResidence] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('superabuelo_user_residence');
      if (saved) return saved;
      const match = COMMON_RESIDENCES.find(r => r.tz === browserTimezone);
      return match ? match.name : 'Madrid, España 🇪🇸';
    }
    return 'Madrid, España 🇪🇸';
  });

  // Sync state variables with localStorage
  useEffect(() => {
    localStorage.setItem('superabuelo_user_timezone', userTimezone);
  }, [userTimezone]);

  useEffect(() => {
    localStorage.setItem('superabuelo_user_residence', userResidence);
  }, [userResidence]);

  // Retro Alarm states
  const [currentTime, setCurrentTime] = useState(() => getLocalTimeInTimeZone(userTimezone));
  const [activeAlarmPill, setActiveAlarmPill] = useState<PillReminder | null>(null);

  // Persist triggered alarms of today and snoozes to avoid repeats on refresh
  const [alreadyTriggeredToday, setAlreadyTriggeredToday] = useState<Record<string, string>>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('superabuelo_triggered_today');
      try {
        return saved ? JSON.parse(saved) : {};
      } catch (e) {
        console.error('Error parsing superabuelo_triggered_today', e);
      }
    }
    return {};
  });

  const [snoozedUntil, setSnoozedUntil] = useState<Record<string, number>>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('superabuelo_snoozed_until');
      try {
        return saved ? JSON.parse(saved) : {};
      } catch (e) {
        console.error('Error parsing superabuelo_snoozed_until', e);
      }
    }
    return {};
  });

  const soundRef = useRef<{ stop: () => void } | null>(null);

  // Sync state variables with localStorage
  useEffect(() => {
    localStorage.setItem('superabuelo_triggered_today', JSON.stringify(alreadyTriggeredToday));
  }, [alreadyTriggeredToday]);

  useEffect(() => {
    localStorage.setItem('superabuelo_snoozed_until', JSON.stringify(snoozedUntil));
  }, [snoozedUntil]);

  // Background Clock Sync to selected timezone!
  useEffect(() => {
    const updateTime = () => {
      setCurrentTime(getLocalTimeInTimeZone(userTimezone));
    };
    updateTime();
    const timer = setInterval(updateTime, 5000);
    return () => clearInterval(timer);
  }, [userTimezone]);

  // Alarm sound handler
  useEffect(() => {
    if (activeAlarmPill) {
      if (!soundRef.current) {
        soundRef.current = playAlarmSound();
      }
    } else {
      if (soundRef.current) {
        soundRef.current.stop();
        soundRef.current = null;
      }
    }
    return () => {
      if (soundRef.current) {
        soundRef.current.stop();
        soundRef.current = null;
      }
    };
  }, [activeAlarmPill]);

  // Auto-reset when a new calendar day arrives
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const now = currentTime;
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const dateStr = `${year}-${month}-${day}`;

    const lastDate = localStorage.getItem('superabuelo_last_date');
    if (lastDate && lastDate !== dateStr) {
      // New day detected: Reset taken statuses for all pills!
      setPills(prev => prev.map(p => ({ ...p, takenToday: false })));
      setAlreadyTriggeredToday({});
      setSnoozedUntil({});
      onNotification('¡Ha amanecido un nuevo día! Las dosis han sido reiniciadas a pendiente.', '☀️ ¡BUENOS DÍAS!');
    }
    localStorage.setItem('superabuelo_last_date', dateStr);
  }, [currentTime]);

  // Alarms trigger evaluation loop
  useEffect(() => {
    const now = currentTime;
    const hrs = String(now.getHours()).padStart(2, '0');
    const mins = String(now.getMinutes()).padStart(2, '0');
    const timeStr = `${hrs}:${mins}`;
    
    // Get exact local YYYY-MM-DD date string
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const dateStr = `${year}-${month}-${day}`;
    
    const spanishDays = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    const todayDayName = spanishDays[now.getDay()];

    pills.forEach(pill => {
      // 1. If taken, ignore alarm
      if (pill.takenToday) return;

      // 2. Check if scheduled for today
      const hasDaysList = pill.days && pill.days.length > 0;
      const isScheduled = hasDaysList 
        ? pill.days!.includes(todayDayName)
        : (pill.frequency.toLowerCase().includes('todos los días') || 
           pill.frequency.toLowerCase().includes(todayDayName.toLowerCase()) ||
           pill.frequency.toLowerCase().includes('ocasional'));

      if (!isScheduled) return;

      // 3. Time comparison (has alarm time passed or met yet?)
      const [p_hrs, p_mins] = pill.time.split(':').map(Number);
      const isPastOrPresent = (now.getHours() > p_hrs) || (now.getHours() === p_hrs && now.getMinutes() >= p_mins);

      // 4. Checking if alarm already processed today
      const alreadyTriggeredTodayForDate = alreadyTriggeredToday[pill.id] === dateStr;

      // 5. Check if under active snooze
      const isSnoozed = snoozedUntil[pill.id] && now.getTime() < snoozedUntil[pill.id];
      const isSnoozeExpired = snoozedUntil[pill.id] && now.getTime() >= snoozedUntil[pill.id];

      // Evaluation
      if ((isPastOrPresent && !alreadyTriggeredTodayForDate && !isSnoozed) || isSnoozeExpired) {
        if (!activeAlarmPill) {
          setActiveAlarmPill(pill);
          setAlreadyTriggeredToday(prev => ({ ...prev, [pill.id]: dateStr }));
          
          if (snoozedUntil[pill.id]) {
            setSnoozedUntil(prev => {
              const copy = { ...prev };
              delete copy[pill.id];
              return copy;
            });
          }

          if ('Notification' in window && Notification.permission === 'granted') {
            try {
              new Notification(`🚨 ¡Hora de la pastilla: ${pill.name}!`, {
                body: `Abuelo(a), ¡te toca tomar la dosis de "${pill.dosage}"! Haz clic para desmarcarla.`,
                requireInteraction: true
              });
            } catch (e) {
              console.error(e);
            }
          }
        }
      }
    });
  }, [currentTime, pills, alreadyTriggeredToday, snoozedUntil, activeAlarmPill]);

  const triggerTestAlarm = (pill: PillReminder) => {
    setActiveAlarmPill({
      ...pill,
      name: `🚨 PROBANDO ALARMA: ${pill.name}`,
      notes: '¡Esta es una simulación interactiva! Suena exactamente igual e imita el aviso ruidoso de tu móvil para que nunca olvides tu dosis.'
    });

    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(`🚨 SIMULACIÓN DE ALARMA: ${pill.name}!`, {
          body: `Probando visor de alarmas y sonido de alta frecuencia para tu dispositivo.`,
          requireInteraction: true
        });
      } catch (e) {
        console.error(e);
      }
    }
  };

  // State for new pill form
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingPillId, setEditingPillId] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [newDosage, setNewDosage] = useState('');
  const [newTime, setNewTime] = useState('09:00');
  const [selectedDays, setSelectedDays] = useState<string[]>(['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']);
  const [newNotes, setNewNotes] = useState('');
  const [newColor, setNewColor] = useState('bg-red-400');

  // Sync with localStorage
  useEffect(() => {
    localStorage.setItem('superabuelo_pills_v3', JSON.stringify(pills));
  }, [pills]);

  // Handle Marking Taken / Pending
  const togglePillTaken = (id: string) => {
    const pill = pills.find(p => p.id === id);
    if (!pill) return;

    const nextTaken = !pill.takenToday;

    // Trigger notification cleanly OUTSIDE state updates
    if (nextTaken) {
      const soundeffects = ['¡GLU-GLU!', '¡CHLUCK!', '¡ZAP-SALUD!', '¡BOOM-VITAMINA!', '¡PUM!'];
      const chosenSound = soundeffects[Math.floor(Math.random() * soundeffects.length)];
      const pillReactions = [
        `¡Medicina dentro! El reactor gástrico del ${gender} se ha cargado de estabilidad.`,
        `¡Chute completado! Mis defensas orgánicas aumentan un 200%.`,
        `¡Sabor radiológico! Directo a las articulaciones para curar el reuma cósmico.`,
        `¡Ración ingerida! Nada puede pararme en mi patrulla matutina.`
      ];
      const chosenText = pillReactions[Math.floor(Math.random() * pillReactions.length)];
      onNotification(chosenText, chosenSound);
    } else {
      onNotification(`¡Ojo! Desmarcada la píldora. ¡Mantengamos el rigor médico!`, '¡UUPSS!');
    }

    // Update state cleanly
    setPills(prev => prev.map(p => {
      if (p.id === id) {
        return { ...p, takenToday: nextTaken };
      }
      return p;
    }));
  };

  // Add or Edit custom pill reminder
  const handleAddPill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newDosage.trim()) return;

    // Build frequency string based on selected days
    let freqString = '';
    if (selectedDays.length === 7) {
      freqString = 'Lunes, Martes, Miércoles, Jueves, Viernes, Sábado, Domingo';
    } else if (selectedDays.length === 0) {
      freqString = 'Ocasional';
    } else {
      // Sort them according to DAYS_OF_WEEK order
      const sortedDays = [...selectedDays].sort((a, b) => {
        const idxA = DAYS_OF_WEEK.findIndex(d => d.key === a);
        const idxB = DAYS_OF_WEEK.findIndex(d => d.key === b);
        return idxA - idxB;
      });
      freqString = sortedDays.join(', ');
    }

    if (editingPillId) {
      // Edit Mode
      setPills(prev => prev.map(p => {
        if (p.id === editingPillId) {
          return {
            ...p,
            name: newName,
            dosage: newDosage,
            time: newTime,
            frequency: freqString,
            days: selectedDays,
            notes: newNotes.trim() || undefined,
            color: newColor
          };
        }
        return p;
      }));
      onNotification(`¡Píldora "${newName}" modificada con éxito!`, '¡GUARDADO! 📝');
    } else {
      // Create Mode
      const newPill: PillReminder = {
        id: 'pill-' + Date.now(),
        name: newName,
        dosage: newDosage,
        time: newTime,
        frequency: freqString,
        days: selectedDays,
        takenToday: false,
        notes: newNotes.trim() || undefined,
        color: newColor
      };

      setPills(prev => [...prev, newPill]);
      onNotification(`¡Píldora "${newName}" añadida al pastillero místico!`, '¡PREPARADA! 💊');
    }

    clearForm();
  };

  const clearForm = () => {
    setNewName('');
    setNewDosage('');
    setNewTime('09:00');
    setSelectedDays(['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']);
    setNewNotes('');
    setNewColor('bg-red-400');
    setEditingPillId(null);
    setShowAddForm(false);
  };

  // Start editing mode
  const startEditing = (pill: PillReminder) => {
    setEditingPillId(pill.id);
    setNewName(pill.name);
    setNewDosage(pill.dosage);
    setNewTime(pill.time);
    setSelectedDays(pill.days || []);
    setNewNotes(pill.notes || '');
    setNewColor(pill.color);
    setShowAddForm(true);

    onNotification(`Modificando dosis de "${pill.name}".`, '¡EDICIÓN! ⚙️');

    setTimeout(() => {
      const formElement = document.getElementById('add-pill-form');
      if (formElement) {
        formElement.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };

  // Helper to load presets
  const applyPreset = (preset: typeof PRESETS[0]) => {
    setNewName(preset.name);
    setNewDosage(preset.dosage);
    setNewNotes(preset.notes);
    setNewColor(preset.color);
    if (preset.days) {
      setSelectedDays(preset.days);
    } else {
      setSelectedDays(['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']);
    }
  };

  // Delete pill
  const deletePill = (id: string, name: string) => {
    if (window.confirm(`¿Seguro que deseas eliminar la píldora "${name}"?`)) {
      setPills(prev => prev.filter(p => p.id !== id));
      onNotification(`"${name}" eliminada del pastillero cósmico.`, '¡BORRADA! 🧹');
    }
  };

  // Reset all to pending for a new day
  const resetAllPills = () => {
    if (window.confirm('¿Quieres resetear todo el pastillero a PENDIENTE para un nuevo día?')) {
      setPills(prev => prev.map(p => ({ ...p, takenToday: false })));
      onNotification(`¡Pestaña del pastillero reiniciada! Listos para la nueva jornada.`, '¡NUEVO DÍA! ☀️');
    }
  };

  // Stats calculation
  const totalPills = pills.length;
  const takenCount = pills.filter(p => p.takenToday).length;
  const adherencePercent = totalPills > 0 ? Math.round((takenCount / totalPills) * 100) : 0;

  return (
    <div id="pill-scheduler-panel" className="bg-rose-50 border-8 border-black shadow-[10px_10px_0px_rgba(0,0,0,1)] rounded-3xl p-6 relative overflow-hidden text-black">
      {/* Visual Header / Comic Badge */}
      <div className="absolute top-0 right-0 bg-black text-rose-300 px-3 py-1 font-comic-display text-xs uppercase border-b-4 border-l-4 border-black rotate-[0.5deg] tracking-wide z-10 shadow-[2.5px_2.5px_0px_rgba(244,63,94,1)]">
        💊 EL PASTILLERO MÍSTICO
      </div>

      <div className="text-center md:text-left mb-6">
        <h3 className="font-comic-display text-2xl sm:text-3xl tracking-wide uppercase flex flex-wrap items-center justify-center md:justify-start gap-2.5">
          💊 HORARIO DE PASTILLAS MÍSTICAS 🦸🏼‍♂️⚡
        </h3>
        <p className="text-[11px] sm:text-xs font-black uppercase text-zinc-700 font-sans mt-0.5 max-w-2xl leading-tight">
          ¡Combate los achaques de la galaxia! Planifica e ingiere tus pócimas vitales diarias para mantener el chasis a máxima potencia térmica.
        </p>
      </div>

      {/* Adherence Level Dashboard */}
      <div className="bg-white border-4 border-black rounded-2xl p-4 mb-6 shadow-[4px_4px_0px_rgba(0,0,0,1)] flex flex-col md:flex-row items-center gap-4">
        <div className="w-full md:w-1/3 flex flex-col items-center justify-center text-center">
          <span className="font-comic-display text-xs text-zinc-505 uppercase flex items-center gap-1">
            <Heart size={12} className="text-red-500 fill-red-500 animate-pulse" /> Ratio de Ingesta
          </span>
          <span className="font-comic-display text-4xl font-extrabold text-rose-600 animate-pulse my-1">
            {adherencePercent}%
          </span>
          <span className="text-[10px] font-black uppercase tracking-wider text-zinc-400">
            ({takenCount} de {totalPills} hoy)
          </span>
        </div>

        <div className="w-full md:w-2/3 flex flex-col gap-2">
          <div className="w-full bg-zinc-200 border-3 border-black h-7 rounded-lg overflow-hidden relative shadow-[2px_2px_0px_rgba(0,0,0,1)]">
            <div 
              className="bg-rose-400 border-r-4 border-black h-full transition-all duration-500 animate-pulse"
              style={{ width: `${adherencePercent}%` }}
            />
            {/* Retro overlay lines */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(0,0,0,0.1)_1px,transparent_1px)] bg-[size:10%] pointer-events-none" />
          </div>
          <div className="text-[10px] sm:text-xs font-bold text-zinc-650 uppercase italic text-center md:text-left">
            {totalPills === 0 ? '🚫 Cero píldoras planificadas. ¡Usa el panel derecho para empezar!' : 
             adherencePercent === 100 ? '✅ ¡Abuelo invulnerable! Escudo biológico activado al 100%. ✨' : 
             '⚠️ ¡Recordatorio de la nieta! No te saltes tus dosis para conservar la fuerza cósmica.'}
          </div>
        </div>
      </div>

      {/* Sincronización de alarma móvil y Residencia */}
      <div className="bg-amber-100 border-4 border-black rounded-2xl p-4 sm:p-5 mb-6 shadow-[4px_4px_0px_rgba(0,0,0,1)] flex flex-col gap-4">
        {/* Row 1: Header and Notifications linkage */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 border-b-2 border-dashed border-black/15 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-amber-400 border-3 border-black rounded-xl flex items-center justify-center shadow-[2px_2px_0px_rgba(0,0,0,1)] shrink-0 animate-bounce animate-duration-1000">
              <Bell size={24} className="text-black" />
            </div>
            <div>
              <h4 className="font-comic-display text-sm uppercase font-extrabold tracking-wide text-black">Alarma de Móvil Retro de Salud 📱🚨</h4>
              <p className="text-[11px] font-bold text-zinc-600 leading-tight">Suena fuerte y te alerta en tu huso horario local exacto para que nunca olvides una dosis.</p>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-2 items-center">
            <button
              type="button"
              id="btn-permitir-notificaciones"
              onClick={() => {
                if ('Notification' in window) {
                  Notification.requestPermission().then(permission => {
                    if (permission === 'granted') {
                      onNotification('¡Alarma de móvil activada con éxito! Las alertas de sonido están listas.', '🚨 ACTIVADO');
                    } else {
                      onNotification('Por favor, concede permisos de notificación en tu móvil.', '⚠️ AVISO');
                    }
                  });
                } else {
                  onNotification('Tu móvil o navegador no es compatible con el sistema de alertas.', '❌ ERROR');
                }
              }}
              className="font-comic-display text-[10px] sm:text-xs font-black uppercase bg-black hover:bg-zinc-805 text-yellow-300 py-2.5 px-3.5 rounded-xl border-3 border-black shadow-[2.5px_2.5px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none cursor-pointer transition-transform hover:scale-[1.02]"
            >
              {typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted'
                ? '✓ ALARMAS REGISTRADAS EN MÓVIL'
                : '🔌 ENLAZAR MI MÓVIL (NOTIFICACIONES)'}
            </button>
          </div>
        </div>

        {/* Row 2: Residence Inputs and Controls */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="col-span-1 md:col-span-12">
            <label className="block text-[10px] font-black uppercase tracking-wider text-black">
              📍 ESTABLECER LUGAR DE RESIDENCIA (Para que la alarma suene a tu hora exacta)
            </label>
          </div>

          {/* Preset list selection */}
          <div className="col-span-1 md:col-span-4 flex flex-col">
            <span className="text-[10px] font-black text-zinc-600 uppercase mb-1">Elige un Lugar de Resonancia:</span>
            <select
              id="residence-preset-select"
              value={COMMON_RESIDENCES.some(r => r.tz === userTimezone) ? userTimezone : 'other'}
              onChange={(e) => {
                const val = e.target.value;
                if (val !== 'other') {
                  const found = COMMON_RESIDENCES.find(r => r.tz === val);
                  if (found) {
                    setUserTimezone(val);
                    setUserResidence(found.name);
                    const cleanCity = found.name.split(',')[0];
                    onNotification(`Fijado lugar de residencia a: ${cleanCity}`, '🌍 UBICACIÓN');
                  }
                } else {
                  onNotification('Escribe tu ciudad y selecciona su zona horaria deseada.', '✏️ PERSONALIZADO');
                }
              }}
              className="w-full bg-white border-3 border-black text-xs font-black rounded-xl py-2 px-3 focus:outline-none focus:ring-2 focus:ring-amber-400 placeholder-zinc-400 shadow-[1.5px_1.5px_0px_rgba(0,0,0,1)] cursor-pointer"
            >
              {COMMON_RESIDENCES.map((r, i) => (
                <option key={i} value={r.tz}>{r.name}</option>
              ))}
              <option value="other">✏️ Otro lugar de residencia (Escribir abajo)</option>
            </select>
          </div>

          {/* Custom Text Entry */}
          <div className="col-span-1 md:col-span-4 flex flex-col">
            <span className="text-[10px] font-black text-zinc-650 uppercase mb-1">Nombre de tu Ciudad / Hogar:</span>
            <input
              id="residence-text-input"
              type="text"
              value={userResidence}
              placeholder="Ej. Sevilla, Valencia, Córdoba..."
              onChange={(e) => {
                setUserResidence(e.target.value);
              }}
              className="w-full bg-white border-3 border-black text-xs font-black rounded-xl py-2 px-3 focus:outline-none focus:ring-2 focus:ring-amber-400 placeholder-zinc-400 shadow-[1.5px_1.5px_0px_rgba(0,0,0,1)]"
            />
          </div>

          {/* Custom Timezone selector if selecting other */}
          <div className="col-span-1 md:col-span-4 flex flex-col">
            <span className="text-[10px] font-black text-zinc-650 uppercase mb-1">Huso de Zona Horaria:</span>
            <select
              id="residence-timezone-select"
              value={userTimezone}
              onChange={(e) => {
                const val = e.target.value;
                setUserTimezone(val);
                onNotification(`Cambiado huso horario a: ${val}`, '⏰ HUSO HORARIO');
              }}
              className="w-full bg-white border-3 border-black text-xs font-black rounded-xl py-2 px-3 focus:outline-none focus:ring-2 focus:ring-amber-400 placeholder-zinc-400 shadow-[1.5px_1.5px_0px_rgba(0,0,0,1)] cursor-pointer"
            >
              {COMMON_TIMEZONES.map((tz, i) => (
                <option key={i} value={tz.value}>{tz.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Row 3: Action & Satellite Geolocation */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1 border-t border-dashed border-black/10">
          <button
            id="btn-gps-auto-detect"
            type="button"
            onClick={() => {
              if ('geolocation' in navigator) {
                onNotification('Contactando satélites geo-estacionarios...', '🛰️ DETECTANDO');
                navigator.geolocation.getCurrentPosition(
                  (position) => {
                    const detectedTz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Madrid';
                    setUserTimezone(detectedTz);
                    
                    const match = COMMON_RESIDENCES.find(r => r.tz === detectedTz);
                    const customName = match ? match.name : `Zona Omitida (${detectedTz})`;
                    setUserResidence(customName);
                    onNotification('🌍 ¡Sincronización horaria lograda vía GPS e IP del dispositivo!', '✅ ÉXITO');
                  },
                  (error) => {
                    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Madrid';
                    setUserTimezone(tz);
                    const match = COMMON_RESIDENCES.find(r => r.tz === tz);
                    setUserResidence(match ? match.name : `Tu Navegador (${tz})`);
                    onNotification(`Ubicación aproximada por red cargada de forma segura: ${tz}`, '⚠️ SINCRONIZADO');
                  }
                );
              } else {
                onNotification('Navegador no soporta Geolocalización. Selecciona manualmente.', '❌ ERROR');
              }
            }}
            className="w-full sm:w-auto bg-amber-400 hover:bg-amber-350 text-black border-3 border-black font-comic-display text-[9px] sm:text-[10px] font-black uppercase py-2 px-4 rounded-xl shadow-[2px_2px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer text-center"
          >
            🛰️ SINTONIZAR POR GPS DE MÓVIL
          </button>

          {/* Sync Time displays */}
          <div className="font-comic-display text-[10px] sm:text-xs leading-none bg-white py-2 px-3.5 border-3 border-black rounded-xl shadow-[2px_2px_0px_rgba(0,0,0,1)] text-zinc-800 flex items-center gap-2">
            <span className="hidden sm:inline">📍 {userResidence || 'Hogar'}</span>
            <span className="text-zinc-400 font-extrabold shrink-0">|</span>
            <span>📱 RELOJ INTEGRADO:</span>
            <span className="font-mono bg-zinc-100 text-rose-600 px-2 py-0.5 rounded border border-black/10 font-bold">
              {String(currentTime.getHours()).padStart(2, '0')}:{String(currentTime.getMinutes()).padStart(2, '0')}:{String(currentTime.getSeconds()).padStart(2, '0')}
            </span>
          </div>
        </div>
      </div>

      {/* Main Column Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Side: Pills Reminder list (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-3.5">
          {pills.length === 0 ? (
            <div className="bg-white border-4 border-black p-8 rounded-2xl text-center shadow-[3px_3px_0px_rgba(0,0,0,1)] py-12">
              <span className="text-4xl block mb-2 animate-bounce">💊</span>
              <p className="font-comic-display text-sm tracking-wide">¡Tu pastillero místico está completamente vacío hoy!</p>
              <p className="font-sans text-[11px] text-zinc-650 mt-1 font-bold">
                Usa el botón de la derecha <strong className="text-rose-500">"PLANIFICAR NUEVA PASTILLA"</strong> para crear tu primera dosis.
              </p>
            </div>
          ) : (
            pills.map((p) => (
              <div 
                key={p.id}
                className={`border-4 border-black p-3.5 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-[4px_4px_0px_rgba(0,0,0,1)] transition-all ${
                  p.takenToday 
                    ? 'bg-rose-50 border-rose-450 opacity-80 shadow-[1px_1px_0px_rgba(0,0,0,1)] translate-x-[2px] translate-y-[2px]' 
                    : 'bg-white'
                }`}
              >
                <div className="flex items-start gap-3 flex-grow max-w-full">
                  <div className={`w-11 h-11 rounded-xl border-3 border-black flex items-center justify-center shrink-0 shadow-[2px_2px_0px_rgba(0,0,0,1)] ${p.color} ${p.takenToday ? 'scale-90 opacity-70' : ''}`}>
                    <Pill size={20} className="text-black rotate-45" />
                  </div>

                  <div className="flex-grow select-none overflow-hidden pr-2">
                    <div className="flex flex-wrap items-center gap-1.5 md:gap-2">
                      <h4 className={`font-comic-display text-sm sm:text-base leading-snug truncate ${p.takenToday ? 'line-through text-zinc-400' : 'text-black'}`}>
                        {p.name}
                      </h4>
                      <span className="font-mono text-[9px] font-black uppercase bg-zinc-150 border border-zinc-305 px-2 py-0.5 rounded text-zinc-650 shrink-0">
                        {p.time}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-2 text-[10px] font-black text-zinc-500 font-sans mt-0.5">
                      <span className="bg-rose-100 hover:bg-rose-200 text-rose-800 px-1.5 py-0.5 rounded border border-black/10">
                        Dosis: {p.dosage}
                      </span>
                      <span className="text-zinc-450">• Frecuencia: {p.days && p.days.length > 0 ? p.days.join(', ') : p.frequency}</span>
                    </div>

                    {/* Visual days of the week schedule */}
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {DAYS_OF_WEEK.map((day) => {
                        const isScheduled = p.days 
                          ? p.days.includes(day.key)
                          : (p.frequency.toLowerCase().includes('todos los días') || 
                             p.frequency.toLowerCase().includes(day.label.toLowerCase()) ||
                             p.frequency.toLowerCase().includes(day.key.toLowerCase()));

                        return (
                          <span 
                            key={day.key}
                            title={day.key}
                            className={`w-6 h-6 rounded-full border-2 border-black text-[9px] font-black flex items-center justify-center select-none shadow-[1px_1px_0px_rgba(0,0,0,1)] ${
                              isScheduled 
                                ? `${p.color} text-black font-black` 
                                : 'bg-zinc-100 text-zinc-300 border-zinc-200 shadow-none'
                            }`}
                          >
                            {day.prefix}
                          </span>
                        );
                      })}
                    </div>

                    {p.notes && (
                      <p className={`font-sans text-[10px] sm:text-xs leading-tight mt-1.5 border-l-2 border-dashed border-zinc-200 pl-1.5 italic font-medium ${p.takenToday ? 'text-zinc-400' : 'text-zinc-650'}`}>
                        {p.notes}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  <button
                    id={`btn-toggle-taken-${p.id}`}
                    type="button"
                    onClick={() => togglePillTaken(p.id)}
                    className={`font-comic-display text-[10px] sm:text-xs font-black uppercase border-3 border-black py-1.5 px-3 rounded-xl cursor-pointer transition-all flex items-center gap-1 shadow-[2px_2px_0px_rgba(0,0,0,1)] ${
                      p.takenToday
                        ? 'bg-rose-500 text-white hover:bg-rose-600 active:translate-y-0.5'
                        : 'bg-white hover:bg-zinc-50 text-black active:translate-y-0.5'
                    }`}
                  >
                    <Check size={12} className={p.takenToday ? "stroke-[4px]" : ""} />
                    {p.takenToday ? '¡TOMADA! ✓' : 'PENDIENTE ⏳'}
                  </button>

                  <button
                    id={`btn-test-pill-alarm-${p.id}`}
                    type="button"
                    onClick={() => triggerTestAlarm(p)}
                    title="Probar Alarma en el Móvil"
                    className="p-1 px-1.5 border-3 border-black bg-amber-300 hover:bg-amber-200 text-black rounded-xl cursor-pointer hover:scale-110 active:scale-95 transition-all shadow-[1.5px_1.5px_0px_rgba(0,0,0,1)] flex items-center justify-center gap-1 font-comic-display text-[9px] font-black uppercase shrink-0"
                  >
                    <Volume2 size={11} />
                    PROBAR ALARMA ⏰
                  </button>

                  <button
                    id={`btn-edit-pill-${p.id}`}
                    type="button"
                    onClick={() => startEditing(p)}
                    title="Editar medicación"
                    className="p-1 px-1.5 border-3 border-black bg-white hover:bg-zinc-100 text-zinc-700 rounded-xl cursor-pointer hover:scale-110 active:scale-95 transition-transform shadow-[1.5px_1.5px_0px_rgba(0,0,0,1)] flex items-center justify-center"
                  >
                    <Pencil size={13} />
                  </button>

                  <button
                    id={`btn-delete-pill-${p.id}`}
                    type="button"
                    onClick={() => deletePill(p.id, p.name)}
                    title="Eliminar medicación"
                    className="p-1 px-1.5 border-3 border-black bg-white hover:bg-red-50 text-red-650 rounded-xl cursor-pointer hover:scale-110 active:scale-95 transition-transform shadow-[1.5px_1.5px_0px_rgba(0,0,0,1)] flex items-center justify-center"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Right Side: Actions & Add Pill form (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-3.5">
          {/* Add form toggle */}
          <button
            id="btn-toggle-add-pill-form"
            type="button"
            onClick={() => {
              if (editingPillId) {
                clearForm();
              } else {
                setShowAddForm(!showAddForm);
              }
            }}
            className={`w-full font-comic-display text-xs sm:text-sm uppercase border-4 border-black py-3 px-4 rounded-xl cursor-pointer font-black transition-all flex items-center justify-center gap-2 ${
              showAddForm
                ? 'bg-black text-white shadow-[2px_2px_0px_rgba(0,0,0,0.5)] translate-x-[2px] translate-y-[2px]'
                : 'bg-rose-400 hover:bg-rose-350 text-black shadow-[4px_4px_0px_rgba(0,0,0,1)] active:translate-y-1 active:shadow-none'
            }`}
          >
            {editingPillId ? (
              <>❌ CANCELAR EDICIÓN</>
            ) : (
              <>
                <Plus size={16} />
                {showAddForm ? 'CERRAR FORMULARIO' : 'PLANIFICAR NUEVA PASTILLA'}
              </>
            )}
          </button>

          {/* Form */}
          {showAddForm && (
            <form 
              id="add-pill-form"
              onSubmit={handleAddPill}
              className="bg-white border-4 border-black p-4 rounded-2xl shadow-[4px_4px_0px_rgba(0,0,0,1)] flex flex-col gap-3 font-sans"
            >
              <div className="flex items-center gap-1 border-b border-black pb-1.5 mb-1">
                <span className="text-lg">💊</span>
                <span className="font-comic-display text-xs uppercase font-extrabold tracking-wide text-black">
                  {editingPillId ? 'Editar Dosis' : 'Añadir Dosis'}
                </span>
              </div>

              {/* Presets Grid */}
              <div>
                <label className="block text-[10px] font-black uppercase text-zinc-500 mb-1">Cargar Habituales (Toca una)</label>
                <div className="flex flex-col gap-1 border border-zinc-200 p-1.5 rounded-lg bg-zinc-50 max-h-32 overflow-y-auto">
                  {PRESETS.map((pr) => (
                    <button
                      key={pr.name}
                      type="button"
                      onClick={() => applyPreset(pr)}
                      className="text-[9.5px] text-left font-black hover:bg-zinc-100 border border-black/10 px-1.5 py-1 rounded cursor-pointer flex justify-between items-center bg-white"
                    >
                      <span>{pr.name}</span>
                      <span className="text-[8.5px] font-normal text-zinc-400">Dosis: {pr.dosage.split(' ')[0]}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Pill Name */}
              <div>
                <label className="block text-[10px] font-black uppercase text-zinc-500 mb-0.5">Nombre de la pastilla</label>
                <input
                  id="pill-input-name"
                  type="text"
                  required
                  placeholder="Ej. Protector de estómago, Paracetamol"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full border-2 border-black p-1.5 text-xs bg-yellow-50 focus:outline-none focus:bg-yellow-101 font-bold text-black rounded"
                />
              </div>

              {/* Dosage */}
              <div>
                <label className="block text-[10px] font-black uppercase text-zinc-500 mb-0.5">Dosis exacta</label>
                <input
                  id="pill-input-dosage"
                  type="text"
                  required
                  placeholder="Ej. 1 comprimido, media pastilla, 10 gotas"
                  value={newDosage}
                  onChange={(e) => setNewDosage(e.target.value)}
                  className="w-full border-2 border-black p-1.5 text-xs bg-yellow-50 focus:outline-none focus:bg-yellow-101 font-bold text-black rounded"
                />
              </div>

              {/* Time & Days selector */}
              <div className="flex flex-col gap-2.5">
                <div>
                  <label className="block text-[10px] font-black uppercase text-zinc-500 mb-0.5">Hora de Ingesta</label>
                  <input
                    id="pill-input-time"
                    type="time"
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    className="w-full border-2 border-black p-1.5 text-xs bg-yellow-50 focus:outline-none font-bold text-black rounded cursor-pointer"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-zinc-500 mb-1">Días de la semana</label>
                  <div className="flex gap-1 justify-between">
                    {DAYS_OF_WEEK.map((day) => {
                      const isSelected = selectedDays.includes(day.key);
                      return (
                        <button
                          key={day.key}
                          type="button"
                          onClick={() => {
                            setSelectedDays(prev => 
                              prev.includes(day.key)
                                ? prev.filter(d => d !== day.key)
                                : [...prev, day.key]
                            );
                          }}
                          className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full border-2 border-black font-comic-display text-[10px] sm:text-xs font-black uppercase cursor-pointer flex items-center justify-center transition-all shadow-[1.5px_1.5px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none ${
                            isSelected 
                              ? `${newColor} text-black font-black scale-105` 
                              : 'bg-white hover:bg-zinc-50 text-black'
                          }`}
                          title={day.key}
                        >
                          {day.prefix}
                        </button>
                      );
                    })}
                  </div>
                  
                  {/* Preset helpers for fast selecting */}
                  <div className="flex flex-wrap gap-1 mt-2">
                    <button
                      type="button"
                      onClick={() => setSelectedDays(['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'])}
                      className="text-[9px] font-black uppercase bg-zinc-100 hover:bg-zinc-200 border border-black/20 rounded px-2 py-0.5 cursor-pointer select-none"
                    >
                      Todos los días 🗓️
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedDays(['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'])}
                      className="text-[9px] font-black uppercase bg-zinc-100 hover:bg-zinc-200 border border-black/20 rounded px-2 py-0.5 cursor-pointer select-none"
                    >
                      Lunes a Viernes 💼
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedDays(['Sábado', 'Domingo'])}
                      className="text-[9px] font-black uppercase bg-zinc-100 hover:bg-zinc-200 border border-black/20 rounded px-2 py-0.5 cursor-pointer select-none"
                    >
                      Fines de semana 🎡
                    </button>
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-[10px] font-black uppercase text-zinc-500 mb-0.5">Notas adicionales</label>
                <textarea
                  id="pill-input-notes"
                  placeholder="Ej. Tomar en ayunas, con un gran vaso de agua fresca..."
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  rows={2}
                  className="w-full border-2 border-black p-1.5 text-xs bg-yellow-50 focus:outline-none focus:bg-yellow-101 font-bold text-black rounded resize-none"
                />
              </div>

              {/* Colors */}
              <div>
                <label className="block text-[10px] font-black uppercase text-zinc-500 mb-1">Color del Círculo</label>
                <div className="flex gap-1.5 justify-start">
                  {PILL_COLORS.map((col) => (
                    <button
                      key={col.class}
                      type="button"
                      onClick={() => setNewColor(col.class)}
                      className={`w-5 h-5 rounded-full border border-black cursor-pointer transition-transform ${col.class} ${
                        newColor === col.class ? 'scale-125 ring-2 ring-black' : 'hover:scale-110'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Submit */}
              <button
                id="btn-add-pill-submit"
                type="submit"
                className="w-full bg-black hover:bg-zinc-800 text-white font-comic-display text-xs uppercase font-black py-2.5 px-3 border-2 border-black rounded shadow-[2.5px_2.5px_0px_rgba(0,0,0,0.4)] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
              >
                {editingPillId ? '💾 GUARDAR CAMBIOS' : '💾 GUARDAR REMEDIO MÍSTICO'}
              </button>
            </form>
          )}

          {/* Reset for a new day panel */}
          <div className="bg-white border-4 border-black p-4 rounded-2xl shadow-[4px_4px_0px_rgba(0,0,0,1)] flex flex-col gap-2">
            <span className="font-comic-display text-xs text-black border-b border-zinc-200 pb-1 flex items-center gap-1 uppercase">
              🌅 REINICIAR MAÑANA
            </span>
            <p className="text-[10px] font-semibold text-zinc-500 font-sans leading-tight">
              ¿Ha amanecido de nuevo en tu patrulla? Pulsa el botón para vaciar las tomas y empezar un nuevo ciclo del día.
            </p>
            <button
              id="btn-reset-pills"
              type="button"
              onClick={resetAllPills}
              className="w-full font-comic-display text-xs bg-white hover:bg-rose-50 text-black border-3 border-black py-2 px-3 rounded-lg shadow-[2px_2px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer flex items-center justify-center gap-1 font-black"
            >
              <RefreshCw size={12} />
              RESETEAR A PENDIENTES
            </button>
          </div>
        </div>
      </div>

      {/* RETRO COMIC PHONE ALARM RINGING OVERLAY MODAL */}
      <AnimatePresence>
        {activeAlarmPill && (
          <motion.div 
            className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fadeIn"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div 
              className="w-full max-w-md bg-yellow-300 border-8 border-black rounded-3xl p-6 shadow-[10px_10px_0px_rgba(0,0,0,1)] relative overflow-hidden"
              initial={{ scale: 0.8, rotate: -5 }}
              animate={{ 
                scale: 1, 
                rotate: [0, -2, 2, -2, 2, 0],
                y: [0, -4, 4, -4, 4, 0]
              }}
              transition={{ 
                scale: { type: 'spring', damping: 15 },
                rotate: { repeat: Infinity, duration: 0.4 },
                y: { repeat: Infinity, duration: 0.4 }
              }}
            >
              {/* Retro Sunburst Background */}
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.45)_0%,transparent_75%)] pointer-events-none" />
              
              {/* Battery Indicator / Fun detail */}
              <div className="absolute top-3 right-3 bg-black text-yellow-300 font-comic-display text-[9px] uppercase font-black px-2 py-0.5 rounded border border-black rotate-2 tracking-wide">
                🔋 ALARMA ACTIVA: 100%
              </div>

              <div className="text-center relative z-10 flex flex-col items-center">
                {/* Pulsing Alarm Symbol */}
                <div className="w-16 h-16 bg-rose-500 border-4 border-black rounded-2xl flex items-center justify-center shadow-[4px_4px_0px_rgba(0,0,0,1)] animate-bounce mb-3.5">
                  <span className="text-3xl">⏰</span>
                </div>

                <span className="font-comic-display text-xs bg-black text-rose-300 px-3.5 py-1 rounded-full uppercase font-black border-2 border-black tracking-widest mb-2 inline-block">
                  🔔 ALARMA AUTOMÁTICA DE MEDICACIÓN
                </span>

                <h3 className="font-comic-display text-2xl sm:text-3xl font-extrabold uppercase text-black leading-tight text-center tracking-tight">
                  {activeAlarmPill.name}
                </h3>
                
                <div className="bg-white border-4 border-black rounded-2xl px-4 py-3 mt-4 shadow-[4px_4px_0px_rgba(0,0,0,1)] w-full">
                  <div className="text-xs font-black uppercase text-zinc-500 flex items-center justify-center gap-1">
                    🕒 HORA DE LA ALARMA: <span className="bg-zinc-100 text-black px-1.5 py-0.5 rounded border border-black/15 font-mono font-black">{activeAlarmPill.time}</span>
                  </div>
                  <div className="text-base font-comic-display font-black text-rose-600 uppercase mt-1.5">
                    DOSIS INDICADA: {activeAlarmPill.dosage}
                  </div>
                  {activeAlarmPill.notes && (
                    <p className="text-[10.5px] font-sans font-bold text-zinc-500 border-t border-dashed border-zinc-200 pt-2 mt-2 italic">
                      "{activeAlarmPill.notes}"
                    </p>
                  )}
                </div>

                {/* Characters yelling quote */}
                <div className="bg-black text-white p-3 rounded-xl border-3 border-black text-[11px] font-bold uppercase tracking-tight mt-4 w-full relative">
                  <div className="absolute -top-1.5 left-6 w-3 h-3 bg-black transform rotate-45" />
                  📢 {gender === 'abuelo' ? '¡ABUELO DE HIERRO!' : '¡ABUELA CAMPEONA!'} "¡Ese reactor gástrico necesita combustible! ¡Toma la dosis designada para mantener el superpoder!"
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col gap-2.5 w-full mt-5">
                  <button
                    type="button"
                    id="alarm-btn-take-pill"
                    onClick={() => {
                      const now = new Date();
                      const year = now.getFullYear();
                      const month = String(now.getMonth() + 1).padStart(2, '0');
                      const day = String(now.getDate()).padStart(2, '0');
                      const dateStr = `${year}-${month}-${day}`;

                      setAlreadyTriggeredToday(prev => ({
                        ...prev,
                        [activeAlarmPill.id]: dateStr
                      }));
                      togglePillTaken(activeAlarmPill.id);
                      setActiveAlarmPill(null);
                    }}
                    className="w-full bg-emerald-400 hover:bg-emerald-300 text-black font-comic-display text-sm font-black py-3 px-4 border-4 border-black rounded-xl shadow-[4px_4px_0px_rgba(0,0,0,1)] hover:scale-[1.02] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
                  >
                    🩺 INGERIR RECETA Y SALVAR EL DÍA ✓
                  </button>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      id="alarm-btn-snooze-5"
                      onClick={() => {
                        const now = new Date();
                        const year = now.getFullYear();
                        const month = String(now.getMonth() + 1).padStart(2, '0');
                        const day = String(now.getDate()).padStart(2, '0');
                        const dateStr = `${year}-${month}-${day}`;

                        setSnoozedUntil(prev => ({
                          ...prev,
                          [activeAlarmPill.id]: now.getTime() + 5 * 60 * 1000 // Snooze for 5 minutes
                        }));
                        setAlreadyTriggeredToday(prev => ({
                          ...prev,
                          [activeAlarmPill.id]: dateStr
                        }));
                        onNotification(`Alarma de "${activeAlarmPill.name}" pospuesta por 5 minutos.`, '⏰ SNOOZE');
                        setActiveAlarmPill(null);
                      }}
                      className="bg-sky-400 hover:bg-sky-300 text-black font-comic-display text-xs font-black py-2 px-3 border-3 border-black rounded-xl shadow-[2.5px_2.5px_0px_rgba(0,0,0,1)] hover:scale-[1.02] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
                    >
                      💤 REPETIR EN 5 MIN
                    </button>

                    <button
                      type="button"
                      id="alarm-btn-mute"
                      onClick={() => {
                        const now = new Date();
                        const year = now.getFullYear();
                        const month = String(now.getMonth() + 1).padStart(2, '0');
                        const day = String(now.getDate()).padStart(2, '0');
                        const dateStr = `${year}-${month}-${day}`;

                        setAlreadyTriggeredToday(prev => ({
                          ...prev,
                          [activeAlarmPill.id]: dateStr
                        }));
                        // Clear active snooze
                        setSnoozedUntil(prev => {
                          const copy = { ...prev };
                          delete copy[activeAlarmPill.id];
                          return copy;
                        });

                        setActiveAlarmPill(null);
                        onNotification(`Silenciada alarma para "${activeAlarmPill.name}". No olvides la toma.`, '🤫 SILENCIADO');
                      }}
                      className="bg-white hover:bg-zinc-100 text-red-650 font-comic-display text-xs font-black py-2 px-3 border-3 border-black rounded-xl shadow-[2.5px_2.5px_0px_rgba(0,0,0,1)] hover:scale-[1.02] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
                    >
                      🤫 CALLAR ALARMA
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
