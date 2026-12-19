import { getProductById } from "../api/products.api"
import { useEffect, useState } from "react"
import { useParams } from "react-router-dom"
import ShopShell from "../components/Shell/ShopShell.jsx"
import ProductDetail from "../components/Shop/ProductDetail.jsx"

export default function ProductDetails() {
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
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

  if (loading) {
    return (
      <ShopShell>
        <div style={{ padding: "120px 20px", textAlign: "center", fontFamily: "var(--body)" }}>Cargando producto...</div>
      </ShopShell>
    )
  }

  if (!product) {
    return (
      <ShopShell>
        <div style={{ padding: "120px 20px", textAlign: "center", fontFamily: "var(--body)" }}>Producto no encontrado</div>
      </ShopShell>
    )
  }

  return (
    <ShopShell>
      <ProductDetail producto={product} />
    </ShopShell>
  )
}
