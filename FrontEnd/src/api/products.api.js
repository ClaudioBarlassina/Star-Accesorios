import { createClient } from "./client";

const api = createClient("/api/products");

export const getProducts = (filters = {}) => api.get("/", { params: filters });
export const getProductById = (id) => api.get(`/${id}`);
export const createProduct = (formData) => api.post("/", formData);
export const updateProduct = (id, formData) => api.put(`/${id}`, formData);
export const deleteProduct = (id) => api.delete(`/${id}`);
export const bulkCreateProducts = (formData) => api.post("/bulk", formData, { timeout: 120000 });
export const patchProductStock = (id, payload) => api.patch(`/${id}/stock`, payload);
