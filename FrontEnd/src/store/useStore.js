import { create } from 'zustand'
import { signOut } from 'firebase/auth'
import { auth } from '../components/layoudShopLogM/firebase/firebase'
import { devtools, persist } from 'zustand/middleware'
import { crearPedido } from "../api/orders.api";

export const getCarritoId = (item) =>
  item?.carritoId || `${item?._id}__${item?.variante || ""}`;

export const stockEfectivo = (p) => {
  if (Array.isArray(p?.variantes) && p.variantes.length > 0) {
    return p.variantes.reduce((acc, v) => acc + (Number(v.stock) || 0), 0);
  }
  return p?.stock;
};

const useStore = create(
  devtools(
    persist(
      (set, get) => ({
        Carrito: [],
        pedidoDirecto: [],
        Pedidos: [],
        user: null,
        loadingPedido: false,
        errorPedido: null,
        ultimoPedido: null,
        productosVersion: 0,

        setUser: (user) => set({ user }),

        logout: async () => {
          await signOut(auth)
          set({ user: null, Carrito: [], pedidoDirecto: [] })
        },

        // "Pedir solo esto": arma una reserva de un solo producto sin tocar el carrito.
        pedirSoloEsto: (producto, variante = '', cantidad = 1) => {
          const variantes = Array.isArray(producto?.variantes) ? producto.variantes : []
          const vObj = variantes.find((v) => (v.nombre || v.color) === variante)
          const limite = variantes.length > 0
            ? (vObj ? Number(vObj.stock) || 0 : stockEfectivo(producto))
            : producto?.stock
          const cant = Math.max(1, Number(cantidad) || 1)
          if (limite !== undefined && limite !== null && cant > limite) return false
          const item = {
            ...producto,
            variante: variante || '',
            carritoId: getCarritoId({ ...producto, variante }),
            limiteStock: limite,
            cantidad: cant,
          }
          set({ pedidoDirecto: [item] })
          return true
        },

        limpiarPedidoDirecto: () => set({ pedidoDirecto: [] }),

        // Edición común para el carrito y para un "pedir solo esto".
        cambiarCantidadPedido: (carritoId, delta) =>
          set((state) => {
            const actualizar = (lista) => lista.map((item) => {
              if (getCarritoId(item) !== carritoId) return item
              const limite = item.limiteStock
              const max = limite === undefined || limite === null ? Infinity : Number(limite)
              return { ...item, cantidad: Math.max(1, Math.min(item.cantidad + delta, max)) }
            })
            return { Carrito: actualizar(state.Carrito), pedidoDirecto: actualizar(state.pedidoDirecto) }
          }),

        quitarDelPedido: (carritoId) =>
          set((state) => ({
            Carrito: state.Carrito.filter((item) => getCarritoId(item) !== carritoId),
            pedidoDirecto: state.pedidoDirecto.filter((item) => getCarritoId(item) !== carritoId),
          })),

        addCarrito: (producto) =>
          set((state) => {
            const tieneVariantes = Array.isArray(producto.variantes) && producto.variantes.length > 0
            let limite = stockEfectivo(producto)
            if (tieneVariantes && producto.variante) {
              const vObj = producto.variantes.find((v) => (v.nombre || v.color) === producto.variante)
              limite = vObj ? Number(vObj.stock) || 0 : (stockEfectivo(producto) ?? null)
            }
            const tieneStock = limite !== undefined && limite !== null
            if (tieneStock && limite <= 0) return state

            const carritoId = getCarritoId(producto)
            const totalEnCarrito = state.Carrito
              .filter((item) => getCarritoId(item) === carritoId)
              .reduce((acc, item) => acc + item.cantidad, 0)
            if (tieneStock && totalEnCarrito >= limite) return state

            const existe = state.Carrito.find((item) => getCarritoId(item) === carritoId)
            if (existe) {
              return {
                Carrito: state.Carrito.map((item) =>
                  getCarritoId(item) === carritoId
                    ? { ...item, cantidad: item.cantidad + 1 }
                    : item,
                ),
              }
            }

            return {
              Carrito: [
                ...state.Carrito,
                { ...producto, carritoId, limiteStock: limite, cantidad: 1 },
              ],
            }
          }),

        addAumentar: (carritoId) =>
          set((state) => ({
            Carrito: state.Carrito.map((item) => {
              if (getCarritoId(item) !== carritoId) return item
              const limite = item.limiteStock
              const tieneStock = limite !== undefined && limite !== null
              if (tieneStock && item.cantidad >= limite) return item
              return { ...item, cantidad: item.cantidad + 1 }
            }),
          })),

        addDisminuir: (carritoId) =>
          set((state) => ({
            Carrito: state.Carrito.map((item) =>
              getCarritoId(item) === carritoId
                ? { ...item, cantidad: item.cantidad - 1 }
                : item,
            ).filter((item) => item.cantidad > 0),
          })),

        addEliminar: (carritoId) =>
          set((state) => ({
            Carrito: state.Carrito.filter((item) => getCarritoId(item) !== carritoId),
          })),

        sincronizarStock: (productos) =>
          set((state) => {
            if (!Array.isArray(productos) || productos.length === 0) return state
            let cambio = false
            const Carrito = state.Carrito.map((item) => {
              const producto = productos.find((p) => p._id === item._id)
              if (!producto) return item
              let limite = stockEfectivo(producto)
              if (item.variante && Array.isArray(producto.variantes)) {
                const vObj = producto.variantes.find((v) => (v.nombre || v.color) === item.variante)
                if (vObj) limite = Number(vObj.stock) || 0
              }
              const cantidad = limite == null ? item.cantidad : Math.min(item.cantidad, limite)
              if (cantidad === item.cantidad && limite === item.limiteStock) return item
              cambio = true
              return { ...item, limiteStock: limite, cantidad, stock: producto.stock, variantes: producto.variantes }
            })
            return cambio ? { Carrito: Carrito.filter((i) => i.cantidad > 0) } : state
          }),

        // Crea pedido en backend (reserva stock) y devuelve datos para WhatsApp.
        crearPedidoWhatsApp: async (payload = {}) => {
          const directo = get().pedidoDirecto?.length ? get().pedidoDirecto : null;
          const items = directo || get().Carrito;
          if (!items || items.length === 0) return { ok: false, error: "No hay productos en el pedido" };

          set({ loadingPedido: true, errorPedido: null });
          try {
            const pedido = {
              cliente: payload.cliente || {},
              entrega: payload.entrega || "",
              pago: payload.pago || "A coordinar por WhatsApp",
              origen: "whatsapp",
              productos: items.map((item) => ({
                _id: item._id,
                nombre: item.nombre,
                variante: item.variante || "",
                precio: item.precio,
                cantidad: item.cantidad,
                image: item.images?.[0]?.url || "",
              })),
            };

            const { data } = await crearPedido(pedido);
            const pedidoCreado = data?.pedido || data;
            const whatsappMessage = data?.whatsappMessage || data?.whatsappText || pedidoCreado?.whatsappMessage || "";

            set((state) => ({
              Pedidos: [...state.Pedidos, pedidoCreado],
              Carrito: directo ? state.Carrito : [],
              pedidoDirecto: [],
              loadingPedido: false,
              ultimoPedido: pedidoCreado,
              productosVersion: state.productosVersion + 1,
            }));

            return { ok: true, pedido: pedidoCreado, whatsappMessage, data };
          } catch (error) {
            const msg = error.response?.data?.error || error.message || "Error al crear el pedido";
            set({ errorPedido: msg, loadingPedido: false });
            return { ok: false, error: msg, code: error.response?.data?.code };
          }
        },

        // Compatibilidad con flujo viejo
        addPedidos: async (pedido) => {
          if (!pedido.productos || pedido.productos.length === 0) return false;
          set({ loadingPedido: true, errorPedido: null });
          try {
            const { data } = await crearPedido(pedido);
            const pedidoCreado = data?.pedido || data;
            set((state) => ({
              Pedidos: [...state.Pedidos, pedidoCreado],
              Carrito: [],
              loadingPedido: false,
              ultimoPedido: pedidoCreado,
              productosVersion: state.productosVersion + 1,
            }));
            return true;
          } catch (error) {
            const msg = error.response?.data?.error || error.message || "Error al enviar pedido";
            set({ errorPedido: msg, loadingPedido: false });
            return false;
          }
        },

        limpiaCarrito: () => set({ Carrito: [] }),

        getTotalCarrito: () => {
          return get().Carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0)
        },
      }),
      {
        name: "StorePersist",
        partialize: (state) => ({
          Carrito: state.Carrito,
          pedidoDirecto: state.pedidoDirecto,
          Pedidos: state.Pedidos,
        }),
      }
    ),
  ),
)

export default useStore
