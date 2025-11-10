"use client";
import React from "react";
import { Box, Stack } from "@mui/material";
import CardPagoTaller from "@/componets/mercadoPago/mercadoPago";
import Nav from "@/componets/Navbar/Navbar";
import SidePanel from "@/componets/SidePanel/SidePanel";


export default function MPClientView() {
    return (
        <Box

        >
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
                    justifyContent="flex-start"
                    alignItems="flex-start"
                >
                    <Box sx={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
                        <CardPagoTaller />
                    </Box>

                    <Box flexShrink={0} width={{ xs: "100%", md: 350 }}>
                        <SidePanel />
                    </Box>
                </Stack>
            </Box>
        </Box>
    );
}