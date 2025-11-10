"use client";
import React from "react";
import { Box, Stack, Container } from "@mui/material";
import Nav from "@/componets/Navbar/Navbar";
import TeacherDetail from "@/componets/Maestros/DetailMaestros";
import SidePanel from "@/componets/SidePanel/SidePanel";
import type { Maestro } from "@/types/Maestro";

export default function DetailMaestroPageClient({ teacher }: { teacher: Maestro | null }) {
    const id = teacher?._id ?? (teacher as any)?.id ?? 1;

    return (
        <Box
            sx={{
                minHeight: "100vh",
            }}
        >
            <Nav />
            
            {/* Container con maxWidth para mejor legibilidad */}
            <Container
                maxWidth="xl"
                sx={{
                    py: 4,
                    px: { xs: 2, sm: 3, md: 4 },
                }}
            >
                <Stack
                    direction={{ xs: "column", lg: "row" }}
                    spacing={3}
                    alignItems="flex-start"
                    sx={{
                        // Mejor distribución del espacio
                        width: "100%",
                    }}
                >
                    {/* Columna principal - Detalle del maestro */}
                    <Box
                        sx={{
                            flex: 1,
                            width: { xs: "100%", lg: "auto" },
                            minWidth: 0, // Permite que el contenido se contraiga
                        }}
                    >
                        <TeacherDetail id={id} />
                    </Box>

                    {/* Sidebar - Panel lateral */}
                    <Box
                        sx={{
                            width: { xs: "100%", lg: 380 },
                            flexShrink: 0,
                            position: { xs: "relative", lg: "sticky" },
                            top: { lg: 90 }, // Se mantiene visible al hacer scroll
                            maxHeight: { lg: "calc(100vh - 110px)" },
                            overflowY: { lg: "auto" },
                            // Scroll personalizado
                            "&::-webkit-scrollbar": {
                                width: "6px",
                            },
                            "&::-webkit-scrollbar-track": {
                                bgcolor: "transparent",
                            },
                            "&::-webkit-scrollbar-thumb": {
                                bgcolor: "rgba(0,0,0,0.2)",
                                borderRadius: "3px",
                                "&:hover": {
                                    bgcolor: "rgba(0,0,0,0.3)",
                                },
                            },
                        }}
                    >
                        <SidePanel />
                    </Box>
                </Stack>
            </Container>
        </Box>
    );
}