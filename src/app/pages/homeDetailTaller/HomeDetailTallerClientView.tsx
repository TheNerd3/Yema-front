"use client";
import React from "react";
import { Box } from "@mui/material";
import HomeNavbar from "@/componets/Home/Navbar";
import DetalleTallerCard from "@/componets/Home/talleres/TalleresDetalle";
import { useSearchParams } from "next/navigation";

export default function HomeDetailTallerPageClient() {
    const searchParams = useSearchParams();
    const id = searchParams?.get('id');

    return (
        <Box>
            <HomeNavbar />
            <DetalleTallerCard id={id} />
        </Box>
    );
}