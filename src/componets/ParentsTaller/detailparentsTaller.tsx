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
    CircularProgress, // Importar para el estado de carga
} from "@mui/material";
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import EventNoteRoundedIcon from "@mui/icons-material/EventNoteRounded";
import InfoRoundedIcon from "@mui/icons-material/InfoRounded";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import { alpha } from "@mui/material/styles";

// Asumo que estas funciones existen en tus servicios
import { getTallerById } from "../../services/apiTaller";
import {createInscripcion} from "../../services/apiInscripcion";
import type { Taller } from "../../types/Taller";
// Importar el Modal Component (asumo que está en un archivo separado, lo cual es correcto según tu segundo bloque de código)
import ModalComponent from "../modalSucces/modalSucces";

interface DetailTallerProps {
    id: string;
}

// 1. Definir el estado del modal
type ModalState = {
    open: boolean;
    variant: "error" | "success" | "warning";
    message: string;
    onClose?: () => void;
};

const TallerParentsDetail: React.FC<DetailTallerProps> = ({ id }) => {
    const theme = useTheme();
    const [taller, setTaller] = useState<Taller | null>(null);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false); // Nuevo estado para el botón de inscripción
    const [error, setError] = useState<string | null>(null);
    const [raw, setRaw] = useState<any>(null);
    // Estado para manejar el modal de éxito/error
    const [modalState, setModalState] = useState<ModalState>({
        open: false,
        variant: "success",
        message: "",
    });

    // 2. Función para manejar la apertura y cierre del modal
    const handleOpenModal = (variant: ModalState["variant"], message: string) => {
        setModalState({
            open: true,
            variant,
            message,
            onClose: handleCloseModal,
        });
    };

    const handleCloseModal = () => {
        setModalState((prev) => ({ ...prev, open: false }));
        // Opcional: recargar los datos del taller si la inscripción fue exitosa
        if (modalState.variant === "success") {
            // Aquí puedes recargar fetchTaller si necesitas actualizar la lista de alumnos
            // fetchTaller(); 
        }
    };
    
    // Función para cargar los datos (envuelta para posible refetch)
    const fetchTaller = React.useCallback(() => {
        setLoading(true);
        getTallerById(String(id))
            .then((res) => {
                setTaller(res as Taller);
                setRaw(res as any);
            })
            .catch((e) => setError(e.message || "Error al cargar taller"))
            .finally(() => setLoading(false));
    }, [id]);

    useEffect(() => {
        fetchTaller();
    }, [fetchTaller]);

    const handleBackClick = () => {
        window.history.back();
    };

    // 3. Lógica de Inscripción
    const handleInscribirse = async () => {
        // 3.1 Obtener ID de usuario de LocalStorage
        const userId = typeof window !== 'undefined' ? localStorage.getItem('userId') : null;
        
        if (!userId) {
            handleOpenModal("error", "No se pudo obtener el ID de usuario. Por favor, inicie sesión.");
            return;
        }

        if (!taller) {
            handleOpenModal("error", "Datos del taller no disponibles.");
            return;
        }

        setIsSubmitting(true);
        try {
            // 3.2 Construir payload de inscripción según CreateInscripcionPayload
            // CreateInscripcionPayload requires at least { alumno, taller, startDate }
            const payload = {
                alumno: String(userId),
                taller: String(taller._id || ""),
                startDate: new Date().toISOString(),
                imageTallerSnapshot: headerImage || null,
                isActive: true,
            } as any;

            // Llamar a la API de inscripción con el objeto esperado
            const response = await createInscripcion(payload);

            // 3.3 Mostrar modal de éxito
            handleOpenModal("success", `¡Inscripción exitosa! Te has inscrito en el taller: ${taller.name}`);

            // Opcional: Recargar el detalle para ver el cupo actualizado.
            fetchTaller();

        } catch (e: any) {
            console.error("Error al inscribir:", e);
            const errorMessage = e.response?.data?.message || e.message || "Ocurrió un error al intentar inscribirse.";
            // 3.3 Mostrar modal de error
            handleOpenModal("error", errorMessage);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading) return <Typography>Cargando taller...</Typography>;
    if (error) return <Typography color="error">{error}</Typography>;
    if (!taller) return <Typography>No se encontró el taller.</Typography>;

    // Cupos y alumnos
    const cuposMaximos = (taller?.cupo as number) ?? 0;
    const alumnos = raw?.alumnos || [];
    const cuposOcupados = Array.isArray(alumnos) ? alumnos.length : (taller?.enrolledCount ?? 0);
    const cuposDisponibles = cuposMaximos - cuposOcupados;
    const estaLleno = cuposDisponibles <= 0;

    // Docente (lógica de obtención simplificada)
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

    // Días y horarios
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
                    {/* Botón de Inscripción (Nuevo) */}
                    <Box textAlign="right" mb={2}>
                        <Button
                            variant="contained"
                            color="primary"
                            onClick={handleInscribirse}
                            disabled={isSubmitting || estaLleno}
                            sx={{
                                textTransform: "none",
                                fontWeight: 700,
                                fontSize: "1rem",
                                borderRadius: 2,
                                bgcolor: "#00695C",
                                "&:hover": {
                                    bgcolor: "#004D40",
                                },
                            }}
                        >
                            {isSubmitting ? (
                                <CircularProgress size={24} color="inherit" />
                            ) : estaLleno ? (
                                "Cupos agotados"
                            ) : (
                                "¡Inscribirse ahora!"
                            )}
                        </Button>
                    </Box>
                    
                    {/* Detalles del Taller */}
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
                        <Chip 
                            icon={<InfoRoundedIcon />} 
                            label={`Cupos: ${cuposOcupados}/${cuposMaximos} (${cuposDisponibles} disponibles)`} 
                            color={estaLleno ? "error" : "info"} 
                        />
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

                   
                </Box>
            </Card>

            {/* Modal de confirmación */}
            <ModalComponent
                open={modalState.open}
                variant={modalState.variant}
                message={modalState.message}
                onClose={handleCloseModal}
                isShowButton={true}
            />
        </Box>
    );
};

export default TallerParentsDetail;
