import Pedido from "../models/pedido.model.js";
import Product from "../models/product.model.js";

const RESERVA_MINUTOS = Number(process.env.ORDER_RESERVATION_MINUTES || 120);

const normalizarNombreVariante = (v) => (v || "").trim();
const keyLinea = (productId, variante) => `${String(productId)}__${normalizarNombreVariante(variante)}`;

const generarCodigo = async () => {
  for (let i = 0; i < 8; i++) {
    const n = Math.floor(100 + Math.random() * 9000);
    const codigo = `#PED-${n}`;
    const existe = await Pedido.exists({ codigo });
    if (!existe) return codigo;
  }
  return `#PED-${Date.now().toString().slice(-6)}`;
};

const construirMensajeWhatsApp = (pedido) => {
  const lineas = [];
  const nombre = String(pedido.cliente?.nombre || "").trim();
  lineas.push(nombre
    ? `Hola! Soy ${nombre}. Quiero confirmar mi pedido ${pedido.codigo}`
    : `Hola! Quiero confirmar mi pedido ${pedido.codigo}`);
  lineas.push("");
  lineas.push("Detalle:");
  for (const item of pedido.productos) {
    const variante = item.variante ? ` (${item.variante})` : "";
    lineas.push(`- ${item.cantidad} x ${item.nombre}${variante} - $${item.precio}`);
  }
  lineas.push("");
  lineas.push(`Total: $${pedido.total}`);
  if (pedido.cliente?.nombre || pedido.cliente?.apellido) {
    lineas.push(`Cliente: ${[pedido.cliente?.nombre, pedido.cliente?.apellido].filter(Boolean).join(" ")}`.trim());
  }
  const entregaDetalle = [pedido.entrega, pedido.cliente?.localidad].filter(Boolean).join(" · ");
  if (entregaDetalle) lineas.push(`Entrega: ${entregaDetalle}`);
  if (pedido.pago) lineas.push(`Pago: ${pedido.pago}`);
  lineas.push("");
  lineas.push("Quedo atento/a a la confirmacion. Gracias!");
  return lineas.join("\n");
};

const errorNegocio = (message, code, extra = {}) => {
  const err = new Error(message);
  err.code = code;
  err.status = 400;
  Object.assign(err, extra);
  return err;
};

const obtenerProducto = async (id) => {
  const producto = await Product.findById(id);
  if (!producto) throw errorNegocio(`Producto no encontrado (${id})`, "PRODUCTO_NO_ENCONTRADO");
  return producto;
};

const varianteDeProducto = (producto, varianteNombre) => {
  const nombre = normalizarNombreVariante(varianteNombre);
  const variantes = Array.isArray(producto.variantes) ? producto.variantes : [];
  if (variantes.length === 0) {
    if (nombre) throw errorNegocio(`El producto "${producto.nombre}" no tiene variantes`, "VARIANTE_INVALIDA");
    return null;
  }
  if (!nombre) {
    throw errorNegocio(`Debes seleccionar una variante para "${producto.nombre}"`, "VARIANTE_REQUERIDA");
  }
  const v = variantes.find((x) => normalizarNombreVariante(x.nombre || x.color) === nombre);
  if (!v) throw errorNegocio(`Variante "${nombre}" no disponible para "${producto.nombre}"`, "VARIANTE_INVALIDA");
  return v;
};

const stockDisponibleDe = (producto, varianteObj) => {
  if (varianteObj) return Math.max(0, Number(varianteObj.stock) || 0);
  return Math.max(0, Number(producto.stock) || 0);
};

const descontarStock = async ({ productId, variante, cantidad }) => {
  const nombreVariante = normalizarNombreVariante(variante);
  if (nombreVariante) {
    const res = await Product.updateOne(
      { _id: productId, "variantes.nombre": nombreVariante, "variantes.stock": { $gte: cantidad } },
      { $inc: { "variantes.$.stock": -cantidad, stock: -cantidad } }
    );
    if ((res.matchedCount ?? res.n) !== 1) {
      const res2 = await Product.updateOne(
        { _id: productId, "variantes.color": nombreVariante, "variantes.stock": { $gte: cantidad } },
        { $inc: { "variantes.$.stock": -cantidad, stock: -cantidad } }
      );
      return (res2.matchedCount ?? res2.n) === 1;
    }
    return true;
  }
  const res = await Product.updateOne(
    { _id: productId, stock: { $gte: cantidad } },
    { $inc: { stock: -cantidad } }
  );
  return (res.matchedCount ?? res.n) === 1;
};

const devolverStock = async ({ productId, variante, cantidad }) => {
  const nombreVariante = normalizarNombreVariante(variante);
  if (nombreVariante) {
    const res = await Product.updateOne(
      { _id: productId, "variantes.nombre": nombreVariante },
      { $inc: { "variantes.$.stock": cantidad, stock: cantidad } }
    );
    if ((res.matchedCount ?? res.n) === 1) return true;
    const res2 = await Product.updateOne(
      { _id: productId, "variantes.color": nombreVariante },
      { $inc: { "variantes.$.stock": cantidad, stock: cantidad } }
    );
    return (res2.matchedCount ?? res2.n) === 1;
  }
  const res = await Product.updateOne({ _id: productId }, { $inc: { stock: cantidad } });
  return (res.matchedCount ?? res.n) === 1;
};

export const expirarPedidosVencidos = async () => {
  const ahora = new Date();
  const vencidos = await Pedido.find({
    estado: "pendiente",
    stockDevuelto: false,
    expiresAt: { $ne: null, $lte: ahora },
  }).limit(50);

  let expirados = 0;
  for (const pedido of vencidos) {
    const res = await expirarPedidoPorId(pedido._id);
    if (res?.expired) expirados++;
  }
  return { expirados, revisados: vencidos.length };
};

export const expirarPedidoPorId = async (id) => {
  const ahora = new Date();
  const pedido = await Pedido.findOneAndUpdate(
    { _id: id, estado: "pendiente", stockDevuelto: false, expiresAt: { $ne: null, $lte: ahora } },
    { $set: { estado: "expirado", stockDevuelto: true, cancelledAt: ahora } },
    { new: true }
  );
  if (!pedido) return { expired: false };

  for (const item of pedido.productos) {
    try {
      await devolverStock({ productId: item.productId, variante: item.variante, cantidad: item.cantidad });
    } catch (e) {
      console.error(`No se pudo devolver stock de pedido ${pedido.codigo}:`, e.message);
    }
  }
  return { expired: true, pedido };
};

export const crearPedidoService = async (data) => {
  await expirarPedidosVencidos();

  const items = Array.isArray(data?.productos) ? data.productos : [];
  if (items.length === 0) throw errorNegocio("El pedido no tiene productos", "PEDIDO_VACIO");

  const grouped = new Map();
  for (const raw of items) {
    const productId = String(raw._id || raw.productId || "");
    const cantidad = Number(raw.cantidad);
    const variante = normalizarNombreVariante(raw.variante);
    if (!productId) throw errorNegocio("Producto invalido en el pedido", "PRODUCTO_INVALIDO");
    if (!Number.isFinite(cantidad) || cantidad <= 0) {
      throw errorNegocio("Cantidad invalida en el pedido", "CANTIDAD_INVALIDA");
    }
    const key = keyLinea(productId, variante);
    const prev = grouped.get(key) || { productId, variante, cantidad: 0, raw };
    prev.cantidad += cantidad;
    prev.raw = raw;
    grouped.set(key, prev);
  }

  const productosLimpios = [];
  let total = 0;
  const productosCache = new Map();

  for (const { productId, variante, cantidad, raw } of grouped.values()) {
    const producto = productosCache.get(productId) || await obtenerProducto(productId);
    productosCache.set(productId, producto);
    const varianteObj = varianteDeProducto(producto, variante);
    const disponible = stockDisponibleDe(producto, varianteObj);
    const nombre = varianteObj
      ? `${producto.nombre} (${normalizarNombreVariante(varianteObj.nombre || varianteObj.color || variante)})`
      : producto.nombre;

    if (disponible < cantidad) {
      throw errorNegocio(
        `Stock insuficiente para "${nombre}" (disponible: ${disponible}, pedido: ${cantidad})`,
        "STOCK_INSUFICIENTE",
        { productoId, variante, disponible }
      );
    }

    const precio = Number(producto.precio) || 0;
    total += precio * cantidad;
    const image = producto.images?.[0]?.url || varianteObj?.imageUrl || raw?.image || raw?.images?.[0]?.url || raw?.images || "";
    productosLimpios.push({
      productId,
      nombre: producto.nombre,
      variante: varianteObj ? normalizarNombreVariante(varianteObj.nombre || varianteObj.color || variante) : "",
      precio,
      cantidad,
      image: typeof image === "string" ? image : "",
    });
  }

  const descontados = [];
  try {
    for (const item of productosLimpios) {
      const ok = await descontarStock({
        productId: item.productId,
        variante: item.variante,
        cantidad: item.cantidad,
      });
      if (!ok) {
        const actual = await Product.findById(item.productId).lean();
        const varianteObj = actual ? varianteDeProductoLike(actual, item.variante) : null;
        const disponible = actual ? stockDisponibleDe(actual, varianteObj) : 0;
        const nombre = item.variante ? `${item.nombre} (${item.variante})` : item.nombre;
        throw errorNegocio(
          `Stock insuficiente para "${nombre}" (disponible: ${disponible}, pedido: ${item.cantidad})`,
          "STOCK_INSUFICIENTE",
          { productoId: item.productId, variante: item.variante, disponible }
        );
      }
      descontados.push(item);
    }

    const ahora = new Date();
    const esPresencial = data?.origen === "presencial";
    const codigo = await generarCodigo();
    const expiresAt = esPresencial ? null : new Date(ahora.getTime() + RESERVA_MINUTOS * 60 * 1000);

    const pedido = new Pedido({
      codigo,
      userId: data.userId || null,
      cliente: {
        nombre: data?.cliente?.nombre || "",
        apellido: data?.cliente?.apellido || "",
        email: data?.cliente?.email || "",
        telefono: data?.cliente?.telefono || "",
        direccion: data?.cliente?.direccion || "",
        localidad: data?.cliente?.localidad || "",
      },
      productos: productosLimpios,
      entrega: data?.entrega || "",
      pago: data?.pago || (esPresencial ? "efectivo" : "whatsapp"),
      total,
      estado: esPresencial ? "confirmado" : "pendiente",
      origen: data?.origen || "whatsapp",
      reservedAt: ahora,
      expiresAt,
      confirmedAt: esPresencial ? ahora : null,
      stockDevuelto: false,
      fecha: ahora,
    });

    pedido.whatsappMessage = esPresencial ? "" : construirMensajeWhatsApp(pedido);
    const guardado = await pedido.save();

    return {
      pedido: guardado,
      whatsappMessage: guardado.whatsappMessage,
      whatsappText: guardado.whatsappMessage,
      expiresAt: guardado.expiresAt,
      codigo: guardado.codigo,
    };
  } catch (error) {
    for (const item of descontados) {
      try {
        await devolverStock({ productId: item.productId, variante: item.variante, cantidad: item.cantidad });
      } catch (e) {
        console.error("Error revirtiendo stock tras fallo de pedido:", e.message);
      }
    }
    throw error;
  }
};

function varianteDeProductoLike(producto, varianteNombre) {
  const nombre = normalizarNombreVariante(varianteNombre);
  const variantes = Array.isArray(producto.variantes) ? producto.variantes : [];
  if (!nombre || variantes.length === 0) return null;
  return variantes.find((x) => normalizarNombreVariante(x.nombre || x.color) === nombre) || null;
}

export const getPedidosService = async ({ estado } = {}) => {
  await expirarPedidosVencidos();
  const filter = {};
  if (estado) filter.estado = estado;
  return await Pedido.find(filter).sort({ fecha: -1, createdAt: -1 });
};

export const getPedidoByIdService = async (id) => {
  await expirarPedidoPorId(id).catch(() => {});
  return await Pedido.findById(id);
};

// El stock ya se descontó al crear el pedido; "finalizar" solo cierra la reserva
// para que nunca quede apartado indefinidamente. estadoFinal permite que
// procesando/enviado/entregado también cuenten como venta confirmada.
const finalizarPedidoService = async (id, estadoFinal = "confirmado") => {
  const pedido = await Pedido.findById(id);
  if (!pedido) throw errorNegocio("Pedido no encontrado", "PEDIDO_NO_ENCONTRADO", { status: 404 });

  if (pedido.estado === "cancelado" || pedido.estado === "expirado") {
    throw errorNegocio(`No se puede confirmar un pedido ${pedido.estado}`, "ESTADO_INVALIDO");
  }

  if (pedido.estado === "pendiente" && pedido.expiresAt && pedido.expiresAt <= new Date()) {
    await expirarPedidoPorId(id);
    throw errorNegocio("La reserva del pedido expiro. El stock fue liberado.", "PEDIDO_EXPIRADO");
  }

  pedido.estado = estadoFinal;
  pedido.confirmedAt = pedido.confirmedAt || new Date();
  pedido.expiresAt = null;
  await pedido.save();
  return pedido;
};

export const confirmarPedidoService = (id) => finalizarPedidoService(id);

export const cancelarPedidoService = async (id) => {
  const pedido = await Pedido.findById(id);
  if (!pedido) throw errorNegocio("Pedido no encontrado", "PEDIDO_NO_ENCONTRADO", { status: 404 });
  if (pedido.estado === "cancelado" || pedido.estado === "expirado") return pedido;

  // Estos estados ya descontaron el stock de forma definitiva: cancelarlos
  // desde acá dejaría el producto descartado sin devolución.
  if (["confirmado", "entregado", "procesando", "enviado"].includes(pedido.estado)) {
    throw errorNegocio(`No se puede cancelar un pedido ${pedido.estado}: el stock ya fue descontado`, "ESTADO_INVALIDO");
  }

  if (pedido.estado === "pendiente") {
    const claimed = await Pedido.findOneAndUpdate(
      { _id: id, estado: "pendiente", stockDevuelto: false },
      { $set: { estado: "cancelado", stockDevuelto: true, cancelledAt: new Date(), expiresAt: null } },
      { new: true }
    );
    if (!claimed) return await Pedido.findById(id);

    for (const item of claimed.productos) {
      try {
        await devolverStock({ productId: item.productId, variante: item.variante, cantidad: item.cantidad });
      } catch (e) {
        console.error(`No se pudo devolver stock al cancelar ${claimed.codigo}:`, e.message);
      }
    }
    return claimed;
  }

  throw errorNegocio(`No se puede cancelar un pedido ${pedido.estado}`, "ESTADO_INVALIDO");
};

export const updatePedidoEstadoService = async (id, estado) => {
  const estadosFinales = ["confirmado", "procesando", "enviado", "entregado"];
  const estadosValidos = ["pendiente", ...estadosFinales, "cancelado", "expirado"];
  if (!estadosValidos.includes(estado)) {
    throw errorNegocio(`Estado invalido. Validos: ${estadosValidos.join(", ")}`, "ESTADO_INVALIDO");
  }
  if (estadosFinales.includes(estado)) return finalizarPedidoService(id, estado);
  if (estado === "cancelado") return cancelarPedidoService(id);
  throw errorNegocio("Usa /confirm, /cancel o /expire para gestionar la reserva de stock", "ESTADO_INVALIDO");
};

export const getMisPedidosService = async (userId) => {
  await expirarPedidosVencidos();
  return await Pedido.find({ userId }).sort({ fecha: -1 });
};
