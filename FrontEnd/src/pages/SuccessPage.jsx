import LayoutShop from "../components/layoudShopLogM/LayoutShop"
import Success from "../components/Success/Success"
import useStore from "../store/useStore"
import { useNavigate } from "react-router-dom"

const SuccessPage = () => {
  const navigate = useNavigate()
  const carrito = useStore((s) => s.Carrito)
  const incr = useStore((s) => s.addAumentar)
  const decr = useStore((s) => s.addDisminuir)
  const remov = useStore((s) => s.addEliminar)

  return (
    <LayoutShop
      prod={carrito}
      incr={incr}
      decr={decr}
      remov={remov}
      EnlaseFinalizar={() => navigate("/order")}
    >
      <Success />
    </LayoutShop>
  )
}

export default SuccessPage
