"use client";
import { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  IconButton,
  Link,
  Divider,
} from '@mui/material';
import NextLink from 'next/link';
import {
  Instagram as InstagramIcon,
  Facebook as FacebookIcon,
  LocationOn as LocationOnIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  Palette as PaletteIcon,
  AutoAwesome as AutoAwesomeIcon,
} from '@mui/icons-material';

export default function FooterTallerArte() {
  const [hoveredSocial, setHoveredSocial] = useState<string | null>(null);

  const socialLinks = [
    { 
      name: 'Instagram', 
      icon: <InstagramIcon />, 
      url: 'https://instagram.com', 
      color: '#E4405F',
    },
    { 
      name: 'Facebook', 
      icon: <FacebookIcon />, 
      url: 'https://facebook.com', 
      color: '#1877F2',
    },
  ];

  return (
    <Box
      component="footer"
      sx={{
        position: 'relative',
        background: 'linear-gradient(135deg, #00695C 0%, #004D40 50%, #00897B 100%)',
        color: 'white',
        overflow: 'hidden',
      }}
    >
      {/* Efectos de fondo decorativos */}
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '24rem',
          height: '24rem',
          background: '#26A69A',
          borderRadius: '50%',
          filter: 'blur(100px)',
          opacity: 0.1,
          pointerEvents: 'none',
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          bottom: 0,
          right: 0,
          width: '30rem',
          height: '30rem',
          background: '#4DB6AC',
          borderRadius: '50%',
          filter: 'blur(100px)',
          opacity: 0.1,
          pointerEvents: 'none',
        }}
      />

      <Container maxWidth="xl" sx={{ position: 'relative', zIndex: 1, py: 8 }}>
        
        {/* Sección Superior - CTA de Registro */}
        <Box
          sx={{
            background: 'linear-gradient(135deg, rgba(38,166,154,0.2) 0%, rgba(0,137,123,0.2) 100%)',
            backdropFilter: 'blur(10px)',
            borderRadius: '24px',
            p: { xs: 4, md: 6 },
            mb: 8,
            border: '1px solid rgba(255,255,255,0.1)',
            boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
          }}
        >
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '2fr 1fr' }, gap: 4, alignItems: 'center' }}>
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'start', gap: 2 }}>
                <Box
                  sx={{
                    display: { xs: 'none', sm: 'flex' },
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 64,
                    height: 64,
                    bgcolor: 'rgba(38,166,154,0.3)',
                    borderRadius: '16px',
                    backdropFilter: 'blur(10px)',
                  }}
                >
                  <PaletteIcon sx={{ fontSize: 32, color: '#80CBC4' }} />
                </Box>
                <Box>
                  <Typography
                    variant="h4"
                    sx={{
                      fontWeight: 900,
                      mb: 1,
                      fontSize: { xs: '1.5rem', md: '2rem' },
                      background: 'linear-gradient(135deg, #FFFFFF 0%, #B2DFDB 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      fontFamily: "'Poppins', sans-serif",
                    }}
                  >
                    ¡Despertá tu creatividad!
                  </Typography>
                  <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.8)', fontSize: '1.1rem' }}>
                    Registrate y recibí novedades sobre cursos y eventos especiales
                  </Typography>
                </Box>
              </Box>
            </Box>
            
            <Box sx={{ display: 'flex', justifyContent: { xs: 'stretch', sm: 'flex-end' } }}>
              <Button
                component={NextLink}
                href="/pages/auth"
                variant="contained"
                startIcon={<AutoAwesomeIcon />}
                fullWidth
                sx={{
                  maxWidth: { xs: '100%', sm: '240px' },
                  borderRadius: '16px',
                  px: 4,
                  py: 2,
                  fontWeight: 700,
                  fontSize: '1rem',
                  textTransform: 'none',
                  whiteSpace: 'nowrap',
                  background: 'linear-gradient(135deg, #26A69A 0%, #00897B 100%)',
                  boxShadow: '0 8px 25px rgba(38,166,154,0.4)',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #00897B 0%, #26A69A 100%)',
                    boxShadow: '0 12px 35px rgba(38,166,154,0.6)',
                    transform: 'scale(1.05)',
                  },
                }}
              >
                Registrarme
              </Button>
            </Box>
          </Box>
        </Box>

        {/* Sección Principal del Footer */}
  <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2,1fr)', md: 'repeat(4,1fr)' }, gap: 6, mb: 6 }}>
          
          {/* Columna 1 - Sobre Nosotros */}
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  bgcolor: 'rgba(38,166,154,0.3)',
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backdropFilter: 'blur(10px)',
                }}
              >
                <PaletteIcon sx={{ color: '#80CBC4' }} />
              </Box>
              <Typography variant="h6" sx={{ fontWeight: 900, fontFamily: "'Poppins', sans-serif" }}>
                Taller La Yema
              </Typography>
            </Box>
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', mb: 3, lineHeight: 1.8 }}>
              Un espacio creativo donde el arte no tiene límites. Explorá, aprendé y creá con nosotros.
            </Typography>
            <Box sx={{ display: 'flex', gap: 1.5 }}>
              {socialLinks.map((social) => (
                <IconButton
                  key={social.name}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onMouseEnter={() => setHoveredSocial(social.name)}
                  onMouseLeave={() => setHoveredSocial(null)}
                  sx={{
                    bgcolor: social.color,
                    color: 'white',
                    width: 48,
                    height: 48,
                    borderRadius: '12px',
                    boxShadow: '0 4px 15px rgba(0,0,0,0.3)',
                    transition: 'all 0.3s ease',
                    transform: hoveredSocial === social.name ? 'scale(1.1)' : 'scale(1)',
                    '&:hover': {
                      bgcolor: social.color,
                      boxShadow: `0 8px 25px ${social.color}80`,
                    },
                  }}
                >
                  {social.icon}
                </IconButton>
              ))}
            </Box>
          </Box>

          {/* Columna 2 - Contacto */}
          <Box>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                mb: 3,
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                fontFamily: "'Poppins', sans-serif",
              }}
            >
              <PhoneIcon sx={{ color: '#26A69A' }} />
              Contacto
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              <Link
                href="tel:+541112345678"
                sx={{
                  display: 'flex',
                  alignItems: 'start',
                  gap: 1.5,
                  color: 'rgba(255,255,255,0.7)',
                  textDecoration: 'none',
                  transition: 'color 0.3s ease',
                  '&:hover': { color: 'white' },
                }}
              >
                <PhoneIcon sx={{ color: '#26A69A', fontSize: 20, mt: 0.3 }} />
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: 'white' }}>
                    Teléfono
                  </Typography>
                  <Typography variant="body2">+54 11 1234-5678</Typography>
                </Box>
              </Link>

              <Link
                href="mailto:hola@antariksa.com"
                sx={{
                  display: 'flex',
                  alignItems: 'start',
                  gap: 1.5,
                  color: 'rgba(255,255,255,0.7)',
                  textDecoration: 'none',
                  transition: 'color 0.3s ease',
                  '&:hover': { color: 'white' },
                }}
              >
                <EmailIcon sx={{ color: '#26A69A', fontSize: 20, mt: 0.3 }} />
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: 'white' }}>
                    Email
                  </Typography>
                  <Typography variant="body2">hola@antariksa.com</Typography>
                </Box>
              </Link>
            </Box>
          </Box>

          {/* Columna 3 - Ubicación */}
          <Box>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                mb: 3,
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                fontFamily: "'Poppins', sans-serif",
              }}
            >
              <LocationOnIcon sx={{ color: '#26A69A' }} />
              Ubicación
            </Typography>
            <Link
              href="https://maps.google.com"
              target="_blank"
              rel="noopener noreferrer"
              sx={{
                display: 'flex',
                alignItems: 'start',
                gap: 1.5,
                color: 'rgba(255,255,255,0.7)',
                textDecoration: 'none',
                transition: 'color 0.3s ease',
                mb: 2,
                '&:hover': { color: 'white' },
              }}
            >
              <LocationOnIcon sx={{ color: '#26A69A', fontSize: 20, mt: 0.3 }} />
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 600, color: 'white', mb: 0.5 }}>
                  Nuestro Taller
                </Typography>
                <Typography variant="body2" sx={{ lineHeight: 1.6 }}>
                  Av. Corrientes 1234
                  <br />
                  Cordoba, Argentina
                </Typography>
              </Box>
            </Link>
            <Button
              variant="outlined"
              startIcon={<LocationOnIcon />}
              href="https://maps.google.com"
              target="_blank"
              sx={{
                borderRadius: '12px',
                borderColor: 'rgba(255,255,255,0.3)',
                color: 'white',
                textTransform: 'none',
                fontWeight: 600,
                px: 3,
                py: 1,
                transition: 'all 0.3s ease',
                '&:hover': {
                  borderColor: '#26A69A',
                  bgcolor: 'rgba(38,166,154,0.2)',
                  transform: 'translateY(-2px)',
                },
              }}
            >
              Ver en Maps
            </Button>
          </Box>

          {/* Columna 4 - Horarios */}
          <Box>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                mb: 3,
                fontFamily: "'Poppins', sans-serif",
              }}
            >
              Horarios
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 600, color: 'white' }}>
                  Lunes a Viernes
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                  10:00 - 20:00 hs
                </Typography>
              </Box>
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 600, color: 'white' }}>
                  Sábados
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                  10:00 - 18:00 hs
                </Typography>
              </Box>
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 600, color: 'white' }}>
                  Domingos
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                  Cerrado
                </Typography>
              </Box>
            </Box>
          </Box>
        </Box>

        <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)', mb: 4 }} />

        {/* Copyright */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexDirection: { xs: 'column', md: 'row' },
            gap: 2,
            textAlign: { xs: 'center', md: 'left' },
          }}
        >
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)' }}>
            © {new Date().getFullYear()} La Yema Taller de Arte. Todos los derechos reservados.
          </Typography>
          <Box sx={{ display: 'flex', gap: 3 }}>
            <Link
              href="#"
              sx={{
                color: 'rgba(255,255,255,0.6)',
                textDecoration: 'none',
                fontSize: '0.875rem',
                transition: 'color 0.3s ease',
                '&:hover': { color: 'white' },
              }}
            >
              Política de Privacidad
            </Link>
            <Link
              href="#"
              sx={{
                color: 'rgba(255,255,255,0.6)',
                textDecoration: 'none',
                fontSize: '0.875rem',
                transition: 'color 0.3s ease',
                '&:hover': { color: 'white' },
              }}
            >
              Términos y Condiciones
            </Link>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}