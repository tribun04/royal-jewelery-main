import { Component, useCallback, useEffect, useState } from 'react'
import { BarChart3, BookOpen, Box, Download, FileDown, FileText, LayoutDashboard, LogOut, Mail, Megaphone, Package, Plus, ShoppingBag, Tag, Layers, Upload, Users, Boxes, RotateCcw, Settings, Shield } from 'lucide-react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import { formatPrice } from '../data/products'
import { parseProductCsv, productsToCsv } from '../lib/productSpreadsheet'

const emptyPost = { title: '', slug: '', excerpt: '', content: '', imageUrl: '', published: false }
const emptyProductForm = { name: '', sku: '', price: '', discountPrice: '', stock: '0', image: '', description: '', material: '', purity: '', color: '', weightGrams: '' }

// Always returns an array, so `.length`, `.map` and `.filter` can never crash on undefined/null/error bodies.
const asArray = value => (Array.isArray(value) ? value : [])
const slugify = value => String(value ?? '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

// Stops one broken tab from blanking the whole admin panel.
class TabBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(error, info) { console.error('Admin tab crashed:', error, info?.componentStack) }
  componentDidUpdate(prev) { if (prev.resetKey !== this.props.resetKey && this.state.failed) this.setState({ failed: false }) }
  render() {
    return this.state.failed
      ? <p className="admin-error" role="alert">Ndodhi një gabim në këtë seksion. Rifresko ose zgjidh një seksion tjetër.</p>
      : this.props.children
  }
}

export default function AdminDashboard() {
  const [token, setToken] = useState(() => localStorage.getItem('royal-token') || '')
  const [tab, setTab] = useState('overview'), [email, setEmail] = useState(''), [password, setPassword] = useState(''), [error, setError] = useState('')
  const [overview, setOverview] = useState(null), [products, setProducts] = useState([]), [orders, setOrders] = useState([]), [categories, setCategories] = useState([]), [posts, setPosts] = useState([]), [storeSettings, setStoreSettings] = useState(null)
  const [form, setForm] = useState({ ...emptyProductForm, categoryId: '' })
  const [editingProduct, setEditingProduct] = useState('')
  const [offerPrices, setOfferPrices] = useState({}), [postForm, setPostForm] = useState(emptyPost), [editingPost, setEditingPost] = useState('')

  function logout(message = '') {
    localStorage.removeItem('royal-token')
    setToken('')
    setOverview(null)
    setError(message)
  }

  useEffect(() => {
    const handleExpiredSession = () => logout('Sesioni i administratorit ka skaduar. Hyni përsëri.')
    window.addEventListener('royal-admin-session-expired', handleExpiredSession)
    return () => window.removeEventListener('royal-admin-session-expired', handleExpiredSession)
  }, [])

  const reload = useCallback(async () => {
    const results = await Promise.allSettled([
      api('/admin/overview'), api('/admin/products'), api('/admin/orders'),
      api('/categories'), api('/admin/blog'), api('/admin/store-settings')
    ])
    const [stats, catalog, orderData, categoryData, blogData, settingsData] = results.map(r => (r.status === 'fulfilled' ? r.value : null))
    const productList = asArray(catalog?.products)
    const categoryList = asArray(categoryData?.categories)

    setOverview(stats ?? {})
    setProducts(productList)
    setOrders(asArray(orderData?.orders))
    setCategories(categoryList)
    setPosts(asArray(blogData?.posts))
    setStoreSettings(settingsData?.settings ?? {})
    setOfferPrices(Object.fromEntries(productList.map(p => [p.id, p.discountPrice == null ? '' : (p.discountPrice / 100).toFixed(2)])))
    setForm(current => (current.categoryId || !categoryList[0] ? current : { ...current, categoryId: categoryList[0].id }))

    const failed = results.find(r => r.status === 'rejected')
    if (failed) {
      const message = failed.reason?.message || 'Gabim gjatë ngarkimit të të dhënave.'
      setError(message)
      if (failed.reason?.status === 401 || /auth|session/i.test(message)) {
        logout('Sesioni i administratorit ka skaduar. Hyni përsëri.')
      }
    }
  }, [])

  useEffect(() => { if (token) reload() }, [token, reload])

  async function login(e) {
    e.preventDefault(); setError('')
    try {
      const result = await api('/admin/login', { method: 'POST', body: JSON.stringify({ email, password }) })
      localStorage.setItem('royal-token', result.token); setToken(result.token); setPassword('')
    } catch (err) { setError(err.message) }
  }
  async function createProduct(e) {
    e.preventDefault(); setError('')
    try {
      const payload = { sku: form.sku.trim(), slug: slugify(form.sku), name: form.name.trim(), description: form.description, categoryId: form.categoryId, regularPrice: Math.round(Number(form.price) * 100), discountPrice: form.discountPrice ? Math.round(Number(form.discountPrice) * 100) : null, stock: Number(form.stock), material: form.material.trim(), purity: form.purity.trim(), color: form.color.trim(), ...(form.weightGrams ? { weightGrams: Number(form.weightGrams) } : {}), active: true, images: form.image.split(',').map(url => url.trim()).filter(Boolean).map(url => ({ url, alt: form.name.trim() })) }
      await api(editingProduct ? `/admin/products/${editingProduct}` : '/admin/products', { method: editingProduct ? 'PATCH' : 'POST', body: JSON.stringify(payload) })
      setForm(current => ({ ...current, ...emptyProductForm })); setEditingProduct(''); await reload()
    } catch (err) { setError(err.message) }
  }
  function exportProductsCsv() {
    const url = URL.createObjectURL(new Blob([productsToCsv(products)], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a'); link.href = url; link.download = `royal-jewelry-products-${new Date().toISOString().slice(0, 10)}.csv`; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  async function importProductsCsv(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setError('')
    try {
      const rows = asArray(parseProductCsv(await file.text()))
      const existingBySku = new Map(products.map(product => [String(product.sku ?? '').toLowerCase(), product]))
      const categoryByName = new Map(categories.map(category => [String(category.name ?? '').trim().toLowerCase(), category]))
      let saved = 0
      const failures = []
      for (const { line, values } of rows) {
        try {
          const sku = values.sku?.trim()
          const name = values.name?.trim()
          const category = values.category?.trim()
          const regularPrice = Number(values.regularprice)
          const stock = Number(values.stock)
          if (!sku || !name || !category || !Number.isFinite(regularPrice) || regularPrice <= 0 || !Number.isInteger(stock) || stock < 0) throw new Error('SKU, emri, kategoria, çmimi dhe stoku duhet të jenë të vlefshëm.')
          const categoryRecord = categoryByName.get(category.toLowerCase()) || categories.find(item => item.id === category)
          if (!categoryRecord) throw new Error(`Kategoria “${category}” nuk ekziston.`)
          const discount = values.discountprice ? Number(values.discountprice) : null
          if (discount != null && (!Number.isFinite(discount) || discount <= 0 || discount >= regularPrice)) throw new Error('Çmimi i ofertës duhet të jetë pozitiv dhe më i ulët se çmimi bazë.')
          const slug = slugify(values.slug || sku)
          const weight = values.weightgrams ? Number(values.weightgrams) : null
          if (weight != null && (!Number.isFinite(weight) || weight <= 0)) throw new Error('Pesha duhet të jetë numër pozitiv.')
          const images = (values.imageurls || '').split('|').map(url => url.trim()).filter(Boolean).map(url => ({ url, alt: name }))
          const payload = { sku, slug, name, description: values.description || '', categoryId: categoryRecord.id, regularPrice: Math.round(regularPrice * 100), discountPrice: discount == null ? null : Math.round(discount * 100), stock, material: values.material || '', purity: values.purity || '', color: values.color || '', ...(weight == null ? {} : { weightGrams: weight }), active: true, images }
          const existing = existingBySku.get(sku.toLowerCase())
          await api(existing ? `/admin/products/${existing.id}` : '/admin/products', { method: existing ? 'PATCH' : 'POST', body: JSON.stringify(payload) })
          saved++
        } catch (err) { failures.push(`Rreshti ${line}: ${err.message}`) }
      }
      await reload()
      setError(failures.length ? `U importuan ${saved} produkte. ${failures.slice(0, 5).join(' ')}` : `U importuan me sukses ${saved} produkte.`)
    } catch (err) { setError(err.message) }
  }
  function exportProductsPdf() {
    const printWindow = window.open('', '_blank')
    if (!printWindow) { setError('Lejo hapjen e dritares së printimit për të eksportuar PDF.'); return }
    const safe = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])
    const body = products.map(product => `<tr><td>${safe(product.sku)}</td><td>${safe(product.name)}</td><td>${safe(product.category?.name)}</td><td>${safe(formatPrice((product.discountPrice ?? product.regularPrice) / 100))}</td><td>${safe(product.stock)}</td></tr>`).join('')
    printWindow.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Katalogu Royal Jewelry</title><style>body{font:12px Arial,sans-serif;color:#29251f;padding:32px}h1{font:26px Georgia,serif;color:#8a7047}p{color:#766d62;font-size:11px}table{width:100%;border-collapse:collapse;margin-top:22px}th,td{text-align:left;padding:9px 7px;border-bottom:1px solid #ddd;font-size:10px}th{background:#f2ede4;color:#69583e}@media print{body{padding:0}tr{break-inside:avoid}}</style></head><body><h1>ROYAL JEWELRY</h1><p>Katalog produktesh · ${new Date().toLocaleDateString()}</p><table><thead><tr><th>SKU</th><th>Produkti</th><th>Kategoria</th><th>Çmimi</th><th>Stoku</th></tr></thead><tbody>${body}</tbody></table><script>window.onload=()=>window.print()<\/script></body></html>`)
    printWindow.document.close()
  }
  function editProduct(product) {
    setEditingProduct(product.id)
    setForm({ name: product.name ?? '', sku: product.sku ?? '', categoryId: product.categoryId ?? '', price: ((product.regularPrice ?? 0) / 100).toFixed(2), discountPrice: product.discountPrice == null ? '' : (product.discountPrice / 100).toFixed(2), stock: String(product.stock ?? 0), image: asArray(product.images).map(image => image.url).join(', '), description: product.description || '', material: product.material || '', purity: product.purity || '', color: product.color || '', weightGrams: product.weightGrams == null ? '' : String(product.weightGrams) })
    setTab('products')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  function cancelProductEdit() {
    setEditingProduct('')
    setForm(current => ({ ...current, ...emptyProductForm }))
  }
  async function changeOrder(id, status, extra = {}) { setError(''); try { await api(`/admin/orders/${id}`, { method: 'PATCH', body: JSON.stringify({ status, ...extra }) }); await reload() } catch (err) { setError(err.message) } }
  async function markBankTransferPaid(id) { setError(''); try { await api(`/admin/orders/${id}/payment`, { method: 'PATCH', body: JSON.stringify({ status: 'PAID' }) }); await reload() } catch (err) { setError(err.message) } }
  async function archiveProduct(id) { setError(''); try { await api(`/admin/products/${id}`, { method: 'DELETE' }); await reload() } catch (err) { setError(err.message) } }
  async function toggleNewArrival(id, currentValue) { setError(''); try { await api(`/admin/products/${id}`, { method: 'PATCH', body: JSON.stringify({ newArrival: !currentValue }) }); await reload() } catch (err) { setError(err.message) } }
  async function saveShipment(id, details) { setError(''); try { await api(`/admin/orders/${id}`, { method: 'PATCH', body: JSON.stringify(details) }); await reload() } catch (err) { setError(err.message) } }
  async function createCategory(categoryForm) { await api('/admin/categories', { method: 'POST', body: JSON.stringify(categoryForm) }); await reload() }
  async function saveOffer(id) {
    setError(''); const value = offerPrices[id]
    try {
      const product = products.find(item => item.id === id)
      if (!product) throw new Error('Produkti nuk u gjet.')
      if (value !== '' && Number(value) >= product.regularPrice / 100) throw new Error('Offer price must be lower than the regular price.')
      await api(`/admin/products/${id}`, { method: 'PATCH', body: JSON.stringify({ discountPrice: value === '' ? null : Math.round(Number(value) * 100) }) }); await reload()
    } catch (err) { setError(err.message) }
  }
  async function savePost(e) {
    e.preventDefault(); setError('')
    const slug = slugify(postForm.slug || postForm.title)
    try {
      await api(editingPost ? `/admin/blog/${editingPost}` : '/admin/blog', { method: editingPost ? 'PATCH' : 'POST', body: JSON.stringify({ ...postForm, slug }) })
      setPostForm(emptyPost); setEditingPost(''); await reload()
    } catch (err) { setError(err.message) }
  }
  async function deletePost(id) { try { await api(`/admin/blog/${id}`, { method: 'DELETE' }); await reload() } catch (err) { setError(err.message) } }
  async function publishPost(post, published) { try { await api(`/admin/blog/${post.id}`, { method: 'PATCH', body: JSON.stringify({ published }) }); await reload() } catch (err) { setError(err.message) } }
  function editPost(post) {
    setEditingPost(post.id)
    setPostForm({ title: post.title ?? '', slug: post.slug ?? '', excerpt: post.excerpt ?? '', content: post.content ?? '', imageUrl: post.imageUrl ?? '', published: Boolean(post.published) })
  }

  if (!token) return <main className="page-container"><div className="page-heading"><p className="eyebrow">ROYAL JEWELRY / ADMIN</p><h1>Hyrje <em>administratori</em></h1><p>Kërkohet llogaria e administratorit të krijuar në API.</p></div><form className="admin-login" onSubmit={login}><label>Email<input required type="email" autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} /></label><label>Fjalëkalimi<input required type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} /></label>{error && <p role="alert">{error}</p>}<button className="button-dark">Hyr në panel</button></form></main>

  const tabs = [['overview', 'Përmbledhje', LayoutDashboard], ['products', 'Produktet', Package], ['inventory', 'Stoku', Boxes], ['categories', 'Kategoritë', Layers], ['offers', 'Ofertat', Tag], ['invoices', 'Faturat', FileText], ['returns', 'Kthimet', RotateCcw], ['customers', 'Klientët', Users], ['reports', 'Raportet', BarChart3], ['blog', 'Blogu', BookOpen], ['announcement', 'Shiriti njoftues', Megaphone], ['messages', 'Mesazhet', Mail], ['newsletter', 'Email marketing', Mail], ['settings', 'Cilësimet', Settings], ['security', 'Siguria', Shield], ['orders', 'Porositë', ShoppingBag]]

  return <main className="admin-layout"><aside className="admin-sidebar"><Link to="/" className="admin-logo"><Box /> ROYAL <i>ADMIN</i></Link><p>MENAXHIMI</p>{tabs.map(([id, label, Icon]) => <button key={id} className={tab === id ? 'selected' : ''} onClick={() => setTab(id)}><Icon size={17} />{label}</button>)}<button onClick={logout} className="admin-exit"><LogOut size={16} /> Dil</button></aside><section className="admin-main"><div className="admin-heading"><div><p className="eyebrow">ROYAL JEWELRY / ADMINISTRATION</p><h1>{tabs.find(([id]) => id === tab)?.[1]}</h1></div><button className="button-outline" onClick={reload}>Rifresko</button></div>{error && <p className="admin-error" role="alert">{error}</p>}

    <TabBoundary resetKey={tab}>

    {tab === 'overview' && overview && (
      <>
        <div className="admin-stats">
          <Stat icon={BarChart3} label="Të ardhura të paguara" value={formatPrice((overview.revenue ?? 0) / 100)} note="Të ardhura të konfirmuara" />
          <Stat icon={ShoppingBag} label="Porosi" value={overview.orders ?? 0} note={`${overview.paid ?? 0} të paguara`} />
          <Stat icon={Package} label="Produkte aktive" value={overview.products ?? 0} note="Në katalog" />
          <Stat icon={Package} label="Stok i ulët" value={overview.lowStock ?? 0} note="Në minimum ose nën minimum" />
        </div>
        <div className="admin-panel">
          <h2>Porositë e fundit</h2>
          <OrderTable orders={orders.slice(0, 8)} onStatus={changeOrder} onPayment={markBankTransferPaid} onShipment={saveShipment} />
        </div>
      </>
    )}

    {tab === 'products' && <><div className="admin-panel"><h2>{editingProduct ? 'Redakto produktin' : 'Shto produkt'}</h2><form className="admin-product-form" onSubmit={createProduct}><label>Emri *<input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label><label>SKU *<input required value={form.sku} onChange={e => setForm({ ...form, sku: e.target.value })} /></label><label>Kategoria<select required value={form.categoryId} onChange={e => setForm({ ...form, categoryId: e.target.value })}>{categories.map(c => <option value={c.id} key={c.id}>{c.name}</option>)}</select></label><label>Çmimi (€) *<input required type="number" min="0.01" step="0.01" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} /></label><label>Çmimi i ofertës (€)<input type="number" min="0.01" step="0.01" value={form.discountPrice} onChange={e => setForm({ ...form, discountPrice: e.target.value })} /></label><label>Stoku *<input required type="number" min="0" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} /></label><label>Materiali<input value={form.material} onChange={e => setForm({ ...form, material: e.target.value })} /></label><label>Pastërtia / karati<input value={form.purity} onChange={e => setForm({ ...form, purity: e.target.value })} /></label><label>Ngjyra<input value={form.color} onChange={e => setForm({ ...form, color: e.target.value })} /></label><label>Pesha (g)<input type="number" min="0.01" step="0.01" value={form.weightGrams} onChange={e => setForm({ ...form, weightGrams: e.target.value })} /></label><label className="field-full">Fotot (URL, të ndara me presje)<input value={form.image} placeholder="https://…/foto.jpg, https://…/foto-2.jpg" onChange={e => setForm({ ...form, image: e.target.value })} /></label><label className="field-full">Përshkrimi<textarea rows="3" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></label><button className="button-dark"><Plus size={16} />{editingProduct ? 'Ruaj ndryshimet' : 'Shto produktin'}</button>{editingProduct && <button type="button" className="button-outline" onClick={cancelProductEdit}>Anulo</button>}</form></div><div className="admin-panel"><h2>Import / eksport i katalogut</h2><p className="admin-help">Shkarko katalogun si CSV që hapet në Excel, importo një skedar të plotësuar, ose ruaj katalogun si PDF. Produktet me të njëjtin SKU përditësohen; SKU-të e reja shtohen.</p><div className="catalog-tools"><button type="button" className="button-outline" onClick={exportProductsCsv}><Download size={15} /> Eksporto Excel (CSV)</button><label className="button-outline catalog-import-button"><Upload size={15} /> Importo Excel (CSV)<input type="file" accept=".csv,text/csv" onChange={importProductsCsv} /></label><button type="button" className="button-outline" onClick={exportProductsPdf}><FileDown size={15} /> Eksporto PDF</button></div></div><div className="admin-panel"><h2>Katalogu ({products.length})</h2><p className="admin-help">Kontrollo produktet që shfaqen te faqja “Të rejat” nga kolona përkatëse.</p><ProductTable products={products} onEdit={editProduct} onArchive={archiveProduct} onToggleNewArrival={toggleNewArrival} /></div></>}
    {tab === 'categories' && <CategoryManager categories={categories} onCreate={createCategory} />}
    {tab === 'offers' && <><div className="admin-panel"><h2>Menaxho ofertat</h2><p className="admin-help">Vendos një çmim më të ulët se çmimi bazë për ta shfaqur produktin te Ofertat. Lëre bosh për ta hequr ofertën.</p><OfferTable products={products.filter(p => p.active)} prices={offerPrices} setPrices={setOfferPrices} onSave={saveOffer} /></div><OfferPdfBuilder products={products.filter(p => p.active && p.discountPrice != null)} /></>}
    {tab === 'invoices' && <InvoiceBuilder orders={orders} settings={storeSettings} />}
    {tab === 'customers' && <CustomerDirectory />}
    {tab === 'inventory' && <InventoryManager />}
    {tab === 'returns' && <ReturnsManager orders={orders} onRefund={async order => { const reason = window.prompt(`Arsyeja e kthimit për porosinë ${order.orderNumber}:`); if (reason === null) return; if (!reason.trim()) { setError('Shëno arsyen e kthimit.'); return } if (window.confirm(`Të regjistrohet kthimi për porosinë ${order.orderNumber}? Stoku do të rikthehet.`)) await changeOrder(order.id, 'REFUNDED', { returnReason: reason.trim() }) }} />}
    {tab === 'reports' && <SalesReports />}
    {tab === 'settings' && <><StoreSettings initialSettings={storeSettings} onSaved={setStoreSettings} /><EmailIntegration /></>}
    {tab === 'security' && <SecurityCenter />}

    {tab === 'blog' && (
      <div className="space-y-8">
        {/* Blog heading */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-700">Royal Jewelry / Content Management</p>
            <h2 className="mt-2 font-serif text-3xl text-stone-900">Menaxhimi i blogut</h2>
            <p className="mt-2 text-sm text-stone-500">Krijo, redakto dhe publiko artikuj për faqen Royal Jewelry.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => { setEditingPost(''); setPostForm(emptyPost) }} className="inline-flex items-center gap-2 rounded-xl bg-stone-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-amber-800">
              <Plus size={17} />
              Artikull i ri
            </button>
          </div>
        </div>

        {/* Blog statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between"><span className="text-sm text-stone-500">Gjithsej artikuj</span><BookOpen className="text-amber-700" size={21} /></div>
            <p className="mt-3 text-3xl font-semibold text-stone-900">{posts.length}</p>
            <p className="mt-1 text-xs text-stone-400">Artikuj në sistem</p>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between"><span className="text-sm text-stone-500">Të publikuar</span><BookOpen className="text-green-700" size={21} /></div>
            <p className="mt-3 text-3xl font-semibold text-stone-900">{posts.filter(post => post.published).length}</p>
            <p className="mt-1 text-xs text-stone-400">Artikuj publikë</p>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between"><span className="text-sm text-stone-500">Drafts</span><FileText className="text-orange-600" size={21} /></div>
            <p className="mt-3 text-3xl font-semibold text-stone-900">{posts.filter(post => !post.published).length}</p>
            <p className="mt-1 text-xs text-stone-400">Në pritje të publikimit</p>
          </div>
        </div>

        {/* Blog editor */}
        <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
          <div className="border-b border-stone-100 bg-[#faf8f4] px-6 py-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-amber-100 p-2.5 text-amber-800"><FileText size={20} /></div>
              <div>
                <h3 className="font-serif text-xl text-stone-900">{editingPost ? 'Redakto artikullin' : 'Krijo artikull të ri'}</h3>
                <p className="mt-1 text-xs text-stone-500">Plotëso informacionet e artikullit.</p>
              </div>
            </div>
          </div>

          <form onSubmit={savePost} className="space-y-6 p-6">
            <div className="grid gap-5 md:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-stone-700">Titulli i artikullit *</span>
                <input required maxLength={180} value={postForm.title} onChange={e => setPostForm({ ...postForm, title: e.target.value })} placeholder="p.sh. Si të kujdeseni për bizhuteritë tuaja" className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-800 outline-none transition placeholder:text-stone-400 focus:border-amber-600 focus:ring-2 focus:ring-amber-100" />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-stone-700">URL Slug</span>
                <input value={postForm.slug} onChange={e => setPostForm({ ...postForm, slug: e.target.value })} placeholder="kujdesi-per-bizhuterite" className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-800 outline-none transition placeholder:text-stone-400 focus:border-amber-600 focus:ring-2 focus:ring-amber-100" />
                <span className="mt-1.5 block text-xs text-stone-400">Nëse lihet bosh, krijohet automatikisht nga titulli.</span>
              </label>
            </div>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-stone-700">Përmbledhja *</span>
              <textarea required rows={3} maxLength={500} value={postForm.excerpt} onChange={e => setPostForm({ ...postForm, excerpt: e.target.value })} placeholder="Një përshkrim i shkurtër për artikullin..." className="w-full resize-y rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-800 outline-none transition placeholder:text-stone-400 focus:border-amber-600 focus:ring-2 focus:ring-amber-100" />
              <span className="mt-1 block text-right text-xs text-stone-400">{(postForm.excerpt ?? '').length}/500</span>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-stone-700">Përmbajtja e artikullit *</span>
              <textarea required rows={12} maxLength={30000} value={postForm.content} onChange={e => setPostForm({ ...postForm, content: e.target.value })} placeholder="Shkruaj përmbajtjen e plotë të artikullit këtu..." className="w-full resize-y rounded-xl border border-stone-200 bg-white px-4 py-4 text-sm leading-7 text-stone-800 outline-none transition placeholder:text-stone-400 focus:border-amber-600 focus:ring-2 focus:ring-amber-100" />
              <span className="mt-1 block text-right text-xs text-stone-400">{(postForm.content ?? '').length}/30000</span>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-stone-700">Fotografia kryesore</span>
              <input type="url" value={postForm.imageUrl} onChange={e => setPostForm({ ...postForm, imageUrl: e.target.value })} placeholder="https://example.com/image.jpg" className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-800 outline-none transition placeholder:text-stone-400 focus:border-amber-600 focus:ring-2 focus:ring-amber-100" />
              {postForm.imageUrl && (
                <div className="mt-4 overflow-hidden rounded-xl border border-stone-200 bg-stone-50 p-2">
                  <img src={postForm.imageUrl} alt="Parapamje e fotos së artikullit" className="h-52 w-full rounded-lg object-cover" onError={e => { e.currentTarget.style.display = 'none' }} />
                </div>
              )}
            </label>

            <div className="flex flex-col justify-between gap-4 rounded-xl border border-stone-200 bg-[#faf8f4] p-4 sm:flex-row sm:items-center">
              <label className="flex cursor-pointer items-start gap-3">
                <input type="checkbox" checked={Boolean(postForm.published)} onChange={e => setPostForm({ ...postForm, published: e.target.checked })} className="mt-1 h-4 w-4 accent-amber-700" />
                <span>
                  <span className="block text-sm font-semibold text-stone-800">Publiko artikullin</span>
                  <span className="mt-1 block text-xs text-stone-500">Artikulli do të shfaqet publikisht në blog pasi të ruhet.</span>
                </span>
              </label>
              <div className="flex flex-wrap gap-2">
                {editingPost && (
                  <button type="button" onClick={() => { setEditingPost(''); setPostForm(emptyPost) }} className="rounded-xl border border-stone-300 px-5 py-3 text-sm font-medium text-stone-700 transition hover:bg-stone-100">Anulo</button>
                )}
                <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-xl bg-stone-900 px-6 py-3 text-sm font-medium text-white transition hover:bg-amber-800">
                  <Plus size={16} />
                  {editingPost ? 'Ruaj ndryshimet' : 'Krijo artikullin'}
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Articles list */}
        <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-stone-100 px-6 py-5 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-serif text-xl text-stone-900">Artikujt e blogut</h3>
              <p className="mt-1 text-sm text-stone-500">Menaxho të gjithë artikujt e Royal Jewelry.</p>
            </div>
            <span className="w-fit rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800">{posts.length} artikuj</span>
          </div>
          <BlogTable posts={posts} onEdit={editPost} onDelete={deletePost} onPublish={publishPost} />
        </div>
      </div>
    )}

    {tab === 'orders' && <div className="admin-panel"><h2>Të gjitha porositë</h2><OrderTable orders={orders} onStatus={changeOrder} onPayment={markBankTransferPaid} onShipment={saveShipment} /></div>}
    {tab === 'announcement' && <AnnouncementSettings />}
    {tab === 'messages' && <ContactMessages />}
    {tab === 'newsletter' && <NewsletterCampaign />}

    </TabBoundary>
  </section></main>
}
function AnnouncementSettings() {
  const [form, setForm] = useState({
    en: 'FREE SHIPPING ON ORDERS OVER €100 · TIMELESS ELEGANCE',
    de: 'KOSTENLOSER VERSAND AB 100 € · ZEITLOSE ELEGANZ',
    fr: 'LIVRAISON OFFERTE DÈS 100 € · ÉLÉGANCE INTEMPORELLE'
  })
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), [saved, setSaved] = useState(false)
  useEffect(() => { api('/admin/announcement').then(data => setForm(current => ({ ...current, ...(data?.announcement ?? {}) }))).catch(err => setError(err.message)) }, [])
  async function save(event) {
    event.preventDefault(); setBusy(true); setError(''); setSaved(false)
    try {
      const result = await api('/admin/announcement', { method: 'PUT', body: JSON.stringify(form) })
      setForm(current => ({ ...current, ...(result?.announcement ?? {}) })); setSaved(true)
    } catch (err) { setError(err.message) } finally { setBusy(false) }
  }
  return <div className="admin-panel"><h2>Teksti i shiritit njoftues</h2><p className="admin-help">Ndrysho mesazhin që shfaqet mbi menynë e faqes. Fushat zgjidhen sipas gjuhës së vizitorit. Lëri bosh për ta fshehur shiritin në atë gjuhë.</p><form className="admin-product-form announcement-settings-form" onSubmit={save}><label>Anglisht<input maxLength="160" value={form.en ?? ''} onChange={e => setForm({ ...form, en: e.target.value })} /></label><label>Gjermanisht<input maxLength="160" value={form.de ?? ''} onChange={e => setForm({ ...form, de: e.target.value })} /></label><label>Frëngjisht<input maxLength="160" value={form.fr ?? ''} onChange={e => setForm({ ...form, fr: e.target.value })} /></label>{error && <p className="admin-error field-full" role="alert">{error}</p>}{saved && <p className="admin-help field-full" role="status">Ndryshimet u ruajtën me sukses.</p>}<button className="button-dark" disabled={busy}>{busy ? 'Duke ruajtur…' : 'Ruaj shiritin'}</button></form></div>
}
function CustomerDirectory() {
  const [customers, setCustomers] = useState([]), [error, setError] = useState(''), [query, setQuery] = useState('')
  useEffect(() => { api('/admin/customers').then(data => setCustomers(asArray(data?.customers))).catch(err => setError(err.message)) }, [])
  const filtered = customers.filter(customer => `${customer.name ?? ''} ${customer.email ?? ''} ${customer.phone || ''}`.toLowerCase().includes(query.toLowerCase()))
  return <div className="admin-panel"><h2>Klientët ({filtered.length})</h2><p className="admin-help">Llogaritë e regjistruara dhe klientët që kanë porositur si vizitorë.</p>{error && <p className="admin-error" role="alert">{error}</p>}<label className="admin-search">Kërko klientin<input value={query} onChange={event => setQuery(event.target.value)} placeholder="Emri, email ose telefoni" /></label><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>KLIENTI</th><th>KONTAKTI</th><th>POROSI</th><th>VLERA E POROSIVE</th><th>REGJISTRUAR</th><th>LLOJI</th></tr></thead><tbody>{filtered.map(customer => <tr key={customer.id}><td>{customer.name}</td><td>{customer.email}<small>{customer.phone || '—'}</small></td><td>{customer.orderCount ?? 0}</td><td>{formatPrice((customer.orderValue ?? 0) / 100)}</td><td>{customer.createdAt ? new Date(customer.createdAt).toLocaleDateString() : '—'}</td><td>{customer.guest ? 'Vizitor' : 'Llogari'}</td></tr>)}</tbody></table></div></div>
}
function InventoryManager() {
  const [data, setData] = useState({ products: [], movements: [] }), [stock, setStock] = useState({}), [reason, setReason] = useState({}), [error, setError] = useState(''), [saved, setSaved] = useState('')
  const reload = useCallback(async () => {
    const result = await api('/admin/inventory')
    const list = asArray(result?.products)
    setData({ products: list, movements: asArray(result?.movements) })
    setStock(Object.fromEntries(list.map(product => [product.id, String(product.stock ?? 0)])))
  }, [])
  useEffect(() => { reload().catch(err => setError(err.message)) }, [reload])
  async function adjust(product) {
    setError(''); setSaved('')
    const nextStock = Number(stock[product.id])
    if (!Number.isInteger(nextStock) || nextStock < 0 || !reason[product.id]?.trim()) { setError(`Vendos stok të vlefshëm dhe arsyen për ${product.name}.`); return }
    try { await api(`/admin/inventory/${product.id}`, { method: 'PATCH', body: JSON.stringify({ stock: nextStock, reason: reason[product.id].trim() }) }); setSaved(`Stoku i ${product.name} u përditësua.`); setReason(current => ({ ...current, [product.id]: '' })); await reload() } catch (err) { setError(err.message) }
  }
  const lowStock = data.products.filter(product => product.stock <= (product.minStock ?? 3))
  return <><div className="admin-stats"><Stat icon={Boxes} label="Produkte aktive" value={data.products.length} note="Në katalog" /><Stat icon={Package} label="Stok i ulët" value={lowStock.length} note="Në ose nën minimum" /></div><div className="admin-panel"><h2>Kontrollo dhe përditëso stokun</h2><p className="admin-help">Çdo ndryshim ruhet në historikun e inventarit. Shëno arsyen për gjurmim.</p>{error && <p className="admin-error" role="alert">{error}</p>}{saved && <p className="admin-help" role="status">{saved}</p>}<div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>PRODUKTI</th><th>KATEGORIA</th><th>STOKU AKTUAL</th><th>STOKU I RI</th><th>ARSYEJA</th><th></th></tr></thead><tbody>{data.products.map(product => <tr key={product.id}><td>{product.name}<small>{product.sku}</small></td><td>{product.category?.name}</td><td className={lowStock.includes(product) ? 'stock-low' : ''}>{product.stock}{lowStock.includes(product) && <small>Stok i ulët</small>}</td><td><input className="inventory-number" type="number" min="0" step="1" value={stock[product.id] ?? ''} onChange={event => setStock(current => ({ ...current, [product.id]: event.target.value }))} /></td><td><input className="inventory-reason" maxLength="200" value={reason[product.id] || ''} onChange={event => setReason(current => ({ ...current, [product.id]: event.target.value }))} placeholder="p.sh. Furnizim" /></td><td><button className="button-outline" onClick={() => adjust(product)}>Ruaj</button></td></tr>)}</tbody></table></div></div><div className="admin-panel"><h2>Historiku i stokut</h2><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>DATA</th><th>PRODUKTI</th><th>NDRYSHIMI</th><th>ARSYEJA</th></tr></thead><tbody>{data.movements.map(movement => <tr key={movement.id}><td>{movement.createdAt ? new Date(movement.createdAt).toLocaleString() : '—'}</td><td>{movement.product?.name}<small>{movement.product?.sku}</small></td><td>{movement.quantity > 0 ? `+${movement.quantity}` : movement.quantity}</td><td>{movement.reason}</td></tr>)}</tbody></table></div></div></>
}
function ReturnsManager({ orders, onRefund }) {
  const eligible = asArray(orders).filter(order => ['DELIVERED', 'REFUNDED'].includes(order.status))
  return <div className="admin-panel"><h2>Kthimet dhe rimbursimet</h2><p className="admin-help">Shëno arsyen për historikun. Ky veprim përditëson statusin e porosisë dhe rikthen stokun; rimbursimi real i pagesës kryhet te ofruesi i pagesës.</p><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>POROSIA</th><th>KLIENTI</th><th>TOTALI</th><th>PAGESA</th><th>STATUSI</th><th>VEPRIMI</th></tr></thead><tbody>{eligible.map(order => <tr key={order.id}><td>{order.orderNumber}<small>{new Date(order.createdAt).toLocaleDateString()}</small></td><td>{order.customerName}<small>{order.email}</small></td><td>{formatPrice(order.total / 100)}</td><td>{order.paymentStatus}</td><td>{order.status}</td><td>{order.status === 'DELIVERED' ? <button className="button-outline" onClick={() => onRefund(order)}>Regjistro kthimin</button> : 'U regjistrua'}</td></tr>)}</tbody></table></div>{!eligible.length && <p className="admin-help">Nuk ka porosi të dorëzuara ose të kthyera.</p>}</div>
}
function SalesReports() {
  const date = new Date(), toDefault = date.toISOString().slice(0, 10), fromDate = new Date(date); fromDate.setDate(date.getDate() - 29)
  const [from, setFrom] = useState(fromDate.toISOString().slice(0, 10)), [to, setTo] = useState(toDefault), [report, setReport] = useState(null), [error, setError] = useState(''), [busy, setBusy] = useState(false)
  async function load(event) { event?.preventDefault(); setBusy(true); setError(''); try { setReport(await api(`/admin/reports?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`)) } catch (err) { setError(err.message) } finally { setBusy(false) } }
  useEffect(() => { load() }, [])
  return <><div className="admin-panel"><h2>Raporti i shitjeve</h2><form className="report-filter" onSubmit={load}><label>Nga<input required type="date" value={from} onChange={event => setFrom(event.target.value)} /></label><label>Deri<input required type="date" value={to} onChange={event => setTo(event.target.value)} /></label><button className="button-dark" disabled={busy}>{busy ? 'Duke ngarkuar…' : 'Shfaq raportin'}</button></form>{error && <p className="admin-error" role="alert">{error}</p>}</div>{report && <><div className="admin-stats"><Stat icon={ShoppingBag} label="Porosi" value={report.orderCount ?? 0} note="Në periudhën e zgjedhur" /><Stat icon={BarChart3} label="Të ardhura të paguara" value={formatPrice((report.paidRevenue ?? 0) / 100)} note={`${report.paidOrderCount ?? 0} porosi të paguara`} /><Stat icon={ShoppingBag} label="Në pritje të pagesës" value={report.pendingOrderCount ?? 0} note="Porosi" /><Stat icon={RotateCcw} label="Të anuluara / rimbursuara" value={report.cancelledOrderCount ?? 0} note="Porosi" /></div><div className="admin-panel"><h2>Shitjet ditore</h2><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>DATA</th><th>POROSI</th><th>TË ARDHURA TË PAGUARA</th></tr></thead><tbody>{asArray(report.days).map(day => <tr key={day.date}><td>{new Date(`${day.date}T00:00:00`).toLocaleDateString()}</td><td>{day.orders}</td><td>{formatPrice((day.revenue ?? 0) / 100)}</td></tr>)}</tbody></table></div></div><div className="admin-panel"><h2>Produktet më të shitura</h2><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>PRODUKTI</th><th>SASIA</th><th>VLERA</th></tr></thead><tbody>{asArray(report.bestSellers).map(item => <tr key={item.name}><td>{item.name}</td><td>{item.quantity}</td><td>{formatPrice((item.revenue ?? 0) / 100)}</td></tr>)}</tbody></table></div></div></>}</>
}
function StoreSettings({ initialSettings, onSaved }) {
  const defaults = { businessName: 'Royal Jewelry', email: 'info@royaljewelry.com', phone: '', address: '', taxId: '', currency: 'EUR' }
  const [form, setForm] = useState({ ...defaults, ...(initialSettings || {}) }), [error, setError] = useState(''), [saved, setSaved] = useState(false), [busy, setBusy] = useState(false)
  useEffect(() => { if (initialSettings) setForm(current => ({ ...defaults, ...current, ...initialSettings })) }, [initialSettings])
  async function save(event) { event.preventDefault(); setBusy(true); setError(''); setSaved(false); try { const result = await api('/admin/store-settings', { method: 'PUT', body: JSON.stringify(form) }); const next = { ...defaults, ...(result?.settings ?? {}) }; setForm(next); onSaved(next); setSaved(true) } catch (err) { setError(err.message) } finally { setBusy(false) } }
  return <div className="admin-panel"><h2>Të dhënat e biznesit</h2><p className="admin-help">Këto të dhëna ruhen për përdorim në dokumentet dhe faturat e dyqanit.</p><form className="admin-product-form" onSubmit={save}><label>Emri i biznesit<input required maxLength="120" value={form.businessName ?? ''} onChange={event => setForm({ ...form, businessName: event.target.value })} /></label><label>Email<input required type="email" maxLength="180" value={form.email ?? ''} onChange={event => setForm({ ...form, email: event.target.value })} /></label><label>Telefoni<input maxLength="40" value={form.phone ?? ''} onChange={event => setForm({ ...form, phone: event.target.value })} /></label><label>Numri fiskal<input maxLength="80" value={form.taxId ?? ''} onChange={event => setForm({ ...form, taxId: event.target.value })} /></label><label className="field-full">Adresa e biznesit<input maxLength="250" value={form.address ?? ''} onChange={event => setForm({ ...form, address: event.target.value })} /></label>{error && <p className="admin-error field-full" role="alert">{error}</p>}{saved && <p className="admin-help field-full" role="status">Cilësimet u ruajtën.</p>}<button className="button-dark" disabled={busy}>{busy ? 'Duke ruajtur…' : 'Ruaj cilësimet'}</button></form></div>
}
function SecurityCenter() {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' }), [logs, setLogs] = useState([]), [error, setError] = useState(''), [saved, setSaved] = useState(false), [busy, setBusy] = useState(false)
  const reload = useCallback(async () => { const result = await api('/admin/audit-logs'); setLogs(asArray(result?.logs)) }, [])
  useEffect(() => { reload().catch(err => setError(err.message)) }, [reload])
  async function changePassword(event) { event.preventDefault(); setBusy(true); setError(''); setSaved(false); if (form.newPassword !== form.confirmPassword) { setError('Fjalëkalimet e reja nuk përputhen.'); setBusy(false); return } try { const result = await api('/admin/password', { method: 'PUT', body: JSON.stringify({ currentPassword: form.currentPassword, newPassword: form.newPassword }) }); if (result?.token) localStorage.setItem('royal-token', result.token); setForm({ currentPassword: '', newPassword: '', confirmPassword: '' }); setSaved(true); await reload() } catch (err) { setError(err.message) } finally { setBusy(false) } }
  return <><div className="admin-panel"><h2>Ndrysho fjalëkalimin</h2><p className="admin-help">Fjalëkalimi i ri duhet të ketë të paktën 12 karaktere, një shkronjë të vogël, një të madhe dhe një numër.</p><form className="admin-product-form" onSubmit={changePassword}><label>Fjalëkalimi aktual<input required type="password" autoComplete="current-password" value={form.currentPassword} onChange={event => setForm({ ...form, currentPassword: event.target.value })} /></label><label>Fjalëkalimi i ri<input required minLength="12" type="password" autoComplete="new-password" value={form.newPassword} onChange={event => setForm({ ...form, newPassword: event.target.value })} /></label><label>Konfirmo fjalëkalimin<input required minLength="12" type="password" autoComplete="new-password" value={form.confirmPassword} onChange={event => setForm({ ...form, confirmPassword: event.target.value })} /></label>{error && <p className="admin-error field-full" role="alert">{error}</p>}{saved && <p className="admin-help field-full" role="status">Fjalëkalimi u ndryshua.</p>}<button className="button-dark" disabled={busy}>{busy ? 'Duke ruajtur…' : 'Ndrysho fjalëkalimin'}</button></form></div><div className="admin-panel"><h2>Historiku i veprimeve ({logs.length})</h2><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>DATA</th><th>ADMINISTRATORI</th><th>VEPRIMI</th><th>SEKSIONI</th><th>ID</th></tr></thead><tbody>{logs.map(log => <tr key={log.id}><td>{log.createdAt ? new Date(log.createdAt).toLocaleString() : '—'}</td><td>{log.adminEmail || '—'}</td><td>{log.action}</td><td>{log.entity}</td><td>{log.entityId || '—'}</td></tr>)}</tbody></table></div></div></>
}
function EmailIntegration() {
  const [status, setStatus] = useState(null), [error, setError] = useState(''), [sending, setSending] = useState(false), [sentTo, setSentTo] = useState('')
  useEffect(() => { api('/admin/email-status').then(setStatus).catch(err => setError(err.message)) }, [])
  async function sendTest() { setSending(true); setError(''); setSentTo(''); try { const result = await api('/admin/email-test', { method: 'POST', body: JSON.stringify({}) }); setSentTo(result?.to ?? '') } catch (err) { setError(err.message) } finally { setSending(false) } }
  return <div className="admin-panel"><h2>Integrimi i email-it</h2><p className="admin-help">Ofruesi aktiv: <b>{status?.provider || 'Duke kontrolluar…'}</b>{status?.from ? ` · Dërguesi: ${status.from}` : ''}</p><p className="admin-help">{status?.configured ? 'Dërgimi i email-it është konfiguruar.' : <>Te <code>server/.env</code> vendos SMTP_HOST, SMTP_PORT, SMTP_USER dhe SMTP_PASSWORD; pastaj rinis API-n. Krijo një App Password pasi të aktivizosh verifikimin me dy hapa në Google. <a href="https://support.google.com/accounts/answer/185833" target="_blank" rel="noreferrer">Udhëzimet e Google</a>.</>}</p>{error && <p className="admin-error" role="alert">{error}</p>}{sentTo && <p className="admin-help" role="status">Email prove u dërgua te {sentTo}.</p>}<button className="button-dark" disabled={!status?.configured || sending} onClick={sendTest}>{sending ? 'Duke dërguar…' : 'Dërgo email prove te administratori'}</button></div>
}
function CategoryManager({ categories, onCreate }) {
  const [name, setName] = useState(''), [slug, setSlug] = useState(''), [error, setError] = useState(''), [busy, setBusy] = useState(false)
  function changeName(value) {
    setName(value)
    setSlug(current => current ? current : slugify(value))
  }
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError('')
    try { await onCreate({ name: name.trim(), slug: slugify(slug) }); setName(''); setSlug('') }
    catch (err) { setError(err.message) }
    finally { setBusy(false) }
  }
  return <><div className="admin-panel"><h2>Shto kategori</h2><p className="admin-help">Kategoritë përdoren te produktet dhe koleksionet e dyqanit.</p><form className="admin-product-form" onSubmit={submit}><label>Emri i kategorisë<input required minLength="2" maxLength="80" value={name} onChange={event => changeName(event.target.value)} /></label><label>Slug URL<input required minLength="2" maxLength="100" value={slug} onChange={event => setSlug(event.target.value)} placeholder="p.sh. unaza-ari" /></label>{error && <p className="admin-error field-full" role="alert">{error}</p>}<button className="button-dark" disabled={busy || !name.trim() || !slug.trim()}>{busy ? 'Duke ruajtur…' : <><Plus size={16} /> Shto kategorinë</>}</button></form></div><div className="admin-panel"><h2>Kategoritë ({categories.length})</h2><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>EMRI</th><th>SLUG URL</th></tr></thead><tbody>{categories.map(category => <tr key={category.id}><td>{category.name}</td><td>/{category.slug}</td></tr>)}</tbody></table></div></div></>
}
function ContactMessages() {
  const [messages, setMessages] = useState([]), [loading, setLoading] = useState(true), [error, setError] = useState('')
  const reload = useCallback(async () => {
    setLoading(true); setError('')
    try { const data = await api('/admin/contact-messages'); setMessages(asArray(data?.messages)) }
    catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }, [])
  useEffect(() => { reload() }, [reload])
  async function markRead(id) {
    setError('')
    try { await api(`/admin/contact-messages/${encodeURIComponent(id)}/read`, { method: 'PATCH' }); await reload() }
    catch (err) { setError(err.message) }
  }
  return <div className="admin-panel contact-messages-panel">
    <div className="admin-messages-heading"><div><h2>Mesazhet nga formulari</h2><p className="admin-help">Kërkesat e dërguara nga faqja e kontaktit.</p></div><button className="button-outline" onClick={reload} disabled={loading}>Rifresko</button></div>
    {error && <p className="admin-error" role="alert">{error}</p>}
    {loading ? <p className="admin-help">Duke ngarkuar mesazhet…</p> : messages.length === 0 ? <div className="admin-empty"><Mail size={26} /><h2>Nuk ka mesazhe ende</h2><p>Mesazhet e reja nga formulari i kontaktit do të shfaqen këtu.</p></div> : <div className="contact-message-list">{messages.map(message => <article className={`contact-message-card ${message.status === 'new' ? 'is-new' : ''}`} key={message.id}><div className="contact-message-top"><div><h3>{message.name}</h3><a href={`mailto:${message.email}`}>{message.email}</a></div><div className="contact-message-meta"><time dateTime={message.createdAt}>{message.createdAt ? new Date(message.createdAt).toLocaleString() : '—'}</time><span className={`contact-message-status ${message.status === 'new' ? 'is-new' : ''}`}>{message.status === 'new' ? 'E re' : 'E lexuar'}</span></div></div><p>{message.message}</p>{message.status === 'new' && <button className="button-outline" onClick={() => markRead(message.id)}>Shëno si të lexuar</button>}</article>)}</div>}
  </div>
}
function NewsletterCampaign() {
  const [subscribers, setSubscribers] = useState([]), [configured, setConfigured] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState(''), [result, setResult] = useState('')
  const [form, setForm] = useState({ subject: '', message: '', buttonLabel: 'Shiko ofertat', link: `${window.location.origin}/offers` })
  useEffect(() => { api('/admin/newsletter').then(data => { setSubscribers(asArray(data?.subscribers)); setConfigured(Boolean(data?.configured)) }).catch(err => setError(err.message)) }, [])
  async function send(event) {
    event.preventDefault(); setBusy(true); setError(''); setResult('')
    try {
      const response = await api('/admin/newsletter/campaign', { method: 'POST', body: JSON.stringify(form) })
      setResult(`Emaili u dërgua te ${response?.sent ?? 0} abonentë. Dështuan: ${response?.failed ?? 0}.`)
    } catch (err) { setError(err.message) } finally { setBusy(false) }
  }
  return <><div className="admin-panel newsletter-admin-summary"><div><p className="eyebrow">ROYAL JEWELRY / NEWSLETTER</p><h2>Abonentët e newsletter-it</h2><p className="admin-help">Fushatat dërgohen vetëm te abonentët që kanë dhënë pëlqimin për email-e promovuese.</p></div><strong>{subscribers.length}</strong></div><div className="admin-panel"><h2>Krijo fushatë promocionale</h2><p className="admin-help">{configured ? 'Shërbimi i email-it është konfiguruar.' : 'Dërgimi nuk është konfiguruar ende. Konfiguro SMTP (Gmail) ose Resend në API.'}</p><form className="admin-product-form newsletter-campaign-form" onSubmit={send}><label className="field-full">Subjekti<input required minLength="3" maxLength="140" value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} /></label><label className="field-full">Mesazhi<textarea required minLength="10" maxLength="4000" rows="7" value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} /></label><label>Teksti i butonit<input required maxLength="60" value={form.buttonLabel} onChange={e => setForm({ ...form, buttonLabel: e.target.value })} /></label><label className="field-full">Lidhja e butonit<input required type="url" value={form.link} onChange={e => setForm({ ...form, link: e.target.value })} /></label>{error && <p className="admin-error field-full" role="alert">{error}</p>}{result && <p className="admin-help field-full" role="status">{result}</p>}<button className="button-dark" disabled={busy || !configured || subscribers.length === 0}>{busy ? 'Duke dërguar…' : `Dërgo te ${subscribers.length} abonentë`}</button></form></div></>
}
function Stat({ icon: Icon, label, value, note }) { return <div className="admin-stat"><Icon /><span>{label}</span><b>{value}</b><small>{note}</small></div> }
function InvoiceBuilder({ orders, settings }) {
  const [orderId, setOrderId] = useState(orders[0]?.id || '')
  const [dueDate, setDueDate] = useState('')
  const [note, setNote] = useState('')
  const order = orders.find(item => item.id === orderId) || orders[0]
  const invoiceNumber = order ? `FAT-${order.orderNumber}` : ''
  const printInvoice = () => {
    const oldTitle = document.title
    document.title = invoiceNumber || 'Faturë Royal Jewelry'
    window.addEventListener('afterprint', () => { document.title = oldTitle }, { once: true })
    window.print()
  }
  return <>
    <div className="admin-panel">
      <h2>Krijo faturë për klientin</h2>
      <p className="admin-help">Zgjidh një porosi ekzistuese. Fatura plotësohet me të dhënat dhe produktet e porosisë, pastaj mund ta printosh ose ta ruash si PDF.</p>
      {!orders.length ? <p className="admin-help">Nuk ka porosi për të faturuar.</p> : <div className="invoice-controls">
        <label>Porosia / klienti<select value={order?.id || ''} onChange={event => setOrderId(event.target.value)}>{orders.map(item => <option key={item.id} value={item.id}>{item.orderNumber} · {item.customerName} · {formatPrice(item.total / 100)}</option>)}</select></label>
        <label>Data e pagesës<input type="date" value={dueDate} onChange={event => setDueDate(event.target.value)} /></label>
        <label className="invoice-note">Shënim<textarea rows="2" maxLength="500" value={note} onChange={event => setNote(event.target.value)} placeholder="Shënim shtesë për klientin" /></label>
        <button className="button-dark" onClick={printInvoice}><FileText size={16} /> Printo / Ruaj si PDF</button>
      </div>}
    </div>
    {order && <div className="invoice-preview">
      <header className="invoice-header"><div><div className="invoice-brand">{settings?.businessName || 'ROYAL JEWELRY'}</div><p>{settings?.email || 'info@royaljewelry.com'}{settings?.phone ? ` · ${settings.phone}` : ''}{settings?.taxId ? ` · Nr. fiskal: ${settings.taxId}` : ''}</p>{settings?.address && <p>{settings.address}</p>}</div><div className="invoice-title"><h2>FATURË</h2><b>{invoiceNumber}</b></div></header>
      <div className="invoice-meta"><div><b>FATUAR PËR</b><strong>{order.customerName}</strong><span>{order.email || '—'}</span><span>{order.phone}</span><span>{order.address}, {order.city}</span></div><div><b>DETAJET E FATURËS</b><span>Data: {new Date(order.createdAt).toLocaleDateString()}</span><span>Porosia: {order.orderNumber}</span><span>Statusi i pagesës: {order.paymentStatus}</span>{dueDate && <span>Afati i pagesës: {new Date(`${dueDate}T00:00:00`).toLocaleDateString()}</span>}</div></div>
      <div className="admin-table-wrap"><table className="invoice-table"><thead><tr><th>PRODUKTI</th><th>SASIA</th><th>ÇMIMI</th><th>SHUMA</th></tr></thead><tbody>{asArray(order.items).map(item => <tr key={item.id}><td>{orderItemDescription(item)}<small>SKU: {item.sku}</small></td><td>{item.quantity}</td><td>{formatPrice(item.unitPrice / 100)}</td><td>{formatPrice(item.unitPrice * item.quantity / 100)}</td></tr>)}</tbody></table></div>
      <div className="invoice-totals"><div><span>Nëntotali</span><b>{formatPrice(order.subtotal / 100)}</b></div><div><span>Dërgesa</span><b>{formatPrice(order.shipping / 100)}</b></div><div className="invoice-grand-total"><span>TOTALI</span><b>{formatPrice(order.total / 100)}</b></div></div>
      {note && <p className="invoice-note-preview">{note}</p>}
      <footer className="invoice-footer">Faleminderit për blerjen tuaj · ROYAL JEWELRY</footer>
    </div>}
  </>
}
function ProductTable({ products, onEdit, onArchive, onToggleNewArrival }) { return <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>PRODUKTI</th><th>KATEGORIA</th><th>ÇMIMI</th><th>STOKU</th><th>TË REJAT</th><th>VEPRIMET</th></tr></thead><tbody>{products.map(p => <tr key={p.id}><td><div className="table-product">{p.images?.[0]?.url && <img src={p.images[0].url} alt="" />}<b>{p.name}</b></div><small>{p.sku}{p.active ? '' : ' · Arkivuar'}</small></td><td>{p.category?.name}</td><td>{formatPrice((p.discountPrice ?? p.regularPrice) / 100)}</td><td>{p.stock}</td><td><button type="button" className="button-outline" disabled={!p.active} onClick={() => onToggleNewArrival(p.id, p.newArrival)}>{p.newArrival ? 'Në faqe' : 'Shto në faqe'}</button></td><td><button type="button" className="button-outline" onClick={() => onEdit(p)}>Redakto</button> <button type="button" className="delete-button" disabled={!p.active} onClick={() => onArchive(p.id)}>Arkivo</button></td></tr>)}</tbody></table></div> }
function OfferTable({ products, prices, setPrices, onSave }) { return <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>PRODUKTI</th><th>ÇMIMI BAZË</th><th>ÇMIMI OFERTË (€)</th><th></th></tr></thead><tbody>{products.map(p => <tr key={p.id}><td>{p.name}</td><td>{formatPrice(p.regularPrice / 100)}</td><td><input aria-label={`Çmimi i ofertës për ${p.name}`} type="number" min="0.01" step="0.01" value={prices[p.id] ?? ''} onChange={e => setPrices({ ...prices, [p.id]: e.target.value })} /></td><td><button className="button-outline" onClick={() => onSave(p.id)}>Ruaj</button></td></tr>)}</tbody></table></div> }
function OfferPdfBuilder({ products }) {
  const [selected, setSelected] = useState(() => products.map(product => product.id))
  const [title, setTitle] = useState('Oferta speciale')
  const [validUntil, setValidUntil] = useState('')
  const [note, setNote] = useState('')
  const [showImage, setShowImage] = useState(true), [showRegular, setShowRegular] = useState(true), [showSavings, setShowSavings] = useState(true), [showDescription, setShowDescription] = useState(false), [showDetails, setShowDetails] = useState(true), [showSku, setShowSku] = useState(true), [showStock, setShowStock] = useState(false)
  const [preview, setPreview] = useState(false)
  useEffect(() => { setSelected(current => [...current.filter(id => products.some(product => product.id === id)), ...products.map(product => product.id).filter(id => !current.includes(id))]) }, [products])
  const items = products.filter(product => selected.includes(product.id))
  const toggle = (id, checked) => setSelected(current => checked ? [...new Set([...current, id])] : current.filter(value => value !== id))
  const toggleAll = checked => setSelected(checked ? products.map(product => product.id) : [])
  const printOffer = () => {
    const previousTitle = document.title
    document.title = title.trim() || 'Oferta Royal Jewelry'
    window.addEventListener('afterprint', () => { document.title = previousTitle }, { once: true })
    window.print()
  }
  const dateLabel = validUntil ? new Date(`${validUntil}T00:00:00`).toLocaleDateString() : ''
  return <>
    <div className="admin-panel"><h2>Krijo ofertë në PDF</h2><p className="admin-help">Zgjidh produktet me ofertë dhe vendos çfarë të shfaqet në dokument. Përdor pamjen paraprake para ruajtjes në PDF.</p>
      {!products.length ? <p className="admin-help">Nuk ka produkte me çmim oferte. Vendos çmimin te tabela më sipër.</p> : <>
        <label className="admin-checkbox offer-select-all"><input type="checkbox" checked={products.length > 0 && selected.length === products.length} onChange={e => toggleAll(e.target.checked)} /> Zgjidh të gjitha ({products.length})</label>
        <div className="offer-pdf-products">{products.map(product => <label key={product.id} className="admin-checkbox"><input type="checkbox" checked={selected.includes(product.id)} onChange={e => toggle(product.id, e.target.checked)} /> <span>{product.name} · {formatPrice(product.discountPrice / 100)}</span></label>)}</div>
        <div className="offer-pdf-settings"><label>Titulli i ofertës<input value={title} maxLength="100" onChange={e => setTitle(e.target.value)} /></label><label>Oferta vlen deri më<input type="date" value={validUntil} onChange={e => setValidUntil(e.target.value)} /></label><label className="offer-note">Shënim / kushtet<textarea rows="3" maxLength="600" placeholder="p.sh. Sasi të kufizuara" value={note} onChange={e => setNote(e.target.value)} /></label></div>
        <div className="offer-pdf-options"><strong>Shfaq në PDF</strong>{[[showImage, setShowImage, 'Fotot'], [showRegular, setShowRegular, 'Çmimi bazë'], [showSavings, setShowSavings, 'Ulja dhe përqindja e kursimit'], [showDescription, setShowDescription, 'Përshkrimi'], [showDetails, setShowDetails, 'Kategoria dhe detajet (materiali, pastërtia, pesha, ngjyra)'], [showSku, setShowSku, 'SKU'], [showStock, setShowStock, 'Stoku']].map(([checked, setter, label]) => <label key={label} className="admin-checkbox"><input type="checkbox" checked={checked} onChange={e => setter(e.target.checked)} />{label}</label>)}</div>
        <button className="button-dark" disabled={!items.length || !title.trim()} onClick={() => setPreview(true)}>Shiko ofertën paraprakisht</button>
      </>}
    </div>
    {preview && <div className="offer-preview-backdrop" role="dialog" aria-modal="true" aria-label="Pamja paraprake e PDF-së"><div className="offer-preview-toolbar"><button className="button-outline" onClick={() => setPreview(false)}>Mbyll pamjen</button><button className="button-dark" onClick={printOffer}>Ruaj / Printo si PDF</button></div><div className="offer-pdf-document"><header className="offer-pdf-header"><div className="offer-pdf-brand">ROYAL <i>JEWELRY</i></div><p>KOLEKSIONI I OFERTAVE</p></header><h1>{title}</h1>{dateLabel && <p className="offer-validity">Oferta vlen deri më {dateLabel}</p>}{note && <p className="offer-pdf-note">{note}</p>}<div className="offer-pdf-grid">{items.map(product => { const saving = product.regularPrice - product.discountPrice; const details = [product.category?.name, product.material, product.purity, product.weightGrams != null ? `${product.weightGrams} g` : null, product.color].filter(Boolean).join(' · '); return <article className="offer-pdf-item" key={product.id}>{showImage && product.images?.[0]?.url && <img src={product.images[0].url} alt={product.name} />}<div className="offer-pdf-item-info"><h2>{product.name}</h2>{showSku && <small>SKU: {product.sku}</small>}{showDetails && details && <small>{details}</small>}{showDescription && product.description && <p>{product.description}</p>}{showStock && <small>Stoku: {product.stock}</small>}<div className="offer-pdf-prices">{showRegular && <del>{formatPrice(product.regularPrice / 100)}</del>}<strong>{formatPrice(product.discountPrice / 100)}</strong>{showSavings && <span>Kurse {formatPrice(saving / 100)} ({Math.round(saving / product.regularPrice * 100)}%)</span>}</div></div></article> })}</div><footer className="offer-pdf-footer">ROYAL JEWELRY · TIMELESS ELEGANCE</footer></div></div>}
  </>
}

function BlogTable({ posts, onEdit, onDelete, onPublish }) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')

  const filteredPosts = asArray(posts).filter(post => {
    const matchesQuery = `${post.title ?? ''} ${post.slug ?? ''} ${post.excerpt ?? ''}`.toLowerCase().includes(query.toLowerCase())
    const matchesFilter = filter === 'all' || (filter === 'published' && post.published) || (filter === 'draft' && !post.published)
    return matchesQuery && matchesFilter
  })

  const confirmDelete = post => {
    if (window.confirm(`A dëshiron ta fshish artikullin "${post.title}"?`)) onDelete(post.id)
  }

  return (
    <div>
      <div className="flex flex-col gap-3 border-b border-stone-100 p-5 md:flex-row">
        <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Kërko artikullin..." className="min-w-0 flex-1 rounded-xl border border-stone-200 px-4 py-3 text-sm outline-none focus:border-amber-600 focus:ring-2 focus:ring-amber-100" />
        <select value={filter} onChange={e => setFilter(e.target.value)} className="rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-700 outline-none focus:border-amber-600">
          <option value="all">Të gjithë artikujt</option>
          <option value="published">Të publikuar</option>
          <option value="draft">Drafts</option>
        </select>
      </div>

      {filteredPosts.length === 0 ? (
        <div className="px-6 py-16 text-center">
          <BookOpen className="mx-auto text-stone-300" size={35} />
          <h3 className="mt-4 font-serif text-xl text-stone-800">Nuk u gjet asnjë artikull</h3>
          <p className="mt-2 text-sm text-stone-500">Provo një kërkim tjetër ose ndrysho filtrin.</p>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left">
              <thead className="bg-[#faf8f4] text-xs uppercase tracking-wider text-stone-500">
                <tr>
                  <th className="px-6 py-4 font-semibold">Artikulli</th>
                  <th className="px-6 py-4 font-semibold">Data</th>
                  <th className="px-6 py-4 font-semibold">Statusi</th>
                  <th className="px-6 py-4 text-right font-semibold">Veprimet</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredPosts.map(post => (
                  <tr key={post.id} className="transition hover:bg-[#faf8f4]">
                    <td className="max-w-md px-6 py-5">
                      <p className="font-medium text-stone-900">{post.title}</p>
                      <p className="mt-1 truncate text-xs text-stone-400">/blog/{post.slug}</p>
                      <p className="mt-2 line-clamp-2 text-xs text-stone-500">{post.excerpt}</p>
                    </td>
                    <td className="whitespace-nowrap px-6 py-5 text-sm text-stone-500">
                      {post.createdAt ? new Date(post.createdAt).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-6 py-5">
                      <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${post.published ? 'bg-green-50 text-green-700' : 'bg-orange-50 text-orange-700'}`}>
                        {post.published ? 'Publikuar' : 'Draft'}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => onEdit(post)} className="rounded-lg border border-stone-200 px-3 py-2 text-xs font-medium text-stone-700 transition hover:border-amber-600 hover:text-amber-800">Redakto</button>
                        <button type="button" onClick={() => onPublish(post, !post.published)} className="rounded-lg border border-stone-200 px-3 py-2 text-xs font-medium text-stone-700 transition hover:border-amber-600 hover:text-amber-800">{post.published ? 'Çpubliko' : 'Publiko'}</button>
                        <button type="button" onClick={() => confirmDelete(post)} className="rounded-lg border border-red-100 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50">Fshi</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="space-y-3 p-4 md:hidden">
            {filteredPosts.map(post => (
              <article key={post.id} className="rounded-xl border border-stone-200 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h4 className="font-medium text-stone-900">{post.title}</h4>
                    <p className="mt-1 break-all text-xs text-stone-400">/blog/{post.slug}</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${post.published ? 'bg-green-50 text-green-700' : 'bg-orange-50 text-orange-700'}`}>
                    {post.published ? 'Publikuar' : 'Draft'}
                  </span>
                </div>
                <p className="mt-3 line-clamp-3 text-sm leading-6 text-stone-500">{post.excerpt}</p>
                <p className="mt-3 text-xs text-stone-400">{post.createdAt ? new Date(post.createdAt).toLocaleDateString() : '—'}</p>
                <div className="mt-4 flex flex-wrap gap-2 border-t border-stone-100 pt-3">
                  <button type="button" onClick={() => onEdit(post)} className="rounded-lg border border-stone-200 px-3 py-2 text-xs font-medium text-stone-700">Redakto</button>
                  <button type="button" onClick={() => onPublish(post, !post.published)} className="rounded-lg border border-stone-200 px-3 py-2 text-xs font-medium text-stone-700">{post.published ? 'Çpubliko' : 'Publiko'}</button>
                  <button type="button" onClick={() => confirmDelete(post)} className="rounded-lg border border-red-100 px-3 py-2 text-xs font-medium text-red-600">Fshi</button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
const orderTransitions = { PENDING: ['CONFIRMED', 'CANCELLED'], CONFIRMED: ['PROCESSING', 'CANCELLED'], PROCESSING: ['SHIPPED', 'CANCELLED'], SHIPPED: ['DELIVERED'], DELIVERED: ['REFUNDED'], CANCELLED: [], REFUNDED: [] }
function orderItemDescription(item) { let configuration = ''; if (item.configuration) { try { const value = typeof item.configuration === 'string' ? JSON.parse(item.configuration) : item.configuration; configuration = [value.chainLength, value.material, value.pendant, value.designNote, value.designReference].filter(Boolean).join(' · ') } catch {} } return `${item.quantity} × ${item.name}${configuration ? ` — ${configuration}` : ''}` }
function OrderTable({ orders, onStatus, onPayment, onShipment }) {
  return <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>POROSIA</th><th>KLIENTI</th><th>TOTALI</th><th>STATUSI</th><th>PAGESA</th><th>PËRDITËSO</th><th>DËRGESA / GJURMIMI</th></tr></thead><tbody>{asArray(orders).length ? asArray(orders).map(order => <OrderRow key={order.id} order={order} onStatus={onStatus} onPayment={onPayment} onShipment={onShipment} />) : <tr><td colSpan={7} className="admin-help">Ende nuk ka porosi. Porosite e reja do te shfaqen ketu.</td></tr>}</tbody></table></div>
}
function OrderRow({ order, onStatus, onPayment, onShipment }) {
  const [courier, setCourier] = useState(order.shipment?.courier || '')
  const [trackingNumber, setTrackingNumber] = useState(order.shipment?.trackingNumber || '')
  useEffect(() => {
    setCourier(order.shipment?.courier || '')
    setTrackingNumber(order.shipment?.trackingNumber || '')
  }, [order.shipment?.courier, order.shipment?.trackingNumber])
  return <tr>
    <td>{order.orderNumber}<small>{new Date(order.createdAt).toLocaleDateString()}</small>{asArray(order.items).map(item => <small key={item.id}>{orderItemDescription(item)}</small>)}</td>
    <td>{order.customerName}<small>{order.email}</small><small>{order.phone}</small><small>{order.city}</small></td>
    <td>{formatPrice(order.total / 100)}</td>
    <td>{order.status}</td>
    <td>{order.paymentStatus}<small>{order.payment?.provider}</small>{order.payment?.provider === 'bank_transfer' && order.payment.status === 'PENDING' && !['CANCELLED', 'REFUNDED'].includes(order.status) && <button className="payment-confirm-button" onClick={() => onPayment(order.id)}>Konfirmo transfertën</button>}</td>
    <td><select aria-label={`Statusi i porosisë ${order.orderNumber}`} value={order.status} onChange={event => onStatus(order.id, event.target.value)}>{[order.status, ...(orderTransitions[order.status] || [])].map(status => <option key={status}>{status}</option>)}</select></td>
    <td><div className="admin-shipment-fields"><input aria-label="Korrieri" placeholder="Korrieri" maxLength="100" value={courier} onChange={event => setCourier(event.target.value)} /><input aria-label="Kodi i gjurmimit" placeholder="Kodi i gjurmimit" maxLength="100" value={trackingNumber} onChange={event => setTrackingNumber(event.target.value)} /><button className="button-outline" onClick={() => onShipment(order.id, { status: order.status, courier: courier.trim(), trackingNumber: trackingNumber.trim() })}>Ruaj dërgesën</button></div></td>
  </tr>
}
