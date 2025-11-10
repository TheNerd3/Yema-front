import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Chip,
  useTheme,
  alpha,
} from "@mui/material";
import PaletteRoundedIcon from "@mui/icons-material/PaletteRounded";
import PaymentRoundedIcon from "@mui/icons-material/PaymentRounded";

import { getPaymentRedirectUrl } from "@/services/apiCuota";

type PagoStatus = "pagada" | "pendiente" | "vencida" | string;

const CardPagoTaller = ({
  cuotaId,
  status,
  amount,
}: { cuotaId?: string; status?: PagoStatus; amount?: string | number }) => {
  const theme = useTheme();
  const primaryColor = theme.palette.primary.main;
  const successColor = theme.palette.success.main;
  // Determine color based on status
  const s = (status || "pendiente").toString().toLowerCase();
  const STATUS_COLORS: Record<string, string> = {
    pagada: "#00695C",
    paid: "#00695C",
    pendiente: "#FF9800",
    vencida: "#D32F2F",
    overdue: "#D32F2F",
    vencido: "#D32F2F",
  };
  const statusColor = STATUS_COLORS[s] ?? "#FF9800"; // default naranja
  const handlePay = () => {
    if (!cuotaId) {
      // UX: inform the user that there is no cuota linked
      alert("No se encontró la cuota asociada para el pago.");
      return;
    }

    // Abrir la URL del backend que redirige a MercadoPago.
    // El backend actualizará la cuota y responderá con un redirect 302 hacia MercadoPago.
    const url = getPaymentRedirectUrl(cuotaId);
    // Abrimos en nueva pestaña para que el usuario no pierda la vista actual
    window.open(url, "_blank");
  };

  return (
  // Fondo blanco y card más grande
  <Box sx={{ maxWidth: 1800, mx: "auto", p: 6, bgcolor: "white" }}>
     

      <Card
        sx={{
          width: "100%",
          maxWidth: 1900, // aumentar el ancho máximo del card
          minHeight: 480, // mantener altura razonable pero no excesiva
          bgcolor: alpha(statusColor, 0.06),
          border: `2px solid ${alpha(statusColor, 0.28)}`,
          borderRadius: 4,
          boxShadow: "0 12px 50px rgba(0,0,0,0.12)",
          mx: 'auto',
          position: 'relative', // para posicionar el chip "pegado"
        }}
      >
  <CardContent sx={{ p: 5, "&:last-child": { pb: 5 } }}>
          <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
            <Box display="flex" alignItems="center" gap={1.5}>
              <Box
                sx={{
                  bgcolor: statusColor,
                  p: 1.5,
                  borderRadius: 2,
                  color: "white",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: `0 6px 18px ${alpha(statusColor, 0.18)}`,
                }}
              >
                <PaletteRoundedIcon sx={{ fontSize: 24 }} />
              </Box>
              <Box>
                <Typography variant="body1" fontWeight={700}>
                  Taller de Arte Mensual
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Vencimiento: 15 de cada mes
                </Typography>
              </Box>
            </Box>
            {/* Chip moved to absolute position so it "pega" al borde del card */}
            <Box sx={{ width: 120 }} />
          </Box>

          {/* Precio destacado */}
          <Box
            sx={{
              bgcolor: alpha(statusColor, 0.04),
              borderRadius: 2,
              p: 2.5,
              mb: 2,
              border: `1px dashed ${alpha(statusColor, 0.28)}`,
            }}
          >
            <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
              Importe a pagar
            </Typography>
            <Typography variant="h2" fontWeight={900} color={statusColor} sx={{ fontSize: '3.5rem', lineHeight: 1 }}>
              {amount ? (typeof amount === 'number' ? `$${amount.toLocaleString()}` : amount) : '$15.000'}
            </Typography>
          </Box>

          {/* Botón de Mercado Pago */}
          <Button
            variant="contained"
            fullWidth
            startIcon={<PaymentRoundedIcon />}
            size="large"
            onClick={handlePay}
            sx={{
              bgcolor: "#009EE3",
              color: "white",
              fontWeight: 700,
              textTransform: "uppercase",
              borderRadius: 3,
              fontSize: "1.05rem",
              py: 2,
              boxShadow: "0 4px 12px rgba(0, 158, 227, 0.3)",
              "&:hover": {
                bgcolor: "#0082BE",
                boxShadow: "0 6px 16px rgba(0, 158, 227, 0.4)",
                transform: "translateY(-2px)",
              },
              transition: "all 0.3s ease",
            }}
          >
            Pagar con Mercado Pago
          </Button>

          {/* Información adicional */}
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ mt: 1.5, display: "block", textAlign: "center" }}
          >
            💳 Pago seguro · Aceptamos todas las tarjetas
          </Typography>
        </CardContent>

        {/* Status chip "pegado" al borde superior derecho */}
        {(() => {
          const s = (status || "pendiente").toString().toLowerCase();
          let chipBg = "#FF9800"; // pendiente por defecto (naranja)
          let chipLabel = "Pendiente";
          if (s === "pagada" || s === "paid") {
            chipBg = "#00695C"; // verde pedido por el usuario
            chipLabel = "Pagada";
          } else if (s === "vencida" || s === "overdue" || s === "vencido") {
            chipBg = "#D32F2F"; // rojo
            chipLabel = "Vencida";
          }

          return (
            <Chip
              label={chipLabel}
              sx={{
                position: 'absolute',
                top: 16,
                right: 16,
                bgcolor: chipBg,
                color: '#fff',
                fontWeight: 800,
                fontSize: '0.95rem',
                height: 36,
                px: 1.5,
                boxShadow: '0 6px 18px rgba(0,0,0,0.12)'
              }}
            />
          );
        })()}
      </Card>
    </Box>
  );
};

export default CardPagoTaller;