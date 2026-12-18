import { Router } from "express";
import { adminAuth } from "../middlewares/adminAuth.js";
import { signAdminToken } from "../middlewares/adminPanelAuth.js";
import { expirarPedidosVencidos } from "../services/orders.service.js";

const router = Router();

router.post("/login", (req, res) => {
  const password = String(req.body?.password || "");
  const expected = process.env.ADMIN_PANEL_PASSWORD || "";
  if (!expected) {
    return res.status(500).json({ error: "ADMIN_PANEL_PASSWORD no configurada en el servidor." });
  }
  if (!password || password !== expected) {
    return res.status(401).json({ error: "Contraseña incorrecta." });
  }
  const token = signAdminToken();
  res.json({ ok: true, token });
});

router.get("/session", adminAuth, async (_req, res) => {
  // También aprovechamos para expirar reservas vencidas (mecanismo simple y efectivo)
  try { await expirarPedidosVencidos(); } catch {}
  res.json({ ok: true });
});

export default router;
