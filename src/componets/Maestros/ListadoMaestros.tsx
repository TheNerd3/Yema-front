"use client";

// components/ProfileCardsTeachers.jsx
import {
    Box,
    Card,
    Avatar,
    Typography,
    Chip,
    Button,
    Stack,
    Tooltip,
    Divider,
} from "@mui/material";
import { useState } from "react";
import AddTeacherModal from "./AddMaestros";
import { useRouter } from "next/navigation";
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import LocalPhoneRoundedIcon from "@mui/icons-material/LocalPhoneRounded";
import InfoRoundedIcon from "@mui/icons-material/InfoRounded";


import { useEffect } from "react";
import { getTeachers } from "../../services/apiMaestro";
import type { Maestro } from "../../types/Maestro";


const MaestroCards = () => {
    const router = useRouter();
    const [tallerSeleccionado, setTallerSeleccionado] = useState("Todos");
    const [openModal, setOpenModal] = useState(false);
    const [docentes, setDocentes] = useState<Maestro[]>([]);
    const [loading, setLoading] = useState(false);

    // Cargar docentes desde la API
    const fetchDocentes = async () => {
        setLoading(true);
        try {
            const data = await getTeachers();
            setDocentes(data as Maestro[]);
        } catch (e) {
            setDocentes([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDocentes();
        // console.log(docentes);
    }, []);

    // Extraer talleres únicos para filtros
    const talleres = [
        ...new Set(
            docentes.flatMap((d: any) =>
                ((d as any).talleres || []).map((t: any) => t.nombre)
            )
        ),
    ];

    const docentesFiltrados =
        tallerSeleccionado === "Todos"
            ? docentes
            : docentes.filter((d) =>
                ((d as any).talleres || []).some((t: any) => t.nombre === tallerSeleccionado)
            );

    // Recargar lista al cerrar modal
    const handleCloseModal = () => {
        setOpenModal(false);
        setTimeout(fetchDocentes, 500);
    };

    return (
        <Box width="100%">
            <Typography variant="h4" sx={{ color: "#000" }} fontWeight={600} mb={3}>
                Panel de Docentes
            </Typography>

            <Stack
                direction="row"
                spacing={2}
                mb={3}
                flexWrap="wrap"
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
                {talleres.map((taller) => (
                    <Chip
                        key={taller}
                        label={taller}
                        clickable
                        onClick={() => setTallerSeleccionado(taller)}
                        sx={{
                            bgcolor: tallerSeleccionado === taller ? "#00695C" : "#f0f0f0",
                            color: tallerSeleccionado === taller ? "white" : "#000",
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
                    + Agregar Docente
                </Button>
            </Stack>

            <Box
                sx={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 8,
                }}
            >
                {loading ? (
                    <Typography>Cargando docentes...</Typography>
                ) : docentesFiltrados.length === 0 ? (
                    <Typography>No hay docentes para mostrar.</Typography>
                ) : (
                    docentesFiltrados.map((docente, i) => (
                <Box
                    key={(docente as any)._id || (docente as any).id_maestro || i}
                            sx={{
                                flex: "1 1 260px",
                                minWidth: 240,
                                maxWidth: 320,
                                cursor: "pointer",
                                transition: "all 0.3s ease",
                                "&:hover": {
                                    transform: "translateY(-5px)",
                                },
                            }}
                        >
                            <Card
                                sx={{
                                    width: "100%",
                                    borderRadius: 4,
                                    boxShadow: 4,
                                    textAlign: "left",
                                    bgcolor: "#fff",
                                    p: 2,
                                    height: "100%",
                                    display: "flex",
                                    flexDirection: "column",
                                    transition: "all 0.3s ease",
                                    "&:hover": {
                                        transform: "translateY(-5px)",
                                        boxShadow: "0px 6px 20px rgba(0,0,0,0.15)",
                                    },
                                }}
                            >
                                <Stack direction="row" alignItems="center" spacing={2} mb={2}>
                                    <Avatar
                                        src={(docente as any).avatar || (docente as any).photo || ""}
                                        sx={{ width: 60, height: 60 }}
                                    >
                                        {(docente.firstName ?? (docente as any).nombre ?? "")?.[0]}
                                    </Avatar>
                                    <Box>
                                        <Typography variant="h6" fontWeight={700}>
                                            {docente.firstName ?? (docente as any).nombre} {docente.lastName ?? (docente as any).apellido}
                                        </Typography>
                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                            display="flex"
                                            alignItems="center"
                                            gap={0.5}
                                        >
                                            <LocalPhoneRoundedIcon fontSize="small" /> {(docente as any).telefono ?? (docente as any).phone ?? "-"}
                                        </Typography>
                                    </Box>
                                </Stack>

                                <Divider sx={{ mb: 1 }} />

                                <Typography
                                    variant="body2"
                                    fontWeight={600}
                                    color="text.secondary"
                                    display="flex"
                                    alignItems="center"
                                    mb={1}
                                    gap={1}
                                >
                                    <GroupsRoundedIcon fontSize="small" /> Talleres asignados
                                </Typography>

                                <Stack spacing={0.8} mb={2} sx={{ flexGrow: 1 }}>
                                    {((docente as any).talleres || []).map((t: any, idx: number) => (
                                        <Tooltip
                                            key={(t as any).id_taller || idx}
                                            title={`Da ${t.nombre}${t.horario ? ` ${t.horario}` : ""}${t.alumnos ? ` • ${t.alumnos.length} alumnos` : ""}`}
                                            placement="top"
                                        >
                                            <Chip
                                                icon={<InfoRoundedIcon fontSize="small" />}
                                                label={`Da ${t.nombre}${t.horario ? ` ${t.horario}` : ""}${t.alumnos ? ` • ${t.alumnos.length} alumnos` : ""}`}
                                                size="small"
                                                sx={{
                                                    fontSize: "0.8rem",
                                                    px: 1.2,
                                                    bgcolor: "#e0f2f1",
                                                    fontWeight: 500,
                                                }}
                                            />
                                        </Tooltip>
                                    ))}
                                </Stack>

                                    <Button
                                    variant="contained"
                                    fullWidth
                                    onClick={() => router.push(`/pages/detail/maestrosdetail/${(docente as any).id_maestro ?? (docente as any)._id}`)}
                                    sx={{
                                        bgcolor: "#00695C",
                                        textTransform: "none",
                                        fontWeight: 600,
                                        borderRadius: 2,
                                        mt: "auto",
                                    }}
                                >
                                    Ver ficha
                                </Button>
                            </Card>
                        </Box>
                    ))
                )}
            </Box>

            <AddTeacherModal
                open={openModal}
                onClose={handleCloseModal}
                talleres={talleres}
            />
        </Box>
    );
};

export default MaestroCards;