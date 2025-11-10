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
import EmojiEmotionsRoundedIcon from "@mui/icons-material/EmojiEmotionsRounded";
import SaveRoundedIcon from "@mui/icons-material/SaveRounded";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import { createEvent, updateEvent, deleteEvent } from "../../services/apiEventos"; // Necesitas updateEvent y deleteEvent
import type { Evento as EventoType, CreateEventoPayload } from "../../types/Eventos";
import ModalSucces from "../modalSucces/modalSucces"; // Asumo que este componente existe

// Definición de Props extendida para soportar Edición
interface EditEventoModalProps {
  open: boolean;
  onClose: () => void;
  // Si eventToEdit es null, estamos en modo creación. Si tiene datos, es edición.
  eventToEdit: EventoType | null; 
  onSave: (event: EventoType) => void; // Usado para notificar al padre que refresque/actualice
  onDelete: (eventId: string) => void; // Usado para notificar la eliminación
}

const EditEventoModal: React.FC<EditEventoModalProps> = ({
  open,
  onClose,
  eventToEdit,
  onSave,
  onDelete,
}) => {
  const isEditing = !!eventToEdit && !!eventToEdit._id;
  const [showEmojiPicker, setShowEmojiPicker] = React.useState(false);
  const [isSaving, setIsSaving] = React.useState(false);
  const [modal, setModal] = React.useState<{ open: boolean; variant: "error" | "success" | "warning"; message: string; onClose?: () => void }>({ open: false, variant: "success", message: "" });

  // Tipado del formulario interno
  type FormData = {
    title: string;
    descripcion: string;
    start: Date;
    end: Date;
    icono: string;
  };

  // Normaliza distintas formas de evento entrante a FormData
  const normalizeEventToForm = (ev: any | null): FormData => {
    if (!ev) return { title: "", descripcion: "", start: new Date(), end: new Date(), icono: "" };
    // soportar { name, date, description, emoji } o { titulo, fecha_inicio, fecha_fin, emoji }
    const title = ev.name ?? ev.titulo ?? ev.title ?? "";
    const descripcion = ev.description ?? ev.descripcion ?? "";
    const icono = ev.emoji ?? ev.icono ?? "";
    let start: Date;
    let end: Date;
    if (ev.date) {
      start = new Date(ev.date);
      end = ev.end ? new Date(ev.end) : new Date(ev.date);
    } else if (ev.fecha_inicio || ev.fecha_fin) {
      start = ev.fecha_inicio ? new Date(ev.fecha_inicio) : new Date();
      end = ev.fecha_fin ? new Date(ev.fecha_fin) : new Date(start);
    } else if (ev.start || ev.end) {
      start = ev.start ? new Date(ev.start) : new Date();
      end = ev.end ? new Date(ev.end) : new Date(start);
    } else {
      start = new Date();
      end = new Date();
    }
    return { title, descripcion, start, end, icono };
  };

  // Estado local para manejar los campos del formulario
  const [formData, setFormData] = React.useState<FormData>(() => normalizeEventToForm(eventToEdit));

  // Sincronizar estado local al cambiar el evento a editar (o al abrirse)
  React.useEffect(() => {
    setFormData(normalizeEventToForm(eventToEdit as any));
  }, [eventToEdit]);


  const handleInputChange = (field: keyof FormData, value: string | Date | null) => {
    setFormData((prev) => ({ ...prev, [field]: (value ?? "") as any }));
  };

  const handleEmojiSelect = (emoji: any) => {
    handleInputChange("icono", emoji.native);
    setShowEmojiPicker(false);
  };
  
  // --- Lógica de Guardar/Actualizar ---
  const handleSaveOrUpdate = async () => {
    setIsSaving(true);
    const payload: CreateEventoPayload = {
      name: formData.title || "",
      description: formData.descripcion || null,
      // Usamos 'date' como fecha principal; si deseas rangos, ajusta en el backend o crea campos adicionales
      date: formData.start ? formData.start.toISOString() : new Date().toISOString(),
      allDay: false,
      sourceType: (eventToEdit as any)?.sourceType ?? "manual",
      sourceId: (eventToEdit as any)?.sourceId ?? null,
      sourceModel: (eventToEdit as any)?.sourceModel ?? null,
    };

    try {
      let result: EventoType;
      if (isEditing && eventToEdit?._id) {
        // MODO EDICIÓN
        result = await updateEvent(eventToEdit._id, payload);
        setModal({ open: true, variant: "success", message: "Evento actualizado correctamente." });
      } else {
        // MODO CREACIÓN
        result = await createEvent(payload);
        setModal({ open: true, variant: "success", message: "Evento creado correctamente." });
      }

      // Pasar el evento actualizado/creado para que el padre refresque
      onSave(result as any);
      onClose(); // Cerrar el modal principal
    } catch (err: any) {
      setModal({ open: true, variant: "error", message: err?.message || `Error al ${isEditing ? "actualizar" : "crear"} evento` });
      console.error("Operación fallida", err);
    } finally {
      setIsSaving(false);
    }
  };

  // --- Lógica de Eliminación (Solo en modo edición) ---
  const handleDelete = async () => {
  if (!eventToEdit?._id) return;

    // Aquí podrías añadir una confirmación (Ej: Dialog de confirmación)
    
    setIsSaving(true);
    try {
      await deleteEvent(eventToEdit._id);
      onDelete(eventToEdit._id);
      onClose();
    } catch (err: any) {
      setModal({ open: true, variant: "error", message: err?.message || "Error al eliminar evento" });
    } finally {
      setIsSaving(false);
    }
  }


  return (
    <>
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        <Typography fontWeight={700} fontSize={20} color="#00695C">
          {isEditing ? `Editar Evento` : `Añadir Evento`}
        </Typography>
      </DialogTitle>
      <DialogContent>
        <Box display="flex" flexDirection="column" gap={2}>
          <TextField
            fullWidth
            label="Título del Evento"
            value={formData.title}
            onChange={(e) => handleInputChange('title', e.target.value)}
            variant="outlined"
          />
          <TextField
            fullWidth
            label="Descripción (opcional)"
            value={formData.descripcion}
            onChange={(e) => handleInputChange('descripcion', e.target.value)}
            variant="outlined"
            multiline
            minRows={2}
          />
          <Box display="flex" gap={2}>
            {/* Componente DatePicker para la fecha de inicio/desde */}
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DatePicker
                label="Desde"
                value={formData.start}
                onChange={(date: any) => {
                  // MUI DatePicker with Dayjs adapter returns a Dayjs object
                  const d = date ? (date.toDate ? date.toDate() : new Date(date)) : null;
                  handleInputChange('start', d);
                }}
                slotProps={{ textField: { fullWidth: true } }}
              />
              {/* Componente DatePicker para la fecha de fin/hasta (manteniendo compatibilidad) */}
              <DatePicker
                label="Hasta"
                value={formData.end}
                onChange={(date: any) => {
                  const d = date ? (date.toDate ? date.toDate() : new Date(date)) : null;
                  handleInputChange('end', d);
                }}
                slotProps={{ textField: { fullWidth: true } }}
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
            {formData.icono && (
              <Typography fontSize={24}>{formData.icono}</Typography>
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
        {/* Botón de Eliminar (solo en edición) */}
        {isEditing && (
             <Button 
                onClick={handleDelete} 
                color="error"
                variant="outlined"
                disabled={isSaving}
                sx={{ textTransform: "none", fontWeight: 600 }}
             >
                Eliminar
             </Button>
        )}
        <Button 
          variant="outlined" 
          onClick={onClose} 
          sx={{ textTransform: "none", color: "#00695C", fontWeight: 600, borderColor: "#00695C" }}
          disabled={isSaving}
        >
          Cancelar
        </Button>
        <Button
          onClick={handleSaveOrUpdate}
          variant="contained"
          startIcon={isEditing ? <SaveRoundedIcon /> : <AddRoundedIcon />}
          disabled={isSaving || !formData.title}
          sx={{ textTransform: "none", bgcolor: "#00695C", color: "#fff", fontWeight: 600 }}
        >
          {isSaving ? 'Guardando...' : (isEditing ? 'Guardar Cambios' : 'Agregar Evento')}
        </Button>
      </DialogActions>
    </Dialog>
    <ModalSucces
      open={modal.open}
      variant={modal.variant}
      message={modal.message}
      onClose={() => setModal((m) => ({ ...m, open: false }))}
      isShowButton={true}
    />
    </>
  );
};

export default EditEventoModal;