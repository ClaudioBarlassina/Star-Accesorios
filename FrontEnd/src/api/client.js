import axios from "axios";
import { auth } from "../components/layoudShopLogM/firebase/firebase";

const DEFAULT_API_URL = "https://star-accesorios.onrender.com";

const normalizeBase = (url) =>
  url.replace(/\/+$/, "").replace(/\/api$/, "");

export const createClient = (path) => {
  const raw = import.meta.env.VITE_API_URL || DEFAULT_API_URL;
  const instance = axios.create({
    baseURL: `${normalizeBase(raw)}${path}`,
  });

  instance.interceptors.request.use(async (config) => {
    const adminToken = localStorage.getItem("admin_panel_token");
    const url = String(config?.url || "");
    const isAdminApi = path.startsWith("/api/admin") || path.startsWith("/api/pedidos") || (path.startsWith("/api/products") && ["post","put","patch","delete"].includes((config.method||"").toLowerCase()));

    // Para panel admin por contraseña, priorizar token del panel.
    if (adminToken && isAdminApi) {
      config.headers.Authorization = `Bearer ${adminToken}`;
      return config;
    }

    const user = auth.currentUser;
    if (user) {
      const token = await user.getIdToken();
      config.headers.Authorization = `Bearer ${token}`;
    } else if (adminToken) {
      config.headers.Authorization = `Bearer ${adminToken}`;
    }
    return config;
  });

  instance.interceptors.response.use(
    (response) => response,
    (error) => {
      const status = error.response?.status;
      const url = error.config?.url || "";
      const method = error.config?.method?.toUpperCase() || "";
      const data = error.response?.data;
      if (status === 401) console.warn(`[API 401] ${method} ${url}`, data?.error || "");
      else if (status === 403) console.warn(`[API 403] ${method} ${url}`, data?.error || "");
      else if (status === 500) console.error(`[API 500] ${method} ${url}`, data?.error || data || "Sin detalle");
      return Promise.reject(error);
    }
  );

  return instance;
};
