// components/AddStudentModal.jsx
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
} from "@mui/material";
import PersonAddAlt1RoundedIcon from "@mui/icons-material/PersonAddAlt1Rounded";
import BadgeRoundedIcon from "@mui/icons-material/BadgeRounded";
import PhoneIphoneRoundedIcon from "@mui/icons-material/PhoneIphoneRounded";
import Groups2RoundedIcon from "@mui/icons-material/Groups2Rounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import SaveRoundedIcon from "@mui/icons-material/SaveRounded";
import { createAlumno } from "../../services/apiAlumno";
import ModalSucces from "../modalSucces/modalSucces";
import type { CreateAlumnoPayload } from "../../types/Alumno";

// ⬇️ NUEVOS IMPORTS PARA DATE PICKER
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";

interface AddStudentModalProps {
  open: boolean;
  onClose: () => void;
  talleres: string[];
  onAlumnoAgregado?: () => void;
}

import { useState } from "react";

const AddStudentModal = ({
  open,
  onClose,
  talleres,
  onAlumnoAgregado,
}: AddStudentModalProps) => {
  const [form, setForm] = useState({
    dni: "",
    anio_nacimiento: new Date(),
    nombre: "",
    apellido: "",
    telefono_madre: "",
    telefono_padre: "",
    taller: talleres[0] || "",
  });

  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState<{
    open: boolean;
    type: "success" | "error";
    message: string;
  }>({ open: false, type: "success", message: "" });
  const [file, setFile] = useState<File | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSelectChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, taller: e.target.value });
  };

  // Local helper to upload alumno image if backend endpoint exists
  async function uploadAlumnoImageLocal(id: string, file: File) {
    try {
      const fd = new FormData();
      fd.append("image", file);
      const res = await fetch(`/api/alumnos/${id}/image`, {
        method: "POST",
        body: fd,
      });
      if (!res.ok) {
        console.warn("uploadAlumnoImageLocal: upload failed", res.status);
      }
      return res;
    } catch (err) {
      console.error("uploadAlumnoImageLocal error", err);
      throw err;
    }
  }

  const handleSubmit = async () => {
    setLoading(true);
    try {
      // 1. Crear alumno using typed payload
      const payload: CreateAlumnoPayload = {
        dni: form.dni,
        firstName: form.nombre,
        lastName: form.apellido,
        motherPhone: form.telefono_madre || undefined,
        fatherPhone: form.telefono_padre || undefined,
        birthDate: form.anio_nacimiento instanceof Date ? form.anio_nacimiento.toISOString() : String(form.anio_nacimiento),
        imageAlumno: undefined,
      };

      const alumno = await createAlumno(payload);

      // 2. Subir imagen si hay archivo (use returned _id)
      const alumnoId = (alumno as any)?._id ?? (alumno as any)?.id ?? (alumno as any)?.id_alumno;
      if (file && alumnoId) {
        await uploadAlumnoImageLocal(alumnoId, file);
      }
      if (onAlumnoAgregado) onAlumnoAgregado();
      setForm({
        dni: "",
        anio_nacimiento: new Date(),
        nombre: "",
        apellido: "",
        telefono_madre: "",
        telefono_padre: "",
        taller: talleres[0] || "",
      });
      setFile(null);
      setImagePreview(null);
      setModal({
        open: true,
        type: "success",
        message: "Alumno agregado exitosamente.",
      });
      setTimeout(() => {
        setModal((prev) => ({ ...prev, open: false }));
        onClose();
      }, 1500);
    } catch (e) {
      setModal({
        open: true,
        type: "error",
        message: "Ocurrió un error al agregar el alumno.",
      });
    } finally {
      setLoading(false);
    }
  };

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
              width: { xs: "95%", sm: 480, md: 520 },
              bgcolor: "background.paper",
              p: 0,
              borderRadius: 3,
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
              border: "1px solid",
              borderColor: "divider",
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
                <Box
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    backdropFilter: "blur(10px)",
                  }}
                >
                  <PersonAddAlt1RoundedIcon sx={{ fontSize: 28 }} />
                </Box>
                <Box>
                  <Typography variant="h5" fontWeight={700} sx={{ mb: 0.5 }}>
                    Nuevo Alumno
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Registra un nuevo estudiante en el sistema
                  </Typography>
                </Box>
              </Box>
            </Box>

            {/* Form */}
            <Box sx={{ p: 3 }}>
              <Box display="flex" flexDirection="column" gap={2.5}>
                {/* PRIMERA FILA: DNI / FECHA / (tu bloque de imagen abajo como lo tenías) */}
                <Box display="flex" gap={2} flexWrap="wrap" alignItems="stretch">
                  {/* DNI */}
                  <Box
                    sx={{
                      flex: { xs: "1 1 100%", sm: "1 1 calc(50% - 96px)" },
                      minWidth: 220,
                    }}
                  >
                    <TextField
                      label="DNI"
                      name="dni"
                      value={form.dni}
                      onChange={handleChange}
                      fullWidth
                      variant="outlined"
                      sx={{
                        "& .MuiOutlinedInput-root": {
                          borderRadius: 2,
                          transition: "all 0.2s ease",
                          "&:hover .MuiOutlinedInput-notchedOutline": {
                            borderColor: "#667eea",
                          },
                        },
                      }}
                      InputProps={{
                        startAdornment: (
                          <BadgeRoundedIcon
                            sx={{ mr: 1, color: "text.secondary" }}
                          />
                        ),
                      }}
                    />
                  </Box>

                  {/* ⬇️ FECHA DE NACIMIENTO con CALENDARIO */}
                  <Box
                    sx={{
                      flex: { xs: "1 1 100%", sm: "1 1 calc(50% - 96px)" },
                      minWidth: 220,
                    }}
                  >
                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                      <DatePicker
                        label="Fecha de nacimiento"
                        value={form.anio_nacimiento}
                        onChange={(date: Date | null) =>
                          setForm({
                            ...form,
                            anio_nacimiento: date ? new Date(date) : new Date(),
                          })
                        }
                        slotProps={{
                          textField: {
                            fullWidth: true,
                            variant: "outlined",
                            sx: {
                              "& .MuiOutlinedInput-root": {
                                borderRadius: 2,
                                transition: "all 0.2s ease",
                                "&:hover .MuiOutlinedInput-notchedOutline": {
                                  borderColor: "#667eea",
                                },
                              },
                            },
                          },
                        }}
                      />
                    </LocalizationProvider>
                  </Box>
                </Box>

                {/* NOMBRE / APELLIDO */}
                <Box display="flex" gap={2}>
                  <TextField
                    label="Nombre"
                    name="nombre"
                    value={form.nombre}
                    onChange={handleChange}
                    fullWidth
                    variant="outlined"
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: 2,
                        transition: "all 0.2s ease",
                        "&:hover .MuiOutlinedInput-notchedOutline": {
                          borderColor: "#667eea",
                        },
                      },
                    }}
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
                    name="apellido"
                    value={form.apellido}
                    onChange={handleChange}
                    fullWidth
                    variant="outlined"
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: 2,
                        transition: "all 0.2s ease",
                        "&:hover .MuiOutlinedInput-notchedOutline": {
                          borderColor: "#667eea",
                        },
                      },
                    }}
                    InputProps={{
                      startAdornment: (
                        <Groups2RoundedIcon
                          sx={{ mr: 1, color: "text.secondary" }}
                        />
                      ),
                    }}
                  />
                </Box>

                {/* TELÉFONOS */}
                <Box display="flex" gap={2}>
                  <TextField
                    label="Teléfono de mamá"
                    name="telefono_madre"
                    value={form.telefono_madre}
                    onChange={handleChange}
                    fullWidth
                    variant="outlined"
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: 2,
                        transition: "all 0.2s ease",
                        "&:hover .MuiOutlinedInput-notchedOutline": {
                          borderColor: "#667eea",
                        },
                      },
                    }}
                    InputProps={{
                      startAdornment: (
                        <PhoneIphoneRoundedIcon
                          sx={{ mr: 1, color: "text.secondary" }}
                        />
                      ),
                    }}
                  />
                  <TextField
                    label="Teléfono de papá"
                    name="telefono_padre"
                    value={form.telefono_padre}
                    onChange={handleChange}
                    fullWidth
                    variant="outlined"
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: 2,
                        transition: "all 0.2s ease",
                        "&:hover .MuiOutlinedInput-notchedOutline": {
                          borderColor: "#667eea",
                        },
                      },
                    }}
                    InputProps={{
                      startAdornment: (
                        <PhoneIphoneRoundedIcon
                          sx={{ mr: 1, color: "text.secondary" }}
                        />
                      ),
                    }}
                  />
                </Box>

                {/* TALLER */}
                <TextField
                  label="Taller"
                  name="taller"
                  select
                  fullWidth
                  variant="outlined"
                  value={form.taller}
                  onChange={handleSelectChange}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 2,
                      transition: "all 0.2s ease",
                      "&:hover .MuiOutlinedInput-notchedOutline": {
                        borderColor: "#667eea",
                      },
                    },
                  }}
                >
                  {talleres.map((t, i) => (
                    <MenuItem key={i} value={t}>
                      {t}
                    </MenuItem>
                  ))}
                </TextField>

                {/* Bloque de subir imagen (lo dejé donde lo tenías en tu snippet) */}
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
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                        }}
                      />
                    ) : (
                      <Typography variant="caption">Elegir archivo</Typography>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          setFile(e.target.files[0]);
                          const reader = new FileReader();
                          reader.onloadend = () =>
                            setImagePreview(reader.result as string);
                          reader.readAsDataURL(e.target.files[0]);
                        }
                      }}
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
                      {file ? "Cambiar" : "Subir"}
                      <input
                        type="file"
                        accept="image/*"
                        hidden
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            setFile(e.target.files[0]);
                            const reader = new FileReader();
                            reader.onloadend = () =>
                              setImagePreview(reader.result as string);
                            reader.readAsDataURL(e.target.files[0]);
                          }
                        }}
                      />
                    </Button>
                    {file && (
                      <Button
                        variant="text"
                        size="small"
                        onClick={() => {
                          setFile(null);
                          setImagePreview(null);
                        }}
                      >
                        Quitar
                      </Button>
                    )}
                  </Box>
                </Box>
              </Box>

              {/* Action Buttons */}
              <Box display="flex" gap={2} mt={4}>
                <Button
                  variant="outlined"
                  onClick={onClose}
                  fullWidth
                  sx={{
                    py: 1.5,
                    borderRadius: 4,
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
                  onClick={handleSubmit}
                  disabled={loading}
                  sx={{
                    py: 1.5,
                    borderRadius: 4,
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
                >
                  {loading ? "Guardando..." : "Guardar Alumno"}
                </Button>
              </Box>
            </Box>
          </Box>
        </Fade>
      </Modal>
      <ModalSucces
        {...(modal as any)}
        onClose={() => setModal({ ...modal, open: false })}
      />
    </>
  );
};

export default AddStudentModal;
