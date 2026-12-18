import { useNavigate } from "react-router-dom"
import LayoutShop from "../components/layoudShopLogM/LayoutShop"
import useStore from "../store/useStore"

const MisPedidosPage = () => {
  const navigate = useNavigate()
  const carrito = useStore((s) => s.Carrito)
  const incr = useStore((s) => s.addAumentar)
  const decr = useStore((s) => s.addDisminuir)
  const remov = useStore((s) => s.addEliminar)

  return (
    <LayoutShop prod={carrito} incr={incr} decr={decr} remov={remov} EnlaseFinalizar={() => navigate("/order")}>
      <div style={{ maxWidth: 720, margin: "110px auto 40px", padding: 20, fontFamily: "var(--body)" }}>
        <h2 style={{ fontFamily: "var(--heading)", marginBottom: 8 }}>Mis pedidos</h2>
        <p style={{ color: "var(--text-secondary)" }}>
          Para comprar no necesitás cuenta. Si hiciste un pedido por WhatsApp, el seguimiento se coordina por ese mismo chat.
        </p>
      </div>
    </LayoutShop>
  )
}

export default MisPedidosPage
