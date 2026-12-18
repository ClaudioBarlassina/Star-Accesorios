import { useState } from "react"
import OrderSummary from "../components/OrderSumary/OrderSummary"
import useStore from "../store/useStore"
import { useNavigate } from "react-router-dom"
import LayoutShop from "../components/layoudShopLogM/LayoutShop"

const Order = () => {
  const navigate = useNavigate()
  const [cartOpen, setCartOpen] = useState(false)
  const items = useStore((state) => state.Carrito)
  const incrementar = useStore((state) => state.addAumentar)
  const decrementar = useStore((state) => state.addDisminuir)
  const eliminar = useStore((state) => state.addEliminar)
  const crearPedidoWhatsApp = useStore((state) => state.crearPedidoWhatsApp)
  const loadingPedido = useStore((state) => state.loadingPedido)
  const errorPedido = useStore((state) => state.errorPedido)

  const handleContinue = () => navigate("/")

  return (
    <LayoutShop
      prod={items}
      incr={incrementar}
      decr={decrementar}
      remov={eliminar}
      cartOpen={cartOpen}
      setCartOpen={setCartOpen}
      EnlaseFinalizar={() => navigate("/order")}
    >
      <OrderSummary
        items={items}
        onIncrease={incrementar}
        onDecrease={decrementar}
        onRemove={eliminar}
        onContinue={handleContinue}
        onCreateWhatsAppOrder={crearPedidoWhatsApp}
        loading={loadingPedido}
        error={errorPedido}
      />
    </LayoutShop>
  )
}

export default Order
