"use client";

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
  Tooltip, // ✨ Agregado para mejor UX en iconos
  LinearProgress, // ✨ Agregado para el estado de carga
} from "@mui/material";
// Icons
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
import HistoryRoundedIcon from '@mui/icons-material/HistoryRounded'; // ✨ Ícono para historial
import ModalSucces from "../modalSucces/modalSucces";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getAlumnos, updateAlumno } from "../../services/apiAlumno";
import type { Alumno as AlumnoType } from "../../types/Alumno";

// Local Student view that keeps legacy fields used by the UI for backward compatibility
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

const StudentDetail = ({ onBack, student: initialStudent }: { onBack?: () => void, student: StudentView | null }) => {
  const theme = useTheme();
  const params = useParams();
  const idParam = (params as any)?.id as string | undefined;
  console.debug("StudentDetail idParam:", idParam);
  const [alumno, setAlumno] = useState<StudentView | null>(initialStudent);
  const [isEditing, setIsEditing] = useState(false);
  const [editedAlumno, setEditedAlumno] = useState<StudentView | null>(null);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<{ open: boolean; type: "success" | "error"; message: string }>({ open: false, type: "success", message: "" });


  useEffect(() => {
    // ... (Tu lógica de fetching se mantiene igual)
    const fetchAlumno = async () => {
      // 👇 Si ya tenemos initialStudent desde el servidor, usarlo directamente
      if (initialStudent) {
        const defaultAlumno: StudentView = {
          _id: undefined,
          firstName: "",
          lastName: "",
          birthDate: new Date().toISOString(),
          dni: "",
          motherPhone: null,
          fatherPhone: null,
          imageAlumno: null,
          createdAt: undefined,
          updatedAt: undefined,
          id_alumno: 0,
          nombre: "",
          apellido: "",
          direccion: "",
          telefono_madre: "",
          telefono_padre: "",
          comprobante: [],
          usuario: [],
          inscripciones: [],
        };

        const mapped: StudentView = {
          ...defaultAlumno,
          ...initialStudent,
          nombre: initialStudent.firstName,
          apellido: initialStudent.lastName,
          direccion: "",
          telefono_madre: initialStudent.motherPhone ?? null,
          telefono_padre: initialStudent.fatherPhone ?? null,
          inscripciones: [],
        };

        setAlumno(mapped);
        setEditedAlumno(mapped);
        setLoading(false);
        return;
      }

      // 👇 Si no hay initialStudent, hacer el fetch como antes (fallback)
      setLoading(true);
      try {
        const alumnos = await getAlumnos();
        const found = alumnos.find((a: any) =>
          (a._id && String(a._id) === idParam) ||
          (a.id_alumno && String(a.id_alumno) === idParam) ||
          (a.id && String(a.id) === idParam) ||
          (a.dni && String(a.dni) === idParam)
        );
        console.debug("StudentDetail fetched count:", alumnos.length, "found:", !!found);

        const defaultAlumno: StudentView = {
          _id: undefined,
          firstName: "",
          lastName: "",
          birthDate: new Date().toISOString(),
          dni: "",
          motherPhone: null,
          fatherPhone: null,
          imageAlumno: null,
          createdAt: undefined,
          updatedAt: undefined,
          id_alumno: 0,
          nombre: "",
          apellido: "",
          direccion: "",
          telefono_madre: "",
          telefono_padre: "",
          comprobante: [],
          usuario: [],
          inscripciones: [],
        };

        const mapped: StudentView | null = found
          ? {
            ...defaultAlumno,
            ...found,
            nombre: (found as any).nombre ?? found.firstName ?? "",
            apellido: (found as any).apellido ?? found.lastName ?? "",
            direccion: (found as any).direccion ?? "",
            telefono_madre: (found as any).telefono_madre ?? found.motherPhone ?? null,
            telefono_padre: (found as any).telefono_padre ?? found.fatherPhone ?? null,
            inscripciones: (found as any).inscripciones ?? [],
          }
          : null;

        setAlumno(mapped);
        setEditedAlumno(mapped ? { ...mapped } : null);
      } catch (e) {
        console.error("Error fetching alumno:", e);
        setAlumno(null);
      } finally {
        setLoading(false);
      }
    };

    fetchAlumno();
  }, [idParam, initialStudent]);

  const handleEditClick = () => {
    setIsEditing(true);
    setEditedAlumno(alumno);
  };

  const handleSaveClick = () => {
    // Llamada tipada a la API para actualizar alumno
    (async () => {
      if (!editedAlumno) return;
      try {
        setLoading(true);
        // Map StudentView -> UpdateAlumnoPayload (partial)
        const payload: any = {
          dni: editedAlumno.dni,
          firstName: editedAlumno.nombre ?? editedAlumno.firstName,
          lastName: editedAlumno.apellido ?? editedAlumno.lastName,
          motherPhone: editedAlumno.telefono_madre ?? editedAlumno.motherPhone,
          fatherPhone: editedAlumno.telefono_padre ?? editedAlumno.fatherPhone,
          birthDate: editedAlumno.birthDate,
        };

        const id = (editedAlumno as any)?._id ?? (editedAlumno as any)?.id ?? (editedAlumno as any)?.id_alumno;
        if (id) {
          const updated = await updateAlumno(String(id), payload);
          // Map response back to StudentView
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

  const currentAlumno = isEditing ? editedAlumno : alumno;

  if (loading) return (
    <Box sx={{ maxWidth: 700, mx: "auto", mt: 4 }}>
      <Typography variant="h6" color="text.secondary" align="center" mb={2}>Cargando detalle del alumno...</Typography>
      <LinearProgress sx={{ borderRadius: 1 }} />
    </Box>
  );
  if (!currentAlumno) return <div>No se encontró el alumno.</div>;

  // ✨ Define colores basados en el tema o en la paleta de la imagen
  const primaryColor = theme.palette.primary.main; // Azul o color principal del tema
  const secondaryColor = "#009688"; // El verde usado en tu header
  const dangerColor = theme.palette.error.main; // Rojo para advertencia o peligro
  const warningColor = theme.palette.warning.main; // Naranja para pendiente
  const successColor = theme.palette.success.main; // Verde para activo o llamar


  return (
    <Fade in timeout={600}>
      <Box>
        <Box sx={{ width: "100%", maxWidth: 1200, mx: "auto", px: { xs: 2, md: 0 } }}>
          {/* Botón de volver fuera de la card */}
          <Box sx={{ mb: 2 }}>
            <Button
              onClick={handleBackClick}
              startIcon={<ArrowBackRoundedIcon />}
              sx={{
                color: theme.palette.text.secondary,
                textTransform: "none",
                fontWeight: 600,
                fontSize: "0.95rem", // Ligeramente más grande
                px: 1,
                "&:hover": {
                  bgcolor: alpha(primaryColor, 0.08), // Usar primaryColor
                  color: primaryColor,
                }
              }}
            >
              Volver atrás
            </Button>
          </Box>

          {/* Card principal con estética mejorada */}
          <Box
            sx={{
              bgcolor: "white",
              borderRadius: 3,
              overflow: "hidden",
              boxShadow: "0 15px 40px rgba(0,0,0,0.1)", // Sombra más profunda pero suave
              border: `1px solid ${alpha(theme.palette.grey[300], 0.5)}`,
            }}
          >
            {/* Header con gradiente sutil y color secundario */}
            <Box
              sx={{
                background: `linear-gradient(90deg, ${secondaryColor} 0%, ${alpha(secondaryColor, 0.85)} 100%)`, // ✨ Gradiente sutil
                p: isEditing ? 3 : 2, // Más padding en modo edición
                color: "white",
                position: 'relative'
              }}
            >
              <Box display="flex" alignItems="flex-start" gap={2}>
                <Avatar
                  src={currentAlumno.imageAlumno ?? "https://i.pravatar.cc/150?u=" + currentAlumno.dni}
                  sx={{
                    width: isEditing ? 80 : 64, // Un poco más grande para destacar
                    height: isEditing ? 80 : 64,
                    border: "4px solid rgba(255,255,255,0.4)", // Borde más grueso
                    boxShadow: "0 6px 20px rgba(0,0,0,0.2)",
                    flexShrink: 0,
                    transition: 'all 0.3s ease-in-out',
                  }}
                />

                <Box sx={{ flex: 1, minWidth: 0, pt: isEditing ? 0 : 0.5 }}>
                  {!isEditing ? (
                    <>
                      <Typography variant="h5" fontWeight={700} sx={{ mb: 0.5 }}>
                        {currentAlumno.nombre} {currentAlumno.apellido}
                      </Typography>
                      <Box display="flex" alignItems="center" gap={1} mb={1}>
                        <BadgeRoundedIcon sx={{ fontSize: 18, color: 'rgba(255,255,255,0.8)' }} />
                        <Typography variant="body1" sx={{ opacity: 0.9, fontWeight: 500 }}>
                          DNI: {currentAlumno.dni}
                        </Typography>
                      </Box>
                    </>
                  ) : (
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                      {/* Campos de texto en modo edición */}
                      <Box sx={{ display: "flex", gap: 1.5 }}>
                        <TextField
                          value={editedAlumno?.nombre || ""}
                          onChange={(e) => handleInputChange('nombre', e.target.value)}
                          label="Nombre" // ✨ Añadir label para claridad
                          variant="filled" // ✨ Usar 'filled' para que se integre mejor con el fondo de color
                          size="small"
                          sx={{
                            flex: 1,
                            '& .MuiFilledInput-root': {
                              bgcolor: 'rgba(255,255,255,0.95)',
                              borderRadius: 1.5,
                              height: 40, // Altura uniforme
                              transition: 'all 0.3s',
                              '&:before, &:after': { display: 'none' }, // Eliminar líneas de filled
                              '&:hover': { bgcolor: 'white !important' },
                            },
                            '& .MuiInputLabel-root': { color: secondaryColor },
                          }}
                        />
                        <TextField
                          value={editedAlumno?.apellido || ""}
                          onChange={(e) => handleInputChange('apellido', e.target.value)}
                          label="Apellido"
                          variant="filled"
                          size="small"
                          sx={{
                            flex: 1,
                            '& .MuiFilledInput-root': {
                              bgcolor: 'rgba(255,255,255,0.95)',
                              borderRadius: 1.5,
                              height: 40,
                              transition: 'all 0.3s',
                              '&:before, &:after': { display: 'none' },
                              '&:hover': { bgcolor: 'white !important' },
                            },
                            '& .MuiInputLabel-root': { color: secondaryColor },
                          }}
                        />
                      </Box>
                      <TextField
                        value={editedAlumno?.dni || ""}
                        onChange={(e) => handleInputChange('dni', e.target.value)}
                        label="DNI"
                        variant="filled"
                        size="small"
                        sx={{
                          width: 140,
                          '& .MuiFilledInput-root': {
                            bgcolor: 'rgba(255,255,255,0.9)',
                            fontSize: '0.9rem',
                            borderRadius: 1.5,
                            height: 36,
                            transition: 'all 0.3s',
                            '&:before, &:after': { display: 'none' },
                            '&:hover': { bgcolor: 'white !important' },
                          },
                          '& .MuiInputLabel-root': { color: secondaryColor },
                        }}
                      />
                    </Box>
                  )}
                </Box>

                {/* Botones de acción (Editar/Guardar/Cancelar) */}
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                  {!isEditing ? (
                    <Tooltip title="Editar Información" arrow>
                      <IconButton
                        onClick={handleEditClick}
                        sx={{
                          bgcolor: "rgba(255,255,255,0.2)",
                          color: "white",
                          "&:hover": { bgcolor: "rgba(255,255,255,0.35)" },
                          width: 44, // Un poco más grandes
                          height: 44,
                          transition: 'all 0.2s ease',
                        }}
                      >
                        <EditRoundedIcon />
                      </IconButton>
                    </Tooltip>
                  ) : (
                    <Stack direction="row" spacing={1}>
                      <Tooltip title="Guardar Cambios" arrow>
                        <IconButton
                          onClick={handleSaveClick}
                          sx={{
                            bgcolor: successColor, // Color de éxito del tema
                            color: "white",
                            "&:hover": { bgcolor: alpha(successColor, 0.8) },
                            width: 44,
                            height: 44,
                          }}
                        >
                          <SaveRoundedIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Cancelar Edición" arrow>
                        <IconButton
                          onClick={handleCancelClick}
                          sx={{
                            bgcolor: dangerColor, // Color de error/peligro del tema
                            color: "white",
                            "&:hover": { bgcolor: alpha(dangerColor, 0.8) },
                            width: 44,
                            height: 44,
                          }}
                        >
                          <CancelRoundedIcon />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  )}
                </Box>
              </Box>
            </Box>

            {/* Contenido principal con Cards de secciones */}
            <Box sx={{ p: 3 }}> {/* Más padding general */}

              {/* Información Personal - Mover el estado para mantener el patrón */}
              <Box sx={{ mb: 3 }}>
                <Typography
                  variant="subtitle1" // Subtítulo más prominente
                  fontWeight={700}
                  color="text.primary"
                  sx={{ mb: 1.5, display: "flex", alignItems: "center", gap: 1 }}
                >
                  <PersonRoundedIcon color="primary" sx={{ fontSize: 20 }} />
                  Información Personal
                </Typography>

                <Card
                  sx={{
                    bgcolor: alpha(theme.palette.primary.main, 0.05), // Fondo más marcado con el color principal
                    border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
                    borderRadius: 2.5, // Más redondeado
                    boxShadow: "0 2px 8px rgba(0,0,0,0.05)", // Sombra sutil
                  }}
                >
                  <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
                    <Stack direction="row" alignItems="center" justifyContent="space-between">
                      <Box display="flex" alignItems="center" gap={1.5}>
                        <CakeRoundedIcon color="primary" sx={{ fontSize: 24 }} />
                        <Typography variant="body1" fontWeight={500}>
                          {new Date(currentAlumno.birthDate).toLocaleDateString('es-AR', { year: 'numeric', month: 'long', day: 'numeric' })}
                        </Typography>
                      </Box>

                      <Chip
                        icon={<CheckCircleRoundedIcon sx={{ fontSize: 18 }} />}
                        label="Activo"
                        color="success"
                        variant="filled" // Usar filled para darle más peso
                        size="medium"
                        sx={{ fontSize: "0.8rem", fontWeight: 600, height: 28 }}
                      />
                    </Stack>
                  </CardContent>
                </Card>
              </Box>

              <Divider sx={{ my: 1.5 }} />

              {/* Contactos */}
              <Box sx={{ mb: 3 }}>
                <Typography
                  variant="subtitle1"
                  fontWeight={700}
                  color="text.primary"
                  sx={{ mb: 1.5, display: "flex", alignItems: "center", gap: 1 }}
                >
                  <PhoneRoundedIcon color="success" sx={{ fontSize: 20 }} />
                  Contactos de Emergencia
                </Typography>

                <Stack spacing={2}> {/* Más espacio entre tarjetas de contacto */}
                  {/* Tarjeta de Contacto - Madre */}
                  {['telefono_madre', 'telefono_padre'].map((fieldKey, index) => {
                    const phone = currentAlumno[fieldKey as keyof StudentView] as string | null;
                    const label = index === 0 ? "Teléfono de Mamá" : "Teléfono de Papá";
                    const isFilled = phone && phone.trim() !== "";

                    return (
                      <Card
                        key={fieldKey}
                        sx={{
                          border: `1px solid ${alpha(successColor, 0.3)}`,
                          borderRadius: 2.5,
                          boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
                          transition: "all 0.2s ease",
                          "&:hover": {
                            boxShadow: `0 4px 12px ${alpha(successColor, 0.15)}`,
                            transform: "translateY(-2px)",
                          }
                        }}
                      >
                        <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
                          <Box display="flex" alignItems="center" justifyContent="space-between">
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                              <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
                                {label}
                              </Typography>
                              {!isEditing ? (
                                <Typography variant="body1" fontWeight={600} color={isFilled ? 'text.primary' : 'text.disabled'}>
                                  {isFilled ? phone : 'No registrado'}
                                </Typography>
                              ) : (
                                <Box sx={{ mt: 0.5 }}>
                                  <TextField
                                    value={editedAlumno?.[fieldKey as keyof StudentView] || ""}
                                    onChange={(e) => handleInputChange(fieldKey as keyof StudentView, e.target.value)}
                                    variant="outlined"
                                    size="small"
                                    fullWidth
                                    placeholder="Ingrese número de teléfono"
                                    sx={{
                                      '& .MuiOutlinedInput-root': {
                                        bgcolor: alpha(successColor, 0.05),
                                        borderRadius: 1.5,
                                        '& fieldset': {
                                          borderColor: alpha(successColor, 0.4),
                                        },
                                        '&:hover fieldset': {
                                          borderColor: successColor,
                                        },
                                        '&.Mui-focused fieldset': {
                                          borderColor: successColor,
                                          borderWidth: '2px', // Más visible en foco
                                        }
                                      }
                                    }}
                                  />
                                </Box>
                              )}
                            </Box>
                            {!isEditing && isFilled && (
                              <Tooltip title={`Llamar a ${label}`} arrow>
                                <IconButton
                                  color="success"
                                  size="large"
                                  onClick={() => window.location.href = `tel:${phone}`}
                                  sx={{
                                    ml: 2,
                                    bgcolor: alpha(successColor, 0.1),
                                    "&:hover": { bgcolor: alpha(successColor, 0.2) }
                                  }}
                                >
                                  <CallRoundedIcon />
                                </IconButton>
                              </Tooltip>
                            )}
                          </Box>
                        </CardContent>
                      </Card>
                    );
                  })}
                </Stack>
              </Box>

              <Divider sx={{ my: 1.5 }} />

              {/* Estado de Pagos - Destacar más el warning */}
              <Box>
                <Typography
                  variant="subtitle1"
                  fontWeight={700}
                  color="text.primary"
                  sx={{ mb: 1.5, display: "flex", alignItems: "center", gap: 1 }}
                >
                  <PaymentRoundedIcon color="warning" sx={{ fontSize: 20 }} />
                  Estado Administrativo
                </Typography>

                <Card
                  sx={{
                    bgcolor: alpha(warningColor, 0.1), // Fondo más intenso
                    border: `2px solid ${alpha(warningColor, 0.4)}`, // Borde más grueso y visible
                    borderRadius: 2.5,
                    boxShadow: "0 4px 12px rgba(255,152,0,0.15)", // Sombra de advertencia
                  }}
                >
                  <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
                    <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                      <Box display="flex" alignItems="center" gap={1.5}>
                        <Box
                          sx={{
                            bgcolor: warningColor, // Fondo sólido
                            p: 1,
                            borderRadius: 1.5, // Ligeramente menos redondeado que el icono
                            color: 'white',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 2px 6px rgba(255,152,0,0.4)'
                          }}
                        >
                          <WarningAmberRoundedIcon sx={{ fontSize: 20 }} />
                        </Box>
                        <Box>
                          <Typography variant="body1" fontWeight={700}>
                            Cuota Mensual
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Vencimiento: 15 de cada mes
                          </Typography>
                        </Box>
                      </Box>
                      <Chip
                        label="Pendiente"
                        color="warning"
                        variant="filled" // Lleno para más impacto
                        sx={{ fontWeight: 700, ml: "auto", fontSize: "0.8rem", height: 28 }}
                      />
                    </Box>

                    <Box display="flex" gap={2} flexWrap="wrap" justifyContent="flex-end">
                      <Button
                        variant="contained"
                        startIcon={<PaymentRoundedIcon />}
                        size="large" // Botones más grandes
                        sx={{
                          bgcolor: warningColor,
                          color: "white",
                          fontWeight: 700,
                          textTransform: "uppercase", // Mayúsculas
                          borderRadius: 2,
                          fontSize: "0.9rem",
                          px: 2,
                          py: 1,
                          "&:hover": {
                            bgcolor: theme.palette.warning.dark,
                          }
                        }}
                      >
                        Pagar Ahora
                      </Button>
                      <Button
                        variant="outlined"
                        startIcon={<HistoryRoundedIcon />} // ✨ Ícono para historial
                        size="large"
                        sx={{
                          borderColor: warningColor,
                          color: warningColor,
                          fontWeight: 700,
                          textTransform: "uppercase",
                          borderRadius: 2,
                          fontSize: "0.9rem",
                          px: 2,
                          py: 1,
                          "&:hover": {
                            bgcolor: alpha(warningColor, 0.05)
                          }
                        }}
                      >
                        Ver Historial
                      </Button>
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

export default StudentDetail;