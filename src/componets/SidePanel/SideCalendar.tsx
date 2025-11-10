"use client";

import {
  Typography,
  Tooltip,
  Paper,
} from "@mui/material";
import { DateCalendar, PickersDay } from "@mui/x-date-pickers";
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';

import dayjs, { Dayjs } from "dayjs";
import type { PickersDayProps } from "@mui/x-date-pickers";
import { useEffect, useState } from "react";
import { getEvents } from "../../services/apiEventos";
import type { Evento as EventoType } from "../../types/Eventos";

// Los eventos se obtendrán del backend

// Customiza cada día del calendario

// use typed Evento from types, extend with common optional fields used by UI
// allow backend 'date'/'fecha_inicio' to be string or Date so assignment from API matches
type Evento = EventoType & { titulo?: string; title?: string; fecha_inicio?: string | Date; date?: string | Date };

function CustomDay(props: any & { eventos?: Evento[] | any }) {
  const { day, outsideCurrentMonth, eventos, ...other } = props;
  const dayJs = dayjs(day);
  // Defensive: backend might return { events: [...] } or { data: [...] } or the raw array
  let eventosList: Evento[] = [];
  if (Array.isArray(eventos)) {
    eventosList = eventos;
  } else if (eventos) {
    if (Array.isArray((eventos as any).events)) eventosList = (eventos as any).events;
    else if (Array.isArray((eventos as any).data)) eventosList = (eventos as any).data;
    else {
      // unknown shape, try to coerce to array if possible
      try {
        eventosList = Array.from(eventos as any) as Evento[];
      } catch {
        eventosList = [];
      }
    }
  }

  if (!Array.isArray(eventosList) && eventosList == null) eventosList = [];

  const evento = eventosList.find((e: Evento) => dayJs.isSame(dayjs((e as any).date ?? (e as any).fecha_inicio), "day"));
  return (
    <Tooltip title={evento ? evento.titulo : ""} arrow placement="top">
      <PickersDay
        {...other}
        outsideCurrentMonth={outsideCurrentMonth}
        day={day}
        sx={{
          transition: "0.2s ease",
          borderRadius: 2,
          fontWeight: evento ? 700 : 400,
          ...(evento && {
            bgcolor: "#00695C",
            color: "white",
            "&:hover": {
              bgcolor: "#004d40",
            },
          }),
        }}
      />
    </Tooltip>
  );
}

// Componente principal exportable

const SideCalendar = () => {
  const [eventos, setEventos] = useState<Evento[]>([]);
  useEffect(() => {
    getEvents().then(setEventos).catch((e) => console.error('getEvents failed', e));
  }, []);
  return (
    <Paper elevation={3} sx={{ p: 2, borderRadius: 3, mb: 3, bgcolor: "#fff8f5" }}>
      <Typography fontSize={16} fontWeight={700} mb={2} sx={{ color: "#00695C" }}>
        Calendario de eventos
      </Typography>
      <LocalizationProvider dateAdapter={AdapterDayjs}>
  <DateCalendar
  value={dayjs()}
        readOnly
        views={["day"]}
        slots={{
          day: (props) => (
            <CustomDay
              {...props}
              day={props.day}
              eventos={eventos}
            />
          ),
        }}
        sx={{
          borderRadius: 2,
          overflow: "hidden",
          "& .MuiPickersCalendarHeader-root": {
            mb: 1,
            color: "#222",
            fontWeight: 600,
          },
          "& .MuiDayCalendar-weekDayLabel": {
            color: "#888",
            fontSize: "0.75rem",
            fontWeight: 500,
          },
          "& .MuiPickersDay-root": {
            fontSize: "0.875rem",
          },
        }}
      />
      </LocalizationProvider>
    </Paper>
  );
};

export default SideCalendar;
