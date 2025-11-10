import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Chip,
  Stack,
  Card,
  Divider,
  useTheme,
  Button,
  TextField, // Usado para la edición
  Select, // Usado para simular la selección de docente
  MenuItem,
  InputLabel,
  FormControl,
} from "@mui/material";
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import EventNoteRoundedIcon from "@mui/icons-material/EventNoteRounded";
import InfoRoundedIcon from "@mui/icons-material/InfoRounded";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import SaveRoundedIcon from "@mui/icons-material/SaveRounded";
import { alpha } from "@mui/material/styles";
// Nota: Las importaciones de servicio y tipos se mantienen, pero se simulan sus datos
import { updateTaller } from "../../services/apiTaller";
import type { UpdateTallerPayload } from "../../types/Taller";

// ----------------------------------------------------
// DATOS DE MUESTRA PARA SIMULAR LA CARGA
// ----------------------------------------------------
const MOCK_TEACHERS = [
    { id: 't1', name: 'Laura Gómez' },
    { id: 't2', name: 'Ricardo Pérez' },
    { id: 't3', name: 'Ana Fernández' }
];

const MOCK_TALLER_DATA = {
    id: '123',
    name: "Taller de Ilustración Digital Avanzada",
    description: "Un curso intensivo centrado en técnicas de ilustración con software profesional y tabletas gráficas.",
    cupo: 15,
    teacher: MOCK_TEACHERS[1].name, // Inicialmente asignado
    raw: {
        alumnos: [{ nombre: "Martín", apellido: "Soto" }, { nombre: "Valentina", apellido: "Rojas" }],
        dias: ["Lunes", "Miércoles"],
        hora_inicio: "18:00",
        hora_fin: "20:00",
        imageTaller: "https://images.unsplash.com/photo-1543286386-2e659304cc75?q=80&w=1600&auto=format&fit=crop",
    }
};

interface TallerFormState {
  name: string;
  description: string;
  cupo: number;
  teacherId: string;
  // Otros campos que desees hacer editables...
}

interface DetailTallerProps {
  id: string;
}

const TallerEdit: React.FC<DetailTallerProps> = ({ id }) => {
  const theme = useTheme();
  const [taller, setTaller] = useState<typeof MOCK_TALLER_DATA | null>(null);
  const [formData, setFormData] = useState<TallerFormState | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // --- SIMULACIÓN DE CARGA DE DATOS ---
  useEffect(() => {
    setLoading(true);
    // En una aplicación real, aquí llamarías a getTallerById(id)
    setTimeout(() => {
      const initialTeacher = MOCK_TEACHERS.find(t => t.name === MOCK_TALLER_DATA.teacher) || MOCK_TEACHERS[0];

      setTaller(MOCK_TALLER_DATA);
      setFormData({
        name: MOCK_TALLER_DATA.name,
        description: MOCK_TALLER_DATA.description,
        cupo: MOCK_TALLER_DATA.cupo,
        teacherId: initialTeacher.id, // Usamos el ID del docente para el estado
      });
      setLoading(false);
    }, 1000); 
  }, [id]);

  // --- MANEJADORES DE CAMBIOS ---
  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev!,
      [name]: name === 'cupo' ? parseInt(value, 10) || 0 : value,
    }));
  };

  const handleSelectChange = (e: any) => {
    setFormData((prev) => ({
      ...prev!,
      teacherId: e.target.value,
    }));
  };

  // --- LÓGICA DE GUARDADO ---
  const handleSave = async () => {
    if (!formData) return;
    setIsSaving(true);
    setError(null);
    try {
      const payload: UpdateTallerPayload = {
        name: formData.name,
        description: formData.description,
        cupo: formData.cupo,
        // teacher field in our Taller type is a string id — here we send the teacherId
        teacher: formData.teacherId || undefined,
      };

      await updateTaller(id, payload);
      setIsSaving(false);
      // show a clean toast/alert; for now keep alert to be simple
      alert("¡Taller guardado exitosamente!");
    } catch (err: any) {
      console.error("update error:", err);
      setError(err?.message || "Error al guardar taller");
      setIsSaving(false);
    }
  };

  const handleBackClick = () => {
    window.history.back();
  };

  if (loading) return <Typography sx={{ p: 3 }}>Cargando datos para edición...</Typography>;
  if (error) return <Typography color="error" sx={{ p: 3 }}>{error}</Typography>;
  if (!taller || !formData) return <Typography sx={{ p: 3 }}>No se encontraron datos para editar.</Typography>;

  // Datos derivados para visualización
  const cuposMaximos = formData.cupo;
  const cuposOcupados = taller.raw.alumnos.length;
  const docenteSeleccionado = MOCK_TEACHERS.find(t => t.id === formData.teacherId)?.name || "Sin asignar";
  const headerImage = taller.raw.imageTaller || null;

  // Días y horarios (se mantienen como solo lectura, pero se podría añadir un editor)
  const diasYHorarios = taller.raw.dias.map((dia: string) => ({ 
    dia, 
    desde: taller.raw.hora_inicio, 
    hasta: taller.raw.hora_fin 
  }));

  return (
    <Box sx={{ maxWidth: 1000, mx: "auto", mb: 5 }}>
      {/* Botón de Volver */}
      <Box sx={{ mb: 2 }}>
        <Button
          onClick={handleBackClick}
          startIcon={<ArrowBackRoundedIcon />}
          sx={{
            color: theme.palette.text.secondary,
            textTransform: "none",
            fontWeight: 600,
            fontSize: "0.9rem",
            px: 1,
            "&:hover": { bgcolor: alpha(theme.palette.primary.main, 0.04), color: theme.palette.primary.main },
          }}
        >
          Volver (sin guardar)
        </Button>
      </Box>

      <Card sx={{ borderRadius: 3, overflow: "visible", boxShadow: 4 }}>
        {/* Imagen de Cabecera (Se puede añadir un botón de "Cambiar Imagen" aquí) */}
        {headerImage && (
          <Box sx={{ width: "100%", height: 220, bgcolor: "grey.100" }}>
            <Box component="img" src={headerImage} alt={taller.name} sx={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </Box>
        )}

        <Box sx={{ p: 3 }}>
          {/* Nombre y Descripción EDITABLES */}
          <Box mb={3}>
            <TextField
              label="Nombre del Taller"
              name="name"
              value={formData.name}
              onChange={handleFormChange}
              fullWidth
              variant="outlined"
              size="small"
              sx={{ mb: 2 }}
            />
            <TextField
              label="Descripción"
              name="description"
              value={formData.description}
              onChange={handleFormChange}
              fullWidth
              multiline
              rows={3}
              variant="outlined"
              size="small"
            />
          </Box>

          <Stack direction="row" flexWrap="wrap" gap={2} mb={3} alignItems="center">
            {/* Campo Docente (Select) */}
            <FormControl sx={{ minWidth: 200 }} size="small">
              <InputLabel id="docente-label">Docente</InputLabel>
              <Select
                labelId="docente-label"
                value={formData.teacherId}
                label="Docente"
                onChange={handleSelectChange}
                startAdornment={<GroupsRoundedIcon sx={{ color: theme.palette.text.secondary, mr: 1 }} />}
              >
                {MOCK_TEACHERS.map((teacher) => (
                  <MenuItem key={teacher.id} value={teacher.id}>
                    {teacher.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Campo Cupos Máximos (TextField Number) */}
            <TextField
              label="Cupos Máximos"
              name="cupo"
              value={formData.cupo}
              onChange={handleFormChange}
              type="number"
              inputProps={{ min: cuposOcupados }} // El mínimo no puede ser menor a los inscritos
              size="small"
              sx={{ width: 150 }}
              InputProps={{
                startAdornment: <InfoRoundedIcon sx={{ color: theme.palette.text.secondary, mr: 1 }} />,
              }}
            />
            
            {/* Indicador de Cupos Ocupados (No editable) */}
            <Chip 
                label={`Cupos Ocupados: ${cuposOcupados}`} 
                color={cuposOcupados >= cuposMaximos ? "warning" : "default"} 
                size="medium"
            />
          </Stack>

          {/* Días y Horarios (Se mantienen como solo lectura en este ejemplo) */}
          <Box mb={2}>
            <Typography variant="subtitle2" fontWeight={600} color="text.primary" mb={1}>
              Días y Horarios (Configuración Externa)
            </Typography>
            <Stack direction="row" gap={1} flexWrap="wrap">
              {diasYHorarios.map((h, i) => (
                <Chip key={i} icon={<EventNoteRoundedIcon />} label={`${h.dia}: ${h.desde} - ${h.hasta}`} sx={{ bgcolor: theme.palette.grey[100], fontWeight: 500, fontSize: "0.8rem" }} />
              ))}
            </Stack>
          </Box>

          <Divider sx={{ my: 3 }} />

          {/* Botón de Guardar y Sección de Alumnos */}
          <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography variant="subtitle2" fontWeight={600} color="text.primary">
              Alumnos Inscritos ({cuposOcupados}) - Solo Lectura
            </Typography>
            
            <Button
              variant="contained"
              color="primary"
              onClick={handleSave}
              startIcon={<SaveRoundedIcon />}
              disabled={isSaving}
              sx={{ fontWeight: 600 }}
            >
              {isSaving ? 'Guardando...' : 'Guardar Cambios'}
            </Button>
          </Stack>

          {/* Lista de Alumnos (Se mantiene solo lectura) */}
          <Stack direction="row" gap={2} flexWrap="wrap">
            {taller.raw.alumnos.length === 0 ? (
              <Typography color="text.secondary">No hay alumnos inscriptos.</Typography>
            ) : (
              taller.raw.alumnos.map((al: any, i: number) => (
                <Card key={i} sx={{ width: 200, textAlign: "center", borderRadius: 2, p: 2, bgcolor: "#fdfdfd", boxShadow: 1 }}>
                    <Typography fontWeight={600} fontSize={14}>{al.nombre} {al.apellido}</Typography>
                    {/* Botón para desinscribir o ver perfil aquí si se necesita */}
                </Card>
              ))
            )}
          </Stack>
        </Box>
      </Card>
    </Box>
  );
};

export default TallerEdit;