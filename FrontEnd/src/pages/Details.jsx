import { getProductById } from "../api/products.api"
import { useEffect, useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import useStore from "../store/useStore"
import LayoutShop from "../components/layoudShopLogM/LayoutShop"
import Details from "../components/Details3/ProductDetails.jsx"

export default function ProductDetails() {
  const [cartOpen, setCartOpen] = useState(false)
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)

  const carrito = useStore((s) => s.Carrito)
  const incr = useStore((s) => s.addAumentar)
  const decr = useStore((s) => s.addDisminuir)
  const remov = useStore((s) => s.addEliminar)

  const navigate = useNavigate()
  const { id } = useParams()

  useEffect(() => {
    let mounted = true
    setLoading(true)
    getProductById(id)
      .then((res) => {
        if (mounted) setProduct(res.data)
      })
      .catch((err) => {
        console.error(err)
      })
      .finally(() => mounted && setLoading(false))
    return () => { mounted = false }
  }, [id])

  const layoutProps = {
    prod: carrito,
    incr,
    decr,
    remov,
    cartOpen,
    setCartOpen,
    EnlaseFinalizar: () => navigate("/order"),
  }

  if (loading) {
    return (
      <LayoutShop {...layoutProps}>
        <div style={{ padding: "120px 20px", textAlign: "center", fontFamily: "var(--body)" }}>Cargando producto...</div>
      </LayoutShop>
    )
  }

  if (!product) {
    return (
      <LayoutShop {...layoutProps}>
        <div style={{ padding: "120px 20px", textAlign: "center", fontFamily: "var(--body)" }}>Producto no encontrado</div>
      </LayoutShop>
    )
  }

  return (
    <LayoutShop {...layoutProps}>
      <Details product={product} />
    </LayoutShop>
  )
}
