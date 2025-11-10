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
  OutlinedInput,
  Checkbox,
  ListItemText,
} from "@mui/material";
import { useState } from "react";
import { createTaller } from "../../services/apiTaller";
import type { CreateTallerPayload } from "../../types/Taller";
import ModalComponent from "../modalSucces/modalSucces";
import PersonAddAlt1RoundedIcon from "@mui/icons-material/LibraryAddRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import SaveRoundedIcon from "@mui/icons-material/SaveRounded";
import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";

interface AddTallerModalProps {
  open: boolean;
  onClose: () => void;
  docentes: string[];
}

const DIAS_SEMANA = [
  "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"
];

const AddTallerModal = ({ open, onClose, docentes }: AddTallerModalProps) => {
  // Estado de campos
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [horasTotales, setHorasTotales] = useState("");
  const [horaInicio, setHoraInicio] = useState("");
  const [horaFin, setHoraFin] = useState("");
  const [diasSeleccionados, setDiasSeleccionados] = useState<string[]>([]);
  const [cuposTotales, setCuposTotales] = useState("");
  const [docenteAsignado, setDocenteAsignado] = useState("");
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [modalMsg, setModalMsg] = useState("");
  const [modalVariant, setModalVariant] = useState<"success" | "error" | "warning">("success");

  // Imágenes (múltiples)
  const [images, setImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);

  const handleDiasChange = (event: any) => {
    const {
      target: { value },
    } = event;
    setDiasSeleccionados(typeof value === 'string' ? value.split(',') : value);
  };

  const resetForm = () => {
    setNombre("");
    setDescripcion("");
    setHorasTotales("");
    setHoraInicio("");
    setHoraFin("");
    setDiasSeleccionados([]);
    setCuposTotales("");
    setDocenteAsignado("");
    setFechaInicio("");
    setFechaFin("");
    setError(null);
    setSuccess(null);
    setImages([]);
    setImagePreviews([]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);
    try {
      // basic validation
      if (!nombre.trim()) throw new Error("El nombre del taller es obligatorio");

      // Convert images to data URLs (base64) and include them in payload.images
      let uploadedUrls: string[] | undefined = undefined;
      if (images.length > 0) {
        const toDataUrl = (file: File) =>
          new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result || ""));
            reader.onerror = (e) => reject(e);
            reader.readAsDataURL(file);
          });

        const results = await Promise.all(images.map((f) => toDataUrl(f)));
        uploadedUrls = results.filter(Boolean);
      }

      const payload: Partial<CreateTallerPayload> = {
        name: nombre,
        description: descripcion || undefined,
        startTime: horaInicio || undefined,
        endTime: horaFin || undefined,
        cupo: cuposTotales ? Number(cuposTotales) : undefined,
        teacher: docenteAsignado || undefined,
        images: uploadedUrls,
        // If the backend expects fecha ranges (fecha_ini/fecha_fin) you can also include them
      };

      // cast because createTaller expects CreateTallerPayload (server usually tolerates missing optional fields)
      await createTaller(payload as CreateTallerPayload);

      setModalVariant("success");
      setModalMsg("Taller creado exitosamente");
      setShowModal(true);
      resetForm();
      setTimeout(() => {
        setShowModal(false);
        onClose();
      }, 1200);
    } catch (err: any) {
      const message = err?.message || "Error al crear taller";
      setError(message);
      setModalVariant("error");
      setModalMsg(message);
      setShowModal(true);
    } finally {
      setLoading(false);
    }
  };

  // Selección de imágenes
  const handleImagesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setImages(files);
    if (files.length > 0) {
      Promise.all(
        files.map(
          (file) =>
            new Promise<string>((resolve) => {
              const reader = new FileReader();
              reader.onloadend = () => resolve(reader.result as string);
              reader.readAsDataURL(file);
            })
        )
      ).then(setImagePreviews);
    } else {
      setImagePreviews([]);
    }
  };

  // Quitar todas
  const clearAllImages = () => {
    setImages([]);
    setImagePreviews([]);
  };

  // ✅ Quitar una
  const removeImageAt = (idx: number) => {
    setImages(prev => prev.filter((_, i) => i !== idx));
    setImagePreviews(prev => prev.filter((_, i) => i !== idx));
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
        sx: { backdropFilter: 'blur(4px)' }
      }}
    >
      <Fade in={open} timeout={300}>
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: { xs: "95%", sm: 520 },
            bgcolor: "background.paper",
            borderRadius: 3,
            boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
            border: "1px solid",
            borderColor: "divider",
            overflow: "hidden",
            maxHeight: "90vh",
            overflowY: "auto",
          }}
        >
          {/* Encabezado */}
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
                "&:hover": { bgcolor: "rgba(255,255,255,0.1)" }
              }}
            >
              <CloseRoundedIcon />
            </IconButton>

            <Box display="flex" alignItems="center" gap={2}>
              <PersonAddAlt1RoundedIcon sx={{ fontSize: 32 }} />
              <Box>
                <Typography variant="h5" fontWeight={700}>
                  Nuevo Taller
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  Completa los campos para registrar un nuevo taller
                </Typography>
              </Box>
            </Box>
          </Box>

          {/* Formulario */}
          <Box sx={{ p: 3, display: "flex", flexDirection: "column", gap: 2 }} component="form" onSubmit={handleSubmit}>
            {/* Imágenes — mismo UX + quitar una */}

            <TextField label="Nombre del Taller" fullWidth value={nombre} onChange={e => setNombre(e.target.value)} required />
            <TextField label="Descripción" fullWidth multiline minRows={2} value={descripcion} onChange={e => setDescripcion(e.target.value)} />
            <Box display="flex" gap={2}>
              <TextField
                label="Hora Inicio"
                type="time"
                fullWidth
                value={horaInicio}
                onChange={e => setHoraInicio(e.target.value)}
                InputLabelProps={{ shrink: true }}
                InputProps={{
                  startAdornment: (
                    <AccessTimeRoundedIcon sx={{ mr: 1, color: "text.secondary" }} />
                  )
                }}
              />
              <TextField
                label="Hora Fin"
                type="time"
                fullWidth
                value={horaFin}
                onChange={e => setHoraFin(e.target.value)}
                InputLabelProps={{ shrink: true }}
                InputProps={{
                  startAdornment: (
                    <AccessTimeRoundedIcon sx={{ mr: 1, color: "text.secondary" }} />
                  )
                }}
              />
            </Box>

            <Select
              multiple
              fullWidth
              displayEmpty
              value={diasSeleccionados}
              onChange={handleDiasChange}
              input={<OutlinedInput />}
              renderValue={(selected) => selected.length === 0 ? "Seleccionar días" : selected.join(', ')}
            >
              {DIAS_SEMANA.map((dia) => (
                <MenuItem key={dia} value={dia}>
                  <Checkbox checked={diasSeleccionados.indexOf(dia) > -1} />
                  <ListItemText primary={dia} />
                </MenuItem>
              ))}
            </Select>

            <TextField label="Cupos Totales" type="number" fullWidth value={cuposTotales} onChange={e => setCuposTotales(e.target.value)} />

            <TextField
              label="Docente Asignado"
              select
              fullWidth
              value={docenteAsignado}
              onChange={e => setDocenteAsignado(e.target.value)}
            >
              <MenuItem value="">Ninguno</MenuItem>
              {docentes.map((docente, i) => (
                <MenuItem key={i} value={docente}>
                  {docente}
                </MenuItem>
              ))}
            </TextField>

            <Box display="flex" gap={2}>
              <TextField
                label="Fecha de Inicio"
                type="date"
                fullWidth
                value={fechaInicio}
                onChange={e => setFechaInicio(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                label="Fecha de Fin"
                type="date"
                fullWidth
                value={fechaFin}
                onChange={e => setFechaFin(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Box>
            <Box
              sx={{
                border: "1px solid",
                borderColor: "#cfd8dc",
                borderRadius: 2,
                p: 1.5,
                display: "flex",
                flexDirection: "column",
                gap: 1.5,
                alignItems: "stretch",
                justifyContent: "center",
                minHeight: 112,
              }}
            >
              <Typography sx={{ fontSize: 12, fontWeight: 700, color: "#00695C" }}>
                SUBIR IMÁGENES (OPCIONAL)
              </Typography>

              {/* Zona clickeable (borde punteado) */}
              <Box
                component="label"
                sx={{
                  width: "100%",
                  minHeight: 90,
                  border: "1px dashed #90a4ae",
                  borderRadius: 2,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  overflow: "hidden",
                }}
              >
                <Typography variant="caption">
                  {images.length ? "Cambiar imágenes" : "Elegir imágenes"}
                </Typography>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  hidden
                  onChange={handleImagesChange}
                  disabled={loading}
                />
              </Box>

              {/* Botones Subir / Quitar todas */}
              <Box display="flex" gap={1}>
                <Button
                  variant="outlined"
                  size="small"
                  component="label"
                  disabled={loading}
                >
                  {images.length ? "Cambiar" : "Subir"}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    hidden
                    onChange={handleImagesChange}
                  />
                </Button>

                {images.length > 0 && (
                  <Button
                    variant="text"
                    size="small"
                    onClick={clearAllImages}
                  >
                    Quitar todas
                  </Button>
                )}
              </Box>

              {/* Previews (miniaturas) con ✖ para quitar una */}
              {imagePreviews.length > 0 && (
                <Box display="flex" flexWrap="wrap" gap={1}>
                  {imagePreviews.map((src, i) => (
                    <Box
                      key={i}
                      sx={{
                        position: "relative",
                        width: 56,
                        height: 56,
                        borderRadius: 2,
                        border: "1px solid #ccc",
                        overflow: "hidden",
                      }}
                    >
                      <Box
                        component="img"
                        src={src}
                        alt={`Preview ${i + 1}`}
                        sx={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                      <IconButton
                        size="small"
                        onClick={() => removeImageAt(i)}
                        sx={{
                          position: "absolute",
                          top: 2,
                          right: 2,
                          width: 20,
                          height: 20,
                          bgcolor: "rgba(0,0,0,0.5)",
                          color: "white",
                          "&:hover": { bgcolor: "rgba(0,0,0,0.7)" },
                        }}
                      >
                        <CloseRoundedIcon sx={{ fontSize: 14 }} />
                      </IconButton>
                    </Box>
                  ))}
                </Box>
              )}
            </Box>
            {error && <Typography color="error" fontSize={14}>{error}</Typography>}
            {success && <Typography color="success.main" fontSize={14}>{success}</Typography>}

            {/* Botones */}
            <Box display="flex" gap={2} mt={1}>
              <Button
                variant="outlined"
                onClick={() => { resetForm(); onClose(); }}
                fullWidth
                sx={{
                  py: 1.3,
                  borderRadius: 4,
                  textTransform: "none",
                  fontWeight: 600,
                  borderColor: "#009688",
                  color: "#009688",
                  "&:hover": {
                    bgcolor: "#009688",
                    color: "white",
                  }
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
                  py: 1.3,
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
                  }
                }}
                disabled={loading}
              >
                {loading ? "Guardando..." : "Guardar Taller"}
              </Button>
            </Box>
          </Box>
        </Box>
      </Fade>
    </Modal>
      <ModalComponent
        open={showModal}
        variant={modalVariant}
        message={modalMsg}
        onClose={() => setShowModal(false)}
        isShowButton={true}
      />
    </>
  );
};

export default AddTallerModal;
