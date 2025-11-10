import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardMedia,
  Button,
  Container,
  Chip,
  Avatar,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Paper,
  CircularProgress,
} from "@mui/material";
import {
  CalendarToday,
  AccessTime,
  People,
  LocationOn,
  CheckCircle,
  Star,
  ArrowBack,
  WhatsApp,
  Email,
  Phone,
} from "@mui/icons-material";

import { getTallerById, getTalleres } from "@/services/apiTaller";

const DetalleTallerCard = ({ index, id }: { index?: number; id?: string | null }) => {
  const [hoveredButton, setHoveredButton] = useState<string | null>(null);
  const router = useRouter();
  const [enrolled, setEnrolled] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [selectedCursoRemote, setSelectedCursoRemote] = useState<any | null>(null);
  const [loadingCurso, setLoadingCurso] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setSelectedCursoRemote(null);
    setLoadingCurso(true);
    setError(null);

    const load = async () => {
      try {
        if (id) {
          const t = await getTallerById(id);
          if (mounted) {
            if (!t) {
              setError('No se encontró el taller solicitado');
            }
            setSelectedCursoRemote(t || null);
          }
          return;
        }

        if (typeof index === "number") {
          const list = await getTalleres();
          if (!mounted) return;
          const listAny: any = list;
          const arr = Array.isArray(listAny)
            ? listAny
            : Array.isArray(listAny?.data)
            ? listAny.data
            : Array.isArray(listAny?.results)
            ? listAny.results
            : Array.isArray(listAny?.items)
            ? listAny.items
            : [];
          
          if (arr.length > index) {
            setSelectedCursoRemote(arr[index]);
          } else {
            setError('No se encontró el taller en la posición especificada');
            setSelectedCursoRemote(null);
          }
          return;
        }

        // Si no hay ni id ni index, mostrar error
        if (mounted) {
          setError('No se especificó un taller para mostrar');
        }
      } catch (err) {
        console.error("Error loading taller for detail:", err);
        if (mounted) {
          setError('Error al cargar el taller. Por favor, intenta nuevamente.');
          setSelectedCursoRemote(null);
        }
      } finally {
        if (mounted) setLoadingCurso(false);
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, [id, index]);

  useEffect(() => {
    if (selectedCursoRemote?.titulo) {
      const enrolledKey = `enrolled_${selectedCursoRemote.titulo.replace(/\s+/g, "_")}`;
      const stored = localStorage.getItem(enrolledKey);
      if (stored === "1") setEnrolled(true);
    }
  }, [selectedCursoRemote]);

  const handleEnroll = () => {
    const raw = typeof window !== 'undefined' ? localStorage.getItem('authData') : null;
    if (!raw) {
      router.push('/pages/auth');
      return;
    }
    try {
      const auth = JSON.parse(raw);
      const user = auth?.user || auth;
      if (user?.status && user.status !== 'approved') {
        router.push('/pages/login');
        return;
      }
      setEnrolled(true);
      const enrolledKey = `enrolled_${selectedCursoRemote.titulo.replace(/\s+/g, "_")}`;
      localStorage.setItem(enrolledKey, '1');
      setMessage('¡Inscripción confirmada! Recibirás un email con los detalles.');
    } catch (err) {
      router.push('/pages/login');
    }
  };

  // Estado de carga
  if (loadingCurso) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          background: "linear-gradient(135deg, #E0F2F1 0%, #B2DFDB 50%, #80CBC4 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Box sx={{ textAlign: "center" }}>
          <CircularProgress size={60} sx={{ color: "#00695C" }} />
          <Typography variant="h6" sx={{ mt: 3, color: "#00695C", fontWeight: 600 }}>
            Cargando taller...
          </Typography>
        </Box>
      </Box>
    );
  }

  // Estado de error o taller no encontrado
  if (error || !selectedCursoRemote) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          background: "linear-gradient(135deg, #E0F2F1 0%, #B2DFDB 50%, #80CBC4 100%)",
          py: 6,
        }}
      >
        <Container maxWidth="lg">
          <Button
            startIcon={<ArrowBack />}
            sx={{
              mb: 3,
              color: "#00695C",
              fontWeight: 600,
              textTransform: "none",
              fontSize: "1rem",
              "&:hover": {
                bgcolor: "rgba(0,105,92,0.1)",
              },
            }}
            onClick={() => router.back()}
          >
            Volver a cursos
          </Button>
          
          <Card
            sx={{
              borderRadius: 5,
              p: 6,
              textAlign: "center",
              boxShadow: "0 25px 60px rgba(0,0,0,0.15)",
            }}
          >
            <Typography variant="h4" sx={{ color: "#00695C", fontWeight: 700, mb: 2 }}>
              Taller no encontrado
            </Typography>
            <Typography variant="body1" sx={{ color: "#666", mb: 4 }}>
              {error || 'El taller que buscas no está disponible.'}
            </Typography>
            <Button
              variant="contained"
              onClick={() => router.push('/pages/talleres')}
              sx={{
                bgcolor: "#00695C",
                color: "white",
                fontWeight: 600,
                px: 4,
                py: 1.5,
                borderRadius: 3,
                textTransform: "none",
                "&:hover": {
                  bgcolor: "#004D40",
                },
              }}
            >
              Ver todos los talleres
            </Button>
          </Card>
        </Container>
      </Box>
    );
  }

  // Datos del taller (ahora solo usa datos reales del backend)
  // Normalize backend fields to frontend view model (accept multiple possible backend names)
  const raw = selectedCursoRemote || {};
  const titulo = raw.titulo || raw.title || raw.name || "Sin título";
  const descripcion = raw.descripcion || raw.description || raw.summary || "Sin descripción";
  const imagen =
    raw.imagen ||
    (Array.isArray(raw.images) && raw.images.length ? raw.images[0] : null) ||
    raw.imageTaller ||
    raw.image ||
    "https://picsum.photos/1200/600?random=20";

  const inicioRaw = raw.inicio || raw.startTime || raw.startDate;
  const inicio = inicioRaw ? new Date(inicioRaw).toLocaleDateString("es-AR", { day: "numeric", month: "long" }) : "Fecha a confirmar";

  const cupo = Number(raw.cupo ?? raw.capacity ?? raw.maxSeats ?? 0);
  const enrolledCount = Number(raw.enrolledCount ?? raw.enrollCount ?? raw.enrolled ?? raw.participantsCount ?? 0);
  const cupoDisponible = Math.max(0, cupo - enrolledCount);

  // docente: backend may return a string id, a name string, or an object with name fields
  let docenteNombre = "Docente a confirmar";
  let docenteImagen = "https://i.pravatar.cc/150?img=5";
  let docenteBio = "Información del docente próximamente";
  let docenteRating = 4.5;
  const teacherRaw = raw.docente || raw.teacher || raw.maestro || raw.profesor;
  if (teacherRaw) {
    if (typeof teacherRaw === "string") {
      docenteNombre = teacherRaw;
    } else if (typeof teacherRaw === "object") {
      docenteNombre = teacherRaw.nombre || teacherRaw.name || (teacherRaw.firstName ? `${teacherRaw.firstName} ${teacherRaw.lastName || ""}`.trim() : docenteNombre);
      docenteImagen = teacherRaw.imagen || teacherRaw.avatar || teacherRaw.photo || docenteImagen;
      docenteBio = teacherRaw.biografia || teacherRaw.bio || teacherRaw.description || docenteBio;
      docenteRating = teacherRaw.rating ?? teacherRaw.score ?? docenteRating;
    }
  }

  const precio = typeof raw.precio === "number" || typeof raw.price === "number"
    ? `$${Number(raw.precio ?? raw.price).toLocaleString()}`
    : raw.precio || raw.price || "Consultar";

  const duracion = raw.duracion || raw.duration || raw.totalHours || "A confirmar";
  const modalidad = raw.modalidad || raw.modality || "Presencial";
  const color = raw.color || "#FF6B9D";
  const nivel = raw.nivel || raw.level || "Todos los niveles";

  const dias = raw.horarios || raw.days || raw.dias || [];
  const horarios = Array.isArray(dias) ? dias.join(", ") : (typeof dias === "string" ? dias : "Horarios a confirmar");

  const incluye = raw.incluye || raw.includes || raw.features || [
    "Todos los materiales necesarios",
    "Certificado de finalización",
    "Acceso a sala de práctica libre",
    "Grupo privado de WhatsApp",
    "Material de estudio digital",
  ];

  const tallerDetalle = {
    titulo,
    descripcion,
    imagen,
    inicio,
    cupo,
    cupoDisponible,
    docente: {
      nombre: docenteNombre,
      imagen: docenteImagen,
      biografia: docenteBio,
      rating: docenteRating,
    },
    precio,
    duracion,
    modalidad,
    color,
    nivel,
    ubicacion: raw.ubicacion || raw.location || "Av. Corrientes 1234, Buenos Aires",
    horarios,
    incluye,
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #E0F2F1 0%, #B2DFDB 50%, #80CBC4 100%)",
        py: 6,
        position: "relative",
        overflow: "hidden",
        "&::before": {
          content: '""',
          position: "absolute",
          top: "-10%",
          left: "-5%",
          width: "30rem",
          height: "30rem",
          background: "#4DB6AC",
          borderRadius: "50%",
          filter: "blur(100px)",
          opacity: 0.2,
          pointerEvents: "none",
        },
      }}
    >
      <Container maxWidth="lg" sx={{ position: "relative", zIndex: 1 }}>
        <Button
          startIcon={<ArrowBack />}
          sx={{
            mb: 3,
            color: "#00695C",
            fontWeight: 600,
            textTransform: "none",
            fontSize: "1rem",
            "&:hover": {
              bgcolor: "rgba(0,105,92,0.1)",
            },
          }}
          onClick={() => router.back()}
        >
          Volver a cursos
        </Button>

        <Card
          sx={{
            borderRadius: 5,
            overflow: "hidden",
            boxShadow: "0 25px 60px rgba(0,0,0,0.15)",
            background: "#fff",
          }}
        >
          <Box sx={{ position: "relative", height: { xs: 300, md: 400 } }}>
            <CardMedia
              component="img"
              height="100%"
              image={tallerDetalle.imagen}
              alt={tallerDetalle.titulo}
              sx={{ objectFit: "cover" }}
            />
            
            <Box
              sx={{
                position: "absolute",
                inset: 0,
                background: "linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.7) 100%)",
              }}
            />

            <Box
              sx={{
                position: "absolute",
                top: 24,
                left: 24,
                display: "flex",
                gap: 1.5,
                flexWrap: "wrap",
              }}
            >
              <Chip
                label={tallerDetalle.nivel}
                sx={{
                  bgcolor: tallerDetalle.color,
                  color: "white",
                  fontWeight: 700,
                  fontSize: "0.85rem",
                  px: 1,
                  boxShadow: "0 4px 15px rgba(0,0,0,0.3)",
                }}
              />
              <Chip
                label={tallerDetalle.modalidad}
                sx={{
                  bgcolor: "rgba(255,255,255,0.95)",
                  color: tallerDetalle.color,
                  fontWeight: 700,
                  fontSize: "0.85rem",
                  border: `2px solid ${tallerDetalle.color}`,
                  boxShadow: "0 4px 15px rgba(0,0,0,0.2)",
                }}
              />
              <Chip
                label={`${tallerDetalle.cupoDisponible} lugares disponibles`}
                icon={<People sx={{ color: "#00695C !important" }} />}
                sx={{
                  bgcolor: "rgba(255,255,255,0.95)",
                  color: "#00695C",
                  fontWeight: 700,
                  fontSize: "0.85rem",
                  boxShadow: "0 4px 15px rgba(0,0,0,0.2)",
                }}
              />
            </Box>

            <Box
              sx={{
                position: "absolute",
                bottom: 24,
                left: 24,
                right: 24,
              }}
            >
              <Typography
                variant="h3"
                sx={{
                  color: "white",
                  fontWeight: 900,
                  fontFamily: "'Poppins', sans-serif",
                  fontSize: { xs: "2rem", md: "2.5rem" },
                  textShadow: "0 4px 20px rgba(0,0,0,0.5)",
                }}
              >
                {tallerDetalle.titulo}
              </Typography>
              <Typography
                variant="h6"
                sx={{
                  color: "rgba(255,255,255,0.9)",
                  fontFamily: "'Poppins', sans-serif",
                  mt: 1,
                }}
              >
                {tallerDetalle.descripcion}
              </Typography>
            </Box>
          </Box>

          <CardContent sx={{ p: { xs: 3, md: 5 } }}>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '2fr 1fr' }, gap: 4 }}>
              <Box>
                <Paper
                  sx={{
                    p: 3,
                    mb: 4,
                    borderRadius: 3,
                    bgcolor: `${tallerDetalle.color}08`,
                    border: `1px solid ${tallerDetalle.color}20`,
                  }}
                >
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 700,
                      color: "#00695C",
                      mb: 2,
                      fontFamily: "'Poppins', sans-serif",
                    }}
                  >
                    Tu Docente
                  </Typography>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
                    <Avatar
                      src={tallerDetalle.docente.imagen}
                      sx={{ width: 80, height: 80, border: `3px solid ${tallerDetalle.color}` }}
                    />
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="h6" sx={{ fontWeight: 700 }}>
                        {tallerDetalle.docente.nombre}
                      </Typography>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mt: 0.5 }}>
                        <Star sx={{ color: "#FFB400", fontSize: 20 }} />
                        <Typography variant="body2" sx={{ fontWeight: 600, color: "#666" }}>
                          {tallerDetalle.docente.rating} / 5.0
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                  <Typography variant="body2" sx={{ color: "#666", lineHeight: 1.7 }}>
                    {tallerDetalle.docente.biografia}
                  </Typography>
                </Paper>

                <Box sx={{ mb: 4 }}>
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 700,
                      color: "#00695C",
                      mb: 2,
                      fontFamily: "'Poppins', sans-serif",
                    }}
                  >
                    ✨ Qué incluye este taller
                  </Typography>
                  <List sx={{ bgcolor: "#F5F5F5", borderRadius: 3, p: 2 }}>
                    {tallerDetalle.incluye.map((item: string, index: number) => (
                      <ListItem key={index} sx={{ py: 1 }}>
                        <ListItemIcon>
                          <CheckCircle sx={{ color: tallerDetalle.color }} />
                        </ListItemIcon>
                        <ListItemText
                          primary={item}
                          primaryTypographyProps={{
                            fontWeight: 600,
                            color: "#333",
                          }}
                        />
                      </ListItem>
                    ))}
                  </List>
                </Box>
              </Box>

              <Box>
                <Paper
                  sx={{
                    p: 3,
                    borderRadius: 3,
                    position: { md: "sticky" },
                    top: { md: 24 },
                    boxShadow: "0 15px 40px rgba(0,0,0,0.12)",
                    border: `2px solid ${tallerDetalle.color}40`,
                  }}
                >
                  <Box sx={{ textAlign: "center", mb: 3 }}>
                    <Typography variant="caption" sx={{ color: "#999", fontWeight: 600 }}>
                      Inversión
                    </Typography>
                    <Typography
                      variant="h3"
                      sx={{
                        color: tallerDetalle.color,
                        fontWeight: 900,
                        fontFamily: "'Poppins', sans-serif",
                      }}
                    >
                      {tallerDetalle.precio}
                    </Typography>
                    <Typography variant="caption" sx={{ color: "#666" }}>
                      Pago único por {tallerDetalle.duracion}
                    </Typography>
                  </Box>

                  <Divider sx={{ my: 3 }} />

                  <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mb: 3 }}>
                    <Box sx={{ display: "flex", alignItems: "start", gap: 1.5 }}>
                      <CalendarToday sx={{ color: tallerDetalle.color, fontSize: 20, mt: 0.5 }} />
                      <Box>
                        <Typography variant="caption" sx={{ color: "#999", display: "block" }}>
                          Inicio
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 700, color: "#333" }}>
                          {tallerDetalle.inicio}
                        </Typography>
                      </Box>
                    </Box>

                    <Box sx={{ display: "flex", alignItems: "start", gap: 1.5 }}>
                      <AccessTime sx={{ color: tallerDetalle.color, fontSize: 20, mt: 0.5 }} />
                      <Box>
                        <Typography variant="caption" sx={{ color: "#999", display: "block" }}>
                          Horarios
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 700, color: "#333" }}>
                          {tallerDetalle.horarios}
                        </Typography>
                      </Box>
                    </Box>

                    <Box sx={{ display: "flex", alignItems: "start", gap: 1.5 }}>
                      <LocationOn sx={{ color: tallerDetalle.color, fontSize: 20, mt: 0.5 }} />
                      <Box>
                        <Typography variant="caption" sx={{ color: "#999", display: "block" }}>
                          Ubicación
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 700, color: "#333" }}>
                          {tallerDetalle.ubicacion}
                        </Typography>
                      </Box>
                    </Box>

                    <Box sx={{ display: "flex", alignItems: "start", gap: 1.5 }}>
                      <People sx={{ color: tallerDetalle.color, fontSize: 20, mt: 0.5 }} />
                      <Box>
                        <Typography variant="caption" sx={{ color: "#999", display: "block" }}>
                          Cupos
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 700, color: "#333" }}>
                          {tallerDetalle.cupoDisponible} de {tallerDetalle.cupo} disponibles
                        </Typography>
                      </Box>
                    </Box>
                  </Box>

                  <Divider sx={{ my: 3 }} />

                  <Button
                    variant="contained"
                    fullWidth
                    onMouseEnter={() => setHoveredButton("inscribir")}
                    onMouseLeave={() => setHoveredButton(null)}
                    onClick={handleEnroll}
                    disabled={enrolled}
                    sx={{
                      py: 2,
                      mb: 2,
                      bgcolor: enrolled ? "#999" : tallerDetalle.color,
                      color: "white",
                      fontWeight: 700,
                      fontSize: "1.1rem",
                      borderRadius: 3,
                      textTransform: "none",
                      fontFamily: "'Poppins', sans-serif",
                      boxShadow: `0 8px 25px ${tallerDetalle.color}40`,
                      transition: "all 0.3s ease",
                      "&:hover": {
                        bgcolor: enrolled ? "#999" : tallerDetalle.color,
                        transform: enrolled ? "none" : "scale(1.05)",
                        boxShadow: `0 12px 35px ${tallerDetalle.color}60`,
                      },
                      "&:disabled": {
                        color: "white",
                      },
                    }}
                  >
                    {enrolled ? "¡Estás inscripto!" : (hoveredButton === "inscribir" ? "¡Reservar mi lugar! 🎨" : "Inscribirme Ahora")}
                  </Button>

                  {message && (
                    <Typography variant="body2" sx={{ mt: 2, color: "#00695C", fontWeight: 700, textAlign: 'center' }}>
                      {message}
                    </Typography>
                  )}

                  <Typography
                    variant="caption"
                    sx={{
                      display: "block",
                      textAlign: "center",
                      color: "#999",
                      mb: 3,
                    }}
                  >
                    O consultá por otros medios:
                  </Typography>

                  <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                    <Button
                      startIcon={<WhatsApp />}
                      variant="outlined"
                      fullWidth
                      sx={{
                        borderColor: "#25D366",
                        color: "#25D366",
                        textTransform: "none",
                        fontWeight: 600,
                        borderRadius: 2,
                        py: 1.2,
                        "&:hover": {
                          borderColor: "#25D366",
                          bgcolor: "rgba(37, 211, 102, 0.1)",
                        },
                      }}
                    >
                      WhatsApp
                    </Button>
                    <Button
                      startIcon={<Email />}
                      variant="outlined"
                      fullWidth
                      sx={{
                        borderColor: "#00695C",
                        color: "#00695C",
                        textTransform: "none",
                        fontWeight: 600,
                        borderRadius: 2,
                        py: 1.2,
                        "&:hover": {
                          borderColor: "#00695C",
                          bgcolor: "rgba(0, 105, 92, 0.1)",
                        },
                      }}
                    >
                      Email
                    </Button>
                    <Button
                      startIcon={<Phone />}
                      variant="outlined"
                      fullWidth
                      sx={{
                        borderColor: "#00695C",
                        color: "#00695C",
                        textTransform: "none",
                        fontWeight: 600,
                        borderRadius: 2,
                        py: 1.2,
                        "&:hover": {
                          borderColor: "#00695C",
                          bgcolor: "rgba(0, 105, 92, 0.1)",
                        },
                      }}
                    >
                      Llamar
                    </Button>
                  </Box>
                </Paper>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
};

export default DetalleTallerCard;