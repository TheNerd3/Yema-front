"use client";
import React from "react";
import { Box } from "@mui/material";
import HomeNavbar from "@/componets/Home/Navbar";
import DetalleProfesorCard from "@/componets/Home/maestros/DetalleMaestros";
import { useSearchParams } from "next/navigation";

export default function HomeDetailMaestroPageClient() {
    const searchParams = useSearchParams();
    // Ahora buscamos 'id' en vez de 'index'
    const id = searchParams?.get('id');

    return (
        <Box>
            <HomeNavbar />
            <DetalleProfesorCard id={id} />
        </Box>
    );
}