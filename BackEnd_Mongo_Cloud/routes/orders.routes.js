import { Router } from "express";
import {
  crearPedido,
  getPedidos,
  getPedidoById,
  confirmarPedido,
  cancelarPedido,
  expirarPedidos,
  updatePedidoEstado,
  getMisPedidos,
} from "../controllers/orders.controller.js";
import { adminAuth } from "../middlewares/adminAuth.js";
import { auth, requireAuth } from "../middlewares/auth.js";

const router = Router();

// Cliente: crea pedido + reserva stock (puede ser anónimo, por eso auth opcional)
router.post("/", auth, crearPedido);
router.get("/mis-pedidos", requireAuth, getMisPedidos);

// Admin
router.get("/", adminAuth, getPedidos);
router.post("/expire", adminAuth, expirarPedidos);
router.get("/:id", adminAuth, getPedidoById);
router.patch("/:id/confirm", adminAuth, confirmarPedido);
router.patch("/:id/cancel", adminAuth, cancelarPedido);
// compat
router.patch("/:id", adminAuth, updatePedidoEstado);

export default router;
