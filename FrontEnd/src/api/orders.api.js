import { createClient } from "./client";

const api = createClient("/api/pedidos");

// crear pedido (reserva stock + devuelve mensaje WhatsApp)
export const crearPedido = (pedido) => api.post("/", pedido);

// admin
export const getPedidos = (params = {}) => api.get("/", { params });
export const getPedidoById = (id) => api.get(`/${id}`);
export const confirmarPedido = (id) => api.patch(`/${id}/confirm`);
export const cancelarPedido = (id) => api.patch(`/${id}/cancel`);
export const expirarPedidos = () => api.post("/expire");

// usuario (legacy)
export const getMisPedidos = () => api.get("/mis-pedidos");

// compat
export const updatePedidoEstado = (id, estado) => {
  if (estado === "confirmado") return confirmarPedido(id);
  if (estado === "cancelado") return cancelarPedido(id);
  return api.patch(`/${id}`, { estado });
};
