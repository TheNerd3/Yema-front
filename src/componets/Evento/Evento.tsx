import { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Paper,
  Button,
  Stack,
} from "@mui/material";
import { Calendar, dateFnsLocalizer } from "react-big-calendar";
import { format, parse, startOfWeek, getDay } from "date-fns";
import { es } from "date-fns/locale";
import "react-big-calendar/lib/css/react-big-calendar.css";
import ModalEvento from "./AddEvento";
import { getEvents, createEvent } from "../../services/apiEventos";
import type { Evento as EventoType } from "../../types/Eventos";
// using native Date objects for events

const locales = { es };
const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { locale: es }),
  getDay,
  locales,
});

const Evento = () => {
  const now = new Date();
  const currentMonth = format(now, "MMMM", { locale: es });
  const currentYear = now.getFullYear();

  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);
  // Cargar eventos reales desde la API
  const fetchEventos = async () => {
    setLoading(true);
    try {
      const data = await getEvents();
      // Mapear a formato que espera react-big-calendar
      setEvents(
        data.map((ev: any) => {
          // soportar varias formas de respuesta: { name, date } o { titulo, fecha_inicio, fecha_fin, emoji }
          const title = ev.name ?? (ev.titulo ? `${ev.emoji ? ev.emoji + " " : ""}${ev.titulo}` : ev.name ?? "");
          const start = ev.date ? new Date(ev.date) : ev.fecha_inicio ? new Date(ev.fecha_inicio) : ev.start ? new Date(ev.start) : new Date();
          const end = ev.date ? new Date(ev.date) : ev.fecha_fin ? new Date(ev.fecha_fin) : ev.end ? new Date(ev.end) : new Date(start);
          return { ...ev, title, start, end };
        })
      );
    } catch (e) {
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEventos();
    // eslint-disable-next-line
  }, []);

  // Leer rol del usuario (si está logueado) para controlar permisos
  useEffect(() => {
    try {
      const raw = typeof window !== 'undefined' ? localStorage.getItem('authData') : null;
      if (!raw) return;
      const parsed = JSON.parse(raw) as any;
      const role = parsed?.user?.role || parsed?.role || null;
      setUserRole(role ? String(role).toLowerCase() : null);
    } catch (e) {
      // ignore
    }
  }, []);

  const isStudent = (userRole || "").toLowerCase() === "student" || (userRole || "").toLowerCase() === "alumno";

  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<"evento">("evento");
  const [newEvent, setNewEvent] = useState<{ title: string; start: Date; end: Date; icono: string }>({
    title: "",
    start: new Date(),
    end: new Date(),
    icono: "",
  });


  const handleAddButtonClick = (tipo: "evento") => {
    // Only allow non-students to open the add-event modal
    const role = userRole || "";
    if (role === "student" || role === "alumno") {
      // Optionally show a small alert — keep UX simple for now
      // You can replace alert with a nicer snackbar/modal if desired
      alert("No estás autorizado para añadir eventos.");
      return;
    }
    setModalType(tipo);
    setNewEvent({ title: "", start: new Date(), end: new Date(), icono: "" });
    setModalOpen(true);
  };


  const handleSelectSlot = (slotInfo: any) => {
    const role = userRole || "";
    if (role === "student" || role === "alumno") {
      alert("No estás autorizado para añadir eventos en el calendario.");
      return;
    }
    setNewEvent({ title: "", start: new Date(slotInfo.start), end: new Date(slotInfo.end), icono: "" });
    setModalOpen(true);
  };

  return (
    <>
      <Typography variant="h4" fontWeight={600} mb={3}>
        Eventos
      </Typography>
      <Box
        sx={{
          bgcolor: "#fff",
          p: 3,
          borderRadius: 3,
          boxShadow: 3,
          maxWidth: 1000,
          mx: "auto",
          mb: 5,
        }}
      >
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h5" fontWeight={600}>
            {`${currentMonth.charAt(0).toUpperCase() + currentMonth.slice(1)} ${currentYear}`}
          </Typography>
          <Stack direction="row" spacing={1}>
            {!isStudent && (
              <Button
                variant="outlined"
                onClick={() => handleAddButtonClick("evento")}
                sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2, borderColor: "#00695C", color: "#00695C" }}
              >
                Añadir evento
              </Button>
            )}
          </Stack>
        </Stack>

        <Paper elevation={0}>
          {loading ? (
            <Typography>Cargando eventos...</Typography>
          ) : (
            <Calendar
              localizer={localizer}
              events={events}
              startAccessor="start"
              endAccessor="end"
              selectable={!isStudent}
              onSelectSlot={handleSelectSlot}
              style={{ height: 500 }}
              messages={{
                today: "Hoy",
                previous: "Anterior",
                next: "Siguiente",
                month: "Mes",
                week: "Semana",
                day: "Día",
                agenda: "Agenda",
                date: "Fecha",
                time: "Hora",
                event: "Evento",
                noEventsInRange: "No hay eventos en este rango",
              }}
            />
          )}
        </Paper>

        <ModalEvento
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          tipo={modalType}
          newEvent={newEvent}
          setNewEvent={(ev) => {
            // permitir que el modal pase Date|string|null
            setNewEvent({
              title: ev.title ?? "",
              start: ev.start ? (ev.start instanceof Date ? ev.start : new Date(String(ev.start))) : new Date(),
              end: ev.end ? (ev.end instanceof Date ? ev.end : new Date(String(ev.end))) : new Date(),
              icono: ev.icono ?? "",
            });
          }}
          onSubmit={async (nuevo: any) => {
            // `AddEvento` ahora crea el evento y pasa el creado (nuevo) — sólo refrescamos la lista
            try {
              // Si el modal returned a raw payload instead of the created object, handle it:
              if (!nuevo || !nuevo._id) {
                // intentar crear con la forma moderna (name/date) o fallback a campos antiguos
                const payload: any = {
                  name: nuevo?.title ?? newEvent.title,
                  description: nuevo?.descripcion ?? undefined,
                  date: nuevo?.start ? (nuevo.start instanceof Date ? nuevo.start.toISOString() : String(nuevo.start)) : newEvent.start.toISOString(),
                  allDay: false,
                  sourceType: "manual",
                  sourceId: null,
                  sourceModel: null,
                };
                await createEvent(payload);
              }
              await fetchEventos();
            } catch (e) {
              // aquí podrías mostrar feedback (el modal de AddEvento ya muestra éxito/error)
              console.error(e);
            }
            setModalOpen(false);
            setNewEvent({ title: "", start: new Date(now), end: new Date(now), icono: "" });
          }}
        />
      </Box>
    </>
  );
};

export default Evento;
