"use client";
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardMedia,
  Button,
  Container,
  Chip,
} from "@mui/material";
import {
  CalendarToday,
  AccessTime,
  People,
  School,
} from "@mui/icons-material";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getTalleres } from "@/services/apiTaller";
import type { Taller } from "@/types/Taller";

// Paleta de colores para asignar a cada taller
const PALETTE = ["#FF6B9D", "#4ECDC4", "#FFD93D", "#A78BFA", "#FB923C", "#81C784", "#4DD0E1", "#06B6D4"];

const CursosSection = () => {
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);
  const [cursos, setCursos] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const router = useRouter();

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    
    getTalleres()
      .then((res) => {
        if (!mounted) return;

        // Defensive normalization: some API responses return an array directly,
        // others return wrappers like { data: [] } or { talleres: [] }.
        const resAny: any = res;
        const arr = Array.isArray(resAny)
          ? resAny
          : Array.isArray(resAny?.data)
          ? resAny.data
          : Array.isArray(resAny?.talleres)
          ? resAny.talleres
          : Array.isArray(resAny?.results)
          ? resAny.results
          : Array.isArray(resAny?.items)
          ? resAny.items
          : [];

        console.debug("getTalleres normalized length:", arr.length);

        const mapped = arr.map((taller: Taller, i: number) => ({
          _id: taller._id,
          titulo: taller.name || "Curso de Arte",
          descripcion: taller.description || "Curso especializado en técnicas artísticas",
          imagen: taller.images || "https://picsum.photos/800/600?random=" + (20 + i),
          inicio: taller.startTime ? new Date(taller.startTime).toLocaleDateString('es-AR', { day: 'numeric', month: 'long' }) : "Próximamente",
          cupo: taller.cupo ?? 12,
          cupoDisponible: taller.cupo ?? taller.cupo ?? 5,
          docente: taller.teacher || "Docente especializado",
          precio: typeof taller.price === 'number' ? `$${taller.price.toLocaleString()}` : taller.price || "A consultar",
          duracion: taller.duration || "8 semanas",
          modalidad: taller.modality || "Presencial",
          color: PALETTE[i % PALETTE.length],
          horarios: taller.days,
          raw: taller,
        }));

        setCursos(mapped);
      })
      .catch((err) => {
        console.error("Error al cargar talleres:", err);
        if (mounted) setCursos([]);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return (
      <Box sx={{ py: 12, textAlign: "center" }}>
        <Typography variant="h5" sx={{ color: "#00695C" }}>
          Cargando cursos...
        </Typography>
      </Box>
    );
  }

  return (
    <Box 
      sx={{ 
        py: 12,
        background: "linear-gradient(135deg, #E0F2F1 0%, #B2DFDB 50%, #80CBC4 100%)",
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
        "&::after": {
          content: '""',
          position: "absolute",
          bottom: "-10%",
          right: "-5%",
          width: "35rem",
          height: "35rem",
          background: "#26A69A",
          borderRadius: "50%",
          filter: "blur(100px)",
          opacity: 0.2,
          pointerEvents: "none",
        },
      }}
    >
      <Container maxWidth="xl" sx={{ position: "relative", zIndex: 1 }}>
        {/* Header */}
        <Box sx={{ textAlign: "center", mb: 8 }}>
          <Typography
            variant="h2"
            sx={{
              fontWeight: 900,
              mb: 2,
              background: "linear-gradient(135deg, #00897B 0%, #00695C 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              fontFamily: "'Poppins', sans-serif",
              fontSize: { xs: "2rem", md: "3rem" },
            }}
          >
            Nuestros Cursos
          </Typography>
          <Typography
            variant="h6"
            sx={{
              color: "#00695C",
              opacity: 0.8,
              fontFamily: "'Poppins', sans-serif",
              fontWeight: 500,
              mb: 2,
            }}
          >
            🎨 Encontrá el curso perfecto para vos 🎨
          </Typography>
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              gap: 0.5,
            }}
          >
            <Box
              sx={{
                height: 6,
                width: 80,
                background: "linear-gradient(90deg, transparent, #00897B, transparent)",
                borderRadius: 10,
              }}
            />
          </Box>
        </Box>

        {/* Contador de cursos */}
        <Box sx={{ display: "flex", justifyContent: "center", mb: 4 }}>
          <Chip 
            label={`📚 ${cursos.length} cursos disponibles`}
            sx={{
              bgcolor: "rgba(255,255,255,0.9)",
              color: "#00695C",
              fontWeight: 700,
              fontSize: "0.95rem",
              boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
              backdropFilter: "blur(10px)",
              px: 3,
              py: 3,
            }}
          />
        </Box>

        {/* Cards de cursos */}
        <Box
          sx={{
            display: "flex",
            overflowX: "auto",
            gap: 4,
            px: 2,
            py: 3,
            scrollSnapType: "x mandatory",
            scrollBehavior: "smooth",
            "&::-webkit-scrollbar": {
              height: 10,
            },
            "&::-webkit-scrollbar-track": {
              backgroundColor: "rgba(255,255,255,0.3)",
              borderRadius: 10,
            },
            "&::-webkit-scrollbar-thumb": {
              background: "linear-gradient(90deg, #00897B, #00695C)",
              borderRadius: 10,
              border: "2px solid rgba(255,255,255,0.3)",
              "&:hover": {
                background: "linear-gradient(90deg, #00695C, #004D40)",
              }
            },
          }}
        >
          {cursos.map((curso, index) => (
            <Box
              key={curso._id || index}
              onMouseEnter={() => setHoveredCard(index)}
              onMouseLeave={() => setHoveredCard(null)}
              sx={{
                flex: "0 0 auto",
                width: { xs: 320, sm: 360, md: 380 },
                scrollSnapAlign: "center",
                transition: "transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)",
                transform: hoveredCard === index 
                  ? "translateY(-16px) scale(1.02)" 
                  : "translateY(0) scale(1)",
              }}
            >
              <Card
                sx={{
                  height: 580,
                  borderRadius: 5,
                  display: "flex",
                  flexDirection: "column",
                  position: "relative",
                  overflow: "hidden",
                  boxShadow: hoveredCard === index
                    ? "0 25px 60px rgba(0,0,0,0.25)"
                    : "0 10px 30px rgba(0,0,0,0.12)",
                  transition: "all 0.5s cubic-bezier(0.4, 0, 0.2, 1)",
                  background: "#fff",
                  border: "none",
                  cursor: "pointer",
                  "&::after": {
                    content: '""',
                    position: "absolute",
                    inset: 0,
                    borderRadius: 5,
                    border: hoveredCard === index 
                      ? `3px solid ${curso.color}40` 
                      : "3px solid transparent",
                    transition: "all 0.3s ease",
                    pointerEvents: "none",
                    zIndex: 10,
                  }
                }}
              >
                {/* Imagen con overlay */}
                <Box 
                  sx={{ 
                    position: "relative", 
                    overflow: "hidden",
                    height: 220,
                  }}
                >
                  <CardMedia
                    component="img"
                    height="220"
                    image={curso.imagen}
                    alt={curso.titulo}
                    sx={{
                      transition: "transform 0.7s cubic-bezier(0.4, 0, 0.2, 1)",
                      transform: hoveredCard === index ? "scale(1.15)" : "scale(1)",
                    }}
                  />
                  
                  {/* Overlay gradient */}
                  <Box
                    sx={{
                      position: "absolute",
                      inset: 0,
                      background: hoveredCard === index
                        ? `linear-gradient(180deg, ${curso.color}30 0%, rgba(0,0,0,0.6) 100%)`
                        : "linear-gradient(180deg, transparent 50%, rgba(0,0,0,0.4) 100%)",
                      transition: "all 0.5s ease",
                    }}
                  />

                  {/* Badge de nivel */}
                  <Box
                    sx={{
                      position: "absolute",
                      top: 16,
                      left: 16,
                      bgcolor: `${curso.color}`,
                      color: "white",
                      px: 2,
                      py: 0.75,
                      borderRadius: 50,
                      fontSize: "0.75rem",
                      fontWeight: 700,
                      backdropFilter: "blur(10px)",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
                      zIndex: 2,
                      transition: "all 0.3s ease",
                      transform: hoveredCard === index ? "scale(1.05)" : "scale(1)",
                    }}
                  >
                    {curso.nivel}
                  </Box>

                  {/* Chip de modalidad */}
                  <Chip
                    label={curso.modalidad}
                    size="small"
                    sx={{
                      position: "absolute",
                      top: 16,
                      right: 16,
                      bgcolor: "rgba(255,255,255,0.95)",
                      color: curso.color,
                      fontWeight: 700,
                      fontSize: "0.75rem",
                      backdropFilter: "blur(10px)",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
                      border: `2px solid ${curso.color}`,
                      zIndex: 2,
                    }}
                  />
                </Box>

                <CardContent
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    flexGrow: 1,
                    p: 3,
                    justifyContent: "space-between",
                  }}
                >
                  <Box>
                    <Typography
                      variant="h5"
                      sx={{
                        fontFamily: "'Poppins', sans-serif",
                        fontWeight: 800,
                        color: "#00695C",
                        mb: 1.5,
                        fontSize: "1.4rem",
                        transition: "color 0.3s ease",
                      }}
                    >
                      {curso.titulo}
                    </Typography>

                    <Typography
                      variant="body2"
                      sx={{
                        color: "#666",
                        mb: 3,
                        lineHeight: 1.7,
                        fontSize: "0.95rem",
                        fontFamily: "'Poppins', sans-serif",
                      }}
                    >
                      {curso.descripcion}
                    </Typography>

                    {/* Información del curso */}
                    <Box 
                      sx={{ 
                        display: "flex", 
                        flexDirection: "column", 
                        gap: 1.5,
                        bgcolor: `${curso.color}08`,
                        borderRadius: 3,
                        p: 2,
                        border: `1px solid ${curso.color}20`,
                      }}
                    >
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                        <Box
                          sx={{
                            width: 32,
                            height: 32,
                            borderRadius: "50%",
                            bgcolor: `${curso.color}15`,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <CalendarToday sx={{ fontSize: 16, color: curso.color }} />
                        </Box>
                        <Box>
                          <Typography 
                            variant="caption" 
                            sx={{ 
                              color: "#999", 
                              display: "block",
                              fontSize: "0.7rem",
                              fontWeight: 600,
                            }}
                          >
                            Inicio
                          </Typography>
                          <Typography 
                            variant="body2" 
                            sx={{ 
                              fontWeight: 700, 
                              color: "#333",
                              fontSize: "0.9rem",
                            }}
                          >
                            {curso.inicio}
                          </Typography>
                        </Box>
                      </Box>

                      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                        <Box
                          sx={{
                            width: 32,
                            height: 32,
                            borderRadius: "50%",
                            bgcolor: `${curso.color}15`,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <AccessTime sx={{ fontSize: 16, color: curso.color }} />
                        </Box>
                        <Box>
                          <Typography 
                            variant="caption" 
                            sx={{ 
                              color: "#999", 
                              display: "block",
                              fontSize: "0.7rem",
                              fontWeight: 600,
                            }}
                          >
                            Duración
                          </Typography>
                          <Typography 
                            variant="body2" 
                            sx={{ 
                              fontWeight: 700, 
                              color: "#333",
                              fontSize: "0.9rem",
                            }}
                          >
                            {curso.duracion}
                          </Typography>
                        </Box>
                      </Box>

                      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                        <Box
                          sx={{
                            width: 32,
                            height: 32,
                            borderRadius: "50%",
                            bgcolor: `${curso.color}15`,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <People sx={{ fontSize: 16, color: curso.color }} />
                        </Box>
                        <Box sx={{ flex: 1 }}>
                          <Typography 
                            variant="caption" 
                            sx={{ 
                              color: "#999", 
                              display: "block",
                              fontSize: "0.7rem",
                              fontWeight: 600,
                            }}
                          >
                            Cupo
                          </Typography>
                          <Typography 
                            variant="body2" 
                            sx={{ 
                              fontWeight: 700, 
                              color: "#333",
                              fontSize: "0.9rem",
                            }}
                          >
                            {curso.cupo} personas
                          </Typography>
                        </Box>
                        <Box
                          sx={{
                            bgcolor: curso.color,
                            color: "white",
                            px: 2,
                            py: 0.5,
                            borderRadius: 50,
                            fontSize: "0.85rem",
                            fontWeight: 800,
                            boxShadow: `0 4px 12px ${curso.color}40`,
                          }}
                        >
                          {curso.precio}
                        </Box>
                      </Box>

                      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                        <Box
                          sx={{
                            width: 32,
                            height: 32,
                            borderRadius: "50%",
                            bgcolor: `${curso.color}15`,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <School sx={{ fontSize: 16, color: curso.color }} />
                        </Box>
                        <Box>
                          <Typography 
                            variant="caption" 
                            sx={{ 
                              color: "#999", 
                              display: "block",
                              fontSize: "0.7rem",
                              fontWeight: 600,
                            }}
                          >
                            Docente
                          </Typography>
                          <Typography
                            variant="body2"
                            sx={{
                              fontWeight: 700,
                              color: "#333",
                              fontSize: "0.9rem",
                            }}
                          >
                            {typeof curso.docente === "string"
                              ? curso.docente
                              : (curso.docente?.nombre || (curso.docente?.firstName ? `${curso.docente.firstName} ${curso.docente.lastName || ''}` : 'Docente especializado'))}
                          </Typography>
                        </Box>
                      </Box>
                    </Box>
                  </Box>

                  <Button
                    variant="contained"
                    onClick={() => router.push(`/pages/homeDetailTaller?id=${curso._id}`)}
                    sx={{
                      mt: 3,
                      bgcolor: hoveredCard === index ? curso.color : "#00695C",
                      color: "#fff",
                      textTransform: "none",
                      fontWeight: 700,
                      borderRadius: 50,
                      py: 1.5,
                      px: 4,
                      fontFamily: "'Poppins', sans-serif",
                      fontSize: "0.95rem",
                      boxShadow: hoveredCard === index 
                        ? `0 8px 25px ${curso.color}40` 
                        : "0 4px 15px rgba(0,0,0,0.15)",
                      transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
                      "&:hover": {
                        bgcolor: curso.color,
                        transform: "scale(1.05)",
                        boxShadow: `0 12px 35px ${curso.color}50`,
                      },
                    }}
                  >
                    {hoveredCard === index ? "¡Inscribirme Ahora! →" : "Ver más detalles"}
                  </Button>
                </CardContent>
              </Card>
            </Box>
          ))}
        </Box>

        {/* Indicador de scroll */}
        <Box sx={{ display: "flex", justifyContent: "center", mt: 6 }}>
          <Box
            sx={{
              display: "inline-flex",
              alignItems: "center",
              gap: 1.5,
              bgcolor: "rgba(255,255,255,0.85)",
              px: 4,
              py: 1.5,
              borderRadius: 50,
              boxShadow: "0 4px 20px rgba(0,0,0,0.12)",
              backdropFilter: "blur(10px)",
            }}
          >
            <Typography
              sx={{
                fontSize: "1.5rem",
                animation: "slideLeft 2s ease-in-out infinite",
                "@keyframes slideLeft": {
                  "0%, 100%": { transform: "translateX(-4px)" },
                  "50%": { transform: "translateX(4px)" },
                }
              }}
            >
              👈
            </Typography>
            <Typography
              variant="body2"
              sx={{
                fontFamily: "'Poppins', sans-serif",
                color: "#00695C",
                fontWeight: 600,
                fontSize: "0.9rem",
              }}
            >
              Deslizá para ver más cursos
            </Typography>
            <Typography
              sx={{
                fontSize: "1.5rem",
                animation: "slideRight 2s ease-in-out infinite",
                "@keyframes slideRight": {
                  "0%, 100%": { transform: "translateX(4px)" },
                  "50%": { transform: "translateX(-4px)" },
                }
              }}
            >
              👉
            </Typography>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default CursosSection;