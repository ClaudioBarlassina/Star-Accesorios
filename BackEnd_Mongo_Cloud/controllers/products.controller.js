import * as service from "../services/products.service.js";
import { uploadImage, deleteImage, buildWebUrl } from "../services/cloudinary.service.js";

const parseMaybeJson = (value) => {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value !== "string") return value;
  try { return JSON.parse(value); } catch { return value; }
};

const resolverVariantes = (raw, uploadedImages = []) => {
  const list = parseMaybeJson(raw);
  if (!Array.isArray(list)) return [];

  return list
    .filter((v) => v && (v.nombre || v.color))
    .map((v) => {
      const variante = {
        nombre: String(v.nombre || v.color).trim(),
        stock: Number.isFinite(Number(v.stock)) ? Math.max(0, Number(v.stock)) : 0,
      };
      if (typeof v.imageUrl === "string" && v.imageUrl) {
        variante.imageUrl = v.imageUrl;
      } else if (Number.isInteger(v.fileIndex) && uploadedImages[v.fileIndex]?.url) {
        variante.imageUrl = uploadedImages[v.fileIndex].url;
      }
      return variante;
    })
    .filter((v) => v.nombre);
};

export const getProducts = async (req, res) => {
  try {
    const products = await service.getAllProducts(req.query);
    if (!req.headers.authorization) {
      res.set("Cache-Control", "public, max-age=60, stale-while-revalidate=86400");
    }
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getProduct = async (req, res) => {
  try {
    const product = await service.getProductById(req.params.id);
    res.json(product);
  } catch (error) {
    res.status(404).json({ error: "Producto no encontrado" });
  }
};

export const addProduct = async (req, res) => {
  try {
    let images = [];
    if (req.files && req.files.length > 0) {
      const uploads = await Promise.all(req.files.map((file) => uploadImage(file.buffer)));
      images = uploads.map((result) => ({
        url: buildWebUrl(result.secure_url),
        cloudinary_id: result.public_id,
      }));
    }

    const newProduct = await service.createProduct({
      ...req.body,
      images,
      variantes: resolverVariantes(req.body.variantes, images),
    });

    res.status(201).json(newProduct);
  } catch (error) {
    console.error("❌ Error creando producto:", error.message);
    res.status(500).json({ error: error.message });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const product = await service.getProductById(req.params.id);

    const rawKeep = req.body.keepImageIds;
    const keepIds = rawKeep
      ? (Array.isArray(rawKeep) ? rawKeep : [rawKeep]).filter(Boolean)
      : [];

    const toRemove = (product.images || []).filter(
      (img) => img.cloudinary_id && !keepIds.includes(img.cloudinary_id)
    );

    const borrados = await Promise.allSettled(
      toRemove.map((img) => deleteImage(img.cloudinary_id))
    );
    const fallidos = borrados.filter((r) => r.status === "rejected");
    if (fallidos.length > 0) {
      console.warn(`No se pudieron borrar ${fallidos.length} imágenes de Cloudinary`);
    }

    let newImages = [];
    if (req.files && req.files.length > 0) {
      const uploads = await Promise.all(req.files.map((file) => uploadImage(file.buffer)));
      newImages = uploads.map((result) => ({
        url: buildWebUrl(result.secure_url),
        cloudinary_id: result.public_id,
      }));
    }

    const images = [
      ...(product.images || []).filter((img) => keepIds.includes(img.cloudinary_id)),
      ...newImages,
    ];

    const { keepImageIds, ...rest } = req.body;
    const datosUpdate = { ...rest, images };

    if (req.body.variantes !== undefined) {
      datosUpdate.variantes = resolverVariantes(req.body.variantes, newImages);
    }

    const updatedProduct = await service.updateProduct(req.params.id, datosUpdate);
    res.json(updatedProduct);
  } catch (error) {
    console.error("❌ Error actualizando producto:", error.message);
    if (error?.name === "ValidationError") return res.status(400).json({ error: error.message });
    if (error?.name === "CastError") return res.status(400).json({ error: `ID de producto inválido: ${error.value}` });
    if (error?.message === "Producto no encontrado") return res.status(404).json({ error: error.message });
    return res.status(500).json({ error: error.message });
  }
};

export const patchStock = async (req, res) => {
  try {
    const { stock, variantes } = req.body;
    const updated = await service.updateStock(req.params.id, { stock, variantes });
    res.json(updated);
  } catch (error) {
    console.error("❌ Error actualizando stock:", error.message);
    const status = error.message === "Producto no encontrado" ? 404 : 400;
    res.status(status).json({ error: error.message });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    let product;
    try {
      product = await service.getProductById(req.params.id);
    } catch {
      return res.status(404).json({ error: "Producto no encontrado" });
    }

    if (product.images && product.images.length > 0) {
      try {
        await Promise.all(product.images.map((img) => img.cloudinary_id && deleteImage(img.cloudinary_id)));
      } catch (cloudErr) {
        console.error("⚠️ Error borrando imágenes de Cloudinary:", cloudErr.message);
      }
    }

    await service.deleteProduct(req.params.id);
    res.json({ message: "Producto eliminado" });
  } catch (error) {
    console.error("❌ Error eliminando producto:", error.message);
    res.status(500).json({ error: "Error al eliminar el producto." });
  }
};

export const bulkCreateProducts = async (req, res) => {
  try {
    const productos = JSON.parse(req.body.productos || "[]");
    const imagesMap = JSON.parse(req.body.imagesMap || "{}");
    const files = req.files || [];

    if (!productos.length) {
      return res.status(400).json({ error: "No se enviaron productos" });
    }

    let uploads = [];
    if (files.length > 0) {
      for (let i = 0; i < files.length; i += 5) {
        const batch = files.slice(i, i + 5);
        const results = await Promise.all(batch.map((file) => uploadImage(file.buffer)));
        uploads.push(...results);
      }
    }

    const productosConImagenes = productos.map((prod, i) => {
      const indices = imagesMap[i] || [];
      const images = indices
        .filter((idx) => uploads[idx])
        .map((idx) => ({
          url: buildWebUrl(uploads[idx].secure_url),
          cloudinary_id: uploads[idx].public_id,
        }));
      return { ...prod, images, stock: prod.stock ?? 0 };
    });

    let created = [];
    let failed = 0;
    try {
      created = await service.bulkCreateProducts(productosConImagenes);
    } catch (err) {
      created = err.insertedDocs || [];
      failed = (err.writeErrors || []).length;
      console.error(`⚠️ Bulk: ${created.length} creados, ${failed} fallidos`);
    }

    res.status(201).json({
      message: `${created.length} producto(s) creado(s)${failed > 0 ? `, ${failed} fallido(s)` : ""}`,
      created: created.length,
      failed,
      products: created,
    });
  } catch (error) {
    console.error("❌ Error en bulk create:", error.message);
    res.status(500).json({ error: "Error al crear productos en lote." });
  }
};
