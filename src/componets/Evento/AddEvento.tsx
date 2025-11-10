"use client";

import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  IconButton,
  Typography,
} from "@mui/material";
import Picker from "@emoji-mart/react";
import data from "@emoji-mart/data";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import EmojiEmotionsRoundedIcon from "@mui/icons-material/EmojiEmotionsRounded";
import { createEvent } from "../../services/apiEventos";
import type { Evento, CreateEventoPayload } from "../../types/Eventos";
import ModalSucces from "../modalSucces/modalSucces";

interface ModalEventoProps {
  open: boolean;
  tipo: "evento" | "taller";
  onClose: () => void;
  newEvent: {
    title?: string;
    descripcion?: string;
    start?: Date | string | null;
    end?: Date | string | null;
    icono?: string | null;
  };
  setNewEvent: (event: { title?: string; descripcion?: string; start?: Date | string | null; end?: Date | string | null; icono?: string | null }) => void;
  onSubmit: (event: Evento) => void;
}

const AddEvento: React.FC<ModalEventoProps> = ({
  open,
  onClose,
  tipo,
  newEvent,
  setNewEvent,
  onSubmit,
}) => {
  const [showEmojiPicker, setShowEmojiPicker] = React.useState(false);
  const [modal, setModal] = React.useState<{ open: boolean; variant: "error" | "success" | "warning"; message: string; onClose?: () => void }>({ open: false, variant: "success", message: "" });

  const handleEmojiSelect = (emoji: any) => {
    setNewEvent({ ...newEvent, icono: emoji.native });
    setShowEmojiPicker(false);
  };

  const handleAdd = async () => {
    // Build typed payload. The Evento type uses 'date' as the main field; we'll use 'start' (or now) for it.
    const payload: CreateEventoPayload = {
      name: newEvent.title || "",
      description: newEvent.descripcion ?? null,
      date: newEvent.start ? (newEvent.start instanceof Date ? newEvent.start.toISOString() : String(newEvent.start)) : new Date().toISOString(),
      allDay: false,
      sourceType: "manual",
      sourceId: null,
      sourceModel: null,
    };

    try {
      const created = await createEvent(payload);
      // show success modal; when user closes it, call onSubmit and close the dialog
      setModal({
        open: true,
        variant: "success",
        message: "Evento creado correctamente.",
        onClose: () => {
          try {
            onSubmit(created);
          } finally {
            setModal((m) => ({ ...m, open: false }));
            onClose();
          }
        },
      });
    } catch (err: any) {
      setModal({ open: true, variant: "error", message: err?.message || "Error al crear evento" });
      console.error("createEvent failed", err);
    }
  };

  return (
    <>
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        <Typography fontWeight={700} fontSize={20} color="#00695C">
          Añadir {tipo === "evento" ? "evento" : "taller"}
        </Typography>
      </DialogTitle>
      <DialogContent>
        <Box display="flex" flexDirection="column" gap={2}>
          <TextField
            fullWidth
            label={`Título del ${tipo}`}
            value={newEvent.title}
            onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
            variant="outlined"
          />
          <TextField
            fullWidth
            label="Descripción (opcional)"
            value={newEvent.descripcion || ""}
            onChange={(e) => setNewEvent({ ...newEvent, descripcion: e.target.value })}
            variant="outlined"
            multiline
            minRows={2}
          />
          <Box display="flex" gap={2}>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DatePicker
                label="Desde"
                value={newEvent.start ? dayjs(newEvent.start) : null}
                onChange={(date: any) => {
                  const d = date ? (date.toDate ? date.toDate() : new Date(date)) : null;
                  setNewEvent({ ...newEvent, start: d });
                }}
              />
              <DatePicker
                label="Hasta"
                value={newEvent.end ? dayjs(newEvent.end) : null}
                onChange={(date: any) => {
                  const d = date ? (date.toDate ? date.toDate() : new Date(date)) : null;
                  setNewEvent({ ...newEvent, end: d });
                }}
              />
            </LocalizationProvider>
          </Box>
          <Box display="flex" alignItems="center" gap={1}>
            <IconButton
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              sx={{ bgcolor: "#f5f5f5", borderRadius: 2 }}
            >
              <EmojiEmotionsRoundedIcon sx={{ color: "#00695C" }} />
            </IconButton>
            {newEvent.icono && (
              <Typography fontSize={24}>{newEvent.icono}</Typography>
            )}
          </Box>
          {showEmojiPicker && (
            <Box mt={-1.5}>
              <Picker data={data} onEmojiSelect={handleEmojiSelect} locale="es" theme="light" />
            </Box>
          )}
        </Box>
      </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button variant="outlined" onClick={onClose} sx={{ textTransform: "none", color: "#00695C", fontWeight: 600, borderColor: "#00695C" }}>
          Cancelar
        </Button>
        <Button
          onClick={handleAdd}
          variant="contained"
          sx={{ textTransform: "none", bgcolor: "#00695C", color: "#fff", fontWeight: 600 }}
        >
          Agregar
        </Button>
      </DialogActions>
      </Dialog>
      <ModalSucces
        open={modal.open}
        variant={modal.variant}
        message={modal.message}
        onClose={() => {
          // call optional onClose handler provided in state
          try {
            modal.onClose && modal.onClose();
          } finally {
            setModal((m) => ({ ...m, open: false }));
          }
        }}
        isShowButton={true}
      />
    </>
  );
};

export default AddEvento;
