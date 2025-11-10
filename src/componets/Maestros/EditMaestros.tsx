import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Avatar,
  Chip,
  Stack,
  IconButton,
  Fade,
  useTheme,
  alpha,
  Button,
  Card,
  CardContent,
  TextField, // Componente clave para la edición
} from "@mui/material";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import SaveRoundedIcon from "@mui/icons-material/SaveRounded";
import CancelRoundedIcon from "@mui/icons-material/CancelRounded";
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import PhoneRoundedIcon from "@mui/icons-material/PhoneRounded";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import { getTeacherById, updateTeacher } from "../../services/apiMaestro";
import type { Maestro } from "../../types/Maestro";
import ModalSucces from "../modalSucces/modalSucces";

interface DetailTeacherProps {
  id?: string | number;
  teacher?: Maestro | null;
  onBack?: () => void;
}

const TeacherEdit: React.FC<DetailTeacherProps> = ({ id, teacher, onBack }) => {
  const theme = useTheme();
  const [docente, setDocente] = useState<Maestro | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedDocente, setEditedDocente] = useState<Maestro | null>(null);
  const [modal, setModal] = useState<{ open: boolean; variant: "error" | "success" | "warning"; message: string }>({ open: false, variant: "success", message: "" });

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        if (teacher) {
          setDocente(teacher);
          setEditedDocente(teacher);
        } else if (id) {
          const data = await getTeacherById(String(id));
          setDocente(data as Maestro);
          setEditedDocente(data as Maestro);
        } else {
          setDocente(null);
          setEditedDocente(null);
        }
      } catch (e: any) {
        setError(e.message || "Error al cargar docente");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, teacher]);

  const currentDocente = isEditing && editedDocente ? editedDocente : docente;

  // helpers to normalize legacy backend fields
  const getFirstName = (d: any) => d?.firstName ?? d?.nombre ?? "";
  const getLastName = (d: any) => d?.lastName ?? d?.apellido ?? "";
  const getAvatar = (d: any) => d?.avatar ?? d?.photo ?? "";
  const getPhone = (d: any) => d?.phone ?? d?.telefono ?? "";
  const getDescription = (d: any) => d?.description ?? d?.descripcion ?? "";

  // Manejador genérico para la edición de campos
  const handleInputChange = (field: keyof Maestro | 'nombre' | 'apellido' | 'telefono' | 'descripcion', value: string) => {
    setEditedDocente((prev) => {
      if (!prev) return prev;
      
      const updated = { ...prev };

      // Manejar campos directos y campos mapeados (para compatibilidad con tu API)
      if (field === 'nombre' || field === 'firstName') {
        updated.firstName = value;
      } else if (field === 'apellido' || field === 'lastName') {
        updated.lastName = value;
      } else if (field === 'telefono' || field === 'phone') {
        updated.phone = value;
      } else if (field === 'description' || field === 'descripcion') {
        (updated as any).description = value;
      } else {
        (updated as any)[field] = value;
      }
      return updated;
    });
  };

  const handleSave = async () => {
    if (!editedDocente) return;
    setLoading(true);
    setError(null);
    try {
      // Construir el payload con los campos editables
      const payload: Partial<Maestro> = {
        firstName: getFirstName(editedDocente as any),
        lastName: getLastName(editedDocente as any),
        phone: getPhone(editedDocente as any) || undefined,
        description: getDescription(editedDocente as any) || undefined,
        email: (editedDocente as any).email ?? undefined,
        // Puedes añadir aquí la edición de 'email' y otros campos si los necesitas
      };

      const updated = await updateTeacher(String(id), payload as any);
      setDocente(updated as Maestro);
      setEditedDocente(updated as Maestro);
      setIsEditing(false);
      setModal({ open: true, variant: "success", message: "Docente actualizado correctamente." });
    } catch (err: any) {
      setError(err?.message || "Error al actualizar docente");
      setModal({ open: true, variant: "error", message: err?.message || "Error al actualizar docente" });
    } finally {
      setLoading(false);
    }
  };

  const handleCancelClick = () => {
    setIsEditing(false);
    // Restaurar a los datos originales
    setEditedDocente(docente); 
  };


  if (loading) return <Typography>Cargando docente...</Typography>;
  if (error) return <Typography color="error">{error}</Typography>;
  if (!currentDocente) return <Typography>No se encontró el docente.</Typography>;

  return (
    <Fade in timeout={600}>
      <Box sx={{ maxWidth: 700, mx: "auto" }}>
        <Box sx={{ mb: 2 }}>
          <Button
            onClick={onBack || (() => window.history.back())}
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
            Volver al panel
          </Button>
        </Box>

        <Box
          sx={{
            bgcolor: "white", borderRadius: 3, overflow: "hidden", boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
            border: `1px solid ${alpha(theme.palette.grey[300], 0.3)}`,
          }}
        >
          {/* ENCABEZADO EDITABLE */}
          <Box
            sx={{
              background: "#009688", p: 2, color: "white", display: "flex", alignItems: "flex-start", gap: 2,
            }}
          >
            <Avatar
              src={getAvatar(currentDocente as any)}
              sx={{ width: 60, height: 60, border: "3px solid rgba(255,255,255,0.2)", boxShadow: "0 4px 16px rgba(0,0,0,0.15)", flexShrink: 0 }}
            >
              {getFirstName(currentDocente as any)?.[0]}
            </Avatar>
            
            <Box sx={{ flex: 1 }}>
              {isEditing ? (
                // --- MODO EDICIÓN ---
                <Stack spacing={1.5} sx={{ mt: 0.5 }}>
                  <Stack direction="row" spacing={1}>
                    <TextField
                      value={getFirstName(editedDocente)}
                      onChange={(e) => handleInputChange('nombre', e.target.value)}
                      placeholder="Nombre"
                      variant="outlined"
                      size="small"
                      sx={{ 
                          flex: 1, 
                          '& .MuiOutlinedInput-root': { bgcolor: 'rgba(255,255,255,0.9)', height: 36, fontSize: '1rem' },
                          input: { color: theme.palette.primary.main }
                      }}
                    />
                    <TextField
                      value={getLastName(editedDocente)}
                      onChange={(e) => handleInputChange('apellido', e.target.value)}
                      placeholder="Apellido"
                      variant="outlined"
                      size="small"
                      sx={{ 
                          flex: 1, 
                          '& .MuiOutlinedInput-root': { bgcolor: 'rgba(255,255,255,0.9)', height: 36, fontSize: '1rem' },
                          input: { color: theme.palette.primary.main }
                      }}
                    />
                  </Stack>
                  <TextField
                    value={getPhone(editedDocente)}
                    onChange={(e) => handleInputChange('telefono', e.target.value)}
                    placeholder="Teléfono"
                    variant="outlined"
                    size="small"
                    InputProps={{
                        startAdornment: <PhoneRoundedIcon fontSize="small" sx={{ color: theme.palette.primary.main, mr: 0.5 }} />,
                    }}
                    sx={{ width: 250, '& .MuiOutlinedInput-root': { bgcolor: 'rgba(255,255,255,0.9)', height: 36, fontSize: '0.9rem' } }}
                  />
                </Stack>
              ) : (
                // --- MODO VISUALIZACIÓN ---
                <>
                  <Typography variant="h6" fontWeight={700}>
                    {getFirstName(currentDocente as any)} {getLastName(currentDocente as any)}
                  </Typography>
                  <Typography variant="body2">
                    DNI: {(currentDocente as any).dni || "-"}
                  </Typography>
                  <Typography variant="body2" sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    <PhoneRoundedIcon fontSize="small" /> {getPhone(currentDocente as any) || "-"}
                  </Typography>
                </>
              )}
            </Box>

            {/* Botones de Acción */}
            <Stack direction="row" spacing={1}>
              {isEditing ? (
                <>
                  <IconButton
                    onClick={handleSave}
                    disabled={loading}
                    sx={{ bgcolor: "rgba(76, 175, 80, 0.9)", color: "white", "&:hover": { bgcolor: "rgba(76, 175, 80, 1)" } }}
                  >
                    <SaveRoundedIcon />
                  </IconButton>
                  <IconButton
                    onClick={handleCancelClick}
                    sx={{ bgcolor: "rgba(244, 67, 54, 0.9)", color: "white", "&:hover": { bgcolor: "rgba(244, 67, 54, 1)" } }}
                  >
                    <CancelRoundedIcon />
                  </IconButton>
                </>
              ) : (
                <IconButton
                  onClick={() => setIsEditing(true)}
                  sx={{ bgcolor: "rgba(255,255,255,0.15)", color: "white", "&:hover": { bgcolor: "rgba(255,255,255,0.25)" } }}
                >
                  <EditRoundedIcon />
                </IconButton>
              )}
            </Stack>
          </Box>

          {/* CONTENIDO PRINCIPAL (Descripción y Talleres) */}
          <Box sx={{ p: 3 }}>
            {/* Descripción (Editable) */}
            <Typography variant="subtitle1" fontWeight={600} color="text.primary" sx={{ mb: 1 }}>
                Biografía / Descripción
            </Typography>
            {isEditing ? (
                <TextField
                    value={getDescription(editedDocente)}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    placeholder="Añade una descripción sobre el docente y su trayectoria..."
                    variant="outlined"
                    fullWidth
                    multiline
                    rows={4}
                    sx={{ mb: 3 }}
                />
            ) : (
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    {getDescription(currentDocente) || "Aún no hay una descripción disponible."}
                </Typography>
            )}

            {/* Talleres Asignados (Solo Visualización) */}
            <Typography variant="subtitle1" fontWeight={600} color="text.primary" sx={{ mb: 2, display: "flex", alignItems: "center", gap: 1 }}>
              <GroupsRoundedIcon color="primary" fontSize="small" />
              Talleres Asignados (No editable aquí)
            </Typography>

            <Stack spacing={2}>
              {((currentDocente as any).talleres && (currentDocente as any).talleres.length > 0) ? (
                ((currentDocente as any).talleres as any[]).map((taller: any, i: number) => (
                  <Card key={taller.id_taller || i} sx={{ bgcolor: "#f9f9f9" }}>
                    <CardContent>
                      <Typography fontWeight={600}>{taller.nombre}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        Horario: {taller.horario || "-"}
                      </Typography>
                      <Chip
                        label={`${taller.alumnos ? taller.alumnos.length : 0} alumno${taller.alumnos && taller.alumnos.length !== 1 ? "s" : ""}`}
                        size="small"
                        sx={{ mt: 1 }}
                      />
                    </CardContent>
                  </Card>
                ))
              ) : (
                <Typography color="text.secondary">No tiene talleres asignados.</Typography>
              )}
            </Stack>
          </Box>
        </Box>
        <ModalSucces
          open={modal.open}
          variant={modal.variant}
          message={modal.message}
          onClose={() => setModal((m) => ({ ...m, open: false }))}
          isShowButton={true}
        />
      </Box>
    </Fade>
  );
};

export default TeacherEdit;