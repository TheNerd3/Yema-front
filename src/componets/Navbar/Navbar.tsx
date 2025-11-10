"use client";

import {
  Box,
  Avatar,
  IconButton,
  Tooltip,
} from "@mui/material";
import { useRouter } from 'next/navigation';
import {
  HomeRounded,
  GroupsRounded,
  SchoolRounded,
  ReceiptLongRounded,
  EventNoteRounded,
  PaletteRounded,
  InsertDriveFileRounded,
  AddPhotoAlternate,
} from "@mui/icons-material";

const navItems = [
  { icon: <HomeRounded />, tooltip: "Inicio", route: "/", roles: ["admin", "student", "teacher"] },
  { icon: <GroupsRounded />, tooltip: "Alumnos", route: "/pages/sections/alumnos", roles: ["admin", "teacher"] },
  { icon: <SchoolRounded />, tooltip: "Docentes", route: "/pages/sections/maestros", roles: ["admin"] },
  { icon: <ReceiptLongRounded />, tooltip: "Pagar Cuota", route: "/pages/sections/mp", roles: ["student"] },
  { icon: <ReceiptLongRounded />, tooltip: "Comprobantes", route: "/pages/sections/cuotas", roles: ["admin"] },
  { icon: <EventNoteRounded />, tooltip: "Calendario", route: "/pages/sections/eventos", roles: ["admin", "student", "teacher"] },
  { icon: <PaletteRounded />, tooltip: "Inscripcion a Talleres", route: "/pages/parentsTaller", roles: ["student"] },
  { icon: <PaletteRounded />, tooltip: "Talleres", route: "/pages/sections/talleres", roles: ["admin", "teacher"] },
  { icon: <AddPhotoAlternate />, tooltip: "Imagenes", route: "/pages/sections/fotos", roles: ["admin", "teacher"] },
];

interface AdminSidebarNavProps {
  activeIndex?: number;
  setActiveIndex?: (index: number) => void;
  onNavChange?: (route: string) => void;
  // role controls which nav items are shown. Defaults to 'admin' for backwards compatibility.
  role?: "admin" | "student" | "teacher";
}

const Nav = ({
  activeIndex = 0,
  setActiveIndex,
  onNavChange,
  role,
}: AdminSidebarNavProps) => {
  // next/navigation hook must be called at top-level of the component
  const router = useRouter();

  // Determine effective role:
  // 1) use explicit prop if provided
  // 2) otherwise try to read from localStorage.authData (various backend keys: role, rol, Rol)
  // 3) fallback to 'student' (least privilege) to avoid showing admin items by default
  const getRoleFromLocalStorage = (): "admin" | "student" | "teacher" | undefined => {
    try {
      const raw = typeof window !== "undefined" ? localStorage.getItem("authData") : null;
      if (!raw) return undefined;
      const parsed = JSON.parse(raw || "{}") as any;
      const possible = parsed?.role ?? parsed?.rol ?? parsed?.Rol ?? parsed?.type ?? parsed?.user?.role ?? parsed?.user?.rol;
      if (!possible) return undefined;
      const normalized = String(possible).toLowerCase();
      if (normalized.includes("admin")) return "admin";
      if (normalized.includes("teach") || normalized.includes("docent") || normalized.includes("maestro") || normalized.includes("teacher")) return "teacher";
      if (normalized.includes("student") || normalized.includes("alumno") || normalized.includes("padre") || normalized.includes("parent")) return "student";
      return undefined;
    } catch (e) {
      // if parsing fails, fall back to undefined so outer fallback applies
      return undefined;
    }
  };

  const effectiveRole = role ?? getRoleFromLocalStorage() ?? "student";

  const items = navItems.filter((it) => it.roles.includes(effectiveRole));

  const handleNavClick = (index: number) => {
    // Si existe setActiveIndex, lo usamos (para la página principal)
    if (setActiveIndex) {
      setActiveIndex(index);
    }

    // Si existe onNavChange, navegamos a la ruta del item filtrado
    const target = (items[index] && items[index].route) ?? "/";
    if (onNavChange) onNavChange(target);
    try {
      router.push(target);
    } catch (err) {
      // If router.push fails for some reason, fallback to callback only
      console.error('Nav: router.push failed', err);
      if (onNavChange) onNavChange(target);
    }
  };

  return (
    <>
      <Box
        sx={{
          position: "fixed",
          left: 20,
          top: 20,
          bottom: 20,
          width: 64,
          bgcolor: "#FDF6F2",
          borderRadius: 6,
          py: 2,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          alignItems: "center",
          boxShadow: "0 4px 16px rgba(0,0,0,0.1)",
          zIndex: 1000,
        }}
      >
        <Box display="flex" flexDirection="column" alignItems="center" gap={1}>
          {items.map((item, index) => (
            <Tooltip key={index} title={item.tooltip} placement="right">
              <IconButton
                onClick={() => handleNavClick(index)}
                sx={{
                  bgcolor: activeIndex === index ? "#00695C" : "#fff",
                  color: activeIndex === index ? "#fff" : "#00695C",
                  width: 44,
                  height: 44,
                  borderRadius: "50%",
                  boxShadow:
                    activeIndex === index
                      ? "0 2px 6px rgba(0,0,0,0.2)"
                      : "none",
                  transition: "all 0.3s ease",
                  position: "relative",
                  "&:hover": {
                    bgcolor: activeIndex === index ? "#00695C" : "#f0f0f0",
                  }
                }}
              >
                {item.icon}
              </IconButton>
            </Tooltip>
          ))}
        </Box>

        <Avatar
          src="https://i.pravatar.cc/100?img=5"
          sx={{
            width: 40,
            height: 40,
            mb: 1,
            border: "2px solid #fff",
          }}
        />
      </Box>
    </>
  );
};

export default Nav;