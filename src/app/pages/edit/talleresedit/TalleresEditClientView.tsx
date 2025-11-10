"use client";
import React from "react";
import { Box } from "@mui/material";
import Nav from "@/componets/Navbar/Navbar";
import TallerEdit from "@/componets/Talleres/EditTalleres";
import SidePanel from "@/componets/SidePanel/SidePanel";
import type { Taller } from "@/types/Taller";

export default function EditTallerPageClient({ taller }: { taller: Taller | null }) {

    const id = taller?._id ?? (taller as any)?.id ?? 1;

    return (
        <Box>
            <Nav />

            <TallerEdit id={String(id)} />
            <SidePanel />
        </Box>
    );
}