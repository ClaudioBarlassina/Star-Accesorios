import { createClient } from "./client";

const api = createClient("/api/admin");

export const adminLogin = (password) => api.post("/login", { password });
export const adminSession = () => api.get("/session");
