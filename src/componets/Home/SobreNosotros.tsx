"use client";

import * as React from 'react';
import NextLink from 'next/link';
import { Box, Typography, Button, Paper, alpha } from '@mui/material';

// --- PALETA DE VERDE AZULADO ARMONIOSO ---
const primaryColor = '#00695C'; // Verde oscuro (para títulos, texto principal, y base de botones)
const accentColor = '#4DB6AC'; // Verde Acento (para acentos, hover, y brillo)
const softBlue = '#ADD8E6'; // Azul Claro (Mantenido en el fondo para la mezcla original)
const softPink = '#FFC0CB'; // Rosa Pastel (Mantenido en el fondo para la mezcla original)
const lightBackground = '#FFFFFF'; // Fondo base blanco

export default function AboutUsGreenRestored() {
  const [hoveredButton, setHoveredButton] = React.useState<string | null>(null);
  return (
    <Box
      sx={{
        minHeight: '100vh',
        width: '100%',
        p: { xs: 2, md: 4 },
        bgcolor: "none",
        display: 'flex',
        flexDirection: 'column',
        fontFamily: "'Poppins', sans-serif",
        position: 'relative',
        overflow: 'hidden',

        // Efectos de fondo (burbujas - Ajustadas a la nueva composición de la Box interior)
        '&::before': {
          content: '""',
          position: 'absolute', top: '5%', left: '5%', width: '25rem', height: '25rem',
          background: alpha(accentColor, 0.4), // Verde Acento para burbujas
          borderRadius: '50%', filter: 'blur(120px)', opacity: 0.8, pointerEvents: 'none',
        },
        '&::after': {
          content: '""',
          position: 'absolute', bottom: '10%', right: '10%', width: '30rem', height: '30rem',
          background: alpha(primaryColor, 0.4), // Verde Principal para burbujas
          borderRadius: '50%', filter: 'blur(120px)', opacity: 0.8, pointerEvents: 'none',
        },
      }}
    >
      <Box
        sx={{
          bgcolor: lightBackground,
          borderRadius: { xs: '20px', md: '30px' },
          p: { xs: 1, md: 2 },
          flexGrow: 1,
          position: 'relative',
          boxShadow: '0 10px 40px rgba(0,0,0,0.08)',
          border: '1px solid rgba(0,0,0,0.05)',
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            // *** FONDO RESTAURADO AL CÓDIGO ORIGINAL (imagen con overlay Rosa/Azul/Verde) ***
            backgroundImage: `url('/YEMITO.png')`,
            backgroundSize: 'contain',
            backgroundPosition: 'center center',
            backgroundRepeat: 'no-repeat',
            // El color base y el blend mode se mantienen para respetar el fondo que te gusta
            backgroundBlendMode: 'overlay',
            backgroundColor: `linear-gradient(135deg, ${softBlue} 0%, ${softPink} 100%)`,

            borderRadius: { xs: '15px', md: '25px' },
            p: { xs: 3, md: 5 },
            minHeight: '80vh',
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 4,
            position: 'relative',
            color: primaryColor, // Texto principal en Verde Oscuro
            boxShadow: 'inset 0 0 30px rgba(0,0,0,0.03)',
            border: `1px solid ${alpha(primaryColor, 0.1)}`,
          }}
        >

          {/* Botón Flotante (Mascota) */}


          {/* 1. Panel Izquierdo: Título y CTA */}
          <Box
            sx={{
              width: { xs: '100%', md: '45%' },
              zIndex: 1, p: { xs: 0, md: 2 }, color: primaryColor,
            }}
          >
            <Typography
              variant="h1"
              sx={{
                fontSize: { xs: '3rem', sm: '4rem', md: '5rem' },
                fontWeight: 900, lineHeight: 0.95, letterSpacing: -2,
                fontFamily: "'Poppins', sans-serif", mb: 3,
                // Título con gradiente de Verde Oscuro a Verde Acento
                background: `linear-gradient(135deg, ${primaryColor} 30%, ${accentColor} 100%)`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              TALLER LA YEMA
            </Typography>

            <Box sx={{
              // Fondo sutil con el color de acento
              bgcolor: alpha(accentColor, 0.3),
              backdropFilter: 'blur(10px)', p: '10px 20px', display: 'inline-block',
              borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
              border: `1px solid ${alpha(accentColor, 0.5)}`, mb: 4,
            }}>
              <Typography
                variant="h6"
                // Texto del badge en el color principal
                sx={{ color: primaryColor, fontWeight: 700, letterSpacing: 1 }}
              >
                🎨 ESPACIO CREATIVO
              </Typography>
            </Box>

            <Button
              onMouseEnter={() => setHoveredButton('accounting')}
              onMouseLeave={() => setHoveredButton(null)}
              variant="contained"
              component={NextLink}
              href="/pages/auth"
              sx={{
                // Botón usa el gradiente de Verde Oscuro a Verde Acento
                background: `linear-gradient(135deg, ${primaryColor} 0%, ${accentColor} 100%)`,
                color: lightBackground, borderRadius: '15px', py: 1.5, px: 3.5, fontWeight: 700,
                textTransform: 'none', fontSize: '1rem',
                boxShadow: `0 8px 25px ${alpha(primaryColor, 0.4)}`,
                transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                transform: hoveredButton === 'accounting' ? 'translateY(-4px)' : 'translateY(0)',
                '&:hover': {
                  background: `linear-gradient(135deg, ${accentColor} 0%, ${primaryColor} 100%)`,
                  boxShadow: `0 12px 35px ${alpha(primaryColor, 0.6)}`,
                }
              }}
            >
              Registrarse Ahora
            </Button>
          </Box>

          {/* 2. Panel Derecho: Tarjeta de Contenido */}
          <Paper
            elevation={0}
            sx={{
              width: { xs: '100%', md: '50%' },
              bgcolor: lightBackground, // Fondo de la tarjeta en blanco
              color: primaryColor,
              borderRadius: '30px', p: { xs: 3, md: 4 },
              boxShadow: '0 30px 80px rgba(0, 0, 0, 0.2)',
              border: `3px solid ${alpha(primaryColor, 0.1)}`,
              zIndex: 2,
            }}
          >
            {/* Botón de Empezar (Superpuesto) */}


            <Box sx={{ mt: 2 }}>
              <Box
                sx={{
                  display: 'inline-flex', alignItems: 'center', gap: 1,
                  bgcolor: alpha(primaryColor, 0.05),
                  px: 2, py: 0.75, borderRadius: '50px', mb: 2,
                  border: `1px solid ${alpha(primaryColor, 0.1)}`,
                }}
              >
                <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: accentColor }} />
                <Typography variant="caption" sx={{ color: primaryColor, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, fontSize: '0.75rem' }}>
                  Explora el espacio creativo
                </Typography>
              </Box>

              <Typography
                variant="h3"
                sx={{
                  fontWeight: 900, mb: 3, fontSize: { xs: '2rem', md: '2.5rem' },
                  color: primaryColor, lineHeight: 1.2,
                }}
              >
                ¿Qué es Taller La Yema?
              </Typography>

              <Typography
                variant="body1"
                sx={{
                  fontSize: '1.05rem', lineHeight: 1.8, color: '#555', mb: 4,
                }}
              >
                **La Yema** es tu espacio creativo y vibrante, diseñado para encender la chispa del arte en cada persona. Somos más que un taller; somos un punto de encuentro donde exploramos diversas técnicas, desde la pintura y el dibujo hasta la escultura y la ilustración digital, en un ambiente relajado y sin juicios.
              </Typography>

              <Typography
                variant="h6"
                sx={{
                  fontWeight: 800, mb: 1, color: primaryColor, // Texto de la mascota en color principal (Verde Oscuro)
                  mt: 3, p: 1, display: 'inline-block',
                }}
              >
                ¡Cuando quieras, vení a conocer a nuestra mascota Yemito! 🐣
              </Typography>
            </Box>
          </Paper>
        </Box>
      </Box>
    </Box>
  );
}