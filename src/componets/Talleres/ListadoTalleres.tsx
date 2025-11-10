
import {
    Box,
    Card,
    CardContent,
    Typography,
    Chip,
    Button,
    Stack,
    Divider,
} from "@mui/material";
import { useState, useEffect, useCallback } from "react";
import AddTallerModal from "./AddTalleres";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
// import GroupRoundedIcon from "@mui/icons-material/GroupRounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import EventAvailableRoundedIcon from "@mui/icons-material/EventAvailableRounded";
import PeopleAltRoundedIcon from "@mui/icons-material/PeopleAltRounded";
import { getTalleres } from "../../services/apiTaller";
import { useRouter } from "next/navigation";
import type { Taller } from "../../types/Taller";

// Local view model for UI. We map the backend response (which may use different field names)
// into this stable shape derived from the `Taller` interface.
type ViewTaller = {
    id: string;
    name: string;
    teacherName?: string | null;
    start?: string | null;
    end?: string | null;
    alumnosCount: number;
    raw?: any; // keep original if needed for detail navigation
};


const TalleresCards = () => {
    const [openModal, setOpenModal] = useState(false);
    const [tallerSeleccionado, setTallerSeleccionado] = useState("Todos");
    const [talleres, setTalleres] = useState<ViewTaller[]>([]);
    const [loading, setLoading] = useState(false);
    const navigate = useRouter();

    // Cargar talleres desde la API
    const fetchTalleres = useCallback(async () => {
        setLoading(true);
        try {
            const raw = await getTalleres(); // API may return array or wrapped object

            // Normalize common response shapes into an array
            let dataArray: any[] = [];
            if (Array.isArray(raw)) dataArray = raw;
            else if (raw && Array.isArray((raw as any).talleres)) dataArray = (raw as any).talleres;
            else if (raw && Array.isArray((raw as any).data)) dataArray = (raw as any).data;
            else if (raw && Array.isArray((raw as any).items)) dataArray = (raw as any).items;
            else if (raw && Array.isArray((raw as any).results)) dataArray = (raw as any).results;
            else {
                try {
                    dataArray = Array.from(raw as any) as any[];
                } catch (e) {
                    console.debug("getTalleres returned unexpected shape:", raw);
                    dataArray = [];
                }
            }

            console.debug("Talleres carga: items:", dataArray.length);

            // map each item into the ViewTaller expected by this component
            const mapped: ViewTaller[] = dataArray.map((it) => {
                const id = it._id || it.id_taller || it.id || "";
                const name = it.name || it.nombre || "";

                // teacher may be a populated object or just an id string
                let teacherName: string | null = null;
                if (it.teacher) {
                    if (typeof it.teacher === "string") {
                        teacherName = it.teacher;
                    } else if (it.teacher.nombre || it.teacher.firstName || it.teacher.first_name) {
                        const first = it.teacher.nombre || it.teacher.firstName || it.teacher.first_name || "";
                        const last = it.teacher.apellido || it.teacher.lastName || it.teacher.last_name || "";
                        teacherName = `${first} ${last}`.trim();
                    }
                } else if (it.maestro) {
                    const first = it.maestro.nombre || it.maestro.firstName || it.maestro.first_name || "";
                    const last = it.maestro.apellido || it.maestro.lastName || it.maestro.last_name || "";
                    teacherName = `${first} ${last}`.trim();
                }

                const start = it.startTime || it.fecha_ini || it.start || null;
                const end = it.endTime || it.fecha_fin || it.end || null;

                const alumnosCount = Array.isArray(it.alumnos)
                    ? it.alumnos.length
                    : typeof it.enrolledCount === "number"
                    ? it.enrolledCount
                    : 0;

                return {
                    id,
                    name,
                    teacherName,
                    start,
                    end,
                    alumnosCount,
                    raw: it,
                };
            });

            setTalleres(mapped);
        } catch (e) {
            setTalleres([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchTalleres();
    }, [fetchTalleres]);

    // Nombres únicos para filtro
    const nombresUnicos = [
        ...new Set(talleres.map((t) => t.name)),
    ];

    const talleresFiltrados =
        tallerSeleccionado === "Todos"
            ? talleres
            : talleres.filter((t) => t.name === tallerSeleccionado);

    // Docentes únicos para el modal
    const docentesUnicos = [
        ...new Set(
            talleres
                .map((t) => t.teacherName || "")
        )
    ].filter(Boolean);

    // Recargar lista al cerrar modal
    const handleCloseModal = () => {
        setOpenModal(false);
        setTimeout(fetchTalleres, 500); // Pequeño delay para esperar creación
    };

    return (
        <Box>
            <Typography variant="h4"  sx={{ color: "#000" }}  fontWeight={600} mb={3}>
                Panel de Talleres
            </Typography>

            {/* Filtros con chips */}
            <Stack
                direction="row"
                spacing={2}
                mb={3}
                flexWrap="wrap"
                justifyContent="center"
            >
                <Chip
                    label="Todos"
                    clickable
                    onClick={() => setTallerSeleccionado("Todos")}
                    sx={{
                        bgcolor: tallerSeleccionado === "Todos" ? "#00695C" : "#f0f0f0",
                        color: tallerSeleccionado === "Todos" ? "white" : "#000",
                        fontWeight: 500,
                        px: 2,
                        borderRadius: "12px",
                        cursor: "pointer",
                    }}
                />
                {nombresUnicos.map((nombre) => (
                    <Chip
                        key={nombre}
                        label={nombre}
                        clickable
                        onClick={() => setTallerSeleccionado(nombre)}
                        sx={{
                            bgcolor: tallerSeleccionado === nombre ? "#00695C" : "#f0f0f0",
                            color: tallerSeleccionado === nombre ? "white" : "#000",
                            fontWeight: 500,
                            px: 2,
                            borderRadius: "12px",
                            cursor: "pointer",
                        }}
                    />
                ))}
                <Button
                    variant="contained"
                    onClick={() => setOpenModal(true)}
                    sx={{
                        ml: 2,
                        bgcolor: "#fff",
                        border: "2px solid #00695C",
                        color: "#00695C",
                        textTransform: "none",
                        fontWeight: 600,
                        height: 34,
                        borderRadius: "12px",
                        "&:hover": {
                            bgcolor: "#00695C",
                            color: "#fff",
                            border: "2px solid #fff",
                        },
                    }}
                >
                    + Agregar taller
                </Button>
            </Stack>

            {/* Tarjetas */}
            <Box display="flex" flexWrap="wrap" gap={3} justifyContent="center">
                {loading ? (
                    <Typography>Cargando talleres...</Typography>
                ) : talleresFiltrados.length === 0 ? (
                    <Typography>No hay talleres para mostrar.</Typography>
                ) : (
                    talleresFiltrados.map((taller, i) => (
                        <Card
                            key={taller.id || i}
                            sx={{
                                width: 320,
                                borderRadius: 4,
                                boxShadow: 3,
                                bgcolor: "#fff",
                                px: 2,
                                py: 2,
                            }}
                        >
                            <CardContent>
                                <Typography
                                    variant="h6"
                                    fontWeight={700}
                                    color="primary"
                                    gutterBottom
                                >
                                    🎨 {taller.name}
                                </Typography>

                                <Stack spacing={1.2}>
                                    <Box display="flex" alignItems="center" gap={1}>
                                        <PersonRoundedIcon sx={{ color: "#555", fontSize: 20 }} />
                                        <Typography fontSize={14}>
                                            <strong>Docente:</strong> {taller.teacherName ? taller.teacherName : "Sin asignar"}
                                        </Typography>
                                    </Box>

                                    {/* Auxiliar: si tienes ese dato en la API, agrégalo aquí */}

                                    <Box display="flex" alignItems="center" gap={1}>
                                        <CalendarMonthRoundedIcon sx={{ color: "#555", fontSize: 20 }} />
                                        <Typography fontSize={14}>
                                            <strong>Inicio:</strong>{" "}
                                            {taller.start ? new Date(taller.start).toLocaleDateString("es-AR") : "-"}
                                        </Typography>
                                    </Box>

                                    <Box display="flex" alignItems="center" gap={1}>
                                        <EventAvailableRoundedIcon sx={{ color: "#555", fontSize: 20 }} />
                                        <Typography fontSize={14}>
                                            <strong>Fin:</strong>{" "}
                                            {taller.end ? new Date(taller.end).toLocaleDateString("es-AR") : "-"}
                                        </Typography>
                                    </Box>

                                    <Box display="flex" alignItems="center" gap={1}>
                                        <PeopleAltRoundedIcon sx={{ color: "#555", fontSize: 20 }} />
                                        <Typography fontSize={14}>
                                            <strong>Alumnos:</strong> {taller.alumnosCount ?? 0}
                                        </Typography>
                                    </Box>
                                </Stack>

                                <Divider sx={{ my: 2 }} />

                                <Button
                                    variant="outlined"
                                    fullWidth
                                    onClick={() => {
                                        // navigate using the original/raw id if available
                                        const targetId = taller.id || (taller.raw && (taller.raw.id_taller || taller.raw._id));
                                        navigate.push(`/admin/taller/${targetId}`);
                                    }}
                                    sx={{
                                        textTransform: "none",
                                        borderRadius: 2,
                                        fontWeight: 600,
                                        borderColor: "#00695C",
                                        color: "#00695C",
                                        "&:hover": {
                                            bgcolor: "#00695C",
                                            color: "white",
                                        },
                                    }}
                                >
                                    Ver detalles
                                </Button>
                            </CardContent>
                        </Card>
                    ))
                )}
            </Box>

            <AddTallerModal
                open={openModal}
                onClose={handleCloseModal}
                docentes={docentesUnicos}
            />
        </Box>
    );
};

export default TalleresCards;
