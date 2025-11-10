import {
  Box,
  Typography,
  Avatar,
  Chip,
  Stack,
  IconButton,
  Button,
  Card,
  CardContent,
  Fade,
  useTheme,
  alpha,
  Divider,
  TextField,
} from "@mui/material";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import BadgeRoundedIcon from "@mui/icons-material/BadgeRounded";
import CakeRoundedIcon from "@mui/icons-material/CakeRounded";
import PhoneRoundedIcon from "@mui/icons-material/PhoneRounded";
import PaymentRoundedIcon from "@mui/icons-material/PaymentRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import CallRoundedIcon from "@mui/icons-material/CallRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import SaveRoundedIcon from "@mui/icons-material/SaveRounded";
import CancelRoundedIcon from "@mui/icons-material/CancelRounded";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import ModalSucces from "../modalSucces/modalSucces"; // Asumo que este componente existe

import { useEffect, useState } from "react";
import { getAlumnos, updateAlumno } from "../../services/apiAlumno"; // Asumo que estos servicios existen
import type { Alumno as AlumnoType, UpdateAlumnoPayload } from "../../types/Alumno"; // Asumo que este tipo existe

// Tipos locales (manteniendo tu definición)
type InscripcionLike = any;
type StudentView = AlumnoType & {
  id_alumno?: any;
  nombre?: string;
  apellido?: string;
  direccion?: string;
  telefono_madre?: string | null;
  telefono_padre?: string | null;
  comprobante?: any[];
  usuario?: any[];
  inscripciones?: InscripcionLike[];
};

const StudentEdit = ({ onBack, student }: { onBack?: () => void; student?: AlumnoType | null }) => {
  const theme = useTheme();
  const [alumno, setAlumno] = useState<StudentView | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedAlumno, setEditedAlumno] = useState<StudentView | null>(null);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<{ open: boolean; type: "success" | "error"; message: string }>({ open: false, type: "success", message: "" });


  // --- Lógica de Carga (Mantenida) ---
  useEffect(() => {
    const init = async () => {
      setLoading(true);
      try {
        if (student) {
          // map incoming student to StudentView
          const mapped: StudentView = {
            ...(student as any),
            id_alumno: (student as any)._id ?? (student as any).id ?? (student as any).id_alumno ?? 0,
            nombre: (student as any).nombre ?? (student as any).firstName ?? "",
            apellido: (student as any).apellido ?? (student as any).lastName ?? "",
            direccion: (student as any).direccion ?? "",
            telefono_madre: (student as any).telefono_madre ?? (student as any).motherPhone ?? null,
            telefono_padre: (student as any).telefono_padre ?? (student as any).fatherPhone ?? null,
            comprobante: (student as any).comprobante ?? [],
            usuario: (student as any).usuario ?? [],
            inscripciones: (student as any).inscripciones ?? [],
          };
          setAlumno(mapped);
          setEditedAlumno({ ...mapped });
        } else {
          // fallback: fetch all and pick first (previous behavior required dni param)
          const alumnos = await getAlumnos();
          const found = alumnos[0] ?? null;
          if (found) {
            const mapped: StudentView = {
              ...(found as any),
              id_alumno: (found as any)._id ?? (found as any).id ?? (found as any).id_alumno ?? 0,
              nombre: (found as any).nombre ?? (found as any).firstName ?? "",
              apellido: (found as any).apellido ?? (found as any).lastName ?? "",
              direccion: (found as any).direccion ?? "",
              telefono_madre: (found as any).telefono_madre ?? (found as any).motherPhone ?? null,
              telefono_padre: (found as any).telefono_padre ?? (found as any).fatherPhone ?? null,
              comprobante: (found as any).comprobante ?? [],
              usuario: (found as any).usuario ?? [],
              inscripciones: (found as any).inscripciones ?? [],
            };
            setAlumno(mapped);
            setEditedAlumno({ ...mapped });
          } else {
            setAlumno(null);
          }
        }
      } catch (e) {
        setAlumno(null);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [student]);


  // --- Manejadores de Estado (Mantenidos) ---
  const handleEditClick = () => {
    setIsEditing(true);
    setEditedAlumno(alumno);
  };

  const handleSaveClick = () => {
    // Llama a la API para actualizar (manteniendo tu lógica)
    (async () => {
      if (!editedAlumno) return;
      try {
        setLoading(true);
        const payload: UpdateAlumnoPayload = {
          dni: editedAlumno.dni,
          firstName: editedAlumno.nombre ?? editedAlumno.firstName,
          lastName: editedAlumno.apellido ?? editedAlumno.lastName,
          motherPhone: editedAlumno.telefono_madre ?? editedAlumno.motherPhone,
          fatherPhone: editedAlumno.telefono_padre ?? editedAlumno.fatherPhone,
          birthDate: editedAlumno.birthDate,
          // Puedes añadir 'direccion' aquí si la API lo soporta
        };

        const id = (editedAlumno as any)?._id ?? (editedAlumno as any)?.id ?? (editedAlumno as any)?.id_alumno;
        if (id) {
          const updated = await updateAlumno(String(id), payload);
          // Mapear respuesta de vuelta
          const updatedView: StudentView = {
            ...(updated as any),
            nombre: (updated as any).nombre ?? (updated as any).firstName,
            apellido: (updated as any).apellido ?? (updated as any).lastName,
            telefono_madre: (updated as any).telefono_madre ?? (updated as any).motherPhone ?? null,
            telefono_padre: (updated as any).telefono_padre ?? (updated as any).fatherPhone ?? null,
            inscripciones: (updated as any).inscripciones ?? [],
          };
          setAlumno(updatedView);
          setEditedAlumno(updatedView);
          setModal({ open: true, type: "success", message: "Alumno actualizado correctamente." });
        }
      } catch (err: any) {
        setModal({ open: true, type: "error", message: err?.message || "Error al actualizar alumno" });
      } finally {
        setLoading(false);
        setIsEditing(false);
      }
    })();
  };

  const handleCancelClick = () => {
    setIsEditing(false);
    setEditedAlumno(alumno);
  };

  const handleInputChange = (field: keyof StudentView, value: string | number) => {
    setEditedAlumno((prev) => (prev ? { ...prev, [field]: value } : prev));
  };

  const handleBackClick = () => {
    if (onBack) {
      onBack();
    } else {
      window.history.back();
    }
  };


  // --- Renderización ---
  const currentAlumno = isEditing ? editedAlumno : alumno;

  if (loading) return <div>Cargando...</div>;
  if (!currentAlumno) return <div>No se encontró el alumno.</div>;

  return (
    <Fade in timeout={600}>
      <Box>
        <Box sx={{ maxWidth: 700, mx: "auto" }}>
          {/* Botón de volver */}
          <Box sx={{ mb: 2 }}>
            <Button
              onClick={handleBackClick}
              startIcon={<ArrowBackRoundedIcon />}
              sx={{
                color: theme.palette.text.secondary, textTransform: "none", fontWeight: 600, fontSize: "0.9rem", px: 1,
                "&:hover": { bgcolor: alpha(theme.palette.primary.main, 0.04), color: theme.palette.primary.main }
              }}
            >
              Volver atrás
            </Button>
          </Box>

          {/* Card principal */}
          <Box
            sx={{
              bgcolor: "white", borderRadius: 3, overflow: "hidden", boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
              border: `1px solid ${alpha(theme.palette.grey[300], 0.3)}`,
            }}
          >
            {/* Header con gradiente sutil */}
            <Box sx={{ background: "#009688", p: 2, color: "white" }}>
              <Box display="flex" alignItems="flex-start" gap={2}>
                <Avatar
                  src={"https://i.pravatar.cc/150?u=" + currentAlumno.dni}
                  sx={{ width: 60, height: 60, border: "3px solid rgba(255,255,255,0.2)", boxShadow: "0 4px 16px rgba(0,0,0,0.15)", flexShrink: 0 }}
                />

                <Box sx={{ flex: 1, minWidth: 0 }}>
                  {!isEditing ? (
                    <>
                      <Typography variant="h6" fontWeight={700} sx={{ mb: 0.2 }}>
                        {currentAlumno.nombre} {currentAlumno.apellido}
                      </Typography>
                      <Box display="flex" alignItems="center" gap={1} mb={1}>
                        <BadgeRoundedIcon sx={{ fontSize: 15 }} />
                        <Typography variant="body2" sx={{ opacity: 0.9 }}>
                          DNI: {currentAlumno.dni}
                        </Typography>
                      </Box>
                    </>
                  ) : (
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, mt: 1 }}>
                      {/* FILA 1: Nombre y Apellido EDITABLES */}
                      <Box sx={{ display: "flex", gap: 1.5 }}>
                        <TextField
                          value={editedAlumno?.nombre || ""}
                          onChange={(e) => handleInputChange('nombre', e.target.value)}
                          placeholder="Nombre"
                          variant="outlined"
                          size="small"
                          sx={{ flex: 1, '& .MuiOutlinedInput-root': { bgcolor: 'rgba(255,255,255,0.95)', fontSize: '1rem', fontWeight: 600, borderRadius: 1.5, height: 36 } }}
                          inputProps={{ style: { color: theme.palette.primary.main } }}
                        />
                        <TextField
                          value={editedAlumno?.apellido || ""}
                          onChange={(e) => handleInputChange('apellido', e.target.value)}
                          placeholder="Apellido"
                          variant="outlined"
                          size="small"
                          sx={{ flex: 1, '& .MuiOutlinedInput-root': { bgcolor: 'rgba(255,255,255,0.95)', fontSize: '1rem', fontWeight: 600, borderRadius: 1.5, height: 36 } }}
                          inputProps={{ style: { color: theme.palette.primary.main } }}
                        />
                      </Box>
                      {/* FILA 2: DNI NO EDITABLE EN EL HEADER (Opcional: puedes hacerlo editable si lo necesitas) */}
                      <Box display="flex" alignItems="center" gap={1} sx={{ mt: 0.5 }}>
                          <BadgeRoundedIcon sx={{ fontSize: 15, opacity: 0.8 }} />
                          <Typography variant="body2" sx={{ opacity: 0.9 }}>
                            DNI: {currentAlumno.dni} (No editable aquí)
                          </Typography>
                      </Box>
                    </Box>
                  )}
                </Box>

                {/* Botones de acción (Editar/Guardar/Cancelar) */}
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, alignItems: 'flex-end' }}>
                  {!isEditing ? (
                    <IconButton
                      onClick={handleEditClick}
                      sx={{ bgcolor: "rgba(255,255,255,0.15)", color: "white", "&:hover": { bgcolor: "rgba(255,255,255,0.25)" }, width: 40, height: 40 }}
                    >
                      <EditRoundedIcon />
                    </IconButton>
                  ) : (
                    <Box sx={{ display: "flex", gap: 1 }}>
                      <IconButton
                        onClick={handleSaveClick}
                        sx={{ bgcolor: "rgba(76, 175, 80, 0.9)", color: "white", "&:hover": { bgcolor: "rgba(76, 175, 80, 1)" }, width: 40, height: 40 }}
                        disabled={loading} // Deshabilitar si está guardando
                      >
                        <SaveRoundedIcon />
                      </IconButton>
                      <IconButton
                        onClick={handleCancelClick}
                        sx={{ bgcolor: "rgba(244, 67, 54, 0.9)", color: "white", "&:hover": { bgcolor: "rgba(244, 67, 54, 1)" }, width: 40, height: 40 }}
                      >
                        <CancelRoundedIcon />
                      </IconButton>
                    </Box>
                  )}
                </Box>
              </Box>
            </Box>

            {/* Contenido principal */}
            <Box sx={{ p: 2 }}>
              {/* Información Personal (Manteniendo el estilo original) */}
              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" fontWeight={700} color="text.primary" sx={{ mb: 1.2, display: "flex", alignItems: "center", gap: 1 }}>
                  <PersonRoundedIcon sx={{ color: "#009688", fontSize: 18 }} />
                  Información Personal
                </Typography>
                <Card sx={{ bgcolor: alpha(theme.palette.primary.main, 0.02), border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`, borderRadius: 2, boxShadow: "none" }}>
                  <CardContent sx={{ p: 1.2 }}>
                    <Box display="flex" alignItems="center" gap={1}>
                      <Box sx={{ p: 1, borderRadius: 2 }}><CakeRoundedIcon sx={{ color: "#009688", fontSize: 20 }} /></Box>
                      <Box sx={{ flex: 1 }}>
                          {/* Aquí podrías añadir la fecha de nacimiento (birthDate) editable */}
                          <Typography variant="body2" fontWeight={500} color="text.secondary">Fecha de Nacimiento: {new Date(currentAlumno.birthDate).toLocaleDateString()}</Typography>
                      </Box>
                      <Box sx={{ ml: "auto" }}>
                        <Chip
                          icon={<CheckCircleRoundedIcon sx={{ fontSize: 16 }} />}
                          label="Activo"
                          color="success"
                          variant="outlined"
                          size="small"
                          sx={{ fontSize: "0.75rem", height: 20 }}
                        />
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Box>

              {/* Contactos */}
              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" fontWeight={700} color="text.primary" sx={{ mb: 1.2, display: "flex", alignItems: "center", gap: 1 }}>
                  <PhoneRoundedIcon color="success" sx={{ fontSize: 18 }} />
                  Contactos
                </Typography>

                <Stack spacing={1.2}>
                  {/* Tarjeta de Teléfono de Mamá */}
                  <Card sx={{ border: `1px solid ${alpha(theme.palette.success.main, 0.2)}`, borderRadius: 2, boxShadow: "none", transition: "all 0.2s ease", "&:hover": { boxShadow: `0 4px 12px ${alpha(theme.palette.success.main, 0.12)}`, transform: "translateY(-1px)" } }}>
                    <CardContent sx={{ p: 1.2 }}>
                      <Box display="flex" alignItems="center" justifyContent="space-between">
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="caption" color="text.secondary" sx={{ mb: 0.2 }}>Teléfono de Mamá</Typography>
                          {!isEditing ? (
                            <Typography variant="body2" fontWeight={600}>{currentAlumno.telefono_madre}</Typography>
                          ) : (
                            <Box sx={{ mt: 0.5 }}>
                              <TextField
                                value={editedAlumno?.telefono_madre || ""}
                                onChange={(e) => handleInputChange('telefono_madre', e.target.value)}
                                variant="outlined"
                                size="small"
                                fullWidth
                                placeholder="Ej: +54 9 11 1234-5678"
                                sx={{ '& .MuiOutlinedInput-root': { bgcolor: alpha(theme.palette.success.main, 0.02), '& fieldset': { borderColor: alpha(theme.palette.success.main, 0.3) }, '&:hover fieldset': { borderColor: theme.palette.success.main }, '&.Mui-focused fieldset': { borderColor: theme.palette.success.main } } }}
                              />
                            </Box>
                          )}
                        </Box>
                        {!isEditing && (
                          <Button variant="contained" size="small" startIcon={<CallRoundedIcon />}
                            sx={{ bgcolor: theme.palette.success.main, textTransform: "none", borderRadius: 2, fontSize: "0.85rem", py: 0.3, px: 1, ml: 2 }}>Llamar</Button>
                        )}
                      </Box>
                    </CardContent>
                  </Card>

                  {/* Tarjeta de Teléfono de Papá */}
                  <Card sx={{ border: `1px solid ${alpha(theme.palette.success.main, 0.2)}`, borderRadius: 2, boxShadow: "none", transition: "all 0.2s ease", "&:hover": { boxShadow: `0 4px 12px ${alpha(theme.palette.success.main, 0.12)}`, transform: "translateY(-1px)" } }}>
                    <CardContent sx={{ p: 1.2 }}>
                      <Box display="flex" alignItems="center" justifyContent="space-between">
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="caption" color="text.secondary" sx={{ mb: 0.2 }}>Teléfono de Papá</Typography>
                          {!isEditing ? (
                            <Typography variant="body2" fontWeight={600}>{currentAlumno.telefono_padre}</Typography>
                          ) : (
                            <Box sx={{ mt: 0.5 }}>
                              <TextField
                                value={editedAlumno?.telefono_padre || ""}
                                onChange={(e) => handleInputChange('telefono_padre', e.target.value)}
                                variant="outlined"
                                size="small"
                                fullWidth
                                placeholder="Ej: +54 9 11 1234-5678"
                                sx={{ '& .MuiOutlinedInput-root': { bgcolor: alpha(theme.palette.success.main, 0.02), '& fieldset': { borderColor: alpha(theme.palette.success.main, 0.3) }, '&:hover fieldset': { borderColor: theme.palette.success.main }, '&.Mui-focused fieldset': { borderColor: theme.palette.success.main } } }}
                              />
                            </Box>
                          )}
                        </Box>
                        {!isEditing && (
                          <Button variant="contained" size="small" startIcon={<CallRoundedIcon />}
                            sx={{ bgcolor: theme.palette.success.main, textTransform: "none", borderRadius: 2, fontSize: "0.85rem", py: 0.3, px: 1, ml: 2 }}>Llamar</Button>
                        )}
                      </Box>
                    </CardContent>
                  </Card>
                </Stack>
              </Box>

              <Divider sx={{ my: 1.5 }} />

              {/* Estado de Pagos - NO EDITABLE */}
              <Box>
                <Typography variant="subtitle2" fontWeight={700} color="text.primary" sx={{ mb: 1.2, display: "flex", alignItems: "center", gap: 1 }}>
                  <PaymentRoundedIcon color="warning" sx={{ fontSize: 18 }} />
                  Estado Administrativo
                </Typography>

                <Card sx={{ bgcolor: alpha(theme.palette.warning.main, 0.05), border: `2px solid ${alpha(theme.palette.warning.main, 0.2)}`, borderRadius: 2, boxShadow: "none" }}>
                  <CardContent sx={{ p: 1.2 }}>
                    <Box display="flex" alignItems="center" justifyContent="space-between" mb={1}>
                      <Box display="flex" alignItems="center" gap={1.2}>
                        <Box sx={{ bgcolor: alpha(theme.palette.warning.main, 0.15), p: 1, borderRadius: 2, color: theme.palette.warning.main }}>
                          <WarningAmberRoundedIcon sx={{ fontSize: 18 }} />
                        </Box>
                        <Box>
                          <Typography variant="body2" fontWeight={600}>Cuota Mensual</Typography>
                          <Typography variant="caption" color="text.secondary">Vencimiento: 15 de cada mes</Typography>
                        </Box>
                      </Box>
                      <Chip label="Pendiente" color="warning" sx={{ fontWeight: 600, ml: "auto", fontSize: "0.75rem", height: 20 }} />
                    </Box>

                    <Box display="flex" gap={1.2} flexWrap="wrap">
                      <Button variant="contained" startIcon={<PaymentRoundedIcon />}
                        sx={{ bgcolor: theme.palette.warning.main, color: "white", fontWeight: 600, textTransform: "none", borderRadius: 2, fontSize: "0.85rem", py: 0.3, px: 1.2 }}>Pagar Ahora</Button>
                      <Button variant="outlined"
                        sx={{ borderColor: theme.palette.warning.main, color: theme.palette.warning.main, fontWeight: 600, textTransform: "none", borderRadius: 2, fontSize: "0.85rem", py: 0.3, px: 1.2 }}>Ver Historial</Button>
                    </Box>
                  </CardContent>
                </Card>
              </Box>
            </Box>
          </Box>
        </Box>
        <ModalSucces {...(modal as any)} onClose={() => setModal({ ...modal, open: false })} />
      </Box>
    </Fade>
  );
}

export default StudentEdit;