import { lazy, Suspense } from "react"
import { Navigate, Route, Routes } from "react-router-dom"
import Home from "./pages/Home.jsx"
import Detalle from "./pages/Details.jsx"
import ErrorBoundary from "./components/ErrorBoundary/ErrorBoundary.jsx"

// El panel (con recharts, POS y Firebase admin) solo se descarga al entrar a /admin.
const AdminDashboard = lazy(() => import("./components/Admin/AdminDashboard.jsx"))

function App() {
  return (
    <ErrorBoundary>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/productos" element={<Navigate to="/" replace />} />
        <Route path="/product/:id" element={<Detalle />} />
        <Route
          path="/admin"
          element={
            <Suspense fallback={<div style={{ padding: 40, fontFamily: "var(--body)" }}>Cargando panel...</div>}>
              <AdminDashboard />
            </Suspense>
          }
        />
        {/* Links viejos a /order, /checkout y /success vuelven al catálogo. */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ErrorBoundary>
  )
}

export default App
