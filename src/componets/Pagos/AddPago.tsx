import React, { useState, useEffect } from "react";
import {
  Modal, Box, Typography, TextField, MenuItem, Button, IconButton, Fade,
  Backdrop, Avatar, Stack, useTheme, alpha, Divider
} from "@mui/material";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import SaveRoundedIcon from "@mui/icons-material/SaveRounded";
import PaymentRoundedIcon from "@mui/icons-material/PaymentRounded";
import AccountBalanceRoundedIcon from "@mui/icons-material/AccountBalanceRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";

// ⬇️ NUEVO: traemos el service para listar alumnos
import { getAlumnos } from "@/services/apiAlumno"; // ajustá el path si difiere

// ⬇️ NUEVO: Autocomplete para buscar en el dropdown (opcional)
import Autocomplete from "@mui/material/Autocomplete";

import type { Alumno } from "@/types/Alumno";

interface ModalRegistrarPagoProps {
  open: boolean;
  onClose: () => void;
  alumno?: Alumno | null; // alumno preseleccionado opcional
}

const ModalRegistrarPago: React.FC<ModalRegistrarPagoProps> = ({ open, onClose, alumno }) => {
  const theme = useTheme();
  const successColor = theme.palette.success.main;

  // ⬇️ NUEVO: listado y selección
  const [alumnos, setAlumnos] = useState<Alumno[]>([]);
  const [selectedAlumno, setSelectedAlumno] = useState<Alumno | null>(alumno ?? null);
  const [alumnosLoading, setAlumnosLoading] = useState(false);
  const [alumnosError, setAlumnosError] = useState<string | null>(null);

  const [form, setForm] = useState({
    concepto: "Cuota Mensual",
    monto: "",
    metodoPago: "transferencia",
    fechaPago: new Date(),
    observaciones: "",
  });

  const [loading, setLoading] = useState(false);

  const conceptos = ["Cuota Mensual", "Taller de Arte", "Matrícula", "Material Didáctico", "Otro"];

  const metodosPago = [
    { value: "transferencia", label: "Transferencia", icon: <AccountBalanceRoundedIcon />, color: "#009688" },
    { value: "mercadopago", label: "Mercado Pago", icon: <PaymentRoundedIcon />, color: "#009EE3" },
  ];

  // Cargar alumnos al abrir el modal (y si aún no los tengo)
  useEffect(() => {
    if (!open) return;
    setAlumnosError(null);
    setAlumnosLoading(true);
    getAlumnos()
      .then((res) => {
        // Normalizar respuesta: backend puede devolver array directo o envolver en { data: [] } / { alumnos: [] } / { results: [] } / { items: [] }
        let raw: any = res;
        let rawList: any[] = [];
        if (Array.isArray(raw)) rawList = raw;
        else if (raw && Array.isArray(raw.data)) rawList = raw.data;
        else if (raw && Array.isArray(raw.alumnos)) rawList = raw.alumnos;
        else if (raw && Array.isArray(raw.results)) rawList = raw.results;
        else if (raw && Array.isArray(raw.items)) rawList = raw.items;
        else {
          try {
            rawList = Array.from(raw as any) as any[];
          } catch (e) {
            console.debug("getAlumnos returned unexpected shape:", res);
            rawList = [];
          }
        }

        // Mapear/normalizar campos para que coincidan con el type `Alumno` usado en la app
        const mapped = rawList.map((a: any) => ({
          _id: a._id ?? a.id ?? a.id_alumno ?? undefined,
          firstName: a.firstName ?? a.nombre ?? "",
          lastName: a.lastName ?? a.apellido ?? "",
          birthDate: a.birthDate ?? a.fecha_nacimiento ?? a.fechaNacimiento ?? "",
          dni: a.dni ?? a.documento ?? a.DNI ?? "",
          motherPhone: a.motherPhone ?? a.telefono_madre ?? null,
          fatherPhone: a.fatherPhone ?? a.telefono_padre ?? null,
          imageAlumno: a.imageAlumno ?? a.image ?? a.imagen ?? null,
          createdAt: a.createdAt ?? a.created_at ?? undefined,
          updatedAt: a.updatedAt ?? a.updated_at ?? undefined,
          // preserve original raw object in case UI needs additional fields
          ...(a || {}),
        })) as any;

        setAlumnos(mapped);
        console.log("Alumnos cargados (normalized):", mapped.length);
      })
      .catch((e) => {
        console.error("Error loading alumnos:", e);
        setAlumnosError(e?.message || "No se pudo cargar el listado de alumnos");
      })
      .finally(() => setAlumnosLoading(false));
  }, [open]);

  // Si viene prop alumno y aún no seteamos selectedAlumno, lo seteamos
  useEffect(() => {
    if (alumno) setSelectedAlumno(alumno);
  }, [alumno]);

  const handleMercadoPago = () => {
    if (!form.monto) {
      alert("Ingrese el monto antes de proceder al pago");
      return;
    }
    if (!selectedAlumno) {
      alert("Seleccione el alumno que paga.");
      return;
    }

    const base = process.env.NEXT_PUBLIC_API_BASE || "";
    const params = new URLSearchParams({
      monto: String(form.monto),
      concepto: String(form.concepto),
      // opcionalmente podrías pasar el id del alumno:
      // alumnoId: String(selectedAlumno._id || selectedAlumno.id || ""),
    });
    const url = `${base}/api/cuotas/redirect?${params.toString()}`;

    try {
      window.open(url, "_blank");
      console.log("Abriendo Mercado Pago:", url);
    } catch (err) {
      console.error("Error opening Mercado Pago redirect:", err);
      alert("No se pudo abrir la ventana de pago. Intente nuevamente.");
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async () => {
    if (!selectedAlumno) {
      alert("Seleccioná el alumno que va a pagar 🙏");
      return;
    }
    setLoading(true);
    try {
      if (form.metodoPago === "mercadopago") {
        handleMercadoPago();
        setTimeout(() => onClose(), 500);
        return;
      }

      // Guardado normal (ejemplo)
      console.log("Registrando pago:", {
        alumno: {
          id: selectedAlumno._id ,
          nombre: selectedAlumno.firstName,
          apellido: selectedAlumno.lastName,
          dni: selectedAlumno.dni,
        },
        ...form,
      });

      await new Promise((r) => setTimeout(r, 1200));

      setForm({
        concepto: "Cuota Mensual",
        monto: "",
        metodoPago: "transferencia",
        fechaPago: new Date(),
        observaciones: "",
      });
      setSelectedAlumno(alumno ?? null);
      onClose();
    } catch (error) {
      console.error("Error al registrar pago:", error);
    } finally {
      setLoading(false);
    }
  };

  // Helper para mostrar nombre completo
  const fullName = (a?: Alumno | null) =>
    a ? `${a.firstName ?? ""} ${a.lastName ?? ""}`.trim() : "";

  // Fallback avatar si no hay URL
  const avatarSrc = (a?: Alumno | null) =>
    a?.imageAlumno || `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName(a) || "A")}`;

  return (
    <Modal
      open={open}
      onClose={onClose}
      closeAfterTransition
      BackdropComponent={Backdrop}
      BackdropProps={{ timeout: 300, sx: { backdropFilter: "blur(4px)" } }}
    >
      <Fade in={open} timeout={300}>
        <Box
          sx={{
            position: "absolute",
            top: "50%", left: "50%",
            transform: "translate(-50%, -50%)",
            width: { xs: "95%", sm: 520, md: 560 },
            bgcolor: "background.paper",
            p: 0, borderRadius: 3,
            boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
            border: "1px solid", borderColor: "divider",
            overflow: "hidden", maxHeight: "90vh", overflowY: "auto",
          }}
        >
          {/* Header */}
          <Box sx={{ background: "linear-gradient(135deg, #009688 0%, #00695C 100%)", p: 3, color: "white", position: "relative" }}>
            <IconButton
              onClick={onClose}
              sx={{ position: "absolute", right: 8, top: 8, color: "white", "&:hover": { bgcolor: "rgba(255,255,255,0.1)" } }}
            >
              <CloseRoundedIcon />
            </IconButton>

            <Box display="flex" alignItems="center" gap={2}>
              <Box sx={{ p: 1.5, borderRadius: 2, backdropFilter: "blur(10px)" }}>
                <PaymentRoundedIcon sx={{ fontSize: 28 }} />
              </Box>
              <Box>
                <Typography variant="h5" fontWeight={700} sx={{ mb: 0.5 }}>
                  Registrar Pago
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  Elegí el alumno y cargá el pago sin drama
                </Typography>
              </Box>
            </Box>
          </Box>

          {/* Selección de Alumno (Dropdown con búsqueda) */}
          <Box sx={{ p: 3, bgcolor: alpha("#009688", 0.05) }}>
            <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ mb: 1.5, display: "block" }}>
              ALUMNO QUE PAGA
            </Typography>

            <Autocomplete
              loading={alumnosLoading}
              options={alumnos}
              value={selectedAlumno}
              onChange={(_, value) => setSelectedAlumno(value)}
              isOptionEqualToValue={(option, value) => {
                const aKey = (option as any)._id || (option as any).id || fullName(option as Alumno);
                const vKey = (value as any)._id || (value as any).id || fullName(value as Alumno);
                return String(aKey) === String(vKey);
              }}
              getOptionLabel={(option) => fullName(option as Alumno)}
              noOptionsText={alumnosError || "Sin resultados"}
              renderOption={(props, option) => {
                const a = option as Alumno;
                return (
                  <li {...props} key={(a._id || fullName(a)) as string}>
                    <Stack direction="row" alignItems="center" spacing={1.5}>
                      <Avatar src={avatarSrc(a)} sx={{ width: 28, height: 28 }} />
                      <Box>
                        <Typography variant="body2" fontWeight={600}>{fullName(a)}</Typography>
                        {a.dni && (
                          <Typography variant="caption" color="text.secondary">DNI: {a.dni}</Typography>
                        )}
                      </Box>
                    </Stack>
                  </li>
                );
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Buscar y seleccionar alumno"
                  placeholder="Ej: María García"
                  variant="outlined"
                  fullWidth
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 2,
                      "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#009688" },
                    },
                  }}
                  InputProps={{
                    ...params.InputProps,
                    startAdornment: (
                      <>
                        <Avatar
                          src={avatarSrc(selectedAlumno ?? undefined)}
                          sx={{ width: 28, height: 28, mr: 1 }}
                        />
                        {params.InputProps.startAdornment}
                      </>
                    ),
                  }}
                  helperText={!selectedAlumno ? "Requerido" : " "}
                  error={!selectedAlumno}
                />
              )}
            />

            {/* ✅ Si querés dropdown clásico sin búsqueda, usá esto y comentá el Autocomplete de arriba:
            <TextField
              select
              label="Alumno que paga"
              fullWidth
              value={selectedAlumno?._id || selectedAlumno?.id || ""}
              onChange={(e) => {
                const v = e.target.value;
                const a = alumnos.find(x => (x._id || x.id) === v) || null;
                setSelectedAlumno(a);
              }}
              helperText={!selectedAlumno ? "Requerido" : " "}
              error={!selectedAlumno}
              sx={{
                mt: 2,
                "& .MuiOutlinedInput-root": {
                  borderRadius: 2,
                  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#009688" },
                },
              }}
            >
              {alumnos.map((a) => {
                const key = a._id || a.id || fullName(a);
                return (
                  <MenuItem key={String(key)} value={String(key)}>
                    <Stack direction="row" alignItems="center" spacing={1.5}>
                      <Avatar src={avatarSrc(a)} sx={{ width: 24, height: 24 }} />
                      <Box>
                        <Typography variant="body2" fontWeight={600}>{fullName(a)}</Typography>
                        {a.dni && <Typography variant="caption" color="text.secondary">DNI: {a.dni}</Typography>}
                      </Box>
                    </Stack>
                  </MenuItem>
                );
              })}
            </TextField>
            */}
          </Box>

          {/* Info del Alumno elegido (preview) */}
          {selectedAlumno && (
            <Box sx={{ px: 3, pb: 1.5, pt: 0.5 }}>
              <Box display="flex" alignItems="center" gap={2}>
                <Avatar
                  src={avatarSrc(selectedAlumno)}
                  sx={{
                    width: 56, height: 56,
                    border: `3px solid ${alpha("#009688", 0.3)}`,
                    boxShadow: `0 4px 12px ${alpha("#009688", 0.2)}`,
                  }}
                />
                <Box flex={1}>
                  <Typography variant="h6" fontWeight={700}>
                    {fullName(selectedAlumno)}
                  </Typography>
                  {selectedAlumno.dni && (
                    <Typography variant="body2" color="text.secondary">
                      DNI: {selectedAlumno.dni}
                    </Typography>
                  )}
                </Box>
              </Box>
            </Box>
          )}

          {/* Form */}
          <Box sx={{ p: 3 }}>
            <Stack spacing={2.5}>
              {/* Concepto */}
              <TextField
                label="Concepto del Pago"
                name="concepto"
                select
                fullWidth
                variant="outlined"
                value={form.concepto}
                onChange={handleChange}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                    "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#009688" },
                  },
                }}
                InputProps={{
                  startAdornment: (
                    <ReceiptLongRoundedIcon sx={{ mr: 1, color: "text.secondary" }} />
                  ),
                }}
              >
                {conceptos.map((c) => (
                  <MenuItem key={c} value={c}>{c}</MenuItem>
                ))}
              </TextField>

              {/* Monto + Fecha */}
              <Box display="flex" gap={2}>
                <TextField
                  label="Monto"
                  name="monto"
                  value={form.monto}
                  onChange={handleChange}
                  fullWidth
                  variant="outlined"
                  placeholder="0.00"
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 2,
                      "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#009688" },
                    },
                  }}
                  InputProps={{
                    startAdornment: (
                      <Typography sx={{ mr: 0.5, color: "text.secondary", fontWeight: 700 }}>
                        $
                      </Typography>
                    ),
                    inputMode: "decimal",
                  }}
                />

                <Box sx={{ minWidth: 200 }}>
                  <LocalizationProvider dateAdapter={AdapterDateFns}>
                    <DatePicker
                      label="Fecha de Pago"
                      value={form.fechaPago}
                      onChange={(value: any) => {
                        // value can be a Date (AdapterDateFns) or a Dayjs-like object (other adapters).
                        const normalized: Date | null =
                          value && typeof (value as any).toDate === "function"
                            ? (value as any).toDate()
                            : (value as Date | null);
                        setForm((prev) => ({ ...prev, fechaPago: normalized ?? new Date() }));
                      }}
                      slotProps={{
                        textField: {
                          fullWidth: true,
                          variant: "outlined",
                          sx: {
                            "& .MuiOutlinedInput-root": {
                              borderRadius: 2,
                              "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#009688" },
                            },
                          },
                          InputProps: {
                            startAdornment: (
                              <CalendarMonthRoundedIcon sx={{ mr: 1, color: "text.secondary" }} />
                            ),
                          },
                        },
                      }}
                    />
                  </LocalizationProvider>
                </Box>
              </Box>

              <Divider sx={{ my: 1 }} />

              {/* Método de pago */}
              <Box>
                <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ mb: 1.5, display: "block" }}>
                  MÉTODO DE PAGO
                </Typography>

                <Stack direction="row" spacing={2}>
                  {metodosPago.map((metodo) => (
                    <Box
                      key={metodo.value}
                      onClick={() => setForm((prev) => ({ ...prev, metodoPago: metodo.value }))}
                      sx={{
                        flex: 1,
                        border: "2px solid",
                        borderColor: form.metodoPago === metodo.value ? metodo.color : alpha(theme.palette.grey[300], 0.5),
                        borderRadius: 2.5,
                        p: 2,
                        cursor: "pointer",
                        transition: "all 0.2s ease",
                        bgcolor: form.metodoPago === metodo.value ? alpha(metodo.color, 0.08) : "transparent",
                        "&:hover": {
                          borderColor: metodo.color,
                          bgcolor: alpha(metodo.color, 0.05),
                          transform: "translateY(-2px)",
                          boxShadow: `0 4px 12px ${alpha(metodo.color, 0.15)}`,
                        },
                      }}
                    >
                      <Stack alignItems="center" spacing={1}>
                        <Box sx={{ color: form.metodoPago === metodo.value ? metodo.color : "text.secondary" }}>
                          {metodo.icon}
                        </Box>
                        <Typography
                          variant="body2"
                          fontWeight={form.metodoPago === metodo.value ? 700 : 600}
                          color={form.metodoPago === metodo.value ? metodo.color : "text.primary"}
                        >
                          {metodo.label}
                        </Typography>
                      </Stack>
                    </Box>
                  ))}
                </Stack>
              </Box>

              {/* Observaciones */}
              <TextField
                label="Observaciones (opcional)"
                name="observaciones"
                value={form.observaciones}
                onChange={handleChange}
                fullWidth
                multiline
                rows={3}
                variant="outlined"
                placeholder="Agrega notas adicionales sobre el pago..."
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                    "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#009688" },
                  },
                }}
              />

              {/* Resumen */}
              {form.monto && selectedAlumno && (
                <Box
                  sx={{
                    bgcolor: alpha(successColor, 0.08),
                    border: `2px solid ${alpha(successColor, 0.3)}`,
                    borderRadius: 2.5,
                    p: 2.5,
                    mt: 1,
                  }}
                >
                  <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ mb: 1.5, display: "block" }}>
                    RESUMEN DEL PAGO
                  </Typography>
                  <Stack spacing={1}>
                    <Box display="flex" justifyContent="space-between">
                      <Typography variant="body2" color="#000">Alumno:</Typography>
                      <Typography variant="body2" fontWeight={600}>{fullName(selectedAlumno)}</Typography>
                    </Box>
                    <Box display="flex" justifyContent="space-between">
                      <Typography variant="body2" color="#000">Concepto:</Typography>
                      <Typography variant="body2" fontWeight={600}>{form.concepto}</Typography>
                    </Box>
                    <Box display="flex" justifyContent="space-between">
                      <Typography variant="body2" color="#000">Método:</Typography>
                      <Typography variant="body2" fontWeight={600}>
                        {metodosPago.find((m) => m.value === form.metodoPago)?.label}
                      </Typography>
                    </Box>
                    <Divider sx={{ my: 0.5 }} />
                    <Box display="flex" justifyContent="space-between">
                      <Typography variant="body1" fontWeight={700}>Total:</Typography>
                      <Typography variant="h6" fontWeight={700} color={successColor}>
                        ${Number(form.monto || 0).toLocaleString("es-AR")}
                      </Typography>
                    </Box>
                  </Stack>
                </Box>
              )}
            </Stack>

            {/* Botones */}
            <Box display="flex" gap={2} mt={4}>
              <Button
                variant="outlined"
                onClick={onClose}
                fullWidth
                sx={{
                  py: 1.5, borderRadius: 4, textTransform: "none", fontWeight: 600,
                  borderColor: "#009688", color: "#009688",
                  "&:hover": { bgcolor: alpha("#009688", 0.05), borderColor: "#009688" },
                }}
                disabled={loading}
              >
                Cancelar
              </Button>
              <Button
                variant="contained"
                fullWidth
                startIcon={form.metodoPago === "mercadopago" ? <PaymentRoundedIcon /> : <SaveRoundedIcon />}
                onClick={handleSubmit}
                disabled={loading || !form.monto || !selectedAlumno}
                sx={{
                  py: 1.5, borderRadius: 4, textTransform: "none", fontWeight: 600,
                  bgcolor: form.metodoPago === "mercadopago" ? "#009EE3" : "#009688",
                  color: "white",
                  "&:hover": { bgcolor: form.metodoPago === "mercadopago" ? "#0082BE" : "#00695C" },
                  "&:disabled": {
                    bgcolor: alpha(form.metodoPago === "mercadopago" ? "#009EE3" : "#009688", 0.3),
                    color: "white",
                  },
                }}
              >
                {loading
                  ? "Procesando..."
                  : form.metodoPago === "mercadopago"
                  ? "Pagar con Mercado Pago"
                  : "Registrar Pago"}
              </Button>
            </Box>
          </Box>
        </Box>
      </Fade>
    </Modal>
  );
};

export default ModalRegistrarPago;
