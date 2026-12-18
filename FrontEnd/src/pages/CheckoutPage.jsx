import { useState } from "react"
import Checkout from "../components/Checkout/Checkout"
import useStore from "../store/useStore"
import { useNavigate } from "react-router-dom"
import LayoutShop from "../components/layoudShopLogM/LayoutShop"

const CheckoutPage = () => {
  const [cartOpen, setCartOpen] = useState(false)
  const navigate = useNavigate()
  const carrito = useStore((state) => state.Carrito)
  const addPedidos = useStore((state) => state.addPedidos)

  const handler = async (data) => {
    const ok = await addPedidos(data)
    return ok
  }
  const handler1 = () => {
    const pedidos = useStore.getState().Pedidos
    const ultimo = pedidos[pedidos.length - 1]
    if (ultimo?._id) {
      sessionStorage.setItem("recibo_autodownload", ultimo._id)
    }
    navigate("/success")
  }

  return (
    <LayoutShop
      prod={carrito}
      cartOpen={cartOpen}
      setCartOpen={setCartOpen}
      EnlaseFinalizar={() => navigate("/order")}
    >
      <div style={{ marginTop: "80px" }}>
        <Checkout productos={carrito} onConfirm={handler} onSubmit={handler1} />
      </div>
    </LayoutShop>
  )
}

export default CheckoutPage
