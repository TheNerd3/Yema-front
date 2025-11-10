
import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Avatar,
  Chip,
  Stack,
  Card,
  Divider,
  useTheme,
  Button,
} from "@mui/material";
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import EventNoteRoundedIcon from "@mui/icons-material/EventNoteRounded";
import InfoRoundedIcon from "@mui/icons-material/InfoRounded";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import { alpha } from "@mui/material/styles";
import { getTallerById } from "../../services/apiTaller";
import type { Taller } from "../../types/Taller";

interface DetailTallerProps {
  id: string;
}

const TallerDetail: React.FC<DetailTallerProps> = ({ id }) => {
  const theme = useTheme();
  const [taller, setTaller] = useState<Taller | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [raw, setRaw] = useState<any>(null);

  useEffect(() => {
    setLoading(true);
    getTallerById(String(id))
      .then((res) => {
        setTaller(res as Taller);
        setRaw(res as any);
      })
      .catch((e) => setError(e.message || "Error al cargar taller"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleBackClick = () => {
    window.history.back();
  };

  if (loading) return <Typography>Cargando taller...</Typography>;
  if (error) return <Typography color="error">{error}</Typography>;
  if (!taller) return <Typography>No se encontró el taller.</Typography>;

  // Cupos y alumnos
  const cuposMaximos = (taller?.cupo as number) ?? 0;
  const alumnos = raw?.alumnos || [];
  const cuposOcupados = Array.isArray(alumnos) ? alumnos.length : (taller?.enrolledCount ?? 0);

  // Docente
  // teacher could be an id string or a populated object
  let docente = "Sin asignar";
  if (taller?.teacher) {
    if (typeof taller.teacher === "string") {
      docente = taller.teacher;
    } else {
      const t = taller.teacher as any;
      const first = t.nombre || t.firstName || t.first_name || "";
      const last = t.apellido || t.lastName || t.last_name || "";
      docente = `${first} ${last}`.trim() || "Sin asignar";
    }
  } else if (raw?.maestro) {
    const m = raw.maestro;
    const first = m.nombre || m.firstName || m.first_name || "";
    const last = m.apellido || m.lastName || m.last_name || "";
    docente = `${first} ${last}`.trim() || "Sin asignar";
  }

  // Días y horarios (si tu API los tiene, adáptalo)
  const diasYHorarios: { dia: string; desde: string; hasta: string }[] = Array.isArray(raw?.dias)
    ? raw.dias.map((dia: any) => ({ dia, desde: raw?.hora_inicio || taller?.startTime || "-", hasta: raw?.hora_fin || taller?.endTime || "-" }))
    : [];

  // header image if available
  const headerImage = (taller?.images && taller.images.length > 0 && taller.images[0]) || raw?.imageTaller || null;

  return (
    <Box sx={{ maxWidth: 1000, mx: "auto", mb: 5 }}>
      {/* Back button */}
      <Box sx={{ mb: 2 }}>
        <Button
          onClick={handleBackClick}
          startIcon={<ArrowBackRoundedIcon />}
          sx={{
            color: theme.palette.text.secondary,
            textTransform: "none",
            fontWeight: 600,
            fontSize: "0.9rem",
            px: 1,
            "&:hover": {
              bgcolor: alpha(theme.palette.primary.main, 0.04),
              color: theme.palette.primary.main,
            },
          }}
        >
          Volver atrás
        </Button>
      </Box>

      <Card sx={{ borderRadius: 3, overflow: "hidden", boxShadow: 4 }}>
        {headerImage && (
          <Box sx={{ width: "100%", height: 220, bgcolor: "grey.100" }}>
            <Box component="img" src={headerImage} alt={taller?.name || "Taller"} sx={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </Box>
        )}

        <Box sx={{ p: 3 }}>
          <Box mb={3}>
            <Typography variant="h5" fontWeight={700} sx={{ color: "#00695C" }} mb={0.5}>
              {taller?.name}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {taller?.description}
            </Typography>
          </Box>

          <Stack direction="row" flexWrap="wrap" gap={2} mb={2}>
            <Chip icon={<GroupsRoundedIcon />} label={`Docente: ${docente}`} color="default" />
            <Chip icon={<InfoRoundedIcon />} label={`Cupos: ${cuposOcupados}/${cuposMaximos}`} color={cuposOcupados >= cuposMaximos ? "error" : "info"} />
          </Stack>

          <Box mb={2}>
            <Typography variant="subtitle2" fontWeight={600} color="text.primary" mb={1}>
              Días y Horarios
            </Typography>
            <Stack direction="row" gap={1} flexWrap="wrap">
              {diasYHorarios.length === 0 ? (
                <Typography color="text.secondary">No hay horarios registrados.</Typography>
              ) : (
                diasYHorarios.map((h, i) => (
                  <Chip key={i} icon={<EventNoteRoundedIcon />} label={`${h.dia}: ${h.desde} - ${h.hasta}`} sx={{ bgcolor: theme.palette.grey[100], fontWeight: 500, fontSize: "0.8rem" }} />
                ))
              )}
            </Stack>
          </Box>

          <Divider sx={{ my: 3 }} />

          <Typography variant="subtitle2" fontWeight={600} color="text.primary" mb={1.5}>
            Alumnos Inscritos ({cuposOcupados})
          </Typography>

          <Stack direction="row" gap={2} flexWrap="wrap">
            {alumnos.length === 0 ? (
              <Typography color="text.secondary">No hay alumnos inscriptos.</Typography>
            ) : (
              alumnos.map((al: any, i: number) => (
                <Card key={al.id_alumno || al._id || i} sx={{ width: 200, textAlign: "center", borderRadius: 2, p: 2, bgcolor: "#fdfdfd", boxShadow: 1 }}>
                  <Avatar src={al.alumno?.avatar || al.avatar || undefined} sx={{ width: 56, height: 56, mx: "auto", mb: 1 }}>{al.alumno?.nombre?.[0] || al.nombre?.[0] || "A"}</Avatar>
                  <Typography fontWeight={600} fontSize={14}>{al.alumno?.nombre || al.nombre} {al.alumno?.apellido || al.apellido}</Typography>
                  <Chip label="Alumno" size="small" icon={<PersonRoundedIcon fontSize="small" />} sx={{ mt: 1, fontSize: "0.75rem" }} />
                </Card>
              ))
            )}
          </Stack>
        </Box>
      </Card>
    </Box>
  );
};

export default TallerDetail;
