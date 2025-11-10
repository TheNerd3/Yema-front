"use client";
import React from "react";
import { Box, Stack } from "@mui/material";
import Nav from "@/componets/Navbar/Navbar";
import TalleresCards from "@/componets/Talleres/ListadoTalleres";
import SidePanel from "@/componets/SidePanel/SidePanel";


export default function TalleresPageClient() {

    return (
        <Box>
            <Box
                sx={{
                    minHeight: "100vh",
                    pl: { xs: 4, md: 14 },
                    pr: 4,
                    pt: 4,
                }}
            >
                <Nav />
                <Stack
                    direction={{ xs: "column", md: "row" }}
                    spacing={4}
                    justifyContent="space-between"
                    alignItems="flex-start"
                >
                    <TalleresCards />
                    <Box flexShrink={0} width={{ xs: "100%", md: 350 }}>

                        <SidePanel />
                    </Box>
                </Stack>
            </Box>
        </Box>
    );
}