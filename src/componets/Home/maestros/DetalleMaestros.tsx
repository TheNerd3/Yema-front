"use client";
import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Box,
  Typography,
  Card,
  CardContent,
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
  IconButton,
} from "@mui/material";
import {
  ArrowBack,
  School,
  EmojiEvents,
  Palette,
  AutoStories,
  Instagram,
  Facebook,
  Email,
  Phone,
  Star,
  WhatsApp,
} from "@mui/icons-material";
import { getTeacherById } from "@/services/apiMaestro";
import type { Maestro } from "@/types/Maestro";

const PALETTE = ["#FF6B9D", "#4ECDC4", "#FFD93D", "#A78BFA", "#FB923C", "#81C784", "#4DD0E1"];

interface DetalleProfesorCardProps {
  id?: string | null;
}

const DetalleProfesorCard = ({ id: propId }: DetalleProfesorCardProps) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState("sobre");
  const [profesor, setProfesor] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Priorizar el id que viene por prop, sino buscar en searchParams
    const id = propId || searchParams?.get("id");

    if (!id) {
      setLoading(false);
      return;
    }

    setLoading(true);

    // Si tenemos un ID, lo usamos directamente
    if (id) {
      getTeacherById(id)
        .then((teacher: Maestro) => {
          const colorIndex = Math.floor(Math.random() * PALETTE.length);
          setProfesor({
            _id: teacher._id,
            nombre: `${teacher.firstName} ${teacher.lastName}`.trim(),
            especialidad: teacher.description || "Docente de Arte",
            foto: `/images/profesores/default.png`,
            color: PALETTE[colorIndex],
            bio: teacher.description || "",
            descripcionLarga: teacher.description || `Docente especializado en arte con pasión por la enseñanza.`,
            email: teacher.email,
            phone: teacher.phone,
            birthDate: teacher.birthDate,
            rating: 4.8,
            estudiantesTotales: 0,
            añosExperiencia: 5,
            logros: [
              "Amplia experiencia en enseñanza artística",
              "Formación continua en nuevas técnicas",
              "Compromiso con el desarrollo de cada alumno",
            ],
            metodologia: [
              "Enfoque personalizado según el nivel de cada alumno",
              "Ejercicios prácticos desde la primera clase",
              "Feedback constructivo y seguimiento continuo",
              "Ambiente creativo y libre de juicios",
              "Integración de teoría y práctica",
            ],
            cursosActuales: [
              { nombre: teacher.description || "Curso de Arte", cupo: 12, disponible: 5 },
            ],
            horarios: [
              { dia: "A consultar", hora: "Horarios flexibles" },
            ],
          });
        })
        .catch((err) => {
          console.error("Error al cargar profesor:", err);
          setProfesor(null);
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [searchParams]);

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 8, textAlign: "center" }}>
        <Typography variant="h5" sx={{ color: "#00695C" }}>
          Cargando información del profesor...
        </Typography>
      </Container>
    );
  }

  if (!profesor) {
    return (
      <Container maxWidth="lg" sx={{ py: 8, textAlign: "center" }}>
        <Typography variant="h4">Profesor no encontrado</Typography>
        <Button onClick={() => router.push("/")} sx={{ mt: 2 }}>
          Volver al inicio
        </Button>
      </Container>
    );
  }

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
        {/* Botón Volver */}
        <Button
          startIcon={<ArrowBack />}
          onClick={() => router.push("/")}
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
        >
          Volver a profesores
        </Button>

        {/* Card Principal */}
        <Card
          sx={{
            borderRadius: 5,
            overflow: "hidden",
            boxShadow: "0 25px 60px rgba(0,0,0,0.15)",
            background: "#fff",
          }}
        >
          {/* Header con Avatar Grande */}
          <Box
            sx={{
              position: "relative",
              background: `linear-gradient(135deg, ${profesor.color}20 0%, ${profesor.color}05 100%)`,
              py: 6,
              px: 4,
              textAlign: "center",
            }}
          >
            {/* Decoración de fondo */}
            <Box
              sx={{
                position: "absolute",
                top: -50,
                right: -50,
                width: 200,
                height: 200,
                borderRadius: "50%",
                background: `${profesor.color}20`,
                filter: "blur(60px)",
              }}
            />

            {/* Avatar con estadísticas flotantes */}
            <Box sx={{ position: "relative", display: "inline-block" }}>
              <Avatar
                src={profesor.foto}
                alt={profesor.nombre}
                sx={{
                  width: 180,
                  height: 180,
                  border: `6px solid ${profesor.color}`,
                  boxShadow: `0 15px 40px ${profesor.color}50`,
                  mx: "auto",
                  mb: 3,
                }}
              />
              
              {/* Estadísticas flotantes */}
              <Paper
                sx={{
                  position: "absolute",
                  top: -10,
                  right: -40,
                  px: 2,
                  py: 1,
                  borderRadius: 3,
                  bgcolor: "white",
                  boxShadow: "0 8px 25px rgba(0,0,0,0.15)",
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                }}
              >
                <Star sx={{ color: "#FFB400", fontSize: 24 }} />
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 900, lineHeight: 1 }}>
                    {profesor.rating}
                  </Typography>
                  <Typography variant="caption" sx={{ color: "#999" }}>
                    Rating
                  </Typography>
                </Box>
              </Paper>

              <Paper
                sx={{
                  position: "absolute",
                  bottom: 10,
                  left: -50,
                  px: 2,
                  py: 1,
                  borderRadius: 3,
                  bgcolor: "white",
                  boxShadow: "0 8px 25px rgba(0,0,0,0.15)",
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                }}
              >
                <School sx={{ color: profesor.color, fontSize: 24 }} />
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 900, lineHeight: 1 }}>
                    {profesor.estudiantesTotales}+
                  </Typography>
                  <Typography variant="caption" sx={{ color: "#999" }}>
                    Alumnos
                  </Typography>
                </Box>
              </Paper>
            </Box>

            <Typography
              variant="h3"
              sx={{
                fontWeight: 900,
                color: "#00695C",
                fontFamily: "'Poppins', sans-serif",
                mb: 1,
              }}
            >
              {profesor.nombre}
            </Typography>

            <Chip
              label={profesor.especialidad}
              sx={{
                bgcolor: profesor.color,
                color: "white",
                fontWeight: 700,
                fontSize: "1rem",
                px: 3,
                py: 2.5,
                mb: 2,
              }}
            />

            <Typography
              variant="h6"
              sx={{
                color: "#666",
                maxWidth: "600px",
                mx: "auto",
                fontFamily: "'Poppins', sans-serif",
              }}
            >
              {profesor.descripcionLarga}
            </Typography>

            {/* Badges de logros */}
            <Box sx={{ display: "flex", gap: 3, justifyContent: "center", mt: 4, flexWrap: "wrap" }}>
              <Box sx={{ textAlign: "center" }}>
                <Box
                  sx={{
                    width: 60,
                    height: 60,
                    borderRadius: "50%",
                    bgcolor: `${profesor.color}20`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    mx: "auto",
                    mb: 1,
                  }}
                >
                  <EmojiEvents sx={{ color: profesor.color, fontSize: 32 }} />
                </Box>
                <Typography variant="h6" sx={{ fontWeight: 900 }}>
                  {profesor.añosExperiencia}+
                </Typography>
                <Typography variant="caption" sx={{ color: "#999" }}>
                  Años de experiencia
                </Typography>
              </Box>

              <Box sx={{ textAlign: "center" }}>
                <Box
                  sx={{
                    width: 60,
                    height: 60,
                    borderRadius: "50%",
                    bgcolor: `${profesor.color}20`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    mx: "auto",
                    mb: 1,
                  }}
                >
                  <Palette sx={{ color: profesor.color, fontSize: 32 }} />
                </Box>
                <Typography variant="h6" sx={{ fontWeight: 900 }}>
                  {profesor.cursosActuales.length}
                </Typography>
                <Typography variant="caption" sx={{ color: "#999" }}>
                  Cursos activos
                </Typography>
              </Box>
            </Box>
          </Box>

          <CardContent sx={{ p: { xs: 3, md: 5 } }}>
            {/* Tabs de navegación */}
            <Box sx={{ display: "flex", gap: 2, mb: 4, borderBottom: "2px solid #E0E0E0", flexWrap: "wrap" }}>
              {["sobre", "cursos"].map((tab) => (
                <Button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  sx={{
                    textTransform: "capitalize",
                    fontWeight: 700,
                    fontSize: "1rem",
                    color: activeTab === tab ? profesor.color : "#999",
                    borderBottom: activeTab === tab ? `3px solid ${profesor.color}` : "none",
                    borderRadius: 0,
                    pb: 2,
                    "&:hover": {
                      bgcolor: "transparent",
                      color: profesor.color,
                    },
                  }}
                >
                  {tab === "sobre" && "Sobre mí"}
                  {tab === "cursos" && "Cursos"}
                </Button>
              ))}
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '2fr 1fr' }, gap: 4 }}>
              {/* Columna Izquierda - Contenido según tab */}
              <Box>
                {/* Tab: Sobre mí */}
                {activeTab === "sobre" && (
                  <Box>
                    <Typography
                      variant="h5"
                      sx={{
                        fontWeight: 700,
                        color: "#00695C",
                        mb: 3,
                        fontFamily: "'Poppins', sans-serif",
                      }}
                    >
                      Metodología de Enseñanza
                    </Typography>
                    <List>
                      {profesor.metodologia.map((metodo: string, index: number) => (
                        <ListItem key={index} sx={{ py: 1.5 }}>
                          <ListItemIcon>
                            <AutoStories sx={{ color: profesor.color }} />
                          </ListItemIcon>
                          <ListItemText
                            primary={metodo}
                            primaryTypographyProps={{
                              fontWeight: 600,
                              color: "#333",
                              fontSize: "1rem",
                            }}
                          />
                        </ListItem>
                      ))}
                    </List>

                    <Divider sx={{ my: 4 }} />

                    <Typography
                      variant="h5"
                      sx={{
                        fontWeight: 700,
                        color: "#00695C",
                        mb: 3,
                        fontFamily: "'Poppins', sans-serif",
                      }}
                    >
                      Logros Destacados
                    </Typography>
                    <List>
                      {profesor.logros.map((logro: string, index: number) => (
                        <ListItem key={index} sx={{ py: 1.5 }}>
                          <ListItemIcon>
                            <EmojiEvents sx={{ color: profesor.color }} />
                          </ListItemIcon>
                          <ListItemText
                            primary={logro}
                            primaryTypographyProps={{
                              fontWeight: 600,
                              color: "#333",
                              fontSize: "1rem",
                            }}
                          />
                        </ListItem>
                      ))}
                    </List>
                  </Box>
                )}

                {/* Tab: Cursos */}
                {activeTab === "cursos" && (
                  <Box>
                    <Typography
                      variant="h5"
                      sx={{
                        fontWeight: 700,
                        color: "#00695C",
                        mb: 3,
                        fontFamily: "'Poppins', sans-serif",
                      }}
                    >
                      Cursos que Dicta
                    </Typography>
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
                      {profesor.cursosActuales.map((curso: any, index: number) => (
                        <Paper
                          key={index}
                          sx={{
                            p: 3,
                            borderRadius: 3,
                            border: `2px solid ${profesor.color}40`,
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            flexWrap: "wrap",
                            gap: 2,
                          }}
                        >
                          <Box>
                            <Typography
                              variant="h6"
                              sx={{
                                fontWeight: 700,
                                color: "#333",
                                mb: 1,
                              }}
                            >
                              {curso.nombre}
                            </Typography>
                            <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
                              <Chip
                                label={`${curso.disponible} lugares disponibles`}
                                size="small"
                                sx={{
                                  bgcolor: `${profesor.color}20`,
                                  color: profesor.color,
                                  fontWeight: 600,
                                }}
                              />
                              <Typography variant="caption" sx={{ color: "#999" }}>
                                Cupo total: {curso.cupo}
                              </Typography>
                            </Box>
                          </Box>
                          <Button
                            variant="contained"
                            sx={{
                              bgcolor: profesor.color,
                              color: "white",
                              textTransform: "none",
                              fontWeight: 700,
                              borderRadius: 3,
                              px: 3,
                              "&:hover": {
                                bgcolor: profesor.color,
                                transform: "scale(1.05)",
                              },
                            }}
                          >
                            Ver detalles
                          </Button>
                        </Paper>
                      ))}
                    </Box>

                    <Divider sx={{ my: 4 }} />

                    <Typography
                      variant="h6"
                      sx={{
                        fontWeight: 700,
                        color: "#00695C",
                        mb: 2,
                        fontFamily: "'Poppins', sans-serif",
                      }}
                    >
                      Horarios Disponibles
                    </Typography>
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                      {profesor.horarios.map((horario: any, index: number) => (
                        <Box
                          key={index}
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 2,
                            bgcolor: "#F5F5F5",
                            p: 2,
                            borderRadius: 2,
                          }}
                        >
                          <Typography variant="body1" sx={{ fontWeight: 600 }}>
                            {horario.dia}:
                          </Typography>
                          <Typography variant="body2" sx={{ color: "#666" }}>
                            {horario.hora}
                          </Typography>
                        </Box>
                      ))}
                    </Box>
                  </Box>
                )}
              </Box>

              {/* Columna Derecha - Sidebar de Contacto */}
              <Box>
                <Paper
                  sx={{
                    p: 3,
                    borderRadius: 3,
                    position: { md: "sticky" },
                    top: { md: 24 },
                    boxShadow: "0 15px 40px rgba(0,0,0,0.12)",
                    border: `2px solid ${profesor.color}40`,
                  }}
                >
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 700,
                      mb: 3,
                      textAlign: "center",
                      color: "#00695C",
                      fontFamily: "'Poppins', sans-serif",
                    }}
                  >
                    Contactar Profesor
                  </Typography>

                  <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                    {profesor.phone && (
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
                    )}
                    {profesor.email && (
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
                    )}
                    {profesor.phone && (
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
                    )}
                  </Box>

                  <Divider sx={{ my: 3 }} />

                  {/* Redes Sociales */}
                  <Typography
                    variant="body2"
                    sx={{
                      fontWeight: 600,
                      mb: 2,
                      textAlign: "center",
                      color: "#666",
                    }}
                  >
                    Seguinos en redes
                  </Typography>
                  <Box sx={{ display: "flex", justifyContent: "center", gap: 2 }}>
                    <IconButton
                      sx={{
                        bgcolor: "#E4405F",
                        color: "white",
                        "&:hover": {
                          bgcolor: "#E4405F",
                          transform: "scale(1.1)",
                        },
                      }}
                    >
                      <Instagram />
                    </IconButton>
                    <IconButton
                      sx={{
                        bgcolor: "#1877F2",
                        color: "white",
                        "&:hover": {
                          bgcolor: "#1877F2",
                          transform: "scale(1.1)",
                        },
                      }}
                    >
                      <Facebook />
                    </IconButton>
                  </Box>

                  <Divider sx={{ my: 3 }} />

                  {/* Info rápida */}
                  <Box
                    sx={{
                      bgcolor: `${profesor.color}10`,
                      borderRadius: 2,
                      p: 2,
                    }}
                  >
                    <Typography
                      variant="caption"
                      sx={{
                        color: "#999",
                        display: "block",
                        mb: 1,
                        textAlign: "center",
                      }}
                    >
                      Tiempo de respuesta promedio
                    </Typography>
                    <Typography
                      variant="h6"
                      sx={{
                        fontWeight: 900,
                        color: profesor.color,
                        textAlign: "center",
                      }}
                    >
                      24 horas
                    </Typography>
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

export default DetalleProfesorCard;