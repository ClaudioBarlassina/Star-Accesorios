import {
  crearPedidoService,
  getPedidosService,
  getPedidoByIdService,
  confirmarPedidoService,
  cancelarPedidoService,
  expirarPedidosVencidos,
  getMisPedidosService,
} from "../services/orders.service.js";

const mapPedidoError = (error) => {
  const status = error.status || (error.code === "STOCK_INSUFICIENTE" ? 400 : 500);
  return { status, body: { error: error.message, code: error.code, ...((error.disponible !== undefined) ? { disponible: error.disponible } : {}) } };
};

export const crearPedido = async (req, res) => {
  try {
    const result = await crearPedidoService({ ...req.body, userId: req.userId || null });
    res.status(201).json(result);
  } catch (error) {
    console.error("❌ Error al crear pedido:", error.message);
    const { status, body } = mapPedidoError(error);
    res.status(status).json(body);
  }
};

export const getPedidos = async (req, res) => {
  try {
    const { estado } = req.query;
    const pedidos = await getPedidosService({ estado });
    res.json(pedidos);
  } catch (error) {
    console.error("❌ Error al obtener pedidos:", error.message);
    res.status(500).json({ error: "Error al cargar los pedidos." });
  }
};

export const getPedidoById = async (req, res) => {
  try {
    const pedido = await getPedidoByIdService(req.params.id);
    if (!pedido) {
      return res.status(404).json({ error: "Pedido no encontrado" });
    }
    res.json(pedido);
  } catch (error) {
    console.error("❌ Error al obtener pedido:", error.message);
    res.status(500).json({ error: "Error al cargar el pedido." });
  }
};

export const confirmarPedido = async (req, res) => {
  try {
    const pedido = await confirmarPedidoService(req.params.id);
    res.json(pedido);
  } catch (error) {
    console.error("❌ Error confirmando pedido:", error.message);
    const { status, body } = mapPedidoError(error);
    res.status(status === 500 ? 400 : status).json(body);
  }
};

export const cancelarPedido = async (req, res) => {
  try {
    const pedido = await cancelarPedidoService(req.params.id);
    res.json(pedido);
  } catch (error) {
    console.error("❌ Error cancelando pedido:", error.message);
    const { status, body } = mapPedidoError(error);
    res.status(status === 500 ? 400 : status).json(body);
  }
};

export const expirarPedidos = async (_req, res) => {
  try {
    const result = await expirarPedidosVencidos();
    res.json({ ok: true, ...result });
  } catch (error) {
    console.error("❌ Error expirando pedidos:", error.message);
    res.status(500).json({ error: "Error al expirar pedidos." });
  }
};

// Compat: endpoint viejo de cambio de estado
export const updatePedidoEstado = async (req, res) => {
  try {
    const { estado } = req.body;
    if (estado === "confirmado") return confirmarPedido(req, res);
    if (estado === "cancelado") return cancelarPedido(req, res);
    return res.status(400).json({ error: "Usa /confirm o /cancel para pedidos con reserva de stock." });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

export const getMisPedidos = async (req, res) => {
  try {
    const pedidos = await getMisPedidosService(req.userId);
    res.json(pedidos);
  } catch (error) {
    console.error("❌ Error al obtener mis pedidos:", error.message);
    res.status(500).json({ error: "Error al cargar tus pedidos." });
  }
};
