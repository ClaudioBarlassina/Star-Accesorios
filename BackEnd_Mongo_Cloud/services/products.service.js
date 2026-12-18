import Product from "../models/product.model.js";

const normalizarVariantes = (variantes) => {
  if (!Array.isArray(variantes)) return undefined;
  return variantes
    .filter((v) => v && (v.nombre || v.color))
    .map((v) => ({
      nombre: String(v.nombre || v.color || "").trim(),
      color: v.color ? String(v.color).trim() : undefined,
      imageUrl: v.imageUrl || v.imagen || "",
      stock: Math.max(0, Number(v.stock) || 0),
    }))
    .filter((v) => v.nombre);
};

export const getAllProducts = async (query) => {
  const filter = {};

  if (query.category) {
    filter.categoria = query.category;
  }

  if (query.subcategory) {
    filter.subcategoria = query.subcategory;
  }

  if (query.search) {
    filter.nombre = { $regex: query.search, $options: "i" };
  }

  if (query.sinStock === "true" || query.sinStock === "1") {
    filter.stock = { $lte: 0 };
  }

  if (query.minPrice || query.maxPrice) {
    filter.precio = {};
    if (query.minPrice) filter.precio.$gte = Number(query.minPrice);
    if (query.maxPrice) filter.precio.$lte = Number(query.maxPrice);
  }

  // por defecto sin paginación dura para el catálogo público (limit alto si no se pide)
  const page = Number(query.page) || 1;
  const limit = Number(query.limit) || 100000;
  const skip = (page - 1) * limit;

  const products = await Product.find(filter)
    .sort({ createdAt: -1, _id: -1 })
    .skip(skip)
    .limit(limit);

  const total = await Product.countDocuments(filter);

  return {
    total,
    page,
    pages: Math.ceil(total / limit) || 1,
    products,
  };
};

export const getProductById = async (id) => {
  const product = await Product.findById(id);
  if (!product) throw new Error("Producto no encontrado");
  return product;
};

// si el producto tiene variantes, el stock general pasa a ser la suma de sus stocks
const syncStock = (data) => {
  const variantes = normalizarVariantes(data.variantes);
  const hasVariantes = Array.isArray(variantes);
  const tieneVariantes = hasVariantes && variantes.length > 0;
  if (tieneVariantes) {
    const suma = variantes.reduce((acc, v) => acc + (Number(v.stock) || 0), 0);
    return { ...data, variantes, stock: suma };
  }
  if (hasVariantes) {
    // variantes enviadas pero vacías: usar stock manual
    return { ...data, variantes: [], stock: Math.max(0, Number(data.stock) || 0) };
  }
  if (data.stock !== undefined) {
    return { ...data, stock: Math.max(0, Number(data.stock) || 0) };
  }
  return data;
};

export const createProduct = async (data) => {
  const payload = syncStock({ ...data, stock: data.stock ?? 0 });
  return await Product.create(payload);
};

export const updateProduct = async (id, data) => {
  const product = await Product.findByIdAndUpdate(id, syncStock(data), {
    new: true,
    runValidators: true,
  });
  if (!product) throw new Error("Producto no encontrado");
  return product;
};

export const updateStock = async (id, { stock, variantes }) => {
  const product = await Product.findById(id);
  if (!product) throw new Error("Producto no encontrado");

  if (Array.isArray(variantes)) {
    // actualizar stock por variante por nombre
    const actuales = Array.isArray(product.variantes) ? product.variantes : [];
    const map = new Map();
    for (const v of variantes) {
      const nombre = String(v.nombre || v.color || "").trim();
      if (nombre) map.set(nombre, Math.max(0, Number(v.stock) || 0));
    }
    const nuevas = actuales.map((v) => {
      const nombre = String(v.nombre || v.color || "").trim();
      if (map.has(nombre)) return { ...v.toObject?.() ?? v, stock: map.get(nombre) };
      return v;
    });
    // si no existían variantes pero se envían, crearlas simples
    const finalVariantes = nuevas.length > 0 ? nuevas : normalizarVariantes(variantes) || [];
    const total = finalVariantes.reduce((acc, v) => acc + (Number(v.stock) || 0), 0);
    product.variantes = finalVariantes;
    product.stock = finalVariantes.length > 0 ? total : Math.max(0, Number(stock) || 0);
  } else {
    // sin variantes: setear stock general
    if (Array.isArray(product.variantes) && product.variantes.length > 0) {
      throw new Error("Este producto tiene variantes: actualizá el stock por variante");
    }
    product.stock = Math.max(0, Number(stock) || 0);
  }

  await product.save();
  return product;
};

export const deleteProduct = async (id) => {
  const product = await Product.findByIdAndDelete(id);
  if (!product) throw new Error("Producto no encontrado");
  return product;
};

export const bulkCreateProducts = async (productos) => {
  return await Product.insertMany(productos.map((p) => syncStock({ ...p, stock: p.stock ?? 0 })), { ordered: false });
};
