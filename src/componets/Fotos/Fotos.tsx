import { useState } from 'react';
import {
    Box, Typography, Container, Chip, IconButton, Grid, Paper, Tooltip,
    Fab, Snackbar, Alert, Dialog, DialogTitle, DialogContent, Stack,
} from '@mui/material';
import {
    CloudUpload, Delete, Fullscreen, ImageSearch, Close as CloseIcon, EditRounded
} from '@mui/icons-material';
// Asumo que AddImageModal está disponible y maneja la subida de archivos
import AddImageModal from './AddFotos'; 

// ----------------------------------------------------
// 1. Tipos y Datos Iniciales (Adaptados de tu ejemplo)
// ----------------------------------------------------
type GaleriaSection = {
    titulo: string;
    descripcion: string;
    key: string; // Usado como ID único para el estado
    imagenes: string[]; // URLs de las imágenes
};

type ImageItem = {
    id: number;
    url: string;
    name: string;
    description: string;
    sectionKey: string;
    file?: File;
};

const INITIAL_GALLERY_DATA: GaleriaSection[] = [
    { titulo: "Talleres", descripcion: "Explorando técnicas y creatividad", key: "talleres", imagenes: [
        "https://picsum.photos/800/600?random=1", "https://picsum.photos/800/600?random=2", "https://picsum.photos/800/600?random=3"
    ] },
    { titulo: "Eventos Especiales", descripcion: "Momentos únicos e inolvidables", key: "eventos", imagenes: [
        "https://picsum.photos/800/600?random=7", "https://picsum.photos/800/600?random=8", "https://picsum.photos/800/600?random=9"
    ] },
    { titulo: "Obras de Alumn@s", descripcion: "Arte que inspira y transforma", key: "obras", imagenes: [
        "https://picsum.photos/800/600?random=12", "https://picsum.photos/800/600?random=13", "https://picsum.photos/800/600?random=14"
    ] },
];

// ----------------------------------------------------
// 2. Componente de Gestión de Galería
// ----------------------------------------------------

export default function Galeria() {
    const [galeriaData, setGaleriaData] = useState<GaleriaSection[]>(INITIAL_GALLERY_DATA);
    const [hoveredImage, setHoveredImage] = useState<string | null>(null);
    const [openAddModal, setOpenAddModal] = useState(false);
    const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'info' | 'warning' | 'error' }>({ open: false, message: '', severity: 'success' });
    const [fullImage, setFullImage] = useState<string | null>(null);
    const [currentSectionKey, setCurrentSectionKey] = useState<string | null>(null); // Sección activa para el modal de subida

    const showSnackbar = (message: string, severity: 'success' | 'info' | 'warning' | 'error' = 'success') =>
        setSnackbar({ open: true, message, severity });
    const handleCloseSnackbar = () => setSnackbar(s => ({ ...s, open: false }));

    // ⬇️ Maneja la confirmación del modal y agrega imágenes al estado
    const handleAddImagesConfirm = ({ files, sectionKey }: { files: File[]; sectionKey: string }) => {
        const newUrls = files.map(file => URL.createObjectURL(file));

        setGaleriaData(prevData =>
            prevData.map(section =>
                section.key === sectionKey
                    ? { ...section, imagenes: [...section.imagenes, ...newUrls] }
                    : section
            )
        );
        showSnackbar(`✨ ${newUrls.length} imágenes añadidas a ${sectionKey}`, 'success');
        setOpenAddModal(false);
    };

    // ⬇️ Elimina una imagen específica por su URL y Key de Sección
    const deleteImage = (sectionKey: string, imageUrl: string) => {
        setGaleriaData(prevData =>
            prevData.map(section =>
                section.key === sectionKey
                    ? { ...section, imagenes: section.imagenes.filter(url => url !== imageUrl) }
                    : section
            )
        );
        showSnackbar('🗑️ Imagen eliminada de la galería', 'info');
    };

    // ⬇️ Abre el modal de subida para una sección específica
    const openUploadModal = (sectionKey: string) => {
        setCurrentSectionKey(sectionKey);
        setOpenAddModal(true);
    };


    // ----------------------------------------------------
    // 3. Componente interno para renderizar cada Card de Imagen
    // ----------------------------------------------------
    const ImageCard = ({ img, index, seccionKey }: { img: string, index: number, seccionKey: string }) => {
        const id = `${seccionKey}-${index}`;

        return (
            <Box
                key={index}
                onMouseEnter={() => setHoveredImage(id)}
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
                    boxShadow: hoveredImage === id ? "0 20px 60px rgba(0,0,0,0.35)" : "0 10px 30px rgba(0,0,0,0.15)",
                    transition: "all 0.5s cubic-bezier(0.4, 0, 0.2, 1)",
                    transform: hoveredImage === id ? "translateY(-12px) scale(1.02)" : "translateY(0) scale(1)",
                    "&::before": { // Overlay de color/degradado
                        content: '""',
                        position: "absolute", inset: 0, zIndex: 1,
                        background: hoveredImage === id
                            ? "linear-gradient(180deg, rgba(0,0,0,0.1) 0%, rgba(0,137,123,0.7) 100%)"
                            : "linear-gradient(180deg, transparent 60%, rgba(0,0,0,0.5) 100%)",
                        transition: "all 0.5s ease",
                    },
                    "&::after": { // Borde de enfoque
                        content: '""',
                        position: "absolute", inset: 0, zIndex: 3, borderRadius: 4, pointerEvents: "none",
                        border: hoveredImage === id ? "2px solid rgba(0,167,142,0.6)" : "2px solid transparent",
                        transition: "all 0.3s ease",
                    }
                }}
            >
                {/* Botones de acción (aparecen al hacer hover) */}
                <Stack 
                    direction="row" 
                    spacing={1} 
                    sx={{ 
                        position: 'absolute', top: 16, right: 16, zIndex: 4,
                        opacity: hoveredImage === id ? 1 : 0, transition: 'opacity 0.3s ease-out'
                    }}
                >
                    <Tooltip title="Ver en pantalla completa">
                        <IconButton 
                            size="small"
                            onClick={() => setFullImage(img)}
                            sx={{ bgcolor: 'rgba(255,255,255,0.9)', '&:hover': { bgcolor: 'white', transform: 'scale(1.1)' } }}
                        >
                            <Fullscreen color="primary" />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Eliminar foto">
                        <IconButton 
                            size="small"
                            onClick={() => deleteImage(seccionKey, img)}
                            sx={{ bgcolor: 'rgba(255,255,255,0.9)', '&:hover': { bgcolor: 'white', transform: 'scale(1.1)' } }}
                        >
                            <Delete color="error" />
                        </IconButton>
                    </Tooltip>
                </Stack>
                
                {/* Imagen */}
                <Box
                    component="img"
                    src={img}
                    alt={`${seccionKey} - Imagen ${index + 1}`}
                    loading="lazy"
                    sx={{
                        width: "100%", height: "100%", objectFit: "cover",
                        transition: "transform 0.7s cubic-bezier(0.4, 0, 0.2, 1)",
                        transform: hoveredImage === id ? "scale(1.1)" : "scale(1)",
                    }}
                />

                {/* Información inferior (Mantenida de tu diseño) */}
                <Box sx={{ position: "absolute", bottom: 0, left: 0, right: 0, p: 3, zIndex: 2 }}>
                    <Typography variant="h6" sx={{ color: "white", fontWeight: 700, textShadow: "0 2px 10px rgba(0,0,0,0.6)" }}>
                        Foto #{index + 1}
                    </Typography>
                </Box>
            </Box>
        );
    };


    return (
        <Box 
            sx={{ 
                background: "linear-gradient(135deg, #E0F2F1 0%, #B2DFDB 50%, #80CBC4 100%)",
                py: 10, position: "relative", minHeight: "100vh", overflow: "hidden", 
            }}
        >
            <Container maxWidth="xl" sx={{ position: "relative", zIndex: 1 }}>
                <Box sx={{ textAlign: "center", mb: 8 }}>
                    <Typography variant="h2" sx={{ fontWeight: 900, mb: 2, background: "linear-gradient(135deg, #00897B 0%, #00695C 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", fontSize: { xs: "2.5rem", md: "3.5rem" } }}>
                        Gestión de Galería
                    </Typography>
                    <Typography variant="h6" sx={{ color: "#00695C", opacity: 0.8, fontWeight: 500 }}>
                        Añade, elimina y visualiza cómo queda tu galería.
                    </Typography>
                </Box>

                {/* Secciones de galería */}
                {galeriaData.map((seccion, i) => (
                    <Box key={i} sx={{ mb: 12, position: "relative" }}>
                        
                        {/* Título de sección y Botón de Subida */}
                        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 4, flexWrap: "wrap", gap: 2 }}>
                            <Box sx={{ flex: 1, minWidth: 300 }}>
                                <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 1 }}>
                                    {/* Decoradores de título */}
                                    <Box sx={{ height: 4, flex: "1 1 64px", maxWidth: 64, background: "linear-gradient(90deg, transparent, #00897B)", borderRadius: 10 }} />
                                    <Typography variant="h4" sx={{ fontWeight: 700, color: "#00695C", fontSize: { xs: "1.75rem", md: "2rem" } }}>{seccion.titulo}</Typography>
                                    <Box sx={{ height: 4, flex: "1 1 64px", maxWidth: 64, background: "linear-gradient(90deg, #00897B, transparent)", borderRadius: 10 }} />
                                </Box>
                                <Typography sx={{ textAlign: "center", color: "#00897B", opacity: 0.7, fontSize: "0.875rem", fontWeight: 500 }}>
                                    {seccion.descripcion}
                                </Typography>
                            </Box>
                            
                            {/* Chip y Botón de Acción */}
                            <Stack direction="row" spacing={2} alignItems="center">
                                <Chip 
                                    label={`📸 ${seccion.imagenes.length} fotos`}
                                    sx={{ bgcolor: "rgba(255,255,255,0.9)", color: "#00695C", fontWeight: 700, px: 2, py: 2.5, boxShadow: "0 4px 15px rgba(0,0,0,0.1)", backdropFilter: "blur(10px)" }}
                                />
                                <Tooltip title={`Añadir fotos a ${seccion.titulo}`}>
                                    <Fab 
                                        size="medium" 
                                        color="primary" 
                                        onClick={() => openUploadModal(seccion.key)}
                                        sx={{ background: 'linear-gradient(45deg, #00897B 30%, #00695C 90%)', boxShadow: '0 4px 12px rgba(0,137,123,0.5)' }}
                                    >
                                        <CloudUpload />
                                    </Fab>
                                </Tooltip>
                            </Stack>
                        </Box>

                        {/* Slider de imágenes */}
                        {seccion.imagenes.length === 0 ? (
                             <Paper sx={{ p: 8, textAlign: 'center', bgcolor: 'rgba(255,255,255,0.8)', border: '2px dashed #00897B', borderRadius: 4 }}>
                                <ImageSearch sx={{ fontSize: 80, color: '#00897B', mb: 2 }} />
                                <Typography variant="h5" color="#00695C" fontWeight="bold">
                                    ¡Es hora de crear! 🎨
                                </Typography>
                                <Typography variant="body1" color="#00695C" sx={{ opacity: 0.7 }}>
                                    Usá el botón de subir para llenar tu galería.
                                </Typography>
                            </Paper>
                        ) : (
                            <Box
                                sx={{
                                    display: "flex", overflowX: "auto", gap: 3, px: 1, py: 2, scrollSnapType: "x mandatory", scrollBehavior: "smooth",
                                    "&::-webkit-scrollbar": { height: 10 },
                                    "&::-webkit-scrollbar-thumb": { background: "linear-gradient(90deg, #00897B, #00695C)", borderRadius: 10, border: "2px solid rgba(255,255,255,0.3)" },
                                }}
                            >
                                {seccion.imagenes.map((img, index) => (
                                    <ImageCard 
                                        key={index}
                                        img={img}
                                        index={index}
                                        seccionKey={seccion.key}
                                    />
                                ))}
                            </Box>
                        )}
                    </Box>
                ))}
            </Container>

            {/* Modal de subida (reusando el componente) */}
            <AddImageModal
                open={openAddModal}
                onClose={() => setOpenAddModal(false)}
                mode='gallery' // Indica que estamos en modo galería
                // Pasamos la sección actual y el handler de confirmación
                currentSection={currentSectionKey}
                sectionOptions={galeriaData.map(s => s.key)}
                onConfirm={({ files, sectionKey }: { files: File[], sectionKey?: string }) => handleAddImagesConfirm({ files, sectionKey: sectionKey || currentSectionKey! })}
            />

            {/* Visor Fullscreen */}
            <Dialog open={Boolean(fullImage)} onClose={() => setFullImage(null)} maxWidth="lg" fullWidth>
                <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', bgcolor: '#009688', color: 'white' }}>
                    Vista Previa de Imagen
                    <IconButton onClick={() => setFullImage(null)} sx={{ color: 'white' }}><CloseIcon /></IconButton>
                </DialogTitle>
                <DialogContent dividers sx={{ p: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', bgcolor: '#f0f0f0' }}>
                    {fullImage && (
                        <Box sx={{ width: '100%', height: '80vh', p: 2 }}>
                            <img src={fullImage} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                        </Box>
                    )}
                </DialogContent>
            </Dialog>

            {/* Snackbar */}
            <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={handleCloseSnackbar} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
                <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} variant="filled" sx={{ width: '100%' }}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
}

// ----------------------------------------------------
// 4. Modificación de AddFotos.tsx (Necesario para pasar la sección)
// ----------------------------------------------------
/*
NOTA: Para que el código anterior funcione, debes asegurarte de que tu modal 'AddFotos.tsx'
soporte un prop como 'currentSection' (o 'taller' como lo usaste antes) y permita subir
múltiples archivos a esa sección.

Ejemplo Mínimo de AddFotos.tsx modificado:

// En AddFotos.tsx (o como se llame tu modal de subida)

interface AddImageModalProps {
    open: boolean;
    onClose: () => void;
    mode: 'gallery' | 'home';
    currentSection: string | null; // El key de la sección que se está editando
    sectionOptions: string[]; // Opciones de secciones (para modo general si aplica)
    onConfirm: ({ files, taller }: { files: File[]; taller?: string }) => void;
}

const AddImageModal: React.FC<AddImageModalProps> = ({ open, onClose, currentSection, onConfirm }) => {
    // ... (Lógica de selección de archivos y previsualización)
    
    // Al confirmar:
    const handleConfirm = () => {
        // ... (Simulación de files seleccionados)
        const mockFiles: File[] = []; 
        
        onConfirm({ files: mockFiles, taller: currentSection }); 
        // ... (limpiar y cerrar)
    };
    
    // ...
}
*/