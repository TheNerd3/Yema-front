"use client";
import React, { useCallback } from "react";
import { Box, Stack } from "@mui/material";
import Nav from "@/componets/Navbar/Navbar";
import EditEventoModal from "@/componets/Evento/EditEvento";
import SidePanel from "@/componets/SidePanel/SidePanel";
import type { Evento } from "@/types/Eventos";
import { useRouter } from "next/navigation";

export default function EditEventoPageClient({ evento }: { evento: Evento | null }) {
    const router = useRouter();
    const id = evento?._id ?? (evento as any)?.id ?? "";

    const handleClose = useCallback(() => {
        // go back to previous page
        router.back();
    }, [router]);

    const handleSave = useCallback((updated: Evento) => {
        // after saving, refresh the page or navigate as needed
        router.refresh();
    }, [router]);

    const handleDelete = useCallback((deletedId: string) => {
        // after delete, navigate to events list
        router.push("/pages/eventos");
    }, [router]);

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
                    <EditEventoModal
                        open={true}
                        onClose={handleClose}
                        eventToEdit={evento}
                        onSave={handleSave}
                        onDelete={handleDelete}
                    />
                    <Box flexShrink={0} width={{ xs: "100%", md: 350 }}>

                        <SidePanel />
                    </Box>
                </Stack >
            </Box >
        </Box >
    );
}