"use client";

import {
  AppBar,
  Toolbar,
  Typography,
  Tabs,
  Tab,
  Box,
  useTheme,
  useMediaQuery,
} from "@mui/material";
import { useState, useEffect } from "react";

const Navbar = () => {
  // active tab index
  const [tab, setTab] = useState<number>(0);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const menuItems = [
    { label: "Inicio", href: "#inicio" },
    { label: "Fotos", href: "#pictures" },
    { label: "Sobre nosotros", href: "#sobre-nosotros" },
    { label: "Maestros", href: "#maestros" },
    { label: "Talleres", href: "#talleres" },
    { label: "Ingresá", href: "#ingresa" },
  ];

  useEffect(() => {
    const link = document.createElement("link");
    link.href = "https://fonts.googleapis.com/css2?family=Edu+NSW+ACT+Hand+Pre:wght@400..700&display=swap";
    link.rel = "stylesheet";
    document.head.appendChild(link);
  }, []);

  // if page opened with a hash, set active tab accordingly
  useEffect(() => {
    if (typeof window !== "undefined") {
      const hash = window.location.hash;
      const idx = menuItems.findIndex((m) => m.href === hash);
      if (idx >= 0) setTab(idx);
    }
  }, []);

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        background: "rgba(255, 255, 255, 0.57)",
        backdropFilter: "blur(15px)",
        borderRadius: "0 0 20px 20px",
        boxShadow: "0 8px 20px rgba(0, 0, 0, 0.1)",
      }}
    >
      <Toolbar
        sx={{
          justifyContent: "space-between",
          px: { xs: 2, sm: 4 },
          py: 1.5,
          flexDirection: { xs: "column", md: "row" },
        }}
      >
        {/* LOGO + TÍTULO */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            mb: { xs: 1, md: 0 },
            cursor: "pointer",
            transition: "transform 0.3s ease",
            "&:hover": {
              transform: "scale(1.05)",
            },
          }}
        >
           <Box
            component="img"
            src="/YEMITO.png"
            alt="Logo"
            sx={{
              width: { xs: 38, sm: 48 },
              height: { xs: 38, sm: 48 },
              mr: 1,
              objectFit: "contain",
            }}
          />
          <Typography
            variant="h5"
            sx={{
              fontFamily: "'Edu NSW ACT Hand Pre', cursive",
              fontWeight: "bold",
              color: "#00A78E",
              fontSize: { xs: "1.6rem", sm: "2rem" },
              userSelect: "none",
            }}
          >
            Taller de Arte
          </Typography>
        </Box>

        {/* MENÚ TABS */}
        <Tabs
          value={tab}
          onChange={(_, newValue: number) => setTab(newValue)}
          variant={isMobile ? "scrollable" : "standard"}
          scrollButtons={isMobile ? "auto" : false}
          sx={{
            "& .MuiTabs-indicator": {
              height: "3px",
              borderRadius: "5px",
              backgroundColor: "#28bfa4",
              transition: "all 0.3s",
            },
            "& .MuiTab-root": {
              textTransform: "none",
              fontWeight: "bold",
              fontFamily: "'Edu NSW ACT Hand Pre', cursive",
              color: "#000",
              px: { xs: 1, sm: 2 },
              fontSize: { xs: "1rem", sm: "1.1rem" },
              borderRadius: "999px",
              transition: "all 0.3s ease",
              "&:hover": {
                bgcolor: "#e0f2f1",
                color: "#00A78E",
              },
            },
          }}
        >
          {menuItems.map((item, i) => (
            <Tab
              key={item.href}
              component="a"
              label={item.label}
              href={item.href}
              onClick={(e) => {
                // smooth scroll to section and set active tab
                e.preventDefault();
                const id = item.href.replace(/^#/, "");
                const el = document.getElementById(id);
                if (el) el.scrollIntoView({ behavior: "smooth" });
                setTab(i);
                // update the hash without jumping
                if (history.replaceState) {
                  history.replaceState(null, "", item.href);
                } else {
                  window.location.hash = item.href;
                }
              }}
            />
          ))}

        </Tabs>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
