import { verifyAdminToken } from "./adminPanelAuth.js";

const WEB_API_KEY = process.env.WEB_API_KEY;
const adminEmails = (process.env.ADMIN_EMAILS || "")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

export const adminAuth = async (req, res, next) => {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;

    if (!token) {
      return res.status(401).json({ error: "Token no proporcionado" });
    }

    // 1) Token del panel por contraseña (flujo simple solicitado)
    if (verifyAdminToken(token)) {
      req.adminEmail = "panel@local";
      return next();
    }

    // 2) Firebase ID token (flujo existente)
    if (!WEB_API_KEY) {
      return res.status(500).json({ error: "WEB_API_KEY no configurada en el servidor." });
    }
    if (!adminEmails.length) {
      return res.status(500).json({ error: "ADMIN_EMAILS no configurado en el servidor." });
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    let response;
    try {
      response = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${WEB_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ idToken: token }),
          signal: controller.signal,
        }
      );
    } catch (fetchError) {
      clearTimeout(timeout);
      console.error("❌ adminAuth: Error conectando con Firebase:", fetchError.message);
      return res.status(500).json({ error: "No se pudo conectar con el servicio de autenticación." });
    }
    clearTimeout(timeout);

    const data = await response.json();
    if (!response.ok || !data.users || data.users.length === 0) {
      return res.status(401).json({ error: "Token inválido o expirado." });
    }

    const email = (data.users[0].email || "").toLowerCase();
    if (!adminEmails.includes(email)) {
      return res.status(403).json({ error: "No autorizado." });
    }

    req.adminEmail = email;
    next();
  } catch (error) {
    console.error("❌ adminAuth:", error.message);
    res.status(500).json({ error: "Error validando sesión." });
  }
};
