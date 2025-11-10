import {
  Box,
  Typography,
  Stack,
  Chip,
  Card,
  CardContent,
  Button,
} from "@mui/material";
import { useState, useEffect } from "react";
import { useRouter } from 'next/navigation';
import AddTalleres from "../Talleres/AddTalleres"; 
import AddAlumnos from "../Alumno/AddAlumnos";
import AddMaestro from "../Maestros/AddMaestros";
import { getAlumnos } from "../../services/apiAlumno";
import { getTalleres } from "../../services/apiTaller";

const categories = ["Todos", "Pagos", "Talleres", "Inscripciones", "Profesores", "Staff", "Cumpleaños"];


type DashboardItem = {
  key: string;
  title: string;
  category: string;
  chip: string;
  color: string;
  description: string;
  amount?: number;
  path: string;
  showButton?: boolean;
  buttonText?: string;
};

const initialItems: DashboardItem[] = [
  {
    key: "alumnosSinPagar",
    title: "Alumnos sin pagar",
    category: "Pagos",
    chip: "Pagos",
    color: "#F9D8D6",
    description: "Alumnos con cuotas pendientes",
    amount: undefined,
    path: "/admin/alumnos",
  },
  {
    key: "talleres",
    title: "Talleres",
    category: "Talleres",
    chip: "Actividades",
    color: "#FDE5B4",
    description: "Talleres activos este mes",
    amount: undefined,
    showButton: true,
    buttonText: "Agregar taller",
    path: "/admin/talleres",
  },
  {
    key: "inscripcion",
    title: "Inscripción a alumnos",
    category: "Inscripciones",
    chip: "Formulario",
    color: "#C6F2E2",
    description: "Desde aquí podés inscribir a un nuevo alumno",
    showButton: true,
    buttonText: "Inscribir",
    path: "/admin/inscripciones",
  },
  {
    key: "auxiliares",
    title: "Auxiliares",
    category: "Staff",
    chip: "Staff",
    color: "#D7F7FC",
    description: "Total de auxiliares activos",
    amount: undefined,
    path: "/admin/auxiliares",
  },
  {
    key: "profe",
    title: "Sumar profe",
    category: "Profesores",
    chip: "Equipo",
    color: "#FCD6F8",
    description: "Agregar un nuevo profesor o tallerista al equipo",
    showButton: true,
    buttonText: "Sumar al equipo",
    path: "/admin/profesores",
  },
  {
    key: "cumples",
    title: "Proximos Cumpleaños",
    category: "Cumpleaños",
    chip: "General",
    color: "#E8D7FA",
    description: "Consultas, mensajes o registros externos",
    amount: undefined,
    path: "/admin/cumples",
  },
 
];

const AdminDashboard = () => {

  const [selected, setSelected] = useState("Todos");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<null | "taller" | "inscripcion" | "profe">(null);
  const [items, setItems] = useState(initialItems);
  const [role, setRole] = useState<string>("admin");
  const router = useRouter();

  // Cargar datos reales
  useEffect(() => {
    // Leer rol desde localStorage (guardado por el login)
    try {
      const raw = localStorage.getItem("authData");
      if (raw) {
        const parsed = JSON.parse(raw) as any;
        const r = (parsed?.user?.role || parsed?.role || "").toString().toLowerCase();
        setRole(r || "admin");
        // Si el rol no es admin y la categoría seleccionada es restringida, reiniciamos a Todos
        if (r && r !== "admin" && (selected === "Profesores" || selected === "Staff")) {
          setSelected("Todos");
        }
      }
    } catch (e) {
      // noop
    }

    const fetchData = async () => {
      try {
        const [alumnos, talleres] = await Promise.all([
          getAlumnos(),
          getTalleres(),
        ]);

        // Alumnos sin pagar: los que tienen comprobantes pendientes o lógica que definas
        // Aquí solo cuento todos, pero puedes filtrar según tu lógica de pagos
        const alumnosSinPagar = alumnos.filter(a => {
          // Safe-check comprobantes (backend shape may vary)
          const comprobantes = (a as any).comprobantes;
          if (!Array.isArray(comprobantes)) return false;
          return comprobantes.some((c: any) => c?.estado !== "PAGADO");
        }).length;

        // Auxiliares: si tienes endpoint, cámbialo; por ahora 0
        const auxiliares = 0;

        // Otros: si tienes endpoint, cámbialo; por ahora 0
        const otros = 0;

        setItems(prev => prev.map(item => {
          if (item.key === "alumnosSinPagar") return { ...item, amount: alumnosSinPagar };
          if (item.key === "talleres") return { ...item, amount: talleres.length };
          if (item.key === "auxiliares") return { ...item, amount: auxiliares };
          if (item.key === "otros") return { ...item, amount: otros };
          return item;
        }));
      } catch (e) {
        // Si hay error, dejar los valores como estaban
      }
    };
    fetchData();
  }, []);

  return (
    <Box width="100%">
      <Typography variant="h4" sx={{ color: "#000" }} fontWeight={600} mb={3}>
        {role === "admin" ? "Panel de Administración" : role === "teacher" ? "Panel de Docentes" : "Panel de Estudiante"}
      </Typography>

      <Stack direction="row" spacing={2} mb={3} flexWrap="wrap">
        {categories
          .filter((cat) => {
            // Admin ve todo; teacher y student no ven Profesores ni Staff
            if (role !== "admin" && (cat === "Profesores" || cat === "Staff")) return false;
            return true;
          })
          .map((cat) => (
            <Chip
              key={cat}
              label={cat}
              onClick={() => setSelected(cat)}
              sx={{
                bgcolor: selected === cat ? "#00695C" : "#f0f0f0",
                color: selected === cat ? "white" : "#000",
                fontWeight: 500,
                px: 2,
                borderRadius: "12px",
                cursor: "pointer",
              }}
            />
          ))}
      </Stack>

      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          gap: 8,
        }}
      >
        {items
          .filter((c) => {
            // Ocultar items de categorías restringidas para roles no-admin
            if (role !== "admin" && (c.category === "Profesores" || c.category === "Staff")) return false;
            return selected === "Todos" || c.category === selected;
          })
          .map((c) => (
            <Box
              key={c.key}
              onClick={() => router.push(c.path)}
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
                  bgcolor: c.color,
                  borderRadius: 3,
                  p: 2,
                  height: "100%",
                  boxShadow: "0px 2px 10px rgba(0,0,0,0.05)",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  transition: "all 0.3s ease",
                  "&:hover": {
                    boxShadow: "0px 6px 20px rgba(0,0,0,0.15)",
                  },
                }}
              >
                <CardContent>
                  <Typography variant="h6" fontWeight={700} gutterBottom>
                    {c.title}
                  </Typography>

                  {c.amount !== undefined && (
                    <Typography
                      variant="h3"
                      fontWeight={900}
                      color="black"
                      sx={{ mb: 0.5 }}
                    >
                      {c.amount}
                    </Typography>
                  )}

                  <Typography variant="body2" color="text.secondary">
                    {c.description}
                  </Typography>
                </CardContent>

                {c.showButton && (
                  <Box textAlign="right" px={2} pb={2}>
                    <Button
                      variant="contained"
                      size="small"
                      sx={{
                        bgcolor:"#00695C",
                        color: "#fff",
                        textTransform: "none",
                        borderRadius: 2,
                        fontWeight: "bold",
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (c.buttonText === "Agregar taller") {
                          setModalType("taller");
                          setModalOpen(true);
                        } else if (c.buttonText === "Inscribir") {
                          setModalType("inscripcion");
                          setModalOpen(true);
                        } else if (c.buttonText === "Sumar al equipo") {
                          setModalType("profe");
                          setModalOpen(true);
                        } else {
                          router.push(c.path);
                        }
                      }}
                    >
                      {c.buttonText}
                    </Button>
                  </Box>
                )}
              </Card>
            </Box>
          ))}
      </Box>

      {/* Aquí van tus modales */}
      {modalType === "taller" && (
        <AddTalleres open={modalOpen} onClose={() => setModalOpen(false)} docentes={[]} />
      )}
      {modalType === "inscripcion" && (
        <AddAlumnos open={modalOpen} onClose={() => setModalOpen(false)} talleres={[]} />
      )}
      {modalType === "profe" && (
        <AddMaestro open={modalOpen} onClose={() => setModalOpen(false)} talleres={[]} />
      )}
    </Box>
  );
};

export default AdminDashboard;
