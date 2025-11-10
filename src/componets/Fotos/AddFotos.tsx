import React, { useCallback, useMemo, useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  Button,
  IconButton,
  Paper,
  Grid,
  Card,
  CardMedia,
  CardContent,
  Chip,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Stack,
  Tooltip,
  Snackbar,
  Alert,
} from "@mui/material";
import {
  CloudUpload,
  Delete,
  Close,
  Add,
} from "@mui/icons-material";

type Mode = 'gallery' | 'home';

export interface AddImageModalProps {
  open: boolean;
  onClose: () => void;
  /** en qué contexto se sube: a un taller específico o al Home */
  mode: Mode;
  /** sección actual (clave) si el padre ya tiene una sección seleccionada */
  currentSection?: string | null;
  /** lista de secciones/talleres existentes */
  sectionOptions?: string[];
  /** callback al confirmar: devuelve archivos y la sección (sectionKey) si corresponde */
  onConfirm: (data: { files: File[]; sectionKey?: string }) => void;
}

const AddImageModal: React.FC<AddImageModalProps> = ({
  open,
  onClose,
  mode,
  currentSection = null,
  sectionOptions = [],
  onConfirm,
}) => {
  const [selectedTaller, setSelectedTaller] = useState<string>("");
  const [newTallerName, setNewTallerName] = useState<string>("");
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [snackbar, setSnackbar] = useState<{ open: boolean; msg: string; sev: "success" | "info" | "warning" | "error" }>({ open: false, msg: "", sev: "success" });

  const totalSizeMB = useMemo(
    () => (files.reduce((acc, f) => acc + f.size, 0) / (1024 * 1024)).toFixed(2),
    [files]
  );

  const showSnack = (msg: string, sev: "success" | "info" | "warning" | "error" = "success") =>
    setSnackbar({ open: true, msg, sev });

  const closeSnack = () => setSnackbar(s => ({ ...s, open: false }));

  const addFiles = useCallback((incoming: File[]) => {
    if (!incoming.length) return;
    const nextFiles = [...files, ...incoming];
    setFiles(nextFiles);

    // generar previews
    const readers = incoming.map(
      f =>
        new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.readAsDataURL(f);
        })
    );
    Promise.all(readers).then(thumbs => setPreviews(prev => [...prev, ...thumbs]));
  }, [files]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const incoming = Array.from(e.target.files || []);
    addFiles(incoming);
  };

  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const incoming = Array.from(e.dataTransfer.files || []).filter(f => f.type.startsWith("image/"));
    addFiles(incoming);
  };
  const onDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const removeAt = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
    setPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const clearAll = () => {
    setFiles([]);
    setPreviews([]);
  };

  const createTallerInline = () => {
    const name = newTallerName.trim();
    if (!name) {
      showSnack("Ingresá un nombre para el taller.", "warning");
      return;
    }
    const options = sectionOptions ?? [];
    if (options.includes(name)) {
      setSelectedTaller(name);
      setNewTallerName("");
      showSnack(`Taller "${name}" ya existe, seleccionado.`, "info");
      return;
    }
    // No modificamos la lista externa; solo seteamos selección local
    setSelectedTaller(name);
    setNewTallerName("");
    showSnack(`Taller "${name}" listo para usar. (Recordá crearlo en tu sistema)`, "success");
  };

  // Sincronizar la selección inicial con la sección que pueda venir desde el padre
  useEffect(() => {
    if (currentSection) setSelectedTaller(currentSection);
  }, [currentSection]);

  const handleConfirm = () => {
    if (files.length === 0) {
      showSnack("Agregá al menos una imagen.", "warning");
      return;
    }
    if (mode === "gallery" && !selectedTaller) {
      showSnack("Seleccioná (o crea) un taller.", "warning");
      return;
    }
    onConfirm({ files, sectionKey: mode === "gallery" ? selectedTaller : undefined });
    clearAll();
    onClose();
  };

  const handleClose = () => {
    clearAll();
    onClose();
  };

  return (
    <>
      <Dialog open={open} onClose={handleClose} fullWidth maxWidth="md">
        <DialogTitle
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            pr: 1,
            background: "linear-gradient(135deg, #009688 0%, #00695C 100%)",
            color: "white",
          }}
        >
          {mode === "gallery" ? "Añadir imágenes a Taller" : "Añadir imágenes al Home"}
          <IconButton onClick={handleClose} sx={{ color: "white" }}>
            <Close />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers sx={{ bgcolor: "background.paper" }}>
          {mode === "gallery" && (
            <Box sx={{ mb: 3 }}>
              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>Seleccionar taller</InputLabel>
                <Select
                  label="Seleccionar taller"
                  value={selectedTaller}
                  onChange={(e) => setSelectedTaller(e.target.value as string)}
                >
                  <MenuItem value="">
                    <em>Ninguno</em>
                  </MenuItem>
                  {sectionOptions.map((t) => (
                    <MenuItem key={t} value={t}>
                      {t}
                    </MenuItem>
                  ))}
                  {selectedTaller && !sectionOptions.includes(selectedTaller) && (
                    <MenuItem value={selectedTaller}>
                      {selectedTaller} (nuevo)
                    </MenuItem>
                  )}
                </Select>
              </FormControl>

              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                <TextField
                  label="Crear nuevo taller"
                  placeholder="Ej. Taller de Dibujo"
                  fullWidth
                  value={newTallerName}
                  onChange={(e) => setNewTallerName(e.target.value)}
                />
                <Button
                  startIcon={<Add />}
                  variant="outlined"
                  onClick={createTallerInline}
                  sx={{ whiteSpace: "nowrap" }}
                >
                  Crear / Usar
                </Button>
              </Stack>
            </Box>
          )}

          {/* Zona de drop / click */}
          <Paper
            variant="outlined"
            onDrop={onDrop}
            onDragOver={onDragOver}
            sx={{
              p: 3,
              textAlign: "center",
              bgcolor: "grey.50",
              borderStyle: "dashed",
              borderColor: "grey.300",
              borderRadius: 2,
            }}
          >
            <CloudUpload sx={{ fontSize: 48, color: "grey.500", mb: 1 }} />
            <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1 }}>
              Arrastrá y soltá imágenes aquí
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              PNG, JPG, WEBP — o usá el botón
            </Typography>
            <Button variant="contained" component="label" startIcon={<CloudUpload />}>
              Elegir archivos
              <input type="file" accept="image/*" hidden multiple onChange={handleInputChange} />
            </Button>

            {files.length > 0 && (
              <Stack
                direction="row"
                spacing={1.5}
                alignItems="center"
                justifyContent="center"
                sx={{ mt: 2, flexWrap: "wrap" }}
              >
                <Chip label={`${files.length} archivo(s)`} color="primary" variant="outlined" />
                <Chip label={`${totalSizeMB} MB`} variant="outlined" />
                <Button size="small" onClick={clearAll} startIcon={<Delete />}>
                  Quitar todas
                </Button>
              </Stack>
            )}
          </Paper>

          {/* Previews */}
          {previews.length > 0 && (
            <Box sx={{ mt: 3 }}>
              <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
                Previsualización
              </Typography>
              <Grid container spacing={2}>
                {previews.map((src, i) => (
                  <Grid  key={i}>
                    <Card sx={{ position: "relative" }}>
                      <CardMedia component="img" image={src} alt={`preview-${i}`} sx={{ height: 150 }} />
                      <CardContent sx={{ py: 1, px: 1.5 }}>
                        <Stack direction="row" alignItems="center" justifyContent="space-between">
                          <Typography variant="caption" noWrap sx={{ maxWidth: 120 }}>
                            {files[i]?.name}
                          </Typography>
                          <Tooltip title="Quitar">
                            <IconButton size="small" onClick={() => removeAt(i)}>
                              <Delete fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button onClick={handleClose}>Cancelar</Button>
          <Button
            variant="contained"
            onClick={handleConfirm}
            disabled={files.length === 0 || (mode === "gallery" && !selectedTaller)}
          >
            Confirmar subida
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={2800}
        onClose={closeSnack}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert onClose={closeSnack} severity={snackbar.sev} variant="filled" sx={{ width: "100%" }}>
          {snackbar.msg}
        </Alert>
      </Snackbar>
    </>
  );
};

export default AddImageModal;
