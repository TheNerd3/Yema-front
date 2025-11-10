"use client";
import React from "react";
import { Box, Stack } from "@mui/material";
import Nav from "@/componets/Navbar/Navbar";
import StudentEdit from "@/componets/Alumno/EditAlumnos";
import SidePanel from "@/componets/SidePanel/SidePanel";
import type { Alumno } from "@/types/Alumno";

export default function EditAlumnosPageClient({ student }: { student: Alumno | null }) {

    const id = student?._id ?? (student as any)?.id ?? 1;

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
                    spacing={4}
                    justifyContent="space-between"
                    alignItems="flex-start"
                >
                    <StudentEdit student={student} />
                    <Box flexShrink={0} width={{ xs: "100%", md: 350 }}>

                        <SidePanel />
                    </Box>
                </Stack>
            </Box>
        </Box>
    );
}