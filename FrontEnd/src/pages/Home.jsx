import { getProducts } from '../api/products.api'

import { useState, useEffect, useRef } from 'react'
import LayoutShop from '../components/layoudShopLogM/LayoutShop'
import AuthComponent from '../components/layoudShopLogM/components/AuthModal/AuthComponent'
import useAuthListener from '../components/layoudShopLogM/hooks/useAuthListener'
import useStore, { stockEfectivo } from '../store/useStore'
import Carousel from '../components/CarouselBigSwiper/Carousel'
import CategorySlider from '../components/CarouselCategoriasT/CategorySliderT'
import Paginacion from "../components/PaginacionButon/Paginacion.jsx"

import anillo from '../components/CarouselCategoriasT/img/anillos.avif'
import aros from '../components/CarouselCategoriasT/img/Aros.webp'
import pulseras from '../components/CarouselCategoriasT/img/pulseras.avif'
import brazalete from '../components/CarouselCategoriasT/img/Brazalete.png'
import colgantes from '../components/CarouselCategoriasT/img/colgantes.jpg'
import cadenas from '../components/CarouselCategoriasT/img/cadenas.webp'
import tobillera from '../components/CarouselCategoriasT/img/tobilleras.webp'
import cuidadoFacial from '../components/CarouselCategoriasT/img/cuidado facial.webp'
import cabello from '../components/CarouselCategoriasT/img/cabellos.webp'

import GridCuadricula from '../components/Grid-Cuadricula/Grid'
import CardSW from '../components/Card1-EcomSW/CardSW'
import Filtros from '../components/FiltroAutomatico/FiltroAut'
import { FILTROS_CATEGORIA } from '../config/categories'
import { useNavigate } from 'react-router-dom'


const Home = () => {
  const navigate = useNavigate()
  useAuthListener()
  const user = useStore((s) => s.user)
  const logout = useStore((s) => s.logout)
  const carrito = useStore((s) => s.Carrito)
  const incr = useStore((s) => s.addAumentar)
  const decr = useStore((s) => s.addDisminuir)
  const remov = useStore((s) => s.addEliminar)
  const addCarrito = useStore((s) => s.addCarrito)
  const productosVersion = useStore((s) => s.productosVersion)
  const sincronizarStock = useStore((s) => s.sincronizarStock)


  const [cartOpen, setCartOpen] = useState(false)
  const [products, setProducts] = useState([])
  const [onSearch, setOnSearch] = useState('')
  const [btnCateg, setBtnCateg] = useState('')
  const [pag, setPag] = useState({})

  const [es, setes] = useState(1)
  const [todosMezclados, setTodosMezclados] = useState([])
  // version del store con la que se cargo esta copia del catalogo
  const [cargadosEn, setCargadosEn] = useState(null)
  const POR_PAGINA = 10
  const inicioCatalogo = useRef(null)

  const [valores, setvalores] = useState({
    category: '',
    subcategory: '',
  })

  const shuffle = (arr) => {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[arr[i], arr[j]] = [arr[j], arr[i]]
    }
    return arr
  }

  useEffect(() => {
    const sinFiltro =
      !valores.category && !valores.subcategory && !onSearch && !btnCateg

    if (sinFiltro) {
      // se vuelve a pedir si no hay nada cargado, o si el store aviso que
      // el stock del servidor cambio (tras una venta)
      if (todosMezclados.length === 0 || cargadosEn !== productosVersion) {
        getProducts({ limit: 100000 })
          .then((res) => {
            const prods = res.data.products || res.data
            setTodosMezclados(shuffle([...prods]))
            setCargadosEn(productosVersion)
            sincronizarStock(prods)
          })
          .catch((err) => console.error('Error al cargar productos:', err))
      }
    } else {
      setTodosMezclados([])
      getProducts({
        category: valores.category,
        subcategory: valores.subcategory || btnCateg?.name,
        search: onSearch,
        page: es,
      }) // opcional: filtros
        .then((res) => {
          const prods = res.data.products || res.data
          setProducts(prods)
          setPag(res.data)
          sincronizarStock(prods)
        })
        .catch((err) => console.error('Error al cargar productos:', err))
    }
  }, [valores, es, onSearch, btnCateg, todosMezclados.length, productosVersion, sincronizarStock, cargadosEn])

  useEffect(() => {
    if (todosMezclados.length) {
      setProducts(todosMezclados.slice((es - 1) * POR_PAGINA, es * POR_PAGINA))
      setPag({
        total: todosMezclados.length,
        pages: Math.ceil(todosMezclados.length / POR_PAGINA),
        page: es,
      })
    }
  }, [todosMezclados, es])

  useEffect(() => {
    if (es === 1) return
    const navbar = document.querySelector('header')
    const offset = (navbar?.getBoundingClientRect().height ?? 0) + 16
    const top = inicioCatalogo.current.getBoundingClientRect().top + window.scrollY - offset
    window.scrollTo({ top, behavior: 'smooth' })
  }, [es])

  const tieneVariantes = (p) =>
    Array.isArray(p?.variantes) && p.variantes.length > 0

  const handler = (product) => {
    // con variantes hay que elegir talle: el grid lleva a la ficha,
    // que es donde ProductDetails ya pide la variante
    if (tieneVariantes(product)) {
      navigate(`/product/${product._id}`)
      return
    }
    addCarrito(product)
    setCartOpen(true)
  }
  const handlerFinalizar = () => {
    navigate('/order')
  }

  return (
    <div>
      <LayoutShop
        user={user}
        logout={logout}
        authComponent={<AuthComponent />} // 🔥 magia
        prod={carrito}
        incr={incr}
        decr={decr}
        remov={remov} 
        onSearch={(v) => {
          setOnSearch(v)
          setes(1)
        }}
        cartOpen={cartOpen}
        setCartOpen={setCartOpen}
        EnlaseFinalizar={handlerFinalizar}
      >
        <div className="carousel">
          <Carousel />
        </div>
        <CategorySlider
          categories={[
            { name: 'Anillos', image: anillo },
            { name: 'Aros', image: aros },
            { name: 'Pulseras', image: pulseras },
            { name: 'Brazalete', image: brazalete },
            { name: 'Colgantes', image: colgantes },
            { name: 'Cadenas', image: cadenas },
            { name: 'Tobilleras', image: tobillera  },
            { name: 'Cuidado Facial', image: cuidadoFacial },
            { name: 'Cabello', image: cabello },
          ]}
          onSelect={(cat) => {
            setBtnCateg(cat)
            setvalores({ category: '', subcategory: '' }) // 🔥 limpia filtros
            setes(1)
          }}
        />
        <div className="filtros" ref={inicioCatalogo}>
          <h3 className="sectionTitle">Productos</h3>
        
          <Filtros
            filters={FILTROS_CATEGORIA}
            onChange={(newValores) => {
              setvalores(newValores)
              setBtnCateg(null) // 🔥 limpia botón
              setes(1)
            }}
          ></Filtros>
        </div>

        <GridCuadricula minWidth={170} gap={15}>
          {products.map((item) => (
            <CardSW
            id={item._id}
              key={item._id}
              title={item.nombre}
              price={item.precio}
              stock={stockEfectivo(item)}
              images={item.images}
              onClick={() => navigate(`/product/${item._id}`)}
              action={
                <button
                  className="addToCartBtn"
                onClick={() => handler(item)}>
                  {tieneVariantes(item) ? 'Elegir talle' : 'Agregar al carrito'}
                </button>
              }
            ></CardSW>
          ))}
        </GridCuadricula>

        <Paginacion totalPaginas={pag.pages} pagina={pag.page} handler={setes}></Paginacion>
      </LayoutShop>
    </div>
  )
}

export default Home
