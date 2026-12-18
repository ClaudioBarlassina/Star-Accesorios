import { useState, useEffect, useMemo, useCallback } from "react"
import { getProducts, patchProductStock } from "../../api/products.api"
import { getPedidos, confirmarPedido, cancelarPedido, expirarPedidos } from "../../api/orders.api"
import { adminSession, adminLogin } from "../../api/admin.api"
import styles from "./AdminDashboard.module.css"

const s = {
  title: { fontFamily: "var(--heading)", fontSize: "28px", color: "var(--text)", margin: 0 },
  tab: { padding: "10px 20px", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", background: "var(--surface)", cursor: "pointer", fontFamily: "var(--ui)", fontSize: "14px", fontWeight: 600, transition: "all 200ms ease" },
  tabActive: { background: "var(--gold)", color: "white", borderColor: "var(--gold)" },
  card: { background: "var(--surface)", borderRadius: "var(--radius-md)", border: "1px solid var(--border)", padding: "20px", marginBottom: "12px" },
  btn: { padding: "8px 16px", border: "none", borderRadius: "var(--radius-sm)", fontFamily: "var(--ui)", fontSize: "13px", fontWeight: 600, cursor: "pointer", transition: "all 200ms ease" },
  input: { width: "100%", padding: "10px 12px", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", fontFamily: "var(--body)", fontSize: "14px", outline: "none", boxSizing: "border-box" },
  badge: { padding: "4px 10px", borderRadius: "999px", fontSize: "12px", fontWeight: 700, fontFamily: "var(--ui)", display: "inline-block" },
}

const estadoBadge = (estado) => {
  const map = {
    pendiente: { bg: "#fff7ed", fg: "#c2410c", border: "#fed7aa" },
    confirmado: { bg: "#ecfdf5", fg: "#047857", border: "#a7f3d0" },
    cancelado: { bg: "#fef2f2", fg: "#b91c1c", border: "#fecaca" },
    expirado: { bg: "#f3f4f6", fg: "#4b5563", border: "#d1d5db" },
  }
  const c = map[estado] || map.pendiente
  return { ...s.badge, background: c.bg, color: c.fg, border: `1px solid ${c.border}` }
}

const fmtFecha = (d) => {
  if (!d) return "-"
  const dt = new Date(d)
  if (Number.isNaN(dt.getTime())) return "-"
  return dt.toLocaleString("es-AR")
}

const tiempoRestante = (expiresAt) => {
  if (!expiresAt) return null
  const ms = new Date(expiresAt).getTime() - Date.now()
  if (ms <= 0) return "Expirada"
  const min = Math.floor(ms / 60000)
  const seg = Math.floor((ms % 60000) / 1000)
  if (min >= 60) {
    const h = Math.floor(min / 60)
    const rm = min % 60
    return `${h}h ${rm}m`
  }
  return `${min}m ${seg}s`
}

function Toast({ toast, onClose }) {
  if (!toast) return null
  return (
    <div className={`${styles.toast} ${toast.type === "error" ? styles.toastError : styles.toastSuccess}`} onClick={onClose}>
      {toast.msg}
    </div>
  )
}

function StockEditor({ product, onSaved, toast }) {
  const variantes = Array.isArray(product.variantes) ? product.variantes : []
  const [stock, setStock] = useState(product.stock ?? 0)
  const [rows, setRows] = useState(variantes.map((v) => ({ nombre: v.nombre || v.color || "", stock: v.stock ?? 0 })))
  const [saving, setSaving] = useState(false)

  const save = async () => {
    setSaving(true)
    try {
      if (rows.length > 0) {
        await patchProductStock(product._id, { variantes: rows.map(r => ({ nombre: r.nombre, stock: Number(r.stock) || 0 })) })
      } else {
        await patchProductStock(product._id, { stock: Number(stock) || 0 })
      }
      toast("success", "Stock actualizado")
      onSaved()
    } catch (e) {
      toast("error", e.response?.data?.error || "No se pudo actualizar el stock")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={{ ...s.card, padding: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start", flexWrap: "wrap" }}>
        <div style={{ minWidth: 220, flex: 1 }}>
          <div style={{ fontFamily: "var(--ui)", fontWeight: 700, color: "var(--text)" }}>{product.nombre}</div>
          <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 4 }}>
            ${product.precio} · {product.categoria || "Sin categoría"} {product.subcategoria ? `· ${product.subcategoria}` : ""}
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>Stock total:</span>
          <strong style={{ fontFamily: "var(--ui)" }}>{product.stock ?? 0}</strong>
        </div>
      </div>

      {rows.length > 0 ? (
        <div style={{ marginTop: 12, display: "grid", gap: 8 }}>
          {rows.map((r, idx) => (
            <div key={`${product._id}-${r.nombre}-${idx}`} style={{ display: "grid", gridTemplateColumns: "1fr 120px", gap: 8, alignItems: "center" }}>
              <div style={{ fontSize: 13, color: "var(--text)", fontFamily: "var(--ui)" }}>{r.nombre}</div>
              <input
                type="number"
                min="0"
                style={s.input}
                value={r.stock}
                onChange={(e) => {
                  const val = e.target.value
                  setRows((prev) => prev.map((x, i) => i === idx ? { ...x, stock: val } : x))
                }}
              />
            </div>
          ))}
        </div>
      ) : (
        <div style={{ marginTop: 12, maxWidth: 220 }}>
          <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 6 }}>Stock disponible</label>
          <input type="number" min="0" style={s.input} value={stock} onChange={(e) => setStock(e.target.value)} />
        </div>
      )}

      <div style={{ marginTop: 12, display: "flex", justifyContent: "flex-end" }}>
        <button style={{ ...s.btn, background: "var(--gold)", color: "white", opacity: saving ? 0.7 : 1 }} onClick={save} disabled={saving}>
          {saving ? "Guardando..." : "Guardar stock"}
        </button>
      </div>
    </div>
  )
}

export default function AdminDashboard() {
  const [tab, setTab] = useState("pedidos")
  const [toast, setToast] = useState(null)
  const [authed, setAuthed] = useState(false)
  const [checking, setChecking] = useState(true)
  const [password, setPassword] = useState("")
  const [loginError, setLoginError] = useState("")

  const [pedidos, setPedidos] = useState([])
  const [loadingPedidos, setLoadingPedidos] = useState(false)
  const [products, setProducts] = useState([])
  const [loadingProducts, setLoadingProducts] = useState(false)
  const [q, setQ] = useState("")
  const [tick, setTick] = useState(0)

  const showToast = useCallback((type, msg) => {
    setToast({ type, msg })
    setTimeout(() => setToast(null), 3000)
  }, [])

  const loadPedidos = useCallback(async () => {
    setLoadingPedidos(true)
    try {
      const { data } = await getPedidos()
      setPedidos(Array.isArray(data) ? data : [])
    } catch (e) {
      showToast("error", e.response?.data?.error || "No se pudieron cargar los pedidos")
    } finally {
      setLoadingPedidos(false)
    }
  }, [showToast])

  const loadProducts = useCallback(async () => {
    setLoadingProducts(true)
    try {
      const { data } = await getProducts({ limit: 100000 })
      const list = Array.isArray(data) ? data : (data.products || [])
      setProducts(list)
    } catch (e) {
      showToast("error", e.response?.data?.error || "No se pudieron cargar los productos")
    } finally {
      setLoadingProducts(false)
    }
  }, [showToast])

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const token = localStorage.getItem("admin_panel_token")
        if (!token) { if (mounted) setAuthed(false); return }
        await adminSession()
        if (mounted) setAuthed(true)
      } catch {
        localStorage.removeItem("admin_panel_token")
        if (mounted) setAuthed(false)
      } finally {
        if (mounted) setChecking(false)
      }
    })()
    return () => { mounted = false }
  }, [])

  useEffect(() => {
    if (!authed) return
    loadPedidos()
    loadProducts()
  }, [authed, loadPedidos, loadProducts])

  useEffect(() => {
    if (!authed) return
    const t = setInterval(() => {
      setTick((n) => n + 1)
      // refresco suave para que expiraciones se reflejen
      loadPedidos()
    }, 30000)
    return () => clearInterval(t)
  }, [authed, loadPedidos])

  const pedidosPendientes = useMemo(() => pedidos.filter((p) => p.estado === "pendiente"), [pedidos, tick])
  const pedidosOtros = useMemo(() => pedidos.filter((p) => p.estado !== "pendiente"), [pedidos])

  const productosFiltrados = useMemo(() => {
    const term = q.trim().toLowerCase()
    if (!term) return products
    return products.filter((p) => `${p.nombre} ${p.categoria || ""} ${p.subcategoria || ""}`.toLowerCase().includes(term))
  }, [products, q])

  const doLogin = async (e) => {
    e.preventDefault()
    setLoginError("")
    try {
      const { data } = await adminLogin(password)
      localStorage.setItem("admin_panel_token", data.token)
      setAuthed(true)
      setPassword("")
      showToast("success", "Acceso concedido")
    } catch (err) {
      setLoginError(err.response?.data?.error || "No se pudo iniciar sesión")
    }
  }

  const onConfirm = async (id) => {
    try {
      await confirmarPedido(id)
      showToast("success", "Pedido confirmado y stock descontado definitivamente")
      await Promise.all([loadPedidos(), loadProducts()])
    } catch (e) {
      showToast("error", e.response?.data?.error || "No se pudo confirmar el pedido")
      loadPedidos()
    }
  }

  const onCancel = async (id) => {
    if (!confirm("¿Cancelar este pedido y liberar el stock reservado?")) return
    try {
      await cancelarPedido(id)
      showToast("success", "Pedido cancelado. Stock liberado.")
      await Promise.all([loadPedidos(), loadProducts()])
    } catch (e) {
      showToast("error", e.response?.data?.error || "No se pudo cancelar el pedido")
      loadPedidos()
    }
  }

  const onExpireNow = async () => {
    try {
      const { data } = await expirarPedidos()
      showToast("success", `Reservas revisadas. Expiradas: ${data?.expirados ?? 0}`)
      await Promise.all([loadPedidos(), loadProducts()])
    } catch (e) {
      showToast("error", e.response?.data?.error || "No se pudieron expirar reservas")
    }
  }

  if (checking) {
    return <div className={styles.adminContainer}><p style={{ fontFamily: "var(--body)" }}>Cargando panel...</p></div>
  }

  if (!authed) {
    return (
      <div className={styles.adminContainer}>
        <Toast toast={toast} onClose={() => setToast(null)} />
        <div style={{ maxWidth: 420, margin: "40px auto", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", padding: 24 }}>
          <h1 style={{ ...s.title, marginBottom: 8 }}>Panel Admin</h1>
          <p style={{ marginTop: 0, color: "var(--text-secondary)", fontFamily: "var(--body)", fontSize: 14 }}>
            Ingresá la contraseña para gestionar pedidos y stock.
          </p>
          <form onSubmit={doLogin}>
            <input
              type="password"
              style={s.input}
              placeholder="Contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {loginError && <div style={{ marginTop: 10, color: "#b91c1c", fontSize: 13, fontFamily: "var(--ui)" }}>{loginError}</div>}
            <button type="submit" style={{ ...s.btn, background: "var(--gold)", color: "white", width: "100%", marginTop: 14, padding: 12 }}>
              Entrar
            </button>
          </form>
          <p style={{ marginBottom: 0, marginTop: 14, fontSize: 12, color: "var(--text-secondary)", fontFamily: "var(--body)" }}>
            Configurá <code>ADMIN_PANEL_PASSWORD</code> en el backend.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.adminContainer}>
      <Toast toast={toast} onClose={() => setToast(null)} />

      <div className={styles.adminHeader}>
        <h1 style={s.title}>Panel de pedidos y stock</h1>
        <div className={styles.headerButtons}>
          <button style={{ ...s.btn, background: "transparent", border: "1px solid var(--border)", color: "var(--text)" }} onClick={() => { localStorage.removeItem("admin_panel_token"); setAuthed(false) }}>
            Salir
          </button>
        </div>
      </div>

      <div className={styles.adminTabs}>
        <button style={{ ...s.tab, ...(tab === "pedidos" ? s.tabActive : {}) }} onClick={() => setTab("pedidos")}>
          Pedidos pendientes ({pedidosPendientes.length})
        </button>
        <button style={{ ...s.tab, ...(tab === "stock" ? s.tabActive : {}) }} onClick={() => setTab("stock")}>
          Stock
        </button>
        <button style={{ ...s.tab, ...(tab === "historial" ? s.tabActive : {}) }} onClick={() => setTab("historial")}>
          Historial
        </button>
      </div>

      {tab === "pedidos" && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12, marginBottom: 12, alignItems: "center", flexWrap: "wrap" }}>
            <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: 13, fontFamily: "var(--body)" }}>
              Confirmá cuando el pago esté recibido. Si no se confirma, la reserva se libera al vencer.
            </p>
            <div style={{ display: "flex", gap: 8 }}>
              <button style={{ ...s.btn, background: "white", border: "1px solid var(--border)" }} onClick={loadPedidos}>Actualizar</button>
              <button style={{ ...s.btn, background: "#fff7ed", border: "1px solid #fed7aa", color: "#c2410c" }} onClick={onExpireNow}>Liberar vencidos</button>
            </div>
          </div>

          {loadingPedidos ? <p style={{ fontFamily: "var(--body)" }}>Cargando pedidos...</p> : null}
          {!loadingPedidos && pedidosPendientes.length === 0 && (
            <div style={s.card}><p style={{ margin: 0, fontFamily: "var(--body)", color: "var(--text-secondary)" }}>No hay pedidos pendientes.</p></div>
          )}

          {pedidosPendientes.map((p) => (
            <div key={p._id} style={s.card}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", alignItems: "flex-start" }}>
                <div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                    <strong style={{ fontFamily: "var(--ui)", fontSize: 18, color: "var(--text)" }}>{p.codigo || `#${String(p._id).slice(-6)}`}</strong>
                    <span style={estadoBadge(p.estado)}>{p.estado}</span>
                    {p.expiresAt && <span style={{ fontSize: 12, color: "#c2410c", fontFamily: "var(--ui)" }}>Reserva: {tiempoRestante(p.expiresAt)}</span>}
                  </div>
                  <div style={{ marginTop: 6, fontSize: 13, color: "var(--text-secondary)", fontFamily: "var(--body)" }}>
                    {fmtFecha(p.fecha || p.createdAt)} · {p.cliente?.nombre || "Cliente"} {p.cliente?.telefono ? `· ${p.cliente.telefono}` : ""} {p.entrega ? `· ${p.entrega}` : ""}
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontFamily: "var(--subheading)", fontSize: 20, color: "var(--gold-dark)", fontWeight: 700 }}>${p.total}</div>
                  <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>{p.productos?.length || 0} ítem(s)</div>
                </div>
              </div>

              <div style={{ marginTop: 14, borderTop: "1px solid var(--border-light)", paddingTop: 12, display: "grid", gap: 8 }}>
                {(p.productos || []).map((item, idx) => (
                  <div key={`${p._id}-${idx}`} style={{ display: "flex", justifyContent: "space-between", gap: 10, fontSize: 14, fontFamily: "var(--body)" }}>
                    <span style={{ color: "var(--text)" }}>
                      {item.cantidad} x {item.nombre}{item.variante ? ` (${item.variante})` : ""}
                    </span>
                    <span style={{ color: "var(--text-secondary)", whiteSpace: "nowrap" }}>${Number(item.precio || 0) * Number(item.cantidad || 0)}</span>
                  </div>
                ))}
              </div>

              <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 14, flexWrap: "wrap" }}>
                <button style={{ ...s.btn, background: "#fef2f2", color: "#b91c1c", border: "1px solid #fecaca" }} onClick={() => onCancel(p._id)}>
                  Cancelar / Liberar stock
                </button>
                <button style={{ ...s.btn, background: "#16a34a", color: "white" }} onClick={() => onConfirm(p._id)}>
                  Confirmar pedido
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "stock" && (
        <div>
          <div style={{ display: "flex", gap: 10, marginBottom: 12, flexWrap: "wrap" }}>
            <input style={{ ...s.input, maxWidth: 360 }} placeholder="Buscar producto..." value={q} onChange={(e) => setQ(e.target.value)} />
            <button style={{ ...s.btn, background: "white", border: "1px solid var(--border)" }} onClick={loadProducts}>Recargar</button>
          </div>
          {loadingProducts ? <p style={{ fontFamily: "var(--body)" }}>Cargando productos...</p> : null}
          {!loadingProducts && productosFiltrados.map((p) => (
            <StockEditor key={p._id} product={p} onSaved={loadProducts} toast={showToast} />
          ))}
        </div>
      )}

      {tab === "historial" && (
        <div>
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 12 }}>
            <button style={{ ...s.btn, background: "white", border: "1px solid var(--border)" }} onClick={loadPedidos}>Actualizar</button>
          </div>
          {pedidosOtros.length === 0 && <div style={s.card}><p style={{ margin: 0, fontFamily: "var(--body)", color: "var(--text-secondary)" }}>No hay pedidos confirmados/cancelados todavía.</p></div>}
          {pedidosOtros.map((p) => (
            <div key={p._id} style={s.card}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                <div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                    <strong style={{ fontFamily: "var(--ui)" }}>{p.codigo || p._id}</strong>
                    <span style={estadoBadge(p.estado)}>{p.estado}</span>
                  </div>
                  <div style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 4 }}>
                    {fmtFecha(p.fecha || p.createdAt)} · {p.cliente?.nombre || "Cliente"}
                  </div>
                </div>
                <div style={{ fontFamily: "var(--ui)", fontWeight: 700, color: "var(--gold-dark)" }}>${p.total}</div>
              </div>
              <div style={{ marginTop: 10, fontSize: 13, color: "var(--text-secondary)", fontFamily: "var(--body)" }}>
                {(p.productos || []).map((it) => `${it.cantidad}x ${it.nombre}${it.variante ? ` (${it.variante})` : ""}`).join(" · ")}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
