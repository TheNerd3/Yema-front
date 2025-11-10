"use client";
import React, { useState } from "react";
import { Box } from "@mui/material";
import HomeNavbar from "@/componets/Home/Navbar";
import Maestros from "@/componets/Home/maestros/Maestros";
import Galleria from "@/componets/Home/Galeria";
import SobreNosotros from "@/componets/Home/SobreNosotros";
import Talleres from "@/componets/Home/talleres/Talleres";
import FooterTallerArte from "@/componets/Home/Footer";


export default function HomeClientView() {
    return (
        <Box>
            <HomeNavbar />

            {/* Inicio anchor - can be used for top of page */}
            <Box id="inicio" sx={{ scrollMarginTop: { xs: '80px', md: '96px' } }}>
                {/* You can add hero/intro here if needed */}
            </Box>

            <Box id="sobre-nosotros" sx={{ scrollMarginTop: { xs: '80px', md: '96px' } }}>
                <SobreNosotros />
            </Box>

            <Box id="pictures" sx={{ scrollMarginTop: { xs: '80px', md: '96px' } }}>
                <Galleria />
            </Box>

            <Box id="talleres" sx={{ scrollMarginTop: { xs: '80px', md: '96px' } }}>
                <Talleres />
            </Box>

            <Box id="maestros" sx={{ scrollMarginTop: { xs: '80px', md: '96px' } }}>
                <Maestros />
            </Box>

            <Box id="ingresa" sx={{ scrollMarginTop: { xs: '80px', md: '96px' } }}>
                <FooterTallerArte />
            </Box>

        </Box>
    );
}