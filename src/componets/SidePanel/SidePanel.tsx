import {
    Box,
    Typography,
    Divider,
    
    Card,
    CardContent,
    Button,
} from "@mui/material";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import SchoolRoundedIcon from "@mui/icons-material/SchoolRounded";
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import SideCalendar from "./SideCalendar";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getAlumnos } from "../../services/apiAlumno";
import { getTeachers } from "../../services/apiMaestro";
import { getTalleres } from "../../services/apiTaller";
import { getCuotas } from "../../services/apiCuota";

const SidePanel = () => {

    const router = useRouter();
    const [alumnosCount, setAlumnosCount] = useState<number>(0);
    const [maestrosCount, setMaestrosCount] = useState<number>(0);
    const [comprobantesCount, setComprobantesCount] = useState<number>(0);
    const [role, setRole] = useState<string>("admin");
    const [userId, setUserId] = useState<string | null>(null);
    const [cuotasPendingCount, setCuotasPendingCount] = useState<number>(0);
    const [teacherAlumnosCount, setTeacherAlumnosCount] = useState<number>(0);
    const [upcomingBirthdaysCount, setUpcomingBirthdaysCount] = useState<number>(0);

        useEffect(() => {
        // Leer rol y user id desde localStorage
        try {
            const raw = localStorage.getItem("authData");
            if (raw) {
                const parsed = JSON.parse(raw) as any;
                const r = (parsed?.user?.role || parsed?.role || "").toString().toLowerCase();
                setRole(r || "admin");
                const id = parsed?.user?._id || parsed?.user?.id || parsed?.id || null;
                setUserId(id || null);
                // If student, fetch their cuotas and count unpaid
                if (r === "student" && id) {
                    getCuotas({ alumno: id })
                        .then((cuotas) => {
                            let list: any[] = [];
                            if (Array.isArray(cuotas)) list = cuotas as any[];
                            else if (cuotas && Array.isArray((cuotas as any).data)) list = (cuotas as any).data;
                            else if (cuotas && Array.isArray((cuotas as any).items)) list = (cuotas as any).items;
                            else {
                                try { list = Array.from(cuotas as any) as any[]; } catch { list = []; }
                            }
                            const pending = (list || []).filter((q: any) => {
                                const s = q?.status || q?.estado || q?.state || q?.paymentStatus;
                                if (!s) return true; // if unknown, include
                                const ss = String(s).toLowerCase();
                                return !(ss === "pagado" || ss === "paid" || ss === "pago" || ss === "completed" || ss === "completed" );
                            });
                            setCuotasPendingCount(Array.isArray(pending) ? pending.length : 0);
                        })
                        .catch((e) => {
                            console.error("getCuotas error:", e);
                            setCuotasPendingCount(0);
                        });
                }
            }
        } catch (e) {
            // ignore
        }

        // Normalizar y contar alumnos
        getAlumnos()
            .then((res) => {
                let raw = res as any;
                let list: any[] = [];
                if (Array.isArray(raw)) list = raw;
                else if (raw && Array.isArray(raw.data)) list = raw.data;
                else if (raw && Array.isArray(raw.alumnos)) list = raw.alumnos;
                else if (raw && Array.isArray(raw.items)) list = raw.items;
                else {
                    try {
                        list = Array.from(raw as any) as any[];
                    } catch (e) {
                        console.debug("SidePanel.getAlumnos: unexpected shape", res);
                        list = [];
                    }
                }
                setAlumnosCount(Array.isArray(list) ? list.length : 0);
                // If teacher, compute upcoming birthdays (use all alumnos for now)
                try {
                    const today = new Date();
                    const in30 = new Date();
                    in30.setDate(today.getDate() + 30);
                    const birthdays = (list || []).filter((a: any) => {
                        const bd = a?.birthDate || a?.fechaNacimiento || a?.cumpleanos || a?.cumple;
                        if (!bd) return false;
                        const d = new Date(bd);
                        if (isNaN(d.getTime())) return false;
                        // normalize to this year
                        const thisYear = new Date(today.getFullYear(), d.getMonth(), d.getDate());
                        return thisYear >= today && thisYear <= in30;
                    });
                    setUpcomingBirthdaysCount(Array.isArray(birthdays) ? birthdays.length : 0);
                } catch (e) {
                    setUpcomingBirthdaysCount(0);
                }
            })
            .catch((e) => {
                console.error("SidePanel.getAlumnos error:", e);
                setAlumnosCount(0);
            });

        // Normalizar y contar docentes
        getTeachers()
            .then((res) => {
                let raw = res as any;
                let list: any[] = [];
                if (Array.isArray(raw)) list = raw;
                else if (raw && Array.isArray(raw.data)) list = raw.data;
                else if (raw && Array.isArray(raw.docentes)) list = raw.docentes;
                else if (raw && Array.isArray(raw.maestros)) list = raw.maestros;
                else if (raw && Array.isArray(raw.items)) list = raw.items;
                else {
                    try {
                        list = Array.from(raw as any) as any[];
                    } catch (e) {
                        console.debug("SidePanel.getTeachers: unexpected shape", res);
                        list = [];
                    }
                }
                setMaestrosCount(Array.isArray(list) ? list.length : 0);
            })
            .catch((e) => {
                console.error("SidePanel.getTeachers error:", e);
                setMaestrosCount(0);
            });

        getTalleres()
            .then((talleres) => {
                // Defensive: the backend might return the array directly or wrap it
                let talleresList: any[] = [];
                if (Array.isArray(talleres)) talleresList = talleres as any[];
                else if (talleres && Array.isArray((talleres as any).talleres)) talleresList = (talleres as any).talleres;
                else if (talleres && Array.isArray((talleres as any).data)) talleresList = (talleres as any).data;
                else if (talleres && Array.isArray((talleres as any).items)) talleresList = (talleres as any).items;
                else {
                    try {
                        talleresList = Array.from(talleres as any) as any[];
                    } catch {
                        talleresList = [];
                    }
                }

                if (!Array.isArray(talleresList)) {
                    console.error("getTalleres: unexpected response shape", talleres);
                    setComprobantesCount(0);
                    return;
                }

                // Sumar todos los comprobantes de todos los talleres
                let total = 0;
                talleresList.forEach((t) => {
                    const comprobantes = (t as any).comprobantes;
                    if (Array.isArray(comprobantes)) total += comprobantes.length;
                });
                setComprobantesCount(total);

                // If role is teacher, compute number of alumnos assigned to this teacher
                try {
                    const raw = localStorage.getItem("authData");
                    let teacherId: string | null = null;
                    if (raw) {
                        const parsed = JSON.parse(raw) as any;
                        teacherId = parsed?.user?._id || parsed?.user?.id || null;
                    }
                    if (teacherId) {
                        let count = 0;
                        talleresList.forEach((t) => {
                            const docente = (t as any).docente || (t as any).teacher || (t as any).maestro;
                            const matchesDocente = ((): boolean => {
                                if (!docente) return false;
                                if (typeof docente === "string") return docente === teacherId;
                                if (docente?._id) return String(docente._id) === String(teacherId) || String(docente.id) === String(teacherId);
                                if (docente?.id) return String(docente.id) === String(teacherId);
                                return false;
                            })();
                            if (matchesDocente) {
                                const inscritos = (t as any).inscriptos || (t as any).inscritos || (t as any).alumnos || (t as any).estudiantes || (t as any).participants || (t as any).students;
                                if (Array.isArray(inscritos)) count += inscritos.length;
                                else if (typeof (t as any).cupo === "number" && typeof (t as any).disponible === "number") {
                                    // no-op: can't compute
                                }
                            }
                        });
                        setTeacherAlumnosCount(count);
                    }
                } catch (e) {
                    setTeacherAlumnosCount(0);
                }
            })
            .catch((err) => {
                console.error("getTalleres error:", err);
                setComprobantesCount(0);
            });
    }, []);

    return (
        <Box
            sx={{
                bgcolor: "#F8F6F4",
                borderRadius: 4,
                p: 3,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                boxShadow: "0px 2px 10px rgba(0,0,0,0.05)",
                width: "100%",
            }}
        >
            {/* 🔔 Campanita
            <Box sx={{ width: "100%", display: "flex", justifyContent: "flex-start" }}>
                <IconButton>
                    <Badge variant="dot" color="error">
                        <NotificationsNoneRoundedIcon />
                    </Badge>
                </IconButton>
            </Box> */}


            {/* 👥 Estadísticas generales */}
            <Box sx={{ width: "100%", mb: 3 }}>
                <Typography fontSize={14} fontWeight={600} mb={2} sx={{ color: "#000" }}>
                    Información general
                </Typography>

                {role === "student" ? (
                    <>
                        <Box display="flex" alignItems="center" mb={1}>
                            <ReceiptLongRoundedIcon sx={{ mr: 1, fontSize: 20, color: "#00695C" }} />
                            <Typography fontSize={14} sx={{ color: "#00695C" }}>
                                Cuotas pendientes:
                            </Typography>
                            <Typography fontWeight={700} sx={{ color: "#000", ml: 0.5 }}>
                                {cuotasPendingCount}
                            </Typography>
                        </Box>
                        <Box display="flex" alignItems="center">
                            <GroupsRoundedIcon sx={{ mr: 1, fontSize: 20, color: "#00695C" }} />
                            <Typography fontSize={14} sx={{ color: "#00695C" }}>
                                Próximos eventos:
                            </Typography>
                            <Typography fontWeight={700} sx={{ color: "#000", ml: 0.5 }}>
                                {/* SideCalendar below shows the events; this number is left empty or could display a count if available */}
                                {/* Placeholder: show comprobantesCount as proxy if needed */}
                                {comprobantesCount}
                            </Typography>
                        </Box>
                    </>
                ) : role === "teacher" ? (
                    <>
                        <Box display="flex" alignItems="center" mb={1}>
                            <GroupsRoundedIcon sx={{ mr: 1, fontSize: 20, color: "#00695C" }} />
                            <Typography fontSize={14} sx={{ color: "#00695C" }}>
                                Alumnos a mi cargo:
                            </Typography>
                            <Typography fontWeight={700} sx={{ color: "#000", ml: 0.5 }}>
                                {teacherAlumnosCount}
                            </Typography>
                        </Box>
                        <Box display="flex" alignItems="center">
                            <GroupsRoundedIcon sx={{ mr: 1, fontSize: 20, color: "#00695C" }} />
                            <Typography fontSize={14} sx={{ color: "#00695C" }}>
                                Próximos cumpleaños:
                            </Typography>
                            <Typography fontWeight={700} sx={{ color: "#000", ml: 0.5 }}>
                                {upcomingBirthdaysCount}
                            </Typography>
                        </Box>
                    </>
                ) : (
                    <>
                        <Box display="flex" alignItems="center" mb={1}>
                            <GroupsRoundedIcon sx={{ mr: 1, fontSize: 20, color: "#00695C" }} />
                            <Typography fontSize={14} sx={{ color: "#00695C" }}>
                                Alumnos totales:
                            </Typography>
                            <Typography fontWeight={700} sx={{ color: "#000", ml: 0.5 }}>
                                {alumnosCount}
                            </Typography>
                        </Box>

                        <Box display="flex" alignItems="center">
                            <SchoolRoundedIcon sx={{ mr: 1, fontSize: 20, color: "#00695C" }} />
                            <Typography fontSize={14} sx={{ color: "#00695C" }}>
                                Docentes activos:
                            </Typography>
                            <Typography fontWeight={700} sx={{ color: "#000", ml: 0.5 }}>
                                {maestrosCount}
                            </Typography>
                        </Box>
                    </>
                )}
            </Box>
            <Divider sx={{ width: "100%", mb: 3 }} />

            {/* 💸 Card de Comprobantes */}
            <Card
                sx={{
                    bgcolor: "#fff",
                    width: "100%",
                    mb: 3,
                    boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
                    borderRadius: 3,
                }}
            >
                <CardContent>
                    <Box display="flex" alignItems="center" mb={1}>
                        <ReceiptLongRoundedIcon sx={{ mr: 1, color: "#00695C" }} />
                        <Typography fontWeight={600} color="#000">
                            Comprobantes
                        </Typography>
                    </Box>

                    <Typography fontSize={32} fontWeight={900} color="#000">
                        {comprobantesCount}
                    </Typography>
                    <Typography fontSize={13} color="text.secondary" mb={2}>
                        Este mes se recibieron {comprobantesCount} comprobantes de pago
                    </Typography>

                    <Box textAlign="right">
                        <Button
                            variant="contained"
                            size="small"
                            sx={{
                                bgcolor: "#00695C",
                                textTransform: "none",
                                borderRadius: 2,
                                fontWeight: "bold",
                                color: "#fff",
                                borderColor: "#ccc",
                                "&:hover": {
                                    bgcolor: "#fff",
                                    color: "#00695C",
                                    borderColor: "#00695C",
                                },
                            }}
                            onClick={() => {
                                router.push("/admin/comprobantes");
                            }}
                        >
                            Ver comprobantes
                        </Button>
                    </Box>
                </CardContent>
            </Card>

            <Divider sx={{ width: "100%", mb: 3 }} />

            {/* 📅 Próximos eventos */}
            <Box sx={{ width: "100%", mb: 3 }}>
                <SideCalendar />
            </Box>

           
        </Box>
    );
};

export default SidePanel;
