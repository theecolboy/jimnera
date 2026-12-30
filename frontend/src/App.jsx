import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, LockKeyhole, Menu, Search, ShieldCheck, ShoppingBag, Trash2, Truck, X } from 'lucide-react'
import './App.css'

const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000' : '')
const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || '254701262699'
const CURRENT_YEAR = new Date().getFullYear()

const fallbackProducts = [
  { _id: '1', name: "Men's Premium Boxers", description: 'Soft, breathable everyday comfort.', category: 'Men', price: 1200, images: ['https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=85'], stock: 25, featured: true },
  { _id: '2', name: "Women's Premium Panties", description: 'A smooth fit made for all-day wear.', category: 'Women', price: 800, images: ['https://images.unsplash.com/photo-1582418702059-97ebafb35d09?auto=format&fit=crop&w=900&q=85'], stock: 30, featured: true },
]

function formatPrice(price) {
  return new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES', maximumFractionDigits: 0 }).format(price)
}

export default function App() {
  const [products, setProducts] = useState(fallbackProducts)
  const [category, setCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem('jimnera-cart') || '[]'))
  const [cartOpen, setCartOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [checkoutForm, setCheckoutForm] = useState({ customerName: '', phone: '', address: '' })
  const [checkoutError, setCheckoutError] = useState('')
  const [placingOrder, setPlacingOrder] = useState(false)

  useEffect(() => {
    fetch(`${API_URL}/api/products`)
      .then((response) => response.ok ? response.json() : Promise.reject())
      .then((data) => setProducts(data.length ? data : fallbackProducts))
      .catch(() => setProducts(fallbackProducts))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => localStorage.setItem('jimnera-cart', JSON.stringify(cart)), [cart])

  const filteredProducts = useMemo(() => products.filter((product) => {
    const matchesCategory = category === 'All' || product.category === category
    const matchesSearch = product.name.toLowerCase().includes(search.toLowerCase())
    return matchesCategory && matchesSearch
  }), [products, category, search])

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0)
  const cartTotal = cart.reduce((total, item) => total + item.price * item.quantity, 0)

  const addToCart = (product) => {
    setCart((current) => {
      const existing = current.find((item) => item._id === product._id)
      if (existing) return current.map((item) => item._id === product._id ? { ...item, quantity: item.quantity + 1 } : item)
      return [...current, { _id: product._id, name: product.name, price: product.price, quantity: 1 }]
    })
    setCartOpen(true)
  }

  const changeQuantity = (id, amount) => {
    setCart((current) => current.map((item) => item._id === id ? { ...item, quantity: item.quantity + amount } : item).filter((item) => item.quantity > 0))
  }

  const checkout = async () => {
    if (!cart.length) return
    if (!checkoutForm.customerName || !checkoutForm.phone || !checkoutForm.address) {
      setCheckoutError('Enter your name, phone and delivery address.')
      return
    }
    setPlacingOrder(true)
    setCheckoutError('')
    const items = cart.map((item) => ({ product: item._id, name: item.name, price: item.price, quantity: item.quantity }))
    let saved = true
    try {
      const response = await fetch(`${API_URL}/api/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...checkoutForm, items }),
      })
      if (!response.ok) saved = false
    } catch {
      saved = false
    }
    const lines = cart.map((item) => `${item.quantity} x ${item.name} - ${formatPrice(item.price * item.quantity)}`)
    const message = `Hello Jimnera Collection, I would like to order:\n${lines.join('\n')}\nTotal: ${formatPrice(cartTotal)}\nName: ${checkoutForm.customerName}\nPhone: ${checkoutForm.phone}\nAddress: ${checkoutForm.address}`
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer')
    if (!saved) {
      setCheckoutError('Could not save the order automatically. Your WhatsApp message is open — send it to confirm. Check the backend and try again.')
      setPlacingOrder(false)
      return
    }
    setCart([])
    setCheckoutForm({ customerName: '', phone: '', address: '' })
    setCartOpen(false)
    setPlacingOrder(false)
  }

  return (
    <>
      <div className="announcement">DELIVERY NATIONWIDE</div>
      <header className="topbar">
        <button className="icon-button menu-button" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu size={22} /></button>
        <a className="brand" href="/"><span>JIMNERA</span><small>COLLECTION</small></a>
        <nav className="desktop-nav" aria-label="Primary navigation">
          {['All', 'Men', 'Women'].map((item) => <button key={item} className={category === item ? 'active' : ''} onClick={() => setCategory(item)}>{item === 'All' ? 'Shop' : item}</button>)}
          <a className="admin-link" href="/admin"><LockKeyhole size={15} /> Admin</a>
        </nav>
        <label className="search-box"><Search size={18} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search the collection" aria-label="Search products" />{search && <button type="button" className="clear-button" onClick={() => setSearch('')} aria-label="Clear search"><X size={16} /></button>}</label>
        <button className="icon-button cart-button" onClick={() => setCartOpen(true)} aria-label={`Cart with ${cartCount} items`}><ShoppingBag size={22} />{cartCount > 0 && <span>{cartCount}</span>}</button>
      </header>

      {menuOpen && <button className="menu-overlay" aria-label="Close menu" onClick={() => setMenuOpen(false)} />}
      <nav className={`mobile-nav ${menuOpen ? 'open' : ''}`} aria-label="Mobile navigation">
        <div><strong>Menu</strong><button className="icon-button" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X size={22} /></button></div>
        {['All', 'Men', 'Women'].map((item) => <button key={item} onClick={() => { setCategory(item); setMenuOpen(false) }}>{item === 'All' ? 'Shop all' : item}</button>)}
        <button onClick={() => { window.location.href = '/admin' }}><LockKeyhole size={15} /> Admin</button>
      </nav>

      <main>
        <section className="hero">
          <div className="hero-content"><p className="eyebrow">The everyday edit</p><h1>Comfort with<br />quiet confidence.</h1><p className="hero-copy">Thoughtfully selected essentials designed for comfort, made for every day.</p><a href="#shop">Explore collection <ArrowRight size={18} /></a></div>
        </section>
        <section className="service-strip" aria-label="Store services">
          <div><Truck size={20} /><span><strong>Fast delivery</strong><small>Across Kenya</small></span></div>
          <div><ShieldCheck size={20} /><span><strong>Secure checkout</strong><small>WhatsApp ordering</small></span></div>
        </section>
        <section className="shop" id="shop">
          <div className="shop-heading">
            <div><p className="eyebrow">Our selection</p><h2>{category === 'All' ? 'Shop all' : `${category}'s collection`}</h2></div>
            <div className="filters" aria-label="Product categories">{['All', 'Men', 'Women'].map((item) => <button key={item} className={category === item ? 'active' : ''} onClick={() => setCategory(item)}>{item}</button>)}</div>
          </div>
          {loading ? <div className="loading-grid">{[1, 2, 3].map((item) => <div className="loading-card" key={item} />)}</div> : filteredProducts.length ? (
            <div className="product-grid">{filteredProducts.map((product) => (
              <article className="product" key={product._id}>
                <div className="product-image">
                  <img src={product.images?.[0] || 'https://placehold.co/600x700/png'} alt={product.name} />
                  {product.featured && <span>Best seller</span>}
                  <button className="quick-add" onClick={() => addToCart(product)} aria-label={`Add ${product.name} to cart`}><ShoppingBag size={18} /><span>Add to bag</span></button>
                </div>
                <div className="product-info"><p>{product.category}</p><h3>{product.name}</h3><strong>{formatPrice(product.price)}</strong></div>
              </article>
            ))}</div>
          ) : <div className="empty-state"><Search size={28} /><p>No products found.</p><button onClick={() => { setSearch(''); setCategory('All') }}>Clear filters</button></div>}
        </section>
      </main>

      <footer><a className="brand footer-brand" href="/"><span>JIMNERA</span><small>COLLECTION</small></a><p>Everyday essentials, selected with care.</p><a className="footer-admin" href="/admin"><LockKeyhole size={14} /> Admin</a><span>© {CURRENT_YEAR} Jimnera Collection</span></footer>

      {cartOpen && <button className="cart-overlay" aria-label="Close cart" onClick={() => setCartOpen(false)} />}
      <aside className={`cart-drawer ${cartOpen ? 'open' : ''}`} aria-hidden={!cartOpen}>
        <div className="cart-header"><h2>Your bag <span>{cartCount}</span></h2><button className="icon-button" onClick={() => setCartOpen(false)} aria-label="Close cart"><X size={22} /></button></div>
        <div className="cart-items">{cart.length ? cart.map((item) => (
          <div className="cart-item" key={item._id}>
            <div className="cart-item-copy"><h3>{item.name}</h3><p>{formatPrice(item.price)}</p></div>
            <div className="quantity"><button onClick={() => changeQuantity(item._id, -1)} aria-label="Decrease quantity">-</button><span>{item.quantity}</span><button onClick={() => changeQuantity(item._id, 1)} aria-label="Increase quantity">+</button></div>
            <button className="remove" onClick={() => setCart((current) => current.filter((row) => row._id !== item._id))} aria-label={`Remove ${item.name}`}><Trash2 size={16} /></button>
          </div>
        )) : <div className="empty-cart"><ShoppingBag size={38} /><p>Your bag is empty.</p></div>}</div>
        {cart.length > 0 && <div className="cart-footer"><div><span>Subtotal</span><strong>{formatPrice(cartTotal)}</strong></div><small>Delivery calculated after order confirmation</small><div className="checkout-fields"><input value={checkoutForm.customerName} onChange={(event) => setCheckoutForm({ ...checkoutForm, customerName: event.target.value })} placeholder="Full name" /><input value={checkoutForm.phone} onChange={(event) => setCheckoutForm({ ...checkoutForm, phone: event.target.value })} placeholder="Phone number" /><input value={checkoutForm.address} onChange={(event) => setCheckoutForm({ ...checkoutForm, address: event.target.value })} placeholder="Delivery address" /></div>{checkoutError && <p className="checkout-error">{checkoutError}</p>}<button onClick={checkout} disabled={placingOrder}>{placingOrder ? 'Placing order...' : 'Checkout on WhatsApp'}</button></div>}
      </aside>
    </>
  )
}