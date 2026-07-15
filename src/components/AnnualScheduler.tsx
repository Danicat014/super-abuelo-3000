import React, { useState, useEffect } from 'react';
import { Calendar, Plus, Trash2, Check, RefreshCw, Shield, MapPin, User, Pencil, ChevronLeft, ChevronRight, CalendarDays, List } from 'lucide-react';

interface AnnualSchedulerProps {
  gender: 'abuelo' | 'abuela';
  onNotification: (text: string, effect: string) => void;
}

export interface AnnualAppointment {
  id: string;
  name: string;        // Specialty / Title (e.g. "Oftalmólogo 👁️")
  doctor?: string;     // Dr. Name (e.g. "Dr. Ramonet")
  location?: string;   // Clinic / Place (e.g. "Hospital General")
  month: string;       // Expected month (e.g. "Octubre")
  date?: string;       // Exact date (e.g. "2026-06-25")
  time?: string;       // Exact hour (e.g. "10:30")
  completedThisYear: boolean;
  notes?: string;
  color: string;       // BG Tailwind color class helper
}

const formatSpanishDate = (dateStr?: string) => {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return dateStr;
};

const MONTHS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

const PRESETS = [
  { name: '🫀 Cardiología / Tensión', color: 'bg-red-400', notes: 'Revisión anual del reactor de pulso y presión.' },
  { name: '👁️ Oftalmología / Vista', color: 'bg-sky-400', notes: 'Ajustar las lentes de lectura supersónica.' },
  { name: '🦷 Dentista / Odontología', color: 'bg-yellow-400', notes: 'Pulir los dientes de titanio para comer croquetas duras.' },
  { name: '🩺 Médico de Cabecera / Recetas', color: 'bg-purple-400', notes: 'Revisión general de control vital de rutina.' },
  { name: '👂 Otorrino / Audición', color: 'bg-amber-400', notes: 'Afinar los receptores sónicos para oír los cotilleos.' },
  { name: '🧴 Dermatología / Lunares', color: 'bg-emerald-400', notes: 'Revisar escudos de la piel contra el sol veraniego.' },
  { name: '🧪 Análisis de Sangre General', color: 'bg-rose-400', notes: 'Ir estricta y heroicamente en ayunas.' },
  { name: '🦵 Reumatólogo / Fisioterapia', color: 'bg-teal-400', notes: 'Engrasar las bisagras y articulaciones de combate.' }
];

const APPOINTMENT_COLORS = [
  { name: 'Rojo Corazón', class: 'bg-red-400' },
  { name: 'Azul Cósmico', class: 'bg-sky-400' },
  { name: 'Amarillo Chute', class: 'bg-yellow-400' },
  { name: 'Morado Aliento', class: 'bg-purple-400' },
  { name: 'Verde Salud', class: 'bg-emerald-400' },
  { name: 'Naranja Audaz', class: 'bg-amber-400' }
];

const FUN_PREVENTION_MESSAGES = [
  { max: 0, text: '¡Escudo inactivo! El reuma y el catarro cósmico se preparan en las sombras. ¡Registra tus citas! 👾', style: 'bg-red-100 text-red-700 border-red-400' },
  { max: 33, text: '¡Blindaje en mínimos! El médico de cabecera frunce el ceño con cariño. ¡Póngase las pilas! 🔋', style: 'bg-orange-100 text-orange-700 border-orange-400' },
  { max: 66, text: '¡Defensas equilibradas! Armadura exterior fuerte y vista audaz. ¡Vas por buen camino, soldado! 🛡️', style: 'bg-yellow-100 text-yellow-850 border-yellow-400' },
  { max: 99, text: '¡Casi invulnerable! Solo un último chequeo de rutina y estarás listo para dar la vuelta al mundo. 🗺️', style: 'bg-blue-100 text-blue-700 border-blue-400' },
  { max: 100, text: '¡BLINDAJE ANUAL ABSOLUTO! Tienes el chasis de un chaval de 18 años y la sabiduría de un sabio intergaláctico. 💪  ✨', style: 'bg-emerald-100 text-emerald-850 border-emerald-400' }
];

export default function AnnualScheduler({ gender, onNotification }: AnnualSchedulerProps) {
  // Load annual appointments from LocalStorage or empty initial array
  const [appointments, setAppointments] = useState<AnnualAppointment[]>(() => {
    const saved = localStorage.getItem('superabuelo_appointments_v1');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Error parsing appointments from localStorage', e);
      }
    }
    return []; // Completely empty on first start
  });

  // State for layout mode: 'calendar' (monthly calendar grid) or 'list' (original list view)
  const [calendarLayoutMode, setCalendarLayoutMode] = useState<'calendar' | 'list'>('calendar');

  // Month & Year to display in the monthly calendar
  const [viewYear, setViewYear] = useState(() => new Date().getFullYear());
  const [viewMonthIdx, setViewMonthIdx] = useState(() => new Date().getMonth()); // 0-11
  const [selectedDay, setSelectedDay] = useState<number | null>(() => new Date().getDate());

  // State for new/edit appointment form
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingAppointmentId, setEditingAppointmentId] = useState<string | null>(null);
  const [confirmDeleteApptId, setConfirmDeleteApptId] = useState<string | null>(null);
  const [confirmResetAppts, setConfirmResetAppts] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDoctor, setNewDoctor] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newMonth, setNewMonth] = useState('Enero');
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');
  const [newNotes, setNewNotes] = useState('');
  const [newColor, setNewColor] = useState('bg-red-400');

  // Sync with localStorage
  useEffect(() => {
    localStorage.setItem('superabuelo_appointments_v1', JSON.stringify(appointments));
  }, [appointments]);

  // Handle Marking Completed / Pending
  const toggleAppointmentCompleted = (id: string) => {
    const appt = appointments.find(a => a.id === id);
    if (!appt) return;

    const nextCompleted = !appt.completedThisYear;

    if (nextCompleted) {
      // Trigger heroic checkup reaction
      const soundeffects = ['¡CHLIIN-SALUD!', '¡ZAP-DOCTOR!', '¡BUM-TENSIÓN!', '¡PATRULLA-OK!', '¡CRACK!'];
      const chosenSound = soundeffects[Math.floor(Math.random() * soundeffects.length)];
      const apptReactions = [
        `¡Médico asombrado! El especialista dice que tus niveles de vitalidad desafían las leyes de la física.`,
        `¡Chequeo completado con medalla de oro! Las bisagras corporales listas para otra tanda de croquetas.`,
        `¡Cita aprobada con honores! Escudo biológico rearmado hasta el próximo año.`,
        `¡Presión perfecta, ojos de águila! El especialista tomó notas para clonar tu energía.`
      ];
      const chosenText = apptReactions[Math.floor(Math.random() * apptReactions.length)];
      onNotification(chosenText, chosenSound);
    } else {
      onNotification(`Cita restaurada a "Pendiente". ¡La prevención requiere disciplina!`, '¡ALERTA!');
    }

    // Update state
    setAppointments(prev => prev.map(a => {
      if (a.id === id) {
        return { ...a, completedThisYear: nextCompleted };
      }
      return a;
    }));
  };

  const handleDateChange = (dateVal: string) => {
    setNewDate(dateVal);
    if (dateVal) {
      const parts = dateVal.split('-');
      if (parts.length === 3) {
        const year = parseInt(parts[0], 10);
        const monthIdx = parseInt(parts[1], 10) - 1;
        const day = parseInt(parts[2], 10);
        if (monthIdx >= 0 && monthIdx < 12) {
          setNewMonth(MONTHS[monthIdx]);
          setViewMonthIdx(monthIdx);
          setViewYear(year);
          setSelectedDay(day);
        }
      }
    }
  };

  // Add or Edit custom annual appointment
  const handleAddAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    if (editingAppointmentId) {
      // Edit Mode
      setAppointments(prev => prev.map(a => {
        if (a.id === editingAppointmentId) {
          return {
            ...a,
            name: newName,
            doctor: newDoctor.trim() || undefined,
            location: newLocation.trim() || undefined,
            month: newMonth,
            date: newDate || undefined,
            time: newTime || undefined,
            notes: newNotes.trim() || undefined,
            color: newColor
          };
        }
        return a;
      }));
      onNotification(`¡Consulta de "${newName}" editada con éxito!`, '¡GUARDADO! 📝');
    } else {
      // Create Mode
      const newAppt: AnnualAppointment = {
        id: 'appt-' + Date.now(),
        name: newName,
        doctor: newDoctor.trim() || undefined,
        location: newLocation.trim() || undefined,
        month: newMonth,
        date: newDate || undefined,
        time: newTime || undefined,
        completedThisYear: false,
        notes: newNotes.trim() || undefined,
        color: newColor
      };

      setAppointments(prev => [...prev, newAppt]);
      onNotification(`¡Consulta de "${newName}" planificada para ${newMonth}!`, '¡CITA REGISTRADA! 📅');
    }

    clearForm();
  };

  const clearForm = () => {
    setNewName('');
    setNewDoctor('');
    setNewLocation('');
    setNewMonth('Enero');
    setNewDate('');
    setNewTime('');
    setNewNotes('');
    setNewColor('bg-red-400');
    setEditingAppointmentId(null);
    setShowAddForm(false);
  };

  // Quick preset loading helper
  const handleApplyPreset = (preset: typeof PRESETS[0]) => {
    setNewName(preset.name);
    setNewColor(preset.color);
    if (preset.notes) {
      setNewNotes(preset.notes);
    }
  };

  // Start editing mode
  const startEditing = (appt: AnnualAppointment) => {
    setEditingAppointmentId(appt.id);
    setNewName(appt.name);
    setNewDoctor(appt.doctor || '');
    setNewLocation(appt.location || '');
    setNewMonth(appt.month);
    setNewDate(appt.date || '');
    setNewTime(appt.time || '');
    setNewNotes(appt.notes || '');
    setNewColor(appt.color);
    setShowAddForm(true);

    onNotification(`Modificando consulta de "${appt.name}".`, '¡EDICIÓN! ⚙️');

    setTimeout(() => {
      const formElement = document.getElementById('add-appt-form');
      if (formElement) {
        formElement.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };

  // Delete appointment
  const deleteAppointment = (id: string, name: string) => {
    if (confirmDeleteApptId === id) {
      setAppointments(prev => prev.filter(a => a.id !== id));
      onNotification(`Chequeo de "${name}" eliminado del plan anual.`, '¡BORRADO! 🧹');
      setConfirmDeleteApptId(null);
    } else {
      setConfirmDeleteApptId(id);
      onNotification(`Toca de nuevo el botón rojo para confirmar eliminar consulta "${name}".`, '⚠️ CONFIRMAR');
      setTimeout(() => {
        setConfirmDeleteApptId(current => current === id ? null : current);
      }, 4000);
    }
  };

  // Reset all to pending for a new year cycle
  const resetAllAppointments = () => {
    if (confirmResetAppts) {
      setAppointments(prev => prev.map(a => ({ ...a, completedThisYear: false })));
      onNotification(`¡Nuevo año médico iniciado! Todo listo para mantener la prevención bajo control.`, '¡AÑO NUEVO! 🎆');
      setConfirmResetAppts(false);
    } else {
      setConfirmResetAppts(true);
      onNotification('Toca de nuevo para confirmar reiniciar todas las consultas del año.', '⚠️ CONFIRMAR');
      setTimeout(() => {
        setConfirmResetAppts(false);
      }, 4000);
    }
  };

  // Helper to format sticker top & main text
  const getStickerText = (appt: AnnualAppointment) => {
    if (appt.date) {
      const parts = appt.date.split('-');
      if (parts.length === 3) {
        const monthIndex = parseInt(parts[1], 10) - 1;
        const day = parseInt(parts[2], 10);
        if (monthIndex >= 0 && monthIndex < 12) {
          return { top: MONTHS[monthIndex].slice(0, 3).toUpperCase(), main: day.toString() };
        }
      }
    }
    return { top: 'MES', main: appt.month.slice(0, 3).toUpperCase() };
  };

  // Helper to format exact date in full Spanish text
  const formatExactDate = (dateStr?: string, timeStr?: string) => {
    if (!dateStr) return null;
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    const year = parts[0];
    const monthNum = parseInt(parts[1], 10);
    const day = parseInt(parts[2], 10);
    const monthName = MONTHS[monthNum - 1] || '';
    
    const eventDate = new Date(Date.UTC(parseInt(year), monthNum - 1, day));
    const daysOfWeekSpanish = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    const dayName = daysOfWeekSpanish[eventDate.getUTCDay()];
    
    let formatted = `${dayName} ${day} de ${monthName}`;
    if (timeStr) {
      formatted += ` a las ${timeStr}`;
    }
    return formatted;
  };

  // Stats calculation
  const totalAppts = appointments.length;
  const completedCount = appointments.filter(a => a.completedThisYear).length;
  const healthShieldPercent = totalAppts > 0 ? Math.round((completedCount / totalAppts) * 100) : 0;

  const statusMessage = FUN_PREVENTION_MESSAGES.find(m => healthShieldPercent <= m.max) || FUN_PREVENTION_MESSAGES[FUN_PREVENTION_MESSAGES.length - 1];

  // Helper to check if a day/month/year matches today's date
  const todayDate = new Date();
  const isToday = (day: number, mIdx: number, yr: number) => {
    return todayDate.getDate() === day && todayDate.getMonth() === mIdx && todayDate.getFullYear() === yr;
  };

  // Helper to format date string for matching appointments
  const getCellDateStr = (day: number, mIdx: number, yr: number) => {
    const pad = (num: number) => num.toString().padStart(2, '0');
    return `${yr}-${pad(mIdx + 1)}-${pad(day)}`;
  };

  // Helper to filter appointments for a specific cell's date
  const getApptsForCell = (day: number, mIdx: number, yr: number) => {
    const cellDateStr = getCellDateStr(day, mIdx, yr);
    return appointments.filter(appt => appt.date === cellDateStr);
  };

  // Helper to filter estimated appointments for the current viewed month (without exact date)
  const getEstimatedApptsForMonth = () => {
    return appointments.filter(appt => appt.month === MONTHS[viewMonthIdx] && !appt.date);
  };

  const currentMonthEstimated = getEstimatedApptsForMonth();

  // Helper to generate the monthly calendar grid cells
  const getCalendarCells = () => {
    const firstDay = new Date(viewYear, viewMonthIdx, 1);
    const startDayOfWeek = firstDay.getDay(); // 0 is Sunday, 1 is Monday...
    // In Spain, Monday is 0, Sunday is 6
    const spanishStartDay = startDayOfWeek === 0 ? 6 : startDayOfWeek - 1;

    const totalDaysInMonth = new Date(viewYear, viewMonthIdx + 1, 0).getDate();
    const totalDaysInPrevMonth = new Date(viewYear, viewMonthIdx, 0).getDate();

    const cellsList = [];

    // Previous month's padding
    for (let i = spanishStartDay - 1; i >= 0; i--) {
      const dayNum = totalDaysInPrevMonth - i;
      const cellMonthIdx = viewMonthIdx === 0 ? 11 : viewMonthIdx - 1;
      const cellYear = viewMonthIdx === 0 ? viewYear - 1 : viewYear;
      cellsList.push({
        day: dayNum,
        isCurrentMonth: false,
        monthIdx: cellMonthIdx,
        year: cellYear,
      });
    }

    // Current month's days
    for (let d = 1; d <= totalDaysInMonth; d++) {
      cellsList.push({
        day: d,
        isCurrentMonth: true,
        monthIdx: viewMonthIdx,
        year: viewYear,
      });
    }

    // Next month's padding to fill up the grid
    const totalCells = cellsList.length;
    const remainingCellsNeeded = totalCells <= 35 ? 35 - totalCells : 42 - totalCells;
    for (let d = 1; d <= remainingCellsNeeded; d++) {
      const cellMonthIdx = viewMonthIdx === 11 ? 0 : viewMonthIdx + 1;
      const cellYear = viewMonthIdx === 11 ? viewYear + 1 : viewYear;
      cellsList.push({
        day: d,
        isCurrentMonth: false,
        monthIdx: cellMonthIdx,
        year: cellYear,
      });
    }

    return cellsList;
  };

  const cells = getCalendarCells();

  const handleCellClick = (cell: { day: number; isCurrentMonth: boolean; monthIdx: number; year: number }) => {
    if (!cell.isCurrentMonth) {
      setViewMonthIdx(cell.monthIdx);
      setViewYear(cell.year);
    }
    setSelectedDay(cell.day);
    
    const dateStr = `${cell.day} de ${MONTHS[cell.monthIdx]}`;
    const dayAppts = getApptsForCell(cell.day, cell.monthIdx, cell.year);
    if (dayAppts.length > 0) {
      onNotification(`Seleccionado ${dateStr}. Tienes ${dayAppts.length} consulta(s).`, '📅 CITAS');
    } else {
      onNotification(`Seleccionado ${dateStr}. Sin consultas agendadas.`, '📅 VACÍO');
    }
  };

  const selectedDayAppts = selectedDay ? getApptsForCell(selectedDay, viewMonthIdx, viewYear) : [];

  return (
    <div id="appointment-scheduler-panel" className="bg-yellow-50 border-8 border-black shadow-[10px_10px_0px_rgba(0,0,0,1)] rounded-3xl p-6 relative overflow-hidden text-black mt-8">
      {/* Visual Header / Comic Badge */}
      <div className="absolute top-0 right-0 bg-black text-white px-3 py-1 font-comic-display text-xs uppercase border-b-4 border-l-4 border-black rotate-[-1deg] tracking-wide z-10 shadow-[2.5px_2.5px_0px_rgba(100,200,50,1)]">
        🩺 CONTROL ANUAL DE SALUD
      </div>

      <div className="text-center md:text-left mb-6">
        <h3 className="font-comic-display text-2xl sm:text-3xl tracking-wide uppercase flex flex-wrap items-center justify-center md:justify-start gap-2.5">
          🩺 PLANIFICADOR DE CONSULTAS ANUALES 👵🏼👴🏼
        </h3>
        <p className="text-[11px] sm:text-xs font-black uppercase text-zinc-700 font-sans mt-0.5 max-w-2xl leading-tight">
          ¡Porque un superhéroe místico previene con tiempo! Organiza tus visitas al especialista y sella tu salud de titanio una vez al año.
        </p>
      </div>

      {/* Adherence Level / Cute Health Armor Shield */}
      <div className="bg-white border-4 border-black rounded-2xl p-4 mb-6 shadow-[4px_4px_0px_rgba(0,0,0,1)] flex flex-col md:flex-row items-center gap-4">
        <div className="w-full md:w-1/3 flex flex-col items-center justify-center text-center">
          <span className="font-comic-display text-xs text-zinc-500 uppercase flex items-center gap-1">
            <Shield size={12} className="text-purple-600 animate-pulse" /> Escudo de Prevención
          </span>
          <span className="font-comic-display text-4xl font-extrabold text-purple-700 animate-pulse my-1">
            {healthShieldPercent}%
          </span>
          <span className="text-[10px] font-black uppercase tracking-wider text-zinc-400">
            ({completedCount} de {totalAppts} chequeos este año)
          </span>
        </div>

        <div className="w-full md:w-2/3 flex flex-col gap-2.5">
          <div className="w-full bg-zinc-200 border-3 border-black h-7 rounded-lg overflow-hidden relative shadow-[2px_2px_0px_rgba(0,0,0,1)]">
            <div 
              className="bg-emerald-400 border-r-4 border-black h-full transition-all duration-500 animate-pulse"
              style={{ width: `${healthShieldPercent}%` }}
            />
            {/* Overlay grid lines for retro dashboard feel */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(0,0,0,0.1)_1px,transparent_1px)] bg-[size:20%] pointer-events-none" />
          </div>
          
          <div className={`border-2 border-black p-2 rounded-lg text-xs font-black uppercase text-center md:text-left ${statusMessage.style}`}>
            {statusMessage.text}
          </div>
        </div>
      </div>

      {/* Visual Navigation Tabs for Calendar / List Layout */}
      <div className="flex border-4 border-black bg-white rounded-xl p-1 mb-6 shadow-[3px_3px_0px_rgba(0,0,0,1)] max-w-md mx-auto md:mx-0">
        <button
          id="btn-switch-layout-calendar"
          type="button"
          onClick={() => {
            setCalendarLayoutMode('calendar');
            onNotification('Visualizando el calendario mensual interactivo.', '📅 CALENDARIO');
          }}
          className={`flex-1 py-2 px-3 text-xs sm:text-sm font-comic-display uppercase font-black transition-all cursor-pointer rounded-lg flex items-center justify-center gap-1.5 ${
            calendarLayoutMode === 'calendar'
              ? 'bg-purple-600 text-white shadow-[2px_2px_0px_rgba(0,0,0,1)]'
              : 'bg-transparent text-black hover:bg-purple-50'
          }`}
        >
          <CalendarDays size={14} />
          📅 Calendario
        </button>
        <button
          id="btn-switch-layout-list"
          type="button"
          onClick={() => {
            setCalendarLayoutMode('list');
            onNotification('Visualizando la lista de todas tus consultas.', '📋 LISTA');
          }}
          className={`flex-1 py-2 px-3 text-xs sm:text-sm font-comic-display uppercase font-black transition-all cursor-pointer rounded-lg flex items-center justify-center gap-1.5 ${
            calendarLayoutMode === 'list'
              ? 'bg-purple-600 text-white shadow-[2px_2px_0px_rgba(0,0,0,1)]'
              : 'bg-transparent text-black hover:bg-purple-50'
          }`}
        >
          <List size={14} />
          📋 Lista
        </button>
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Side: Appointments List or Monthly Calendar (8 Columns) */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          {calendarLayoutMode === 'list' ? (
            /* CLASSIC LIST VIEW */
            <div className="flex flex-col gap-3.5">
              {appointments.length === 0 ? (
                <div className="bg-white border-4 border-black p-8 rounded-2xl text-center shadow-[3px_3px_0px_rgba(0,0,0,1)] py-12">
                  <span className="text-4xl block mb-2 animate-bounce">🩺</span>
                  <p className="font-comic-display text-sm tracking-wide">¡El plan de prevención anual está vacío!</p>
                  <p className="font-sans text-[11px] text-zinc-650 mt-1 font-bold">
                    Crea tus citas anuales usando el botón <strong className="text-emerald-600">"PLANIFICAR NUEVA CONSULTA"</strong> de la derecha.
                  </p>
                </div>
              ) : (
                appointments.map((appt) => {
                  const sticker = getStickerText(appt);
                  const exactDateText = formatExactDate(appt.date, appt.time);
                  return (
                    <div 
                      key={appt.id}
                      className={`border-4 border-black p-3.5 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-[4px_4px_0px_rgba(0,0,0,1)] transition-all ${
                        appt.completedThisYear 
                          ? 'bg-emerald-50 border-emerald-500 opacity-80 shadow-[1px_1px_0px_rgba(0,0,0,1)] translate-x-[2px] translate-y-[2px]' 
                          : 'bg-white'
                      }`}
                    >
                      <div className="flex items-start gap-4 flex-grow max-w-full">
                        {/* Retro Comic Calendar Tear Sticker Sheet */}
                        <div className={`w-12 h-12 rounded-xl border-3 border-black flex flex-col items-center justify-center shrink-0 shadow-[2.5px_2.5px_0px_rgba(0,0,0,1)] ${appt.color} ${appt.completedThisYear ? 'scale-90 opacity-70' : ''}`}>
                          <span className="text-[9px] font-black uppercase text-black leading-none">{sticker.top}</span>
                          <span className="text-sm font-comic-display font-black text-black leading-tight mt-0.5">{sticker.main}</span>
                        </div>

                        <div className="flex-grow select-none overflow-hidden pr-2">
                          <div className="flex flex-wrap items-center gap-1.5 md:gap-2">
                            <h4 className={`font-comic-display text-sm sm:text-base leading-snug truncate ${appt.completedThisYear ? 'line-through text-zinc-400' : 'text-black'}`}>
                              {appt.name}
                            </h4>
                            {exactDateText ? (
                              <span className="font-sans text-[9px] font-black uppercase bg-purple-100 text-purple-850 border border-purple-300 px-2 py-0.5 rounded shrink-0">
                                📅 {exactDateText}
                              </span>
                            ) : (
                              <span className="font-sans text-[9px] font-black uppercase bg-zinc-100 border border-zinc-300 px-2 py-0.5 rounded text-zinc-650 shrink-0">
                                {appt.month}
                              </span>
                            )}
                          </div>

                          {/* Metadata details (Doctor & Clinic) */}
                          {(appt.doctor || appt.location) && (
                            <div className="flex flex-wrap items-center gap-x-2 text-[10px] font-black text-zinc-500 font-sans mt-0.5">
                              {appt.doctor && (
                                <span className="flex items-center gap-0.5 text-zinc-600">
                                  <User size={10} /> {appt.doctor}
                                </span>
                              )}
                              {appt.location && (
                                <span className="flex items-center gap-0.5 text-purple-650">
                                  • <MapPin size={10} /> {appt.location}
                                </span>
                              )}
                            </div>
                          )}

                          {/* Notes */}
                          {appt.notes && (
                            <p className={`font-sans text-[10px] sm:text-xs leading-tight mt-1 border-l-2 border-dashed border-zinc-300 pl-1.5 italic font-medium ${appt.completedThisYear ? 'text-zinc-450' : 'text-zinc-600'}`}>
                              {appt.notes}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Status Toggle Stamp, Edit and Delete button */}
                      <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                        <button
                          id={`btn-appt-toggle-completed-${appt.id}`}
                          type="button"
                          onClick={() => toggleAppointmentCompleted(appt.id)}
                          className={`font-comic-display text-[10px] sm:text-xs font-black uppercase border-3 border-black py-1.5 px-3 rounded-xl cursor-pointer transition-all flex items-center gap-1 shadow-[2px_2px_0px_rgba(0,0,0,1)] ${
                            appt.completedThisYear
                              ? 'bg-emerald-500 text-white hover:bg-emerald-600 active:translate-y-0.5'
                              : 'bg-white hover:bg-zinc-50 text-black active:translate-y-0.5'
                          }`}
                        >
                          <Check size={12} className={appt.completedThisYear ? "stroke-[4px]" : ""} />
                          {appt.completedThisYear ? '¡HECHA! ✓' : 'PENDIENTE ⏳'}
                        </button>

                        <button
                          id={`btn-appt-edit-${appt.id}`}
                          type="button"
                          onClick={() => startEditing(appt)}
                          title="Editar consulta"
                          className="p-1 px-1.5 border-3 border-black bg-white hover:bg-zinc-100 text-zinc-700 rounded-xl cursor-pointer hover:scale-110 active:scale-[0.93] transition-transform shadow-[1.5px_1.5px_0px_rgba(0,0,0,1)] flex items-center justify-center"
                        >
                          <Pencil size={13} />
                        </button>

                        <button
                          id={`btn-appt-delete-${appt.id}`}
                          type="button"
                          onClick={() => deleteAppointment(appt.id, appt.name)}
                          title={confirmDeleteApptId === appt.id ? "¡Confirmar eliminación!" : "Eliminar consulta"}
                          className={`p-1 px-1.5 border-3 border-black rounded-xl cursor-pointer hover:scale-110 active:scale-[0.93] transition-all shadow-[1.5px_1.5px_0px_rgba(0,0,0,1)] flex items-center justify-center gap-1 font-comic-display text-[9px] font-black uppercase shrink-0 ${
                            confirmDeleteApptId === appt.id 
                              ? 'bg-rose-600 text-white hover:bg-rose-700 animate-pulse' 
                              : 'bg-white hover:bg-red-50 text-red-600'
                          }`}
                        >
                          <Trash2 size={13} className={confirmDeleteApptId === appt.id ? "animate-bounce" : ""} />
                          {confirmDeleteApptId === appt.id && "¿BORRAR?"}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          ) : (
            /* MONTHLY CALENDAR VIEW */
            <div className="flex flex-col gap-4">
              {/* Calendar Controls / Month Year Selector */}
              <div className="bg-white border-4 border-black p-3 rounded-2xl shadow-[4px_4px_0px_rgba(0,0,0,1)] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (viewMonthIdx === 0) {
                        setViewMonthIdx(11);
                        setViewYear(y => y - 1);
                      } else {
                        setViewMonthIdx(m => m - 1);
                      }
                      setSelectedDay(null);
                    }}
                    className="p-1 border-3 border-black bg-purple-400 hover:bg-purple-300 rounded-lg cursor-pointer transition-transform active:scale-90 shadow-[1.5px_1.5px_0px_rgba(0,0,0,1)] text-black"
                  >
                    <ChevronLeft size={14} />
                  </button>

                  <select
                    value={viewMonthIdx}
                    onChange={(e) => {
                      setViewMonthIdx(Number(e.target.value));
                      setSelectedDay(null);
                    }}
                    className="border-3 border-black bg-yellow-50 p-1 px-1.5 text-xs font-black uppercase rounded cursor-pointer font-sans"
                  >
                    {MONTHS.map((m, idx) => (
                      <option key={m} value={idx}>{m.toUpperCase()}</option>
                    ))}
                  </select>

                  <select
                    value={viewYear}
                    onChange={(e) => {
                      setViewYear(Number(e.target.value));
                      setSelectedDay(null);
                    }}
                    className="border-3 border-black bg-yellow-50 p-1 px-1.5 text-xs font-black rounded cursor-pointer font-sans"
                  >
                    {[2025, 2026, 2027, 2028, 2029, 2030].map(y => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => {
                      if (viewMonthIdx === 11) {
                        setViewMonthIdx(0);
                        setViewYear(y => y + 1);
                      } else {
                        setViewMonthIdx(m => m + 1);
                      }
                      setSelectedDay(null);
                    }}
                    className="p-1 border-3 border-black bg-purple-400 hover:bg-purple-300 rounded-lg cursor-pointer transition-transform active:scale-90 shadow-[1.5px_1.5px_0px_rgba(0,0,0,1)] text-black"
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const today = new Date();
                      setViewYear(today.getFullYear());
                      setViewMonthIdx(today.getMonth());
                      setSelectedDay(today.getDate());
                      onNotification('Sintonizando el calendario en el mes actual.', '⏰ HOY');
                    }}
                    className="font-comic-display text-[10px] sm:text-xs font-black uppercase border-3 border-black bg-emerald-400 hover:bg-emerald-300 text-black py-1 px-2.5 rounded-lg shadow-[2px_2px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
                  >
                    ⭐ Ir a Hoy
                  </button>
                </div>
              </div>

              {/* Monthly Calendar Grid */}
              <div className="bg-white border-4 border-black p-3 rounded-2xl shadow-[5px_5px_0px_rgba(0,0,0,1)] overflow-hidden">
                {/* Weekdays */}
                <div className="grid grid-cols-7 gap-1 sm:gap-1.5 text-center mb-1.5">
                  {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map(wd => (
                    <div key={wd} className="text-[10px] sm:text-xs font-black uppercase text-zinc-500 bg-zinc-100 py-1 border-2 border-black rounded-md">
                      {wd}
                    </div>
                  ))}
                </div>

                {/* Days Grid */}
                <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
                  {cells.map((cell, idx) => {
                    const isCellToday = isToday(cell.day, cell.monthIdx, cell.year);
                    const cellAppts = getApptsForCell(cell.day, cell.monthIdx, cell.year);
                    const isSelected = selectedDay === cell.day && cell.isCurrentMonth;
                    
                    return (
                      <button
                        key={`${cell.year}-${cell.monthIdx}-${cell.day}-${idx}`}
                        type="button"
                        onClick={() => handleCellClick(cell)}
                        className={`min-h-[55px] sm:min-h-[80px] p-1 border-2 text-left relative flex flex-col justify-between rounded-lg transition-all cursor-pointer ${
                          cell.isCurrentMonth 
                            ? 'bg-white border-black text-black hover:bg-yellow-50' 
                            : 'bg-zinc-50 border-zinc-300 text-zinc-400 hover:bg-zinc-100'
                        } ${
                          isSelected 
                            ? 'bg-amber-100 border-black ring-3 ring-amber-400 shadow-[inset_2px_2px_0px_rgba(0,0,0,0.1)] scale-[1.02] z-10' 
                            : ''
                        }`}
                      >
                        {/* Day indicator & Today stamp */}
                        <div className="flex items-center justify-between w-full select-none">
                          <span className={`text-[10px] sm:text-xs font-black ${
                            isCellToday 
                              ? 'bg-red-500 text-white px-1 rounded-full w-4 h-4 sm:w-5 sm:h-5 flex items-center justify-center animate-pulse' 
                              : ''
                          }`}>
                            {cell.day}
                          </span>
                          {isCellToday && (
                            <span className="text-[8px] font-black uppercase bg-red-100 text-red-600 px-0.5 rounded scale-75 origin-right hidden sm:inline animate-pulse">
                              HOY
                            </span>
                          )}
                        </div>

                        {/* Appointments Indicators inside cell */}
                        <div className="flex flex-col gap-0.5 mt-1 w-full overflow-hidden">
                          {cellAppts.slice(0, 3).map(appt => (
                            <div
                              key={appt.id}
                              className={`text-[8px] sm:text-[9px] font-black truncate leading-none p-0.5 border border-black/20 rounded ${appt.color} text-black flex items-center gap-0.5 ${
                                appt.completedThisYear ? 'opacity-50 line-through' : ''
                              }`}
                              title={appt.name}
                            >
                              <span className="shrink-0">{appt.completedThisYear ? '✓' : '•'}</span>
                              <span className="truncate">{appt.name.split(' ')[0]}</span>
                            </div>
                          ))}
                          {cellAppts.length > 3 && (
                            <span className="text-[7px] font-black uppercase text-zinc-500 text-right">
                              +{cellAppts.length - 3} más
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Day Details & Undated Appointments for this month */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* 1. Selected Day Details */}
                <div className="bg-white border-4 border-black p-3.5 rounded-2xl shadow-[4px_4px_0px_rgba(0,0,0,1)] flex flex-col gap-2.5">
                  <div className="border-b border-black pb-1.5 flex flex-wrap items-center justify-between gap-1">
                    <span className="font-comic-display text-xs uppercase font-extrabold flex items-center gap-1">
                      🔍 Citas del {selectedDay || '?' } de {MONTHS[viewMonthIdx]}
                    </span>
                    {selectedDay && (
                      <button
                        type="button"
                        onClick={() => {
                          setShowAddForm(true);
                          const formattedDate = getCellDateStr(selectedDay, viewMonthIdx, viewYear);
                          setNewDate(formattedDate);
                          setNewMonth(MONTHS[viewMonthIdx]);
                          onNotification(`Fecha seleccionada para tu nueva consulta: ${selectedDay}/${viewMonthIdx+1}/${viewYear}`, '📅 NUEVA CITA');
                          setTimeout(() => {
                            document.getElementById('add-appt-form')?.scrollIntoView({ behavior: 'smooth' });
                          }, 100);
                        }}
                        className="text-[9px] font-black uppercase bg-emerald-400 hover:bg-emerald-300 text-black border-2 border-black py-0.5 px-1.5 rounded cursor-pointer"
                      >
                        ➕ Agendar
                      </button>
                    )}
                  </div>

                  {selectedDay === null ? (
                    <p className="text-center py-4 text-xs font-black text-zinc-500 uppercase">
                      ⚠️ Toca cualquier día del calendario para ver o planificar consultas.
                    </p>
                  ) : selectedDayAppts.length === 0 ? (
                    <div className="text-center py-4 flex flex-col items-center justify-center gap-2">
                      <span className="text-2xl animate-bounce">🛡️</span>
                      <p className="text-[11px] font-black text-zinc-500 uppercase">
                        ¡Ninguna consulta agendada hoy!
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setShowAddForm(true);
                          const formattedDate = getCellDateStr(selectedDay, viewMonthIdx, viewYear);
                          setNewDate(formattedDate);
                          setNewMonth(MONTHS[viewMonthIdx]);
                          setTimeout(() => {
                            document.getElementById('add-appt-form')?.scrollIntoView({ behavior: 'smooth' });
                          }, 100);
                        }}
                        className="text-[10px] font-black bg-yellow-400 hover:bg-yellow-300 text-black border-2 border-black py-1 px-2.5 rounded shadow-[1.5px_1.5px_0px_rgba(0,0,0,1)] cursor-pointer"
                      >
                        Planificar para el día {selectedDay}
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2 max-h-56 overflow-y-auto pr-1">
                      {selectedDayAppts.map(appt => (
                        <div 
                          key={appt.id}
                          className={`p-2 border-2 border-black rounded-xl flex items-center justify-between gap-2 shadow-[2px_2px_0px_rgba(0,0,0,1)] ${
                            appt.completedThisYear ? 'bg-emerald-50 opacity-85' : 'bg-zinc-50'
                          }`}
                        >
                          <div className="overflow-hidden min-w-0 flex-grow">
                            <h5 className={`font-comic-display text-xs truncate font-black ${appt.completedThisYear ? 'line-through text-zinc-400' : 'text-black'}`}>
                              {appt.name}
                            </h5>
                            {appt.time && (
                              <p className="text-[9px] font-bold text-zinc-500 flex items-center gap-0.5 mt-0.5">
                                ⏰ {appt.time} hs
                              </p>
                            )}
                            {(appt.doctor || appt.location) && (
                              <p className="text-[8px] font-black text-zinc-550 truncate">
                                {appt.doctor && `Dr. ${appt.doctor}`} {appt.location && `• ${appt.location}`}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => toggleAppointmentCompleted(appt.id)}
                              title={appt.completedThisYear ? "Marcar pendiente" : "Completar"}
                              className={`p-1 border-2 border-black rounded-lg cursor-pointer ${
                                appt.completedThisYear ? 'bg-emerald-500 text-white' : 'bg-white hover:bg-zinc-100 text-black'
                              }`}
                            >
                              <Check size={10} className="stroke-[3px]" />
                            </button>
                            <button
                              type="button"
                              onClick={() => startEditing(appt)}
                              title="Editar"
                              className="p-1 border-2 border-black bg-white hover:bg-zinc-100 text-zinc-700 rounded-lg cursor-pointer"
                            >
                              <Pencil size={10} />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteAppointment(appt.id, appt.name)}
                              title={confirmDeleteApptId === appt.id ? "Confirmar" : "Eliminar"}
                              className={`p-1 border-2 border-black rounded-lg cursor-pointer ${
                                confirmDeleteApptId === appt.id ? 'bg-rose-600 text-white animate-pulse' : 'bg-white hover:bg-rose-50 text-red-600'
                              }`}
                            >
                              <Trash2 size={10} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* 2. Estimated Month's appointments */}
                <div className="bg-white border-4 border-black p-3.5 rounded-2xl shadow-[4px_4px_0px_rgba(0,0,0,1)] flex flex-col gap-2.5">
                  <div className="border-b border-black pb-1.5 flex flex-wrap items-center justify-between gap-1">
                    <span className="font-comic-display text-xs uppercase font-extrabold flex items-center gap-1">
                      📌 Consultas Estimadas ({MONTHS[viewMonthIdx]})
                    </span>
                    <span className="text-[9px] font-black bg-purple-100 text-purple-750 px-1.5 py-0.5 rounded">
                      Sin fecha fija
                    </span>
                  </div>

                  {currentMonthEstimated.length === 0 ? (
                    <div className="text-center py-4 text-xs font-black text-zinc-500 uppercase">
                      👍 No hay consultas estimadas flotantes este mes. ¡Buen trabajo!
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2 max-h-56 overflow-y-auto pr-1">
                      {currentMonthEstimated.map(appt => (
                        <div 
                          key={appt.id}
                          className="p-2 border-2 border-black rounded-xl bg-purple-50 flex items-center justify-between gap-2 shadow-[2px_2px_0px_rgba(0,0,0,1)]"
                        >
                          <div className="overflow-hidden min-w-0 flex-grow">
                            <h5 className="font-comic-display text-xs truncate font-black text-purple-950">
                              {appt.name}
                            </h5>
                            <p className="text-[8px] font-black text-purple-700 mt-0.5">
                              ⚠️ Poner fecha exacta para ver en calendario.
                            </p>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                startEditing(appt);
                                onNotification(`Modificando "${appt.name}" para asignarle una fecha exacta.`, '📅 CONFIGURAR');
                              }}
                              title="Asignar Fecha"
                              className="p-1.5 text-[9px] font-black uppercase border-2 border-black bg-yellow-400 hover:bg-yellow-300 text-black rounded-lg cursor-pointer shadow-[1px_1px_0px_rgba(0,0,0,1)]"
                            >
                              FECHA
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteAppointment(appt.id, appt.name)}
                              title={confirmDeleteApptId === appt.id ? "Confirmar" : "Eliminar"}
                              className={`p-1 border-2 border-black rounded-lg cursor-pointer ${
                                confirmDeleteApptId === appt.id ? 'bg-rose-600 text-white animate-pulse' : 'bg-white hover:bg-rose-50 text-red-600'
                              }`}
                            >
                              <Trash2 size={10} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Side: Form & Secondary Actions (4 Columns) */}
        <div className="lg:col-span-4 flex flex-col gap-3.5">
          {/* Add/Edit appointment form toggler */}
          <button
            id="btn-toggle-add-appt-form"
            type="button"
            onClick={() => {
              if (editingAppointmentId) {
                clearForm();
              } else {
                setShowAddForm(!showAddForm);
              }
            }}
            className={`w-full font-comic-display text-xs sm:text-sm uppercase border-4 border-black py-3 px-4 rounded-xl cursor-pointer font-black transition-all flex items-center justify-center gap-2 ${
              showAddForm
                ? 'bg-black text-white shadow-[2px_2px_0px_rgba(0,0,0,0.5)] translate-x-[2px] translate-y-[2px]'
                : 'bg-purple-400 hover:bg-purple-350 text-black shadow-[4px_4px_0px_rgba(0,0,0,1)] active:translate-y-1 active:shadow-none'
            }`}
          >
            {editingAppointmentId ? (
              <>❌ CANCELAR EDICIÓN</>
            ) : (
              <>
                <Plus size={16} />
                {showAddForm ? 'CERRAR FORMULARIO' : 'PLANIFICAR NUEVA CONSULTA'}
              </>
            )}
          </button>

          {/* Form details */}
          {showAddForm && (
            <form 
              id="add-appt-form"
              onSubmit={handleAddAppointment}
              className="bg-white border-4 border-black p-4 rounded-2xl shadow-[4px_4px_0px_rgba(0,0,0,1)] flex flex-col gap-3 font-sans"
            >
              <div className="flex items-center gap-1 border-b border-black pb-1.5 mb-1.5">
                <span className="text-lg">{editingAppointmentId ? '⚙️' : '🧪'}</span>
                <span className="font-comic-display text-xs uppercase font-extrabold tracking-wide">
                  {editingAppointmentId ? 'Editar Consulta Anual' : 'Agendar Especialidad'}
                </span>
              </div>

              {/* Quick Presets for doctors */}
              {!editingAppointmentId && (
                <div>
                  <label className="block text-[10px] font-black uppercase text-zinc-550 mb-1">Citas Habituales (Tocar para llenar)</label>
                  <div className="flex flex-wrap gap-1 max-h-32 overflow-y-auto border border-zinc-200 p-1.5 rounded-lg bg-zinc-50">
                    {PRESETS.map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() => handleApplyPreset(preset)}
                        className="text-[9px] font-black bg-white hover:bg-neutral-100 border border-black/30 px-1.5 py-0.5 rounded cursor-pointer select-none active:scale-[0.98]"
                      >
                        {preset.name.split('/')[0]}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Specialty name */}
              <div>
                <label className="block text-[10px] font-black uppercase text-zinc-500 mb-0.5">Especialidad / Tipo de Consulta</label>
                <input
                  id="appt-input-name"
                  type="text"
                  required
                  placeholder="Ej. Dentista, Podólogo, Análisis de Orina..."
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full border-2 border-black p-1.5 text-xs bg-yellow-50 focus:outline-none focus:bg-yellow-101 font-bold text-black rounded"
                />
              </div>

              {/* Exact Date & Time */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-black uppercase text-zinc-500 mb-0.5">Día Exacto (Fecha)</label>
                  <input
                    id="appt-input-date"
                    type="date"
                    value={newDate}
                    onChange={(e) => handleDateChange(e.target.value)}
                    className="w-full border-2 border-black p-1.5 text-xs bg-yellow-50 focus:outline-none focus:bg-yellow-101 font-bold text-black rounded cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-zinc-500 mb-0.5">Hora Exacta</label>
                  <input
                    id="appt-input-time"
                    type="time"
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    className="w-full border-2 border-black p-1.5 text-xs bg-yellow-50 focus:outline-none focus:bg-yellow-101 font-bold text-black rounded cursor-pointer"
                  />
                </div>
              </div>

              {/* Month Selector */}
              <div>
                <label className="block text-[10px] font-black uppercase text-zinc-500 mb-0.5">Mes Estimado (Auto-sincronizado)</label>
                <select
                  id="appt-select-month"
                  value={newMonth}
                  onChange={(e) => setNewMonth(e.target.value)}
                  className="w-full border-2 border-black p-1.5 text-xs bg-yellow-50 focus:outline-none focus:bg-yellow-101 font-bold text-black rounded cursor-pointer"
                >
                  {MONTHS.map(month => (
                    <option key={month} value={month}>{month}</option>
                  ))}
                </select>
              </div>

              {/* Doctor & Location Grouped */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-black uppercase text-zinc-500 mb-0.5">Doctor (Opcional)</label>
                  <input
                    id="appt-input-doctor"
                    type="text"
                    placeholder="Ej. Dr. Martínez"
                    value={newDoctor}
                    onChange={(e) => setNewDoctor(e.target.value)}
                    className="w-full border-2 border-black p-1.5 text-xs bg-yellow-50 focus:outline-none focus:bg-yellow-101 font-bold text-black rounded"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-zinc-500 mb-0.5">Clínica / Centro (Opcional)</label>
                  <input
                    id="appt-input-location"
                    type="text"
                    placeholder="Ej. Hospital de Día, ambulatorio"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    className="w-full border-2 border-black p-1.5 text-xs bg-yellow-50 focus:outline-none focus:bg-yellow-101 font-bold text-black rounded"
                  />
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-[10px] font-black uppercase text-zinc-500 mb-0.5">Indicaciones especiales (Opcional)</label>
                <textarea
                  id="appt-input-notes"
                  placeholder="Ej. Llevar gafas viejas, ir en ayunas de 8 horas, pedir cita previa..."
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  rows={2}
                  className="w-full border-2 border-black p-1.5 text-xs bg-yellow-55 focus:outline-none focus:bg-yellow-101 font-bold text-black rounded resize-none"
                />
              </div>

              {/* Category Color Picker */}
              <div>
                <label className="block text-[10px] font-black uppercase text-zinc-500 mb-1">Color de la Alerta</label>
                <div className="flex gap-1.5 justify-start">
                  {APPOINTMENT_COLORS.map((col) => (
                    <button
                      key={col.class}
                      type="button"
                      onClick={() => setNewColor(col.class)}
                      title={col.name}
                      className={`w-5 h-5 rounded-full border border-black cursor-pointer transition-transform ${col.class} ${
                        newColor === col.class ? 'scale-125 ring-2 ring-black' : 'hover:scale-110'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Submit / Save button */}
              <button
                id="btn-add-appt-submit"
                type="submit"
                className="w-full bg-emerald-400 hover:bg-emerald-300 text-black font-comic-display text-xs uppercase font-black py-2.5 px-3 border-2 border-black rounded shadow-[2px_2px_0px_rgba(0,0,0,0.4)] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer mt-1"
              >
                {editingAppointmentId ? '💾 GUARDAR CAMBIOS' : '💾 GUARDAR EN PLAN DE PREVENCIÓN'}
              </button>
            </form>
          )}

          {/* Reset for a new year cycle panel */}
          <div className="bg-white border-4 border-black p-4 rounded-2xl shadow-[4px_4px_0px_rgba(0,0,0,1)] flex flex-col gap-2">
            <span className="font-comic-display text-xs text-black border-b border-zinc-200 pb-1 flex items-center gap-1 uppercase">
              🌅 REINICIO DE CICLO ANUAL
            </span>
            <p className="text-[10px] font-semibold text-zinc-500 font-sans leading-tight">
              ¿Ha comenzado un nuevo año? Pulsa abajo para desmarcar todos los chequeos del año anterior e iniciar un nuevo protocolo de prevención.
            </p>
            <button
              id="btn-reset-appointments"
              type="button"
              onClick={resetAllAppointments}
              className={`w-full font-comic-display text-xs uppercase border-3 border-black py-2 px-3 rounded-lg shadow-[2.5px_2.5px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer flex items-center justify-center gap-1.5 font-black ${
                confirmResetAppts
                  ? 'bg-rose-500 hover:bg-rose-600 text-white animate-pulse'
                  : 'bg-white hover:bg-yellow-55 text-black'
              }`}
            >
              <RefreshCw size={12} className={confirmResetAppts ? "animate-spin" : ""} />
              {confirmResetAppts ? '⚠️ ¿CONFIRMAR REINICIO ANUAL?' : 'INICIAR NUEVO AÑO MÉDICO'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
