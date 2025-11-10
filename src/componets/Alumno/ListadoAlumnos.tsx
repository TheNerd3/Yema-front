"use client";

import {
  Box,
  Card,
  CardContent,
  Avatar,
  Typography,
  Chip,
  Button,
  Stack,
} from "@mui/material";
import { useState, useEffect } from "react";
import AddStudentModal from "./AddAlumnos";
import { useRouter } from "next/navigation";
import { getAlumnos } from "../../services/apiAlumno";
import type { Alumno } from "../../types/Alumno";

// Local view type: extend the typed Alumno with some optional legacy fields
// returned by the API or expected by the existing UI (nombre, apellido, direccion, inscripciones, id_alumno, telefono_madre/padre)
type InscripcionLike = { id_taller?: string | number } | any;
type StudentView = Alumno & {
  id_alumno?: string;
  nombre?: string;
  apellido?: string;
  direccion?: string;
  telefono_madre?: string | null;
  telefono_padre?: string | null;
  inscripciones?: InscripcionLike[];
};




const StudentsCards = () => {
  const router = useRouter();
  const [tallerSeleccionado, setTallerSeleccionado] = useState<string>("Todos");
  const [openModal, setOpenModal] = useState(false);
  const [alumnos, setAlumnos] = useState<StudentView[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAlumnos = async () => {
    setLoading(true);
    try {
      const data = await getAlumnos();

      // Defensive: backend might return { data: [...] } or { alumnos: [...] }
      let rawList: any[] = [];
      if (Array.isArray(data)) rawList = data;
      else if (data && Array.isArray((data as any).data)) rawList = (data as any).data;
      else if (data && Array.isArray((data as any).alumnos)) rawList = (data as any).alumnos;
      else if (data && Array.isArray((data as any).items)) rawList = (data as any).items;
      else {
        try {
          rawList = Array.from(data as any) as any[];
        } catch {
          console.error("fetchAlumnos: unexpected response shape", data);
          rawList = [];
        }
      }

      // Map backend fields to the front-end Alumno type when the API uses different
      // field names (e.g. nombre -> firstName, apellido -> lastName, telefono_madre -> motherPhone)
      const alumnosWithDefaults: StudentView[] = rawList.map((a: any) => ({
        // core typed fields
        _id: a._id ?? a.id ?? undefined,
        firstName: a.firstName ?? a.nombre ?? "",
        lastName: a.lastName ?? a.apellido ?? "",
        birthDate: a.birthDate ?? a.fecha_nacimiento ?? a.fechaNacimiento ?? "",
        dni: a.dni ?? a.documento ?? a.DNI ?? "",
        motherPhone: a.motherPhone ?? a.telefono_madre ?? a.telefonoMama ?? null,
        fatherPhone: a.fatherPhone ?? a.telefono_padre ?? a.telefonoPapa ?? null,
        imageAlumno: a.imageAlumno ?? a.image ?? a.imagen ?? null,
        createdAt: a.createdAt ?? a.created_at ?? undefined,
        updatedAt: a.updatedAt ?? a.updated_at ?? undefined,
        // legacy / UI-compatible fields
        id_alumno: a.id_alumno ?? a._id ?? a.id ?? undefined,
        nombre: a.nombre ?? a.firstName ?? "",
        apellido: a.apellido ?? a.lastName ?? "",
        direccion: a.direccion ?? a.address ?? a.domicilio ?? "",
        telefono_madre: a.telefono_madre ?? a.motherPhone ?? null,
        telefono_padre: a.telefono_padre ?? a.fatherPhone ?? null,
        inscripciones: a.inscripciones ?? a.registrations ?? [],
      }));

      console.log("Alumnos normalized count:", alumnosWithDefaults.length);
      // Log sample of normalized ids to help debugging detail route
      try {
        const sample = alumnosWithDefaults.slice(0, 20).map((a) => ({
          _id: (a as any)._id,
          id_alumno: (a as any).id_alumno,
          id: (a as any).id,
          dni: (a as any).dni,
        }));
        console.debug("Alumnos sample ids:", sample);
      } catch (e) {
        console.debug("Alumnos sample ids: failed to build sample", e);
      }

      setAlumnos(alumnosWithDefaults);
    } catch (error) {
      // Manejo de error (puedes mostrar un mensaje si quieres)
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlumnos();
  }, []);

  // Obtener talleres únicos de las inscripciones (como string[])
  const talleres: string[] = [
    ...new Set(
      alumnos.flatMap((a) =>
        a.inscripciones && a.inscripciones.length > 0
          ? a.inscripciones.map((i: InscripcionLike) => String(i.id_taller))
          : []
      )
    ),
  ];

  // Filtrar alumnos por taller seleccionado
  const alumnosFiltrados =
    tallerSeleccionado === "Todos"
      ? alumnos
      : alumnos.filter((a) =>
          (a.inscripciones || []).some((i: InscripcionLike) => String(i.id_taller) === tallerSeleccionado)
        );

  const handleAddStudent = () => {
    setOpenModal(true);
  };

  return (
    <Box width="100%">
      <Typography variant="h4" sx={{ color: "#000" }} fontWeight={600} mb={3}>
        Panel de Alumnos
      </Typography>

      {/* Filtros de taller */}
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
            label={`Taller #${taller}`}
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
          onClick={handleAddStudent}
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
          + Agregar alumno
        </Button>
      </Stack>


      {/* Tarjetas de alumnos */}
      <Box display="flex" flexWrap="wrap" gap={3} >
        {loading ? (
          <Typography>Cargando alumnos...</Typography>
        ) : alumnosFiltrados.length === 0 ? (
          <Typography>No hay alumnos para mostrar.</Typography>
        ) : (
          alumnosFiltrados.map((alumno) => (
            <Card
              key={alumno.id_alumno ?? alumno._id}
              sx={{
                width: 280,
                borderRadius: 4,
                boxShadow: 3,
                textAlign: "center",
                bgcolor: "#fffdfc",
              }}
            >
              <CardContent>
                <Box position="relative">
                  <Avatar
                    src={"https://i.pravatar.cc/150?u=" + alumno.dni}
                    sx={{ width: 72, height: 72, mx: "auto", mb: 1 }}
                  />
                  {alumno.inscripciones && alumno.inscripciones.length > 0 && (
                    <Chip
                      label={`Taller #${alumno.inscripciones[0].id_taller}`}
                      size="small"
                      sx={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        bgcolor: "#00695C",
                        color: "white",
                        fontSize: "0.75rem",
                        fontWeight: 500,
                      }}
                    />
                  )}
                </Box>
                <Typography variant="h6" fontWeight={700}>
                  {alumno.firstName || alumno.nombre} {alumno.lastName || alumno.apellido}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  DNI: {alumno.dni}
                </Typography>
                <Typography variant="body2" color="text.secondary" mb={1}>
                  Dirección: {alumno.direccion ?? "-"}
                </Typography>
                <Stack
                  direction="row"
                  spacing={1}
                  justifyContent="center"
                  flexWrap="wrap"
                  mb={2}
                >
                  <Chip
                    label={`Mamá: ${alumno.motherPhone ?? alumno.telefono_madre ?? "-"}`}
                    size="small"
                    variant="outlined"
                    sx={{ fontSize: "0.7rem" }}
                  />
                  <Chip
                    label={`Papá: ${alumno.fatherPhone ?? alumno.telefono_padre ?? "-"}`}
                    size="small"
                    variant="outlined"
                    sx={{ fontSize: "0.7rem" }}
                  />
                </Stack>
                <Button
                  variant="contained"
                  onClick={() => router.push(`/pages/detail/alumnosdetail/${alumno._id ?? alumno.id_alumno ?? alumno.dni}`)}
                  fullWidth
                  sx={{
                    mt: 1,
                    bgcolor: "#00695C",
                    textTransform: "none",
                    fontWeight: 600,
                    borderRadius: 4,
                  }}
                >
                  Ver ficha
                </Button>
              </CardContent>
            </Card>
          ))
        )}
      </Box>
      <AddStudentModal open={openModal} onClose={() => setOpenModal(false)} talleres={talleres} onAlumnoAgregado={fetchAlumnos} />
    </Box>
  );
};

export default StudentsCards;
