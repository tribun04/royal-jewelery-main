import { Routes, Route, useLocation, useNavigate } from 'react-router-dom'
import { lazy, Suspense, useEffect } from 'react'
import Header from './components/layout/Header'
import Footer from './components/layout/Footer'
import CookieNotice from './components/layout/CookieNotice'
import PromoBanners from './components/layout/PromoBanners'
import { ToastProvider } from './context/ToastContext'
import { AuthProvider } from './context/AuthContext'
import { useLanguage } from './context/LanguageContext'

const Home = lazy(() => import('./pages/Home'))
const Shop = lazy(() => import('./pages/Shop'))
const ProductDetails = lazy(() => import('./pages/ProductDetails'))
const Cart = lazy(() => import('./pages/Cart'))
const Checkout = lazy(() => import('./pages/Checkout'))
const Wishlist = lazy(() => import('./pages/Wishlist'))
const NotFound = lazy(() => import('./pages/NotFound'))
const InformationPage = lazy(() => import('./pages/InformationPage'))
const Contact = lazy(() => import('./pages/Contact'))
const Privacy = lazy(() => import('./pages/Privacy'))
const Faq = lazy(() => import('./pages/Faq'))
const Terms = lazy(() => import('./pages/Terms'))
const Shipping = lazy(() => import('./pages/Shipping'))
const ResetPassword = lazy(() => import('./pages/ResetPassword'))
const OrderTracking = lazy(() => import('./pages/OrderTracking'))
const Login = lazy(() => import('./pages/Login'))
const Account = lazy(() => import('./pages/Account'))
const Blog = lazy(() => import('./pages/Blog'))
const NewArrivals = lazy(() => import('./pages/NewArrivals'))
const Offers = lazy(() => import('./pages/Offers'))
const Unsubscribe = lazy(() => import('./pages/Unsubscribe'))
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'))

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
    <Suspense fallback={<main className="page-container" aria-live="polite">Po hapet faqja…</main>}>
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
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
    </Suspense>
    <Footer />
    <CookieNotice />
  </ToastProvider></AuthProvider>
}
