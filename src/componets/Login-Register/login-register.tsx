"use client";
import { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Button,
  TextField,
  InputAdornment,
  Link,
  Fade,
  Slide,
  Zoom,
  Select,
  MenuItem,
  Alert,
} from "@mui/material";
import PersonIcon from "@mui/icons-material/Person";
import EmailIcon from "@mui/icons-material/Email";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import { login, register as createUser } from "../../services/apiUser";
import type { LoginPayload, RegisterPayload, AuthResponse, User } from "../../types/User";
import ModalComponent from "../modalSucces/modalSucces";

type Rol = "admin" | "teacher" | "student";

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successModalMessage, setSuccessModalMessage] = useState("");

  // LOGIN state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // REGISTER state
  const [regEmail, setRegEmail] = useState("");
  const [regNombre, setRegNombre] = useState("");
  const [regApellido, setRegApellido] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regRol, setRegRol] = useState<Rol>("student");


  const handleToggle = () => {
    setErr(null);
    setSuccessMessage(null);
    setIsTransitioning(true);
    setTimeout(() => {
      setIsLogin((v) => !v);
      setTimeout(() => setIsTransitioning(false), 100);
    }, 400);
  };

  useEffect(() => {
    const link = document.createElement("link");
    link.href =
      "https://fonts.googleapis.com/css2?family=Edu+NSW+ACT+Hand+Pre:wght@400..700&display=swap";
    link.rel = "stylesheet";
    document.head.appendChild(link);
  }, []);

  // ---- helpers ----
  function saveAuth(auth: any) {
    localStorage.setItem("authData", JSON.stringify(auth));
  }

function goByRole(_rol?: string) {
  // sin switch, todos a la misma página
  window.location.href = "/pages/roleadmin";
}


// Y simplifica tu onLogin:
async function onLogin(e?: React.FormEvent<HTMLFormElement>) {
  e?.preventDefault();
  setErr(null);
  setSuccessMessage(null);

  const validationError = validateLoginForm();
  if (validationError) {
    setErr(validationError);
    return;
  }

  setLoading(true);
  try {
    const payload: LoginPayload = { email: loginEmail, password: loginPassword };
    const data: AuthResponse = await login(payload);
    console.log("Login exitoso:", data);
    saveAuth(data);
    setSuccessMessage("¡Login exitoso! Redirigiendo...");

    goByRole(data?.user?.role as string);

  } catch (error: any) {
    console.error("❌ Login error:", error);
    
    // apiUser now throws errors with `.status` and optional `.body`
    if (error?.status === 403) {
      setErr(error.body?.error || error.message || "Acceso denegado");
    } else if (error?.status === 401) {
      setErr("Credenciales inválidas");
    } else if (error?.body?.error) {
      setErr(error.body.error);
    } else if (error?.message) {
      setErr(error.message);
    } else {
      setErr("Error de conexión. Inténtalo de nuevo.");
    }
  } finally {
    setLoading(false);
  }
}

  function needsApproval(rol: Rol): boolean {
    return rol === "admin" || rol === "teacher";
  }

  // ---- validaciones ----
  function validateLoginForm(): string | null {
    if (!loginEmail.trim()) return "El Email es obligatorio";
    if (!loginPassword) return "La contraseña es obligatoria";
    return null;
  }

  function validateRegisterForm(): string | null {
    if (!regEmail.trim()) return "El Email es obligatorio";
    if (regEmail.length < 3) return "El Email debe tener al menos 3 caracteres";
    if (!regNombre.trim()) return "El nombre es obligatorio";
    if (!regApellido.trim()) return "El apellido es obligatorio";
    if (!regPassword) return "La contraseña es obligatoria";
    if (regPassword.length < 6) return "La contraseña debe tener al menos 6 caracteres";
    return null;
  }


  async function onRegister(e?: React.FormEvent<HTMLFormElement>) {
    e?.preventDefault();
    setErr(null);
    setSuccessMessage(null);

    const validationError = validateRegisterForm();
    if (validationError) {
      setErr(validationError);
      return;
    }

    setLoading(true);
    try {
      const mapRole = (r: Rol): string => {
        if (r === "admin") return "admin";
        if (r === "teacher") return "teacher";
        return "student"; // ALUMNO
      };

      const payload: RegisterPayload = {
        firstName: regNombre.trim(),
        lastName: regApellido.trim(),
        email: regEmail.trim(),
        password: regPassword,
        role: mapRole(regRol) as any,
      };

      const result = await createUser(payload);

      console.log("Usuario creado:", result);

      // Verificar si el usuario necesita aprobación
  const requiresApproval = needsApproval(regRol);

      if (requiresApproval) {
        // Usuario creado pero pendiente de aprobación
        setSuccessMessage(
          `¡Registro exitoso! Tu cuenta como ${regRol} está pendiente de aprobación por parte del administrador. Te notificaremos por email cuando sea activada.`
        );

        // Limpiar formulario
        setRegEmail("");
        setRegNombre("");
        setRegApellido("");
        setRegPassword("");
        setRegRol("student");

        // Cambiar a login después de 3 segundos
        setTimeout(() => {
          setSuccessMessage(null);
          setIsLogin(true);
        }, 5000);
      } else {
        // Usuario activado automáticamente, intentar login
        try {
          const auth = await login({ email: regEmail.trim(), password: regPassword });
          saveAuth(auth);
          // show modal confirmation instead of only message
          const msg = "¡Registro exitoso! Bienvenido a La Yema. Serás redirigido según tu rol.";
          setSuccessModalMessage(msg);
          setShowSuccessModal(true);

          // after user closes modal, we'll redirect in onClose handler
        } catch (loginError: any) {
          console.error("Auto-login error:", loginError);
          setSuccessMessage(
            "¡Registro exitoso! Ya puedes iniciar sesión con tu usuario y contraseña."
          );

          // Limpiar formulario y cambiar a login
          setRegEmail("");
          setRegNombre("");
          setRegApellido("");
          setRegPassword("");
          setRegRol("student");

          setTimeout(() => {
            setSuccessMessage(null);
            setIsLogin(true);
          }, 3000);
        }
      }

    } catch (error: any) {
      console.error("Register error:", error);

      // Manejar diferentes tipos de errores
      if (error?.status === 409) {
        setErr("El Email ya está en uso. Elige otro.");
      } else if (error?.status === 400) {
        setErr(error.body?.error || error.message || "Datos inválidos");
      } else if (error?.body?.error) {
        setErr(error.body.error);
      } else if (error?.message) {
        setErr(error.message);
      } else {
        setErr("Error creando usuario. Inténtalo de nuevo.");
      }
    } finally {
      setLoading(false);
    }
  }

  function handleSuccessModalClose() {
    setShowSuccessModal(false);
    // If we have auth saved already (auto-login succeeded) redirect by role
    try {
      const raw = localStorage.getItem("authData");
      if (raw) {
        const parsed = JSON.parse(raw) as AuthResponse;
        goByRole(parsed?.user?.role as string);
        return;
      }
    } catch (e) {
      // ignore and just show login
    }
    setIsLogin(true);
  }

  return (
    <>
    <Box
      sx={{
        minHeight: "100vh",
        width: "100vw",
        bgcolor: "#f5f5f5",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        px: 0,
        m: 0,
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: "row",
          width: { xs: "100%", sm: "700px", md: "900px" },
          maxWidth: "95vw",
          minHeight: { xs: "90vh", sm: "600px" },
          boxShadow: 8,
          borderRadius: 4,
          overflow: "hidden",
          bgcolor: "white",
          position: "relative",
        }}
      >
        {/* Panel Izquierdo */}
        <Box
          sx={{
            flex: 1,
            position: "relative",
            ...(isLogin && {
              backgroundImage: "url('/Fondoyemito.jpg')",
              backgroundRepeat: "no-repeat",
              backgroundSize: "cover",
              backgroundPosition: "top center",
            }),
            transition: "all 0.6s cubic-bezier(0.4, 0.0, 0.2, 1)",
          }}
        >
          {isLogin && (
            <Fade in={!isTransitioning} timeout={500}>
              <Box
                sx={{
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                  p: 4,
                  color: "white",
                }}
              >
                <Slide direction="right" in={!isTransitioning} timeout={600}>
                  <Typography
                    variant="h4"
                    fontWeight="bold"
                    gutterBottom
                    sx={{ color: "#000" }}
                  >
                    Welcome Back!
                  </Typography>
                </Slide>
                <Slide direction="right" in={!isTransitioning} timeout={700}>
                  <Typography
                    variant="body1"
                    textAlign="center"
                    mb={4}
                    sx={{ color: "#000" }}
                  >
                    To keep connected with us please <br />
                    login with your personal info
                  </Typography>
                </Slide>
                <Zoom in={!isTransitioning} timeout={800}>
                  <Button
                    variant="outlined"
                    onClick={handleToggle}
                    disabled={isTransitioning}
                    sx={{
                      borderColor: "#000",
                      color: "#000",
                      bgcolor: "#fff",
                      px: 4,
                      py: 1,
                      borderRadius: "50px",
                      transition: "all 0.3s ease-in-out",
                      "&:hover": {
                        backgroundColor: "#00A78E",
                        borderColor: "#00A78E",
                        color: "#fff",
                        transform: "scale(1.05)",
                      },
                      "&:disabled": { opacity: 0.7 },
                    }}
                  >
                    SIGN UP
                  </Button>
                </Zoom>
              </Box>
            </Fade>
          )}

          {/* Register */}
          {!isLogin && (
            <Fade in={!isTransitioning} timeout={500}>
              <Box
                sx={{
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                  px: { xs: 3, sm: 6 },
                  py: 2,
                  overflowY: "auto",
                }}
              >
                <Box sx={{ width: "100%", maxWidth: 400 }}>
                  <Slide direction="left" in={!isTransitioning} timeout={600}>
                    <Typography
                      variant="h4"
                      fontWeight="bold"
                      color="#00A78E"
                      textAlign="center"
                      gutterBottom
                    >
                      Create Account
                    </Typography>
                  </Slide>

                  <Box component="form" noValidate onSubmit={onRegister}>
                    <TextField
                      label="Email"
                      fullWidth
                      margin="normal"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      error={err?.includes("Email") || err?.includes("Email")}
                      helperText={err?.includes("Email") || err?.includes("Email") ? err : ""}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <PersonIcon sx={{ color: "#00A78E" }} />
                          </InputAdornment>
                        ),
                      }}
                    />
                    <TextField
                      label="Nombre"
                      fullWidth
                      margin="normal"
                      value={regNombre}
                      onChange={(e) => setRegNombre(e.target.value)}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <PersonIcon sx={{ color: "#00A78E" }} />
                          </InputAdornment>
                        ),
                      }}
                    />
                    <TextField
                      label="Apellido"
                      fullWidth
                      margin="normal"
                      value={regApellido}
                      onChange={(e) => setRegApellido(e.target.value)}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <PersonIcon sx={{ color: "#00A78E" }} />
                          </InputAdornment>
                        ),
                      }}
                    />
                    <TextField
                      label="Password"
                      type={showPassword ? "text" : "password"}
                      fullWidth
                      margin="normal"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      helperText="Mínimo 6 caracteres"
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start" sx={{ cursor: "pointer" }}>
                            <Box
                              onClick={() => setShowPassword((s) => !s)}
                              sx={{ display: "flex", alignItems: "center", mr: 1 }}
                            >
                              {showPassword ? (
                                <VisibilityOff sx={{ color: "#00A78E" }} />
                              ) : (
                                <Visibility sx={{ color: "#00A78E" }} />
                              )}
                            </Box>
                          </InputAdornment>
                        ),
                      }}
                    />
                    <Select
                      fullWidth
                      value={regRol}
                      onChange={(e) => setRegRol(e.target.value as Rol)}
                      sx={{ mt: 2, mb: 1 }}
                    >
                      <MenuItem value="ALUMNO">Alumno</MenuItem>
                      <MenuItem value="DOCENTE">Maestro</MenuItem>
                      <MenuItem value="ADMIN">Administrador</MenuItem>
                    </Select>

                    {needsApproval(regRol) && (
                      <Alert severity="info" sx={{ mt: 1, mb: 1 }}>
                        Las cuentas de {regRol} requieren aprobación del administrador.
                      </Alert>
                    )}

                    {err && (
                      <Alert severity="error" sx={{ mt: 2 }}>
                        {err}
                      </Alert>
                    )}

                    {successMessage && (
                      <Alert severity="success" sx={{ mt: 2 }}>
                        {successMessage}
                      </Alert>
                    )}

                    <Button
                      type="submit"
                      fullWidth
                      variant="contained"
                      disabled={loading}
                      sx={{
                        mt: 3,
                        bgcolor: "#00A78E",
                        borderRadius: "50px",
                        textTransform: "none",
                        py: 1.5,
                        fontSize: "1.1rem",
                        fontWeight: "bold",
                        "&:hover": { bgcolor: "#239e8e" },
                        "&:disabled": { bgcolor: "#ccc" },
                      }}
                    >
                      {loading ? "Creando..." : "SIGN UP"}
                    </Button>
                  </Box>
                </Box>
              </Box>
            </Fade>
          )}
        </Box>

        {/* Panel Derecho (Login) */}
        <Box
          sx={{
            flex: 1,
            position: "relative",
            ...(!isLogin && {
              backgroundImage: "url('/Fondoyemito.jpg')",
              backgroundRepeat: "no-repeat",
              backgroundSize: "cover",
              backgroundPosition: "top center",
            }),
            transition: "all 0.6s cubic-bezier(0.4, 0.0, 0.2, 1)",
          }}
        >
          {isLogin && (
            <Fade in={!isTransitioning} timeout={500}>
              <Box
                sx={{
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  p: 6,
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    maxWidth: 400,
                    mx: "auto",
                    width: "100%",
                  }}
                >
                  <Slide direction="left" in={!isTransitioning} timeout={600}>
                    <Typography
                      variant="h4"
                      fontWeight="bold"
                      color="#28bfa4"
                      textAlign="center"
                      gutterBottom
                    >
                      Sign In La Yema
                    </Typography>
                  </Slide>

                  <Box component="form" noValidate onSubmit={onLogin}>
                    <TextField
                      label="Email"
                      fullWidth
                      margin="normal"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <EmailIcon sx={{ color: "#00A78E" }} />
                          </InputAdornment>
                        ),
                      }}
                    />

                    <TextField
                      label="Password"
                      type={showPassword ? "text" : "password"}
                      fullWidth
                      margin="normal"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start" sx={{ cursor: "pointer" }}>
                            <Box
                              onClick={() => setShowPassword((s) => !s)}
                              sx={{ display: "flex", alignItems: "center", mr: 1 }}
                            >
                              {showPassword ? (
                                <VisibilityOff sx={{ color: "#00A78E" }} />
                              ) : (
                                <Visibility sx={{ color: "#00A78E" }} />
                              )}
                            </Box>
                          </InputAdornment>
                        ),
                      }}
                    />

                    <Link
                      href="#"
                      underline="hover"
                      sx={{ display: "block", textAlign: "right", mb: 2 }}
                    >
                      Forgot your password?
                    </Link>

                    {err && (
                      <Alert severity="error" sx={{ mb: 2 }}>
                        {err}
                      </Alert>
                    )}

                    {successMessage && (
                      <Alert severity="success" sx={{ mb: 2 }}>
                        {successMessage}
                      </Alert>
                    )}

                    <Button
                      type="submit"
                      fullWidth
                      variant="contained"
                      disabled={loading}
                      sx={{
                        mt: 2,
                        bgcolor: "#28bfa4",
                        borderRadius: "50px",
                        textTransform: "none",
                        py: 1.5,
                        fontSize: "1.1rem",
                        fontWeight: "bold",
                        "&:hover": { bgcolor: "#239e8e" },
                        "&:disabled": { bgcolor: "#ccc" },
                      }}
                    >
                      {loading ? "Ingresando..." : "SIGN IN"}
                    </Button>
                  </Box>
                </Box>
              </Box>
            </Fade>
          )}

          {!isLogin && (
            <Fade in={!isTransitioning} timeout={500}>
              <Box
                sx={{
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                  p: 4,
                  color: "white",
                }}
              >
                <Slide direction="left" in={!isTransitioning} timeout={600}>
                  <Typography
                    variant="h4"
                    fontWeight="bold"
                    gutterBottom
                    sx={{ color: "#000" }}
                  >
                    Hello, Friend!
                  </Typography>
                </Slide>
                <Slide direction="left" in={!isTransitioning} timeout={700}>
                  <Typography
                    variant="body1"
                    textAlign="center"
                    mb={4}
                    sx={{ color: "#000" }}
                  >
                    Enter your personal details <br />
                    and start journey with us
                  </Typography>
                </Slide>
                <Zoom in={!isTransitioning} timeout={800}>
                  <Button
                    variant="outlined"
                    onClick={handleToggle}
                    disabled={isTransitioning}
                    sx={{
                      borderColor: "#000",
                      color: "#000",
                      bgcolor: "#fff",
                      px: 4,
                      py: 1,
                      borderRadius: "50px",
                      transition: "all 0.3s ease-in-out",
                      "&:hover": {
                        backgroundColor: "#00A78E",
                        borderColor: "#00A78E",
                        color: "#fff",
                        transform: "scale(1.05)",
                      },
                      "&:disabled": { opacity: 0.7 },
                    }}
                  >
                    SIGN IN
                  </Button>
                </Zoom>
              </Box>
            </Fade>
          )}
        </Box>
      </Box>
    </Box>

      <ModalComponent
        open={showSuccessModal}
        variant="success"
        message={successModalMessage}
        onClose={handleSuccessModalClose}
        isShowButton={true}
      />
    </>
  );
}