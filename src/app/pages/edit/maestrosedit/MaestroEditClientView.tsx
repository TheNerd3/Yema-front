"use client";
import React from "react";
import { Box } from "@mui/material";
import Nav from "@/componets/Navbar/Navbar";
import TeacherEdit from "@/componets/Maestros/EditMaestros";
import SidePanel from "@/componets/SidePanel/SidePanel";
import type { Maestro } from "@/types/Maestro";

export default function EditMaestroPageClient({ teacher }: { teacher: Maestro | null }) {

    const id = teacher?._id ?? (teacher as any)?.id ?? 1;

    return (
        <Box>
            <Nav />
            <TeacherEdit id={id} teacher={teacher} />
            <SidePanel />
        </Box>
    );
}