import "dotenv/config";
import mongoose from "mongoose";

const varianteSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: true,
      trim: true,
    },
    // compat: algunos documentos usan "color"
    color: {
      type: String,
      trim: true,
    },
    imageUrl: String,
    stock: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    nombre: { type: String, trim: true },
    precio: { type: Number, default: 0, min: 0 },
    descripcion: { type: String, default: "" },
    categoria: { type: String, default: "" },
    subcategoria: { type: String, default: "" },
    // stock total disponible. Si hay variantes, se mantiene como suma de variantes.
    stock: { type: Number, default: 0, min: 0 },
    images: [
      {
        url: { type: String, required: true },
        cloudinary_id: { type: String, default: "" },
      },
    ],
    variantes: [varianteSchema],
  },
  { timestamps: true }
);

export default mongoose.model(
  process.env.COLLECTION,
  productSchema,
  process.env.COLLECTION
);
