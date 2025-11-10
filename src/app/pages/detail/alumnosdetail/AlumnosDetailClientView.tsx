"use client";
import React from "react";
import { Box, Stack } from "@mui/material";
import Nav from "@/componets/Navbar/Navbar";
import StudentDetail from "@/componets/Alumno/DetailAlumnos";
import SidePanel from "@/componets/SidePanel/SidePanel";
import type { Alumno } from "@/types/Alumno";

export default function DetailAlumnosPageClient({ student }: { student: Alumno | null }) {
  return (
    <Box>
      <Nav />
      <Box
        sx={{
          minHeight: "100vh",
          pl: { xs: 4, md: 14 },
          pr: 4,
          pt: 4,
        }}
      >
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={2}
          justifyContent="center"     // <- centra horizontalmente los ítems del Stack
          alignItems="center"          // <- valor válido (no "flex-center")
        >
          {/* Columna izquierda centrada */}
          <Box
            sx={{
              flex: 1,
              display: "flex",
              justifyContent: "center",
              position: "relative",   // 👈 habilita usar top
              top: "-50px",           // 👈 movelo a gusto (-10px, -20px, -40px)
            }}
          >
            <StudentDetail student={student} />
          </Box>



          {/* Columna derecha con ancho fijo */}
          <Box flexShrink={0} width={{ xs: "100%", md: 350 }}>
            <SidePanel />
          </Box>
        </Stack>
      </Box>
    </Box>
  );
}
