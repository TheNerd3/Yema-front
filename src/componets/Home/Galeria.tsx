import { Box, Container, Typography, Chip } from "@mui/material";
import { useState } from "react";

const galeriaData = [
    {
        titulo: "Talleres",
        descripcion: "Explorando técnicas y creatividad",
        imagenes: [
            "https://picsum.photos/800/600?random=1",
            "https://picsum.photos/800/600?random=2",
            "https://picsum.photos/800/600?random=3",
            "https://picsum.photos/800/600?random=4",
            "https://picsum.photos/800/600?random=5",
            "https://picsum.photos/800/600?random=6",
        ],
    },
    {
        titulo: "Eventos Especiales",
        descripcion: "Momentos únicos e inolvidables",
        imagenes: [
            "https://picsum.photos/800/600?random=7",
            "https://picsum.photos/800/600?random=8",
            "https://picsum.photos/800/600?random=9",
            "https://picsum.photos/800/600?random=10",
            "https://picsum.photos/800/600?random=11",
        ],
    },
    {
        titulo: "Obras de Alumn@s",
        descripcion: "Arte que inspira y transforma",
        imagenes: [
            "https://picsum.photos/800/600?random=12",
            "https://picsum.photos/800/600?random=13",
            "https://picsum.photos/800/600?random=14",
            "https://picsum.photos/800/600?random=15",
        ],
    },
];

const GaleriaSliderHorizontal = () => {
    const [hoveredImage, setHoveredImage] = useState<string | null>(null);

    return (
        <Box 
            sx={{ 
                background: "linear-gradient(135deg, #e0f2f149 0%, #b2dfdb71 50%, #80cbc37e 100%)",
                py: 10,
                position: "relative",
                minHeight: "100vh",
                overflow: "hidden",
                "&::before": {
                    content: '""',
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    opacity: 0.3,
                    pointerEvents: "none",
                },
                "&::after": {
                    content: '""',
                    position: "absolute",
                    top: "5rem",
                    left: "2.5rem",
                    width: "18rem",
                    height: "18rem",
                    background: "#4DB6AC",
                    borderRadius: "50%",
                    filter: "blur(80px)",
                    opacity: 0.3,
                    pointerEvents: "none",
                },
            }}
        >
            {/* Bubble decorativa derecha */}
            <Box
                sx={{
                    position: "absolute",
                    bottom: "5rem",
                    right: "2.5rem",
                    width: "24rem",
                    height: "24rem",
                    background: "#26A69A",
                    borderRadius: "50%",
                    filter: "blur(80px)",
                    opacity: 0.3,
                    pointerEvents: "none",
                }}
            />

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
                            fontSize: { xs: "2.5rem", md: "3.5rem" },
                        }}
                    >
                        Nuestra Galería
                    </Typography>
                    <Typography
                        variant="h6"
                        sx={{
                            color: "#00695C",
                            opacity: 0.8,
                            fontFamily: "'Poppins', sans-serif",
                            fontWeight: 500,
                        }}
                    >
                        ✨ Momentos que inspiran creatividad ✨
                    </Typography>
                    <Box
                        sx={{
                            display: "flex",
                            justifyContent: "center",
                            gap: 0.5,
                            mt: 2,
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

                {/* Secciones de galería */}
                {galeriaData.map((seccion, i) => (
                    <Box key={i} sx={{ mb: 12, position: "relative" }}>
                        {/* Título de sección */}
                        <Box sx={{ 
                            display: "flex", 
                            alignItems: "center", 
                            justifyContent: "space-between",
                            mb: 4,
                            flexWrap: "wrap",
                            gap: 2,
                        }}>
                            <Box sx={{ flex: 1, minWidth: 300 }}>
                                <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 1 }}>
                                    <Box
                                        sx={{
                                            height: 4,
                                            flex: "1 1 64px",
                                            maxWidth: 64,
                                            background: "linear-gradient(90deg, transparent, #00897B)",
                                            borderRadius: 10,
                                        }}
                                    />
                                    <Typography
                                        variant="h4"
                                        sx={{
                                            fontWeight: 700,
                                            color: "#00695C",
                                            fontFamily: "'Poppins', sans-serif",
                                            fontSize: { xs: "1.75rem", md: "2rem" },
                                        }}
                                    >
                                        {seccion.titulo}
                                    </Typography>
                                    <Box
                                        sx={{
                                            height: 4,
                                            flex: "1 1 64px",
                                            maxWidth: 64,
                                            background: "linear-gradient(90deg, #00897B, transparent)",
                                            borderRadius: 10,
                                        }}
                                    />
                                </Box>
                                <Typography
                                    sx={{
                                        textAlign: "center",
                                        color: "#00897B",
                                        opacity: 0.7,
                                        fontSize: "0.875rem",
                                        fontWeight: 500,
                                    }}
                                >
                                    {seccion.descripcion}
                                </Typography>
                            </Box>
                            <Chip 
                                label={`📸 ${seccion.imagenes.length} fotos`}
                                sx={{
                                    bgcolor: "rgba(255,255,255,0.9)",
                                    color: "#00695C",
                                    fontWeight: 700,
                                    fontSize: "0.875rem",
                                    boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
                                    backdropFilter: "blur(10px)",
                                    px: 2,
                                    py: 2.5,
                                }}
                            />
                        </Box>

                        {/* Slider de imágenes */}
                        <Box
                            sx={{
                                display: "flex",
                                overflowX: "auto",
                                gap: 3,
                                px: 1,
                                py: 2,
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
                            {seccion.imagenes.map((img, index) => (
                                <Box
                                    key={index}
                                    onMouseEnter={() => setHoveredImage(`${i}-${index}`)}
                                    onMouseLeave={() => setHoveredImage(null)}
                                    sx={{
                                        flex: "0 0 auto",
                                        width: { xs: 320, sm: 360, md: 380 },
                                        height: { xs: 240, md: 280 },
                                        position: "relative",
                                        borderRadius: 4,
                                        scrollSnapAlign: "center",
                                        cursor: "pointer",
                                        overflow: "hidden",
                                        boxShadow: hoveredImage === `${i}-${index}` 
                                            ? "0 20px 60px rgba(0,0,0,0.35)" 
                                            : "0 10px 30px rgba(0,0,0,0.15)",
                                        transition: "all 0.5s cubic-bezier(0.4, 0, 0.2, 1)",
                                        transform: hoveredImage === `${i}-${index}` 
                                            ? "translateY(-12px) scale(1.02)" 
                                            : "translateY(0) scale(1)",
                                        "&::before": {
                                            content: '""',
                                            position: "absolute",
                                            top: 0,
                                            left: 0,
                                            right: 0,
                                            bottom: 0,
                                            background: hoveredImage === `${i}-${index}`
                                                ? "linear-gradient(180deg, rgba(0,0,0,0.1) 0%, rgba(0,137,123,0.7) 100%)"
                                                : "linear-gradient(180deg, transparent 60%, rgba(0,0,0,0.5) 100%)",
                                            zIndex: 1,
                                            transition: "all 0.5s ease",
                                        },
                                        "&::after": {
                                            content: '""',
                                            position: "absolute",
                                            inset: 0,
                                            borderRadius: 4,
                                            border: hoveredImage === `${i}-${index}` 
                                                ? "2px solid rgba(0,167,142,0.6)" 
                                                : "2px solid transparent",
                                            transition: "all 0.3s ease",
                                            zIndex: 3,
                                            pointerEvents: "none",
                                        }
                                    }}
                                >
                                    {/* Imagen */}
                                    <Box
                                        component="img"
                                        src={img}
                                        alt={`${seccion.titulo} - Imagen ${index + 1}`}
                                        loading="lazy"
                                        sx={{
                                            width: "100%",
                                            height: "100%",
                                            objectFit: "cover",
                                            transition: "transform 0.7s cubic-bezier(0.4, 0, 0.2, 1)",
                                            transform: hoveredImage === `${i}-${index}` 
                                                ? "scale(1.1)" 
                                                : "scale(1)",
                                        }}
                                    />

                                    {/* Badge numérico */}
                                    <Box
                                        sx={{
                                            position: "absolute",
                                            top: 16,
                                            left: 16,
                                            width: 40,
                                            height: 40,
                                            borderRadius: "50%",
                                            bgcolor: "rgba(255,255,255,0.95)",
                                            backdropFilter: "blur(10px)",
                                            boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            fontWeight: 700,
                                            color: "#00695C",
                                            zIndex: 2,
                                            transition: "all 0.3s ease",
                                            transform: hoveredImage === `${i}-${index}` 
                                                ? "scale(1.1)" 
                                                : "scale(1)",
                                            opacity: hoveredImage === `${i}-${index}` ? 1 : 0.85,
                                        }}
                                    >
                                        {index + 1}
                                    </Box>

                                    {/* Información inferior */}
                                    <Box
                                        sx={{
                                            position: "absolute",
                                            bottom: 0,
                                            left: 0,
                                            right: 0,
                                            p: 3,
                                            zIndex: 2,
                                            transform: hoveredImage === `${i}-${index}` 
                                                ? "translateY(0)" 
                                                : "translateY(8px)",
                                            opacity: hoveredImage === `${i}-${index}` ? 1 : 0.95,
                                            transition: "all 0.4s ease",
                                        }}
                                    >
                                        <Typography
                                            variant="h6"
                                            sx={{
                                                color: "white",
                                                fontWeight: 700,
                                                textShadow: "0 2px 10px rgba(0,0,0,0.6)",
                                                fontFamily: "'Poppins', sans-serif",
                                                fontSize: { xs: "1rem", md: "1.125rem" },
                                                mb: 0.5,
                                            }}
                                        >
                                            {seccion.titulo}
                                        </Typography>
                                        <Typography
                                            variant="body2"
                                            sx={{
                                                color: "rgba(255,255,255,0.9)",
                                                textShadow: "0 2px 8px rgba(0,0,0,0.5)",
                                                fontSize: "0.875rem",
                                            }}
                                        >
                                            Foto #{index + 1}
                                        </Typography>
                                    </Box>
                                </Box>
                            ))}
                        </Box>

                        {/* Indicador de scroll */}
                        <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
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
                                    Deslizá para ver más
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
                    </Box>
                ))}
            </Container>
        </Box>
    );
};

export default GaleriaSliderHorizontal;