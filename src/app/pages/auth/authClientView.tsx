"use client";
import React, { useState } from "react";
import { Box } from "@mui/material";
import Auth from "@/componets/Login-Register/login-register";


export default function AuthClientView() {
    return (
        <Box>
            <Auth />
        </Box>
    );
}