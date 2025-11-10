"use client";
import React from "react";
import { Box } from "@mui/material";
import Nav from "@/componets/Navbar/Navbar";
import TeacherDetail from "@/componets/Maestros/DetailMaestros";
import SidePanel from "@/componets/SidePanel/SidePanel";
import type { Taller } from "@/types/Taller";

export default function DetailTalleresPageClient({ talleres }: { talleres: Taller | null }) {

    const id = talleres?._id ?? (talleres as any)?.id ?? 1;

    return (
        <Box>
            <Nav />

            <TeacherDetail id={id} />
            <SidePanel />
        </Box>
    );
}