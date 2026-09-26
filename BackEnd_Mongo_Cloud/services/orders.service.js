import Pedido from "../models/pedido.model.js";
import Product from "../models/product.model.js";
import { enviarPedidoEmails } from "../ServicioEmail/email/pedidoEmail.services.js";

export const crearPedidoService = async (data) => {
  const { productos } = data;
  console.log("📦 Productos recibidos en service:", productos);

  // calcular total en backend (bien ✔)
  const total = productos.reduce(
    (acc, item) => acc + item.precio * item.cantidad,
    0
  );

  const esPresencial = data.origen === "presencial";

  // limpiar productos (recomendado)
  const productosLimpios = productos.map((p) => ({
    _id: p._id,
    nombre: p.nombre,
    variante: p.variante || "",
    precio: p.precio,
    cantidad: p.cantidad,
    categoria:p.categoria,
    subcategoria:p.subcategoria,
    images: p.images?.[0]?.url || "",
    descripcion: p.descripcion,
  }));

  // agrupar cantidades por producto + variante (una variante tiene su propio stock)
  const cantidadesPorLinea = new Map();
  for (const item of productosLimpios) {
    const key = `${String(item._id)}__${item.variante || ""}`;
    const previa = cantidadesPorLinea.get(key) || 0;
    cantidadesPorLinea.set(key, previa + Number(item.cantidad || 0));
  }

  // Descontar y guardar el pedido es una sola operacion con proteccion.
  // Antes se validaba y en una segunda vuelta se descontaba: entre una y
  // otra, otra venta podia consumir el mismo stock y el primero terminaba
  // descontando de mas. Ahora cada descuento lleva su guarda $gte en el
  // mismo update, y si algo falla se devuelve todo lo ya descontado.
  const descontados = [];

  const errorStock = (mensaje) => {
    const error = new Error(mensaje);
    error.code = "STOCK_INSUFICIENTE";
    return error;
  };

  const revertir = async () => {
    for (const d of descontados) {
      if (d.variante) {
        await Product.updateOne(
          { _id: d.productoId, "variantes.nombre": d.variante },
          { $inc: { "variantes.$.stock": d.cantidad, stock: d.cantidad } }
        );
      } else {
        await Product.updateOne(
          { _id: d.productoId },
          { $inc: { stock: d.cantidad } }
        );
      }
    }
    if (descontados.length > 0) {
      console.log(`↩️ Stock restituido en ${descontados.length} linea(s)`);
    }
  };

  try {
    for (const [key, cantidadTotal] of cantidadesPorLinea) {
      if (cantidadTotal <= 0) continue;

      const [productoId, variante] = key.split("__");
      const producto = await Product.findById(productoId);

      if (!producto) {
        const error = new Error(`Producto "${productoId}" no encontrado`);
        error.code = "PRODUCTO_NO_ENCONTRADO";
        throw error;
      }

      const tieneVariantes =
        Array.isArray(producto.variantes) && producto.variantes.length > 0;
      const varianteObj = tieneVariantes
        ? producto.variantes.find((v) => v.nombre === variante)
        : null;

      // un producto con variantes tiene que llegar con el talle elegido
      if (tieneVariantes && !varianteObj) {
        const error = new Error(
          `Falta elegir el talle de "${producto.nombre}". Volve a agregarlo al carrito.`
        );
        error.code = "VARIANTE_REQUERIDA";
        throw error;
      }

      const nombre = varianteObj
        ? `${producto.nombre} (${variante})`
        : producto.nombre;

      let res;
      if (varianteObj) {
        // la guarda $gte y el $inc viajan en el mismo update: si no hay stock,
        // no coincide con el filtro y no se toca nada
        res = await Product.updateOne(
          {
            _id: productoId,
            "variantes.nombre": variante,
            "variantes.$.stock": { $gte: cantidadTotal },
          },
          // un solo update descuenta la variante y su total (stock === suma de variantes)
          { $inc: { "variantes.$.stock": -cantidadTotal, stock: -cantidadTotal } }
        );
      } else {
        res = await Product.updateOne(
          { _id: productoId, stock: { $gte: cantidadTotal } },
          { $inc: { stock: -cantidadTotal } }
        );
      }

      const affected = res.matchedCount ?? res.n;
      if (affected !== 1) {
        // solo en el camino de error se relee, para decir cuanto queda
        const actual = await Product.findById(productoId).lean();
        const disponible = varianteObj
          ? (actual?.variantes || []).find((v) => v.nombre === variante)?.stock
          : actual?.stock;
        throw errorStock(
          `Stock insuficiente para "${nombre}" (disponible: ${disponible ?? 0}, pedido: ${cantidadTotal})`
        );
      }

      descontados.push({
        productoId,
        variante: varianteObj ? variante : null,
        cantidad: cantidadTotal,
      });
    }

    const nuevoPedido = new Pedido({
      userId: data.userId || null,
      ...data,                 // 👈 trae cliente, entrega, pago, etc.
      productos: productosLimpios, // 👈 evitás guardar basura
      total,                  // 👈 recalculado
      estado: esPresencial ? "entregado" : "pendiente",
      origen: esPresencial ? "presencial" : (data.origen || "online"),
      fecha: new Date(),
    });

    const pedidoGuardado = await nuevoPedido.save();
    console.log("✅ Pedido guardado");

    // emails fuera del camino de stock: si fallan, la venta ya quedo guardada
    if (!esPresencial) {
      try {
        await enviarPedidoEmails(pedidoGuardado);
        console.log("📩 Emails enviados");
      } catch (emailError) {
        console.error("⚠️ Error enviando emails (la venta ya se guardó):", emailError.message);
      }
    } else {
      console.log("🛒 Venta presencial — emails omitidos");
    }

    return pedidoGuardado;
  } catch (error) {
    // no queda stock descontado a medias: se devuelve todo lo ya tocado
    await revertir();
    throw error;
  }
};



export const getPedidosService = async () => {
  return await Pedido.find().sort({ fecha: -1 });
};

export const getPedidoByIdService = async (id) => {
  return await Pedido.findById(id);
};

export const updatePedidoEstadoService = async (id, estado) => {
  const pedido = await Pedido.findByIdAndUpdate(
    id,
    { estado },
    { new: true, runValidators: true }
  );

  if (!pedido) {
    throw new Error("Pedido no encontrado");
  }

  return pedido;
};

export const getMisPedidosService = async (userId) => {
  return await Pedido.find({ userId }).sort({ fecha: -1 });
};