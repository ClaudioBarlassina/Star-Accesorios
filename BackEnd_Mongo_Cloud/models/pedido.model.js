import mongoose from "mongoose";

const pedidoProductoSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true },
    nombre: { type: String, required: true },
    variante: { type: String, default: "" },
    precio: { type: Number, required: true, min: 0 },
    cantidad: { type: Number, required: true, min: 1 },
    image: { type: String, default: "" },
  },
  { _id: false }
);

const PedidoSchema = new mongoose.Schema(
  {
    codigo: { type: String, required: true, unique: true, index: true },
    // compat con pedidos viejos
    userId: { type: String, default: null },
    cliente: {
      nombre: { type: String, default: "" },
      apellido: { type: String, default: "" },
      email: { type: String, default: "" },
      telefono: { type: String, default: "" },
      direccion: { type: String, default: "" },
      localidad: { type: String, default: "" },
    },
    productos: [pedidoProductoSchema],
    entrega: { type: String, default: "" },
    pago: { type: String, default: "" },
    total: { type: Number, required: true, min: 0 },
    estado: {
      type: String,
      enum: ["pendiente", "procesando", "enviado", "entregado", "confirmado", "cancelado", "expirado"],
      default: "pendiente",
      index: true,
    },
    origen: { type: String, default: "whatsapp" },
    // Reserva temporal: mientras esté pendiente y no haya expirado, el stock queda reservado.
    expiresAt: { type: Date, default: null, index: true },
    reservedAt: { type: Date, default: null },
    confirmedAt: { type: Date, default: null },
    cancelledAt: { type: Date, default: null },
    stockDevuelto: { type: Boolean, default: false },
    whatsappMessage: { type: String, default: "" },
    fecha: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model("Pedido", PedidoSchema);
