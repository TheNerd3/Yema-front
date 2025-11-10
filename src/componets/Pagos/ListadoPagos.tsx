import { useState, ChangeEvent } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Chip,
  Avatar,
  useTheme,
  alpha,
  TextField,
  MenuItem,
  Stack,
  Divider,
  IconButton,
  Tooltip,
  Modal,
  Button,
  Fade,
  Backdrop,
} from "@mui/material";
import PaymentRoundedIcon from "@mui/icons-material/PaymentRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import CancelRoundedIcon from "@mui/icons-material/CancelRounded";
import FilterListRoundedIcon from "@mui/icons-material/FilterListRounded";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import AddCircleRoundedIcon from "@mui/icons-material/AddCircleRounded";
import AttachMoneyRoundedIcon from "@mui/icons-material/AttachMoneyRounded";
import AccountBalanceRoundedIcon from "@mui/icons-material/AccountBalanceRounded";
import ModalRegistrarPago from "./AddPago";


const ListadoPagosRecientes = () => {
  const theme = useTheme();
  const successColor = theme.palette.success.main;
  const warningColor = theme.palette.warning.main;
  const errorColor = theme.palette.error.main;

  // Estado de filtros
  const [filtroEstado, setFiltroEstado] = useState("todos");
  const [filtroFecha, setFiltroFecha] = useState("");
  
  // Estado del modal
  const [modalOpen, setModalOpen] = useState(false);
  const [alumnoSeleccionado, setAlumnoSeleccionado] = useState(null);

  // Estado del formulario del modal
  const [form, setForm] = useState({
    concepto: "Cuota Mensual",
    monto: "",
    metodoPago: "efectivo",
    fechaPago: new Date().toISOString().split('T')[0],
    observaciones: "",
  });
  const [loading, setLoading] = useState(false);

  const conceptos = [
    "Cuota Mensual",
    "Taller de Arte",
    "Matrícula",
    "Material Didáctico",
    "Otro",
  ];

  const metodosPago = [
    { value: "efectivo", label: "Efectivo", icon: <AttachMoneyRoundedIcon /> },
    { value: "transferencia", label: "Transferencia", icon: <AccountBalanceRoundedIcon /> },
  ];

  // Datos de ejemplo
  const pagosData = [
    {
      id: 1,
      nombre: "María García",
      apellido: "López",
      dni: "45123456",
      concepto: "Cuota Mensual",
      monto: 12000,
      estado: "pagado",
      fecha: "2024-11-01",
      metodoPago: "Mercado Pago",
      avatar: "https://i.pravatar.cc/150?u=maria",
    },
    {
      id: 2,
      nombre: "Juan",
      apellido: "Pérez",
      dni: "38456789",
      concepto: "Taller de Arte",
      monto: 15000,
      estado: "pendiente",
      fecha: "2024-11-03",
      metodoPago: null,
      avatar: "https://i.pravatar.cc/150?u=juan",
    },
    {
      id: 3,
      nombre: "Sofía",
      apellido: "Martínez",
      dni: "42987654",
      concepto: "Cuota Mensual",
      monto: 12000,
      estado: "pagado",
      fecha: "2024-11-02",
      metodoPago: "Transferencia",
      avatar: "https://i.pravatar.cc/150?u=sofia",
    },
    {
      id: 4,
      nombre: "Lucas",
      apellido: "Rodríguez",
      dni: "40234567",
      concepto: "Taller de Arte",
      monto: 15000,
      estado: "sin_pagar",
      fecha: "2024-10-28",
      metodoPago: null,
      avatar: "https://i.pravatar.cc/150?u=lucas",
    },
    {
      id: 5,
      nombre: "Valentina",
      apellido: "Fernández",
      dni: "43567890",
      concepto: "Cuota Mensual",
      monto: 12000,
      estado: "pagado",
      fecha: "2024-11-01",
      metodoPago: "Efectivo",
      avatar: "https://i.pravatar.cc/150?u=valentina",
    },
    {
      id: 6,
      nombre: "Mateo",
      apellido: "González",
      dni: "41789012",
      concepto: "Taller de Arte",
      monto: 15000,
      estado: "pendiente",
      fecha: "2024-11-03",
      metodoPago: null,
      avatar: "https://i.pravatar.cc/150?u=mateo",
    },
  ];

  // Función para obtener configuración del estado
  const getEstadoConfig = (estado: string) => {
    switch (estado) {
      case "pagado":
        return {
          label: "Pagado",
          color: successColor,
          bgcolor: alpha(successColor, 0.1),
          icon: <CheckCircleRoundedIcon sx={{ fontSize: 18 }} />,
        };
      case "pendiente":
        return {
          label: "Pendiente",
          color: warningColor,
          bgcolor: alpha(warningColor, 0.1),
          icon: <WarningAmberRoundedIcon sx={{ fontSize: 18 }} />,
        };
      case "sin_pagar":
        return {
          label: "Sin Pagar",
          color: errorColor,
          bgcolor: alpha(errorColor, 0.1),
          icon: <CancelRoundedIcon sx={{ fontSize: 18 }} />,
        };
      default:
        return null;
    }
  };

  // Filtrar pagos
  const pagosFiltrados = pagosData.filter((pago) => {
    const cumpleFiltroEstado =
      filtroEstado === "todos" || pago.estado === filtroEstado;
    const cumpleFiltroFecha =
      !filtroFecha || pago.fecha.startsWith(filtroFecha);
    return cumpleFiltroEstado && cumpleFiltroFecha;
  });

  const handleOpenModal = () => {
    setAlumnoSeleccionado(null);
    setForm({
      concepto: "Cuota Mensual",
      monto: "",
      metodoPago: "efectivo",
      fechaPago: new Date().toISOString().split('T')[0],
      observaciones: "",
    });
    setModalOpen(true);
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      console.log("Registrando pago:", { alumnoSeleccionado, ...form });
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setForm({
        concepto: "Cuota Mensual",
        monto: "",
        metodoPago: "efectivo",
        fechaPago: new Date().toISOString().split('T')[0],
        observaciones: "",
      });
      
      setModalOpen(false);
    } catch (error) {
      console.error("Error al registrar pago:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ maxWidth: 1200, mx: "auto", p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
            <PaymentRoundedIcon sx={{ fontSize: 28, color: "#009688" }} />
            <Typography variant="h5" fontWeight={700} color="text.primary">
              Historial de Pagos
            </Typography>
            <Tooltip title="Registrar Nuevo Pago" arrow>
              <IconButton
                onClick={handleOpenModal}
                sx={{
                  bgcolor: alpha("#009688", 0.1),
                  color: "#009688",
                  ml: 1,
                  "&:hover": {
                    bgcolor: "#009688",
                    color: "white",
                    transform: "rotate(90deg)",
                  },
                  transition: "all 0.3s ease",
                }}
              >
                <AddCircleRoundedIcon sx={{ fontSize: 28 }} />
              </IconButton>
            </Tooltip>
          </Box>
          <Typography variant="body2" color="text.secondary">
            Gestiona y visualiza todos los pagos de los alumnos
          </Typography>
        </Box>
      </Box>

      {/* Filtros */}
      <Card
        sx={{
          mb: 3,
          border: `1px solid ${alpha(theme.palette.grey[300], 0.5)}`,
          borderRadius: 2.5,
          boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
        }}
      >
        <CardContent sx={{ p: 2.5 }}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              mb: 2,
            }}
          >
            <FilterListRoundedIcon sx={{ color: "#009688", fontSize: 20 }} />
            <Typography variant="subtitle2" fontWeight={700}>
              Filtros
            </Typography>
          </Box>

          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField
              select
              label="Estado del Pago"
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
              size="small"
              sx={{
                flex: 1,
                minWidth: 200,
                "& .MuiOutlinedInput-root": {
                  borderRadius: 1.5,
                },
              }}
            >
              <MenuItem value="todos">Todos los estados</MenuItem>
              <MenuItem value="pagado">Pagado</MenuItem>
              <MenuItem value="pendiente">Pendiente</MenuItem>
              <MenuItem value="sin_pagar">Sin Pagar</MenuItem>
            </TextField>

            <TextField
              type="month"
              label="Filtrar por mes"
              value={filtroFecha}
              onChange={(e) => setFiltroFecha(e.target.value)}
              size="small"
              sx={{
                flex: 1,
                minWidth: 200,
                "& .MuiOutlinedInput-root": {
                  borderRadius: 1.5,
                },
              }}
              InputLabelProps={{
                shrink: true,
              }}
            />
          </Stack>

          {/* Contador de resultados */}
          <Box sx={{ mt: 2, pt: 2, borderTop: `1px solid ${alpha(theme.palette.grey[300], 0.5)}` }}>
            <Typography variant="caption" color="text.secondary">
              Mostrando <strong>{pagosFiltrados.length}</strong> de{" "}
              <strong>{pagosData.length}</strong> pagos
            </Typography>
          </Box>
        </CardContent>
      </Card>

      {/* Listado de pagos */}
      <Stack spacing={2}>
        {pagosFiltrados.length === 0 ? (
          <Card
            sx={{
              border: `1px solid ${alpha(theme.palette.grey[300], 0.5)}`,
              borderRadius: 2.5,
              boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
            }}
          >
            <CardContent sx={{ p: 4, textAlign: "center" }}>
              <Typography variant="body1" color="text.secondary">
                No se encontraron pagos con los filtros seleccionados
              </Typography>
            </CardContent>
          </Card>
        ) : (
          pagosFiltrados.map((pago) => {
            const estadoConfig = getEstadoConfig(pago.estado);

            return (
              <Card
                key={pago.id}
                sx={{
                  border: `1px solid ${alpha(theme.palette.grey[300], 0.5)}`,
                  borderRadius: 2.5,
                  boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
                  transition: "all 0.3s ease",
                  "&:hover": {
                    boxShadow: "0 4px 16px rgba(0,0,0,0.1)",
                    transform: "translateY(-2px)",
                  },
                }}
              >
                <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 2,
                      flexWrap: { xs: "wrap", md: "nowrap" },
                    }}
                  >
                    {/* Avatar y nombre */}
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2, flex: 1, minWidth: 200 }}>
                      <Avatar
                        src={pago.avatar}
                        sx={{
                          width: 48,
                          height: 48,
                          border: `2px solid ${alpha(estadoConfig?.color ?? theme.palette.grey[400], 0.3)}`,
                          boxShadow: `0 2px 8px ${alpha(estadoConfig?.color ?? theme.palette.grey[400], 0.2)}`,
                        }}
                      />
                      <Box sx={{ minWidth: 0 }}>
                        <Typography variant="body1" fontWeight={700} noWrap>
                          {pago.nombre} {pago.apellido}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          DNI: {pago.dni}
                        </Typography>
                      </Box>
                    </Box>

                    <Divider orientation="vertical" flexItem sx={{ display: { xs: 'none', md: 'block' } }} />

                    {/* Concepto */}
                    <Box sx={{ flex: 1, minWidth: 140 }}>
                      <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
                        Concepto
                      </Typography>
                      <Typography variant="body2" fontWeight={600}>
                        {pago.concepto}
                      </Typography>
                    </Box>

                    {/* Monto */}
                    <Box sx={{ flex: 0.8, minWidth: 100 }}>
                      <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
                        Monto
                      </Typography>
                      <Typography variant="h6" fontWeight={700} color={estadoConfig?.color ?? theme.palette.text.primary}>
                        ${pago.monto.toLocaleString('es-AR')}
                      </Typography>
                    </Box>

                    {/* Fecha */}
                    <Box sx={{ flex: 0.8, minWidth: 100 }}>
                      <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
                        Fecha
                      </Typography>
                      <Typography variant="body2" fontWeight={500}>
                        {new Date(pago.fecha).toLocaleDateString('es-AR', { 
                          day: '2-digit', 
                          month: 'short',
                          year: 'numeric'
                        })}
                      </Typography>
                    </Box>

                    {/* Estado */}
                    <Box sx={{ flex: 0.8, minWidth: 120 }}>
                      <Chip
                        icon={estadoConfig?.icon}
                        label={estadoConfig?.label ?? "Desconocido"}
                        sx={{
                          bgcolor: estadoConfig?.bgcolor ?? "transparent",
                          color: estadoConfig?.color ?? theme.palette.text.primary,
                          fontWeight: 700,
                          fontSize: "0.75rem",
                          height: 28,
                          border: `1px solid ${alpha(estadoConfig?.color ?? theme.palette.grey[400], 0.3)}`,
                        }}
                      />
                    </Box>

                    {/* Botón de acción */}
                    <Box>
                      <Tooltip title="Ver Detalle" arrow>
                        <IconButton
                          size="small"
                          sx={{
                            bgcolor: alpha("#009688", 0.1),
                            color: "#009688",
                            "&:hover": {
                              bgcolor: alpha("#009688", 0.2),
                            },
                          }}
                        >
                          <VisibilityRoundedIcon sx={{ fontSize: 20 }} />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Box>

                  {/* Método de pago (solo si está pagado) */}
                  {pago.metodoPago && (
                    <Box
                      sx={{
                        mt: 2,
                        pt: 2,
                        borderTop: `1px dashed ${alpha(theme.palette.grey[300], 0.5)}`,
                      }}
                    >
                      <Typography variant="caption" color="text.secondary">
                        Método de pago: <strong>{pago.metodoPago}</strong>
                      </Typography>
                    </Box>
                  )}
                </CardContent>
              </Card>
            );
          })
        )}
      </Stack>

      {/* Modal Registrar Pago */}
      <ModalRegistrarPago
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        alumno={alumnoSeleccionado}
      />
    </Box>
  );
};

export default ListadoPagosRecientes;