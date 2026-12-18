import { Routes, Route } from "react-router-dom"
import Home from "./pages/Home.jsx"
import Products from "./pages/Products.jsx"
import Order from "./pages/Order.jsx"
import Detalle from "./pages/Details.jsx"
import Success from "./pages/SuccessPage.jsx"
import Checkout from "./pages/CheckoutPage.jsx"
import AdminDashboard from "./components/Admin/AdminDashboard.jsx"
import ErrorBoundary from "./components/ErrorBoundary/ErrorBoundary.jsx"

function App() {
  return (
    <ErrorBoundary>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/productos" element={<Products />} />
        <Route path="/order" element={<Order />} />
        <Route path="/product/:id" element={<Detalle />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/success" element={<Success />} />
        <Route path="/admin" element={<AdminDashboard />} />
      </Routes>
    </ErrorBoundary>
  )
}

export default App
