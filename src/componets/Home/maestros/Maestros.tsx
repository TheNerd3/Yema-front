"use client";

import {
  Box,
  Typography,
  Card,
  CardContent,
  Avatar,
  Button,
  Container,
  Chip,
} from "@mui/material";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getTeachers } from "@/services/apiMaestro";
import type { Maestro } from "@/types/Maestro";

// Paleta de colores para asignar a cada profesor
const PALETTE = ["#FF6B9D", "#4ECDC4", "#FFD93D", "#A78BFA", "#FB923C", "#81C784", "#4DD0E1"];

const TeacherSection = () => {
  const [hovered, setHovered] = useState<number | null>(null);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const router = useRouter();

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    
    getTeachers()
      .then((res) => {
        if (!mounted) return;
        
        const mapped = res.map((teacher: Maestro, i: number) => ({
          _id: teacher._id,
          nombre: `${teacher.firstName} ${teacher.lastName}`.trim(),
          especialidad: teacher.description || "Docente de Arte",
          foto: `/images/profesores/default.png`, // O usar una imagen por defecto
          bio: teacher.description || "",
          email: teacher.email,
          phone: teacher.phone,
          birthDate: teacher.birthDate,
          color: PALETTE[i % PALETTE.length],
          raw: teacher,
        }));

        setTeachers(mapped);
      })
      .catch((err) => {
        console.error("Error al cargar profesores:", err);
        if (mounted) setTeachers([]);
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
          Cargando profesores...
        </Typography>
      </Box>
    );
  }

  return (
    <Box 
      sx={{ 
        py: 12,
        background: "linear-gradient(135deg, #e0f2f15d 0%, #b2dfdb66 50%, #80cbc360 100%)",
        position: "relative",
        overflow: "hidden",
        "&::before": {
          content: '""',
          position: "absolute",
          top: "-10%",
          right: "-5%",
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
          left: "-5%",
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
            Conocé a Nuestr@s Profesor@s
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
            ✨ Artistas apasionados que guían tu creatividad ✨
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

        {/* Contador de profesores */}
        <Box sx={{ display: "flex", justifyContent: "center", mb: 4 }}>
          <Chip 
            label={`👨‍🎨 ${teachers.length} profesores expertos`}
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

        {/* Cards de profesores */}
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
          {teachers.map((p, i) => (
            <Box
              key={p._id || i}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
              sx={{
                flex: "0 0 auto",
                width: { xs: 300, sm: 340, md: 360 },
                scrollSnapAlign: "center",
                transition: "transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)",
                transform: hovered === i 
                  ? "translateY(-16px) scale(1.03)" 
                  : "translateY(0) scale(1)",
              }}
            >
              <Card
                sx={{
                  height: 460,
                  borderRadius: 5,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  textAlign: "center",
                  position: "relative",
                  overflow: "hidden",
                  boxShadow: hovered === i
                    ? "0 25px 60px rgba(0,0,0,0.25)"
                    : "0 10px 30px rgba(0,0,0,0.12)",
                  transition: "all 0.5s cubic-bezier(0.4, 0, 0.2, 1)",
                  background: "#fff",
                  border: "none",
                  "&::before": {
                    content: '""',
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    height: "50%",
                    background: hovered === i
                      ? `linear-gradient(180deg, ${p.color}15 0%, transparent 100%)`
                      : "linear-gradient(180deg, #E0F2F140 0%, transparent 100%)",
                    transition: "all 0.5s ease",
                    zIndex: 0,
                  },
                  "&::after": {
                    content: '""',
                    position: "absolute",
                    inset: 0,
                    borderRadius: 5,
                    border: hovered === i 
                      ? `3px solid ${p.color}40` 
                      : "3px solid transparent",
                    transition: "all 0.3s ease",
                    pointerEvents: "none",
                  }
                }}
              >
                {/* Badge de especialidad flotante */}
                <Box
                  sx={{
                    position: "absolute",
                    top: 16,
                    right: 16,
                    bgcolor: `${p.color}20`,
                    color: p.color,
                    px: 2,
                    py: 0.75,
                    borderRadius: 50,
                    fontSize: "0.75rem",
                    fontWeight: 700,
                    zIndex: 2,
                    backdropFilter: "blur(10px)",
                    border: `2px solid ${p.color}40`,
                    transition: "all 0.3s ease",
                    transform: hovered === i ? "scale(1.05)" : "scale(1)",
                  }}
                >
                  ⭐
                </Box>

                {/* Avatar */}
                <Box
                  sx={{
                    position: "relative",
                    mt: 5,
                    mb: 3,
                    zIndex: 1,
                  }}
                >
                  <Box
                    sx={{
                      position: "absolute",
                      inset: -8,
                      borderRadius: "50%",
                      background: `linear-gradient(135deg, ${p.color}40, ${p.color}20)`,
                      filter: "blur(20px)",
                      opacity: hovered === i ? 1 : 0,
                      transition: "opacity 0.5s ease",
                    }}
                  />
                  <Avatar
                    src={p.foto}
                    alt={p.nombre}
                    sx={{
                      width: 120,
                      height: 120,
                      border: `4px solid ${p.color}`,
                      boxShadow: hovered === i 
                        ? `0 8px 30px ${p.color}50` 
                        : "0 4px 15px rgba(0,0,0,0.15)",
                      transition: "all 0.5s cubic-bezier(0.4, 0, 0.2, 1)",
                      transform: hovered === i ? "scale(1.08)" : "scale(1)",
                      position: "relative",
                      zIndex: 1,
                    }}
                  />
                  {/* Anillo decorativo */}
                  <Box
                    sx={{
                      position: "absolute",
                      inset: -4,
                      borderRadius: "50%",
                      border: `2px dashed ${p.color}30`,
                      transition: "all 0.5s ease",
                      opacity: hovered === i ? 1 : 0,
                      transform: hovered === i ? "rotate(0deg) scale(1.2)" : "rotate(-45deg) scale(1)",
                    }}
                  />
                </Box>

                <CardContent 
                  sx={{ 
                    p: 3,
                    pt: 0,
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    width: "100%",
                    position: "relative",
                    zIndex: 1,
                  }}
                >
                  <Box>
                    <Typography
                      variant="h5"
                      sx={{
                        fontWeight: 800,
                        fontFamily: "'Poppins', sans-serif",
                        mb: 1,
                        fontSize: "1.35rem",
                        color: "#00695C",
                        transition: "color 0.3s ease",
                      }}
                    >
                      {p.nombre}
                    </Typography>
                    <Typography
                      variant="body1"
                      sx={{
                        fontWeight: 700,
                        mb: 2,
                        color: p.color,
                        fontSize: "1rem",
                        fontFamily: "'Poppins', sans-serif",
                      }}
                    >
                      {p.especialidad}
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{
                        color: "#666",
                        fontSize: "0.95rem",
                        lineHeight: 1.7,
                        mb: 3,
                        fontFamily: "'Poppins', sans-serif",
                      }}
                    >
                      {p.bio || "Docente especializado en arte"}
                    </Typography>
                  </Box>

                  <Button
                    variant="contained"
                    sx={{
                      bgcolor: hovered === i ? p.color : "#00695C",
                      color: "#fff",
                      textTransform: "none",
                      fontWeight: 700,
                      borderRadius: 50,
                      py: 1.5,
                      px: 4,
                      fontFamily: "'Poppins', sans-serif",
                      fontSize: "0.95rem",
                      boxShadow: hovered === i 
                        ? `0 8px 25px ${p.color}40` 
                        : "0 4px 15px rgba(0,0,0,0.15)",
                      transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
                      "&:hover": {
                        bgcolor: p.color,
                        transform: "scale(1.05)",
                        boxShadow: `0 12px 35px ${p.color}50`,
                      },
                    }}
                    onClick={() => router.push(`/pages/homeDetailMaestro?id=${p._id}`)}
                  >
                    Ver perfil →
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
              Deslizá para conocer más docentes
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

export default TeacherSection;