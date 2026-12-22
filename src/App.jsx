import { Routes, Route, useLocation, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import Header from './components/layout/Header'
import Footer from './components/layout/Footer'
import Home from './pages/Home'
import Shop from './pages/Shop'
import ProductDetails from './pages/ProductDetails'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Wishlist from './pages/Wishlist'
import AdminDashboard from './pages/AdminDashboard'
import NotFound from './pages/NotFound'
import InformationPage from './pages/InformationPage'
import Contact from './pages/Contact'
import Privacy from './pages/Privacy'
import Faq from './pages/Faq'
import Terms from './pages/Terms'
import Shipping from './pages/Shipping'
import ResetPassword from './pages/ResetPassword'
import OrderTracking from './pages/OrderTracking'
import Login from './pages/Login'
import Account from './pages/Account'
import Blog from './pages/Blog'
import NewArrivals from './pages/NewArrivals'
import Offers from './pages/Offers'
import CookieNotice from './components/layout/CookieNotice'
import PromoBanners from './components/layout/PromoBanners'
import Unsubscribe from './pages/Unsubscribe'
import { ToastProvider } from './context/ToastContext'
import { AuthProvider } from './context/AuthContext'
import { useLanguage } from './context/LanguageContext'

function ScrollToTop() {
  const { pathname, search, hash } = useLocation()
  const navigate = useNavigate()
  const { language } = useLanguage()
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }) }, [pathname])
  useEffect(() => {
    const params = new URLSearchParams(search)
    if (params.get('lang') === language) return
    params.set('lang', language)
    navigate({ pathname, search: `?${params.toString()}`, hash }, { replace: true })
  }, [pathname, search, hash, language, navigate])
  return null
}
export default function App() {
  return <AuthProvider><ToastProvider><ScrollToTop /><Header /><PromoBanners />
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/shop" element={<Shop />} />
      <Route path="/product/:id" element={<ProductDetails />} />
      <Route path="/cart" element={<Cart />} />
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/wishlist" element={<Wishlist />} />
      <Route path="/about" element={<InformationPage />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/faq" element={<Faq />} />
      <Route path="/shipping" element={<Shipping />} />
      <Route path="/returns" element={<InformationPage />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/terms" element={<Terms />} />
      <Route path="/new-arrivals" element={<NewArrivals />} />
      <Route path="/best-sellers" element={<InformationPage />} />
      <Route path="/offers" element={<Offers />} />
      <Route path="/blog" element={<Blog />} />
      <Route path="/blog/:slug" element={<Blog />} />
      <Route path="/categories" element={<InformationPage />} />
      <Route path="/tracking" element={<OrderTracking />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Login mode="register" />} />
      <Route path="/unsubscribe" element={<Unsubscribe />} />
      <Route path="/account" element={<Account />} />
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="*" element={<NotFound />} />
      <Route path="/reset-password" element={<ResetPassword />} />
    </Routes>
    <Footer />
    <CookieNotice />
  </ToastProvider></AuthProvider>
}
