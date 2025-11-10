// components/AddTeacherModal.tsx
import {
  Modal,
  Box,
  Typography,
  TextField,
  MenuItem,
  Button,
  IconButton,
  Fade,
  Backdrop,
  Select,
  InputLabel,
  FormControl,
  OutlinedInput,
  Checkbox,
  ListItemText,
} from "@mui/material";
import { useState } from "react";
import { createTeacher } from "../../services/apiMaestro";
import ModalSucces from "../modalSucces/modalSucces";
import PersonAddAlt1RoundedIcon from "@mui/icons-material/PersonAddAlt1Rounded";
import BadgeRoundedIcon from "@mui/icons-material/BadgeRounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import Groups2RoundedIcon from "@mui/icons-material/Groups2Rounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import SaveRoundedIcon from "@mui/icons-material/SaveRounded";
import SchoolRoundedIcon from "@mui/icons-material/SchoolRounded";

// 📅 Date Picker (como en AddStudent)
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";

interface AddTeacherModalProps {
  open: boolean;
  onClose: () => void;
  talleres: string[];
}

const AddTeacherModal = ({ open, onClose, talleres }: AddTeacherModalProps) => {
  // Estado de campos
  const [dni, setDni] = useState("");
  const [fechaNacimiento, setFechaNacimiento] = useState<Date | null>(null); // 👈 reemplaza "edad"
  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [telefono, setTelefono] = useState("");
  const [talleresAsignados, setTalleresAsignados] = useState<string[]>([]);
  const [especialidad, setEspecialidad] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Imagen (ahora con el mismo UX que Student)
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const resetForm = () => {
    setDni("");
    setFechaNacimiento(null);
    setNombre("");
    setApellido("");
    setTelefono("");
    setTalleresAsignados([]);
    setEspecialidad("");
    setError(null);
    setSuccess(null);
    setImage(null);
    setImagePreview(null);
  };

  const handleTalleresChange = (event: any) => {
    const {
      target: { value },
    } = event;
    setTalleresAsignados(typeof value === "string" ? value.split(",") : value);
  };

  // Manejar selección de imagen (igual lógica que Student)
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setImage(file);
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    } else {
      setImagePreview(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);
    try {
      const payload: any = {
        dni,
        fecha_nacimiento: fechaNacimiento ?? undefined, 
        nombre,
        apellido,
        telefono,
        talleres: talleresAsignados,
        especialidad,
      };
      const maestro = await createTeacher(payload as any);

      // Intentar subir imagen si el backend expone un endpoint /api/teachers/:id/image
      if (image) {
        try {
          const id = (maestro as any)._id || (maestro as any).id_maestro;
          if (id) {
            const form = new FormData();
            form.append("file", image);
            const url = (process.env.NEXT_PUBLIC_API_BASE || "").replace(/\/$/, "") || "";
            const endpoint = url ? `${url}/teachers/${id}/image` : `/api/teachers/${id}/image`;
            await fetch(endpoint, { method: "POST", body: form });
          }
        } catch (uploadErr) {
          console.warn("upload image failed", uploadErr);
        }
      }

      // Mostrar modal de éxito en lugar de mensaje inline
      setSuccess("Docente creado exitosamente");
      setModal({ open: true, variant: "success", message: "Docente creado correctamente.", onClose: () => {
        resetForm();
        onClose();
      }});
    } catch (err: any) {
      setError(err.message || "Error al crear docente");
      setModal({ open: true, variant: "error", message: err?.message || "Error al crear docente" });
    } finally {
      setLoading(false);
    }
  };

  const [modal, setModal] = useState<{ open: boolean; variant: "error" | "success" | "warning"; message: string; onClose?: () => void }>({ open: false, variant: "success", message: "" });

  return (
    <>
    <Modal
      open={open}
      onClose={onClose}
      closeAfterTransition
      BackdropComponent={Backdrop}
      BackdropProps={{
        timeout: 300,
        sx: { backdropFilter: "blur(4px)" },
      }}
    >
      <Fade in={open} timeout={300}>
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: { xs: "95%", sm: 520 },
            bgcolor: "background.paper",
            borderRadius: 3,
            boxShadow: 6,
            overflow: "hidden",
          }}
        >
          {/* Header */}
          <Box
            sx={{
              background: "linear-gradient(135deg, #009688 0%, #00695C 100%)",
              p: 3,
              color: "white",
              position: "relative",
            }}
          >
            <IconButton
              onClick={onClose}
              sx={{
                position: "absolute",
                right: 8,
                top: 8,
                color: "white",
                "&:hover": { bgcolor: "rgba(255,255,255,0.1)" },
              }}
            >
              <CloseRoundedIcon />
            </IconButton>

            <Box display="flex" alignItems="center" gap={2}>
              <PersonAddAlt1RoundedIcon sx={{ fontSize: 30 }} />
              <Box>
                <Typography variant="h5" fontWeight={700}>
                  Nuevo Docente
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  Registrar un nuevo profesor en el sistema
                </Typography>
              </Box>
            </Box>
          </Box>

          {/* Formulario */}
          <Box
            sx={{ p: 3, display: "flex", flexDirection: "column", gap: 2 }}
            component="form"
            onSubmit={handleSubmit}
          >
            {/* DNI / Fecha de nacimiento */}
            <Box display="flex" gap={2}>
              <TextField
                label="DNI"
                fullWidth
                variant="outlined"
                value={dni}
                onChange={(e) => setDni(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <BadgeRoundedIcon sx={{ mr: 1, color: "text.secondary" }} />
                  ),
                }}
              />

              {/* 📅 Fecha de nacimiento (reemplaza Edad) */}
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label="Fecha de nacimiento"
                  value={fechaNacimiento}
                  onChange={(date) => setFechaNacimiento(date ? new Date(date as Date) : null)}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      variant: "outlined",
                      InputProps: {
                        startAdornment: (
                          <CalendarMonthRoundedIcon
                            sx={{ mr: 1, color: "text.secondary" }}
                          />
                        ),
                      },
                    },
                  }}
                />
              </LocalizationProvider>
            </Box>

            {/* Nombre / Apellido */}
            <Box display="flex" gap={2}>
              <TextField
                label="Nombre"
                fullWidth
                variant="outlined"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <Groups2RoundedIcon
                      sx={{ mr: 1, color: "text.secondary" }}
                    />
                  ),
                }}
              />
              <TextField
                label="Apellido"
                fullWidth
                variant="outlined"
                value={apellido}
                onChange={(e) => setApellido(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <Groups2RoundedIcon
                      sx={{ mr: 1, color: "text.secondary" }}
                    />
                  ),
                }}
              />
            </Box>

            {/* Teléfono */}
            <TextField
              label="Teléfono de contacto"
              fullWidth
              variant="outlined"
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
              InputProps={{
                startAdornment: (
                  <SchoolRoundedIcon sx={{ mr: 1, color: "text.secondary" }} />
                ),
              }}
            />

            {/* Talleres asignados */}
            <FormControl fullWidth>
              <InputLabel>Talleres asignados</InputLabel>
              <Select
                multiple
                value={talleresAsignados}
                onChange={handleTalleresChange}
                input={<OutlinedInput label="Talleres asignados" />}
                renderValue={(selected) => (selected as string[]).join(", ")}
              >
                {talleres.map((taller) => (
                  <MenuItem key={taller} value={taller}>
                    <Checkbox checked={talleresAsignados.indexOf(taller) > -1} />
                    <ListItemText primary={taller} />
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Especialidad */}
            <TextField
              label="Especialidad principal (opcional)"
              fullWidth
              variant="outlined"
              value={especialidad}
              onChange={(e) => setEspecialidad(e.target.value)}
            />

            {/* ✅ Subir imagen — igual que en AddStudent */}
            <Box
              sx={{
                flex: { xs: "1 1 100%", sm: "0 0 180px" },
                border: "1px solid",
                borderColor: "#cfd8dc",
                borderRadius: 2,
                p: 1.5,
                display: "flex",
                flexDirection: "column",
                gap: 1,
                alignItems: "center",
                justifyContent: "center",
                minHeight: 112,
                mt: 2,
              }}
            >
              <Typography
                sx={{ fontSize: 12, fontWeight: 700, color: "#00695C" }}
              >
                SUBIR IMAGEN (OPCIONAL)
              </Typography>

              <Box
                component="label"
                sx={{
                  width: 120,
                  height: 80,
                  border: "1px dashed #90a4ae",
                  borderRadius: 2,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  overflow: "hidden",
                }}
              >
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="Preview"
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                ) : (
                  <Typography variant="caption">Elegir archivo</Typography>
                )}
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={handleImageChange}
                  disabled={loading}
                />
              </Box>

              <Box display="flex" gap={1}>
                <Button
                  variant="outlined"
                  size="small"
                  component="label"
                  disabled={loading}
                >
                  {image ? "Cambiar" : "Subir"}
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={handleImageChange}
                  />
                </Button>
                {image && (
                  <Button
                    variant="text"
                    size="small"
                    onClick={() => {
                      setImage(null);
                      setImagePreview(null);
                    }}
                  >
                    Quitar
                  </Button>
                )}
              </Box>
            </Box>

            {error && (
              <Typography color="error" fontSize={14}>
                {error}
              </Typography>
            )}
            {success && (
              <Typography color="success.main" fontSize={14}>
                {success}
              </Typography>
            )}

            {/* Acciones */}
            <Box display="flex" gap={2} mt={2}>
              <Button
                variant="outlined"
                onClick={() => {
                  resetForm();
                  onClose();
                }}
                fullWidth
                sx={{
                  py: 1.5,
                  borderRadius: 3,
                  textTransform: "none",
                  fontWeight: 600,
                  borderColor: "#009688",
                  color: "#009688",
                  "&:hover": {
                    bgcolor: "#009688",
                    color: "white",
                  },
                }}
                disabled={loading}
              >
                Cancelar
              </Button>
              <Button
                variant="contained"
                fullWidth
                startIcon={<SaveRoundedIcon />}
                type="submit"
                sx={{
                  py: 1.5,
                  borderRadius: 3,
                  textTransform: "none",
                  fontWeight: 600,
                  bgcolor: "#009688",
                  color: "white",
                  "&:hover": {
                    bgcolor: "#fff",
                    color: "#009688",
                    borderColor: "#009688",
                    border: "2px solid",
                  },
                }}
                disabled={loading}
              >
                {loading ? "Guardando..." : "Guardar Docente"}
              </Button>
            </Box>
          </Box>
        </Box>
      </Fade>
    </Modal>
    <ModalSucces
      open={modal.open}
      variant={modal.variant}
      message={modal.message}
      onClose={() => {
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

export default AddTeacherModal;
