import axios from "axios";
import { auth } from "../components/layoudShopLogM/firebase/firebase";

const DEFAULT_API_URL = "https://star-accesorios.onrender.com";
const DEFAULT_LOCAL_API_URL = "http://localhost:3002";

const normalizeBase = (url) =>
  url.replace(/\/+$/, "").replace(/\/api$/, "");

export const createClient = (path) => {
  const usarLocal = import.meta.env.DEV && import.meta.env.VITE_USE_LOCAL_API === "true";
  const raw = usarLocal
    ? (import.meta.env.VITE_LOCAL_API_URL || DEFAULT_LOCAL_API_URL)
    : (import.meta.env.VITE_API_URL || DEFAULT_API_URL);
  const instance = axios.create({
    baseURL: `${normalizeBase(raw)}${path}`,
  });

  instance.interceptors.request.use(async (config) => {
    const adminToken = localStorage.getItem("admin_panel_token");
    const isAdminApi =
      path.startsWith("/api/admin") ||
      path.startsWith("/api/pedidos") ||
      (path.startsWith("/api/carousel") && ["post", "delete"].includes((config.method || "").toLowerCase())) ||
      (path.startsWith("/api/products") && ["post", "put", "patch", "delete"].includes((config.method || "").toLowerCase()));

    // Priorizar sesión Firebase (admin Google). Fallback: token por contraseña.
    const user = auth.currentUser;
    if (user && isAdminApi) {
      const token = await user.getIdToken();
      config.headers.Authorization = `Bearer ${token}`;
      return config;
    }

    if (adminToken && isAdminApi) {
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
