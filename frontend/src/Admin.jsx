import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  ArrowLeft,
  LayoutDashboard,
  LogOut,
  Package,
  Pencil,
  Plus,
  Camera,
  Shield,
  ShoppingBag,
  Trash2,
  X
} from 'lucide-react'
import './Admin.css'

const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000' : '')
const TOKEN_KEY = 'jimnera-admin-token'

const emptyForm = {
  name: '',
  description: '',
  category: 'Men',
  price: '',
  images: '',
  sizes: 'S, M, L, XL',
  colors: 'Black, White',
  stock: '',
  featured: false
}

const PLACEHOLDER = 'https://placehold.co/600x600/png?text=No+image'

function formatPrice(price) {
  return new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES', maximumFractionDigits: 0 }).format(price)
}

function splitList(value) {
  return value.split(',').map((item) => item.trim()).filter(Boolean)
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please choose an image file'))
      return
    }
    if (file.size > 15 * 1024 * 1024) {
      reject(new Error('Image is too large. Maximum size is 15 MB.'))
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      const image = new Image()
      image.onload = () => {
        const maxSize = 1200
        const scale = Math.min(1, maxSize / Math.max(image.width, image.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(image.width * scale)
        canvas.height = Math.round(image.height * scale)
        const context = canvas.getContext('2d')
        if (!context) {
          reject(new Error('Could not process that image'))
          return
        }
        context.fillStyle = '#ffffff'
        context.fillRect(0, 0, canvas.width, canvas.height)
        context.drawImage(image, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.75))
      }
      image.onerror = () => reject(new Error('That file is not a valid image'))
      image.src = String(reader.result)
    }
    reader.onerror = () => reject(new Error('Could not read that file'))
    reader.readAsDataURL(file)
  })
}

export default function Admin() {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '')
  const [mode, setMode] = useState('login')
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' })
  const [authError, setAuthError] = useState('')
  const [authBusy, setAuthBusy] = useState(false)

  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [tab, setTab] = useState('overview')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [imageData, setImageData] = useState('')
  const [imageError, setImageError] = useState('')
  const [adminEmail, setAdminEmail] = useState('')
  const [passwordForm, setPasswordForm] = useState({ current: '', new: '', confirm: '' })
  const [passwordError, setPasswordError] = useState('')
  const [passwordSuccess, setPasswordSuccess] = useState('')
  const [passwordSaving, setPasswordSaving] = useState(false)
  const [saving, setSaving] = useState(false)

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setToken('')
    setAdminEmail('')
    setProducts([])
    setOrders([])
    setError('')
  }, [])

  const loadProducts = useCallback(async () => {
    const response = await fetch(`${API_URL}/api/products`)
    if (!response.ok) throw new Error('Could not load products')
    return response.json()
  }, [])

  const loadOrders = useCallback(async () => {
    const response = await fetch(`${API_URL}/api/orders`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    if (response.status === 401) {
      logout()
      return []
    }
    if (!response.ok) throw new Error('Could not load orders')
    return response.json()
  }, [token, logout])

  const loadAll = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [nextProducts, nextOrders] = await Promise.all([loadProducts(), loadOrders()])
      setProducts(nextProducts)
      setOrders(nextOrders)
    } catch (err) {
      setError(err.message || 'Could not load dashboard data')
    } finally {
      setLoading(false)
    }
  }, [loadOrders, loadProducts])

  useEffect(() => {
    if (token) loadAll()
  }, [token, loadAll])

  const submitAuth = async (event) => {
    event.preventDefault()
    setAuthError('')
    setAuthBusy(true)
    try {
      const endpoint = mode === 'register' ? 'register' : 'login'
      const response = await fetch(`${API_URL}/api/auth/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(authForm)
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Authentication failed')

      if (mode === 'register') {
        setMode('login')
        setAuthForm((current) => ({ ...current, name: '' }))
        setAuthError('Admin account created. Sign in to continue.')
      } else {
        localStorage.setItem(TOKEN_KEY, data.token)
        setToken(data.token)
        setAdminEmail(data.user.email)
      }
    } catch (err) {
      setAuthError(err.message)
    } finally {
      setAuthBusy(false)
    }
  }

  const handleImageFile = async (file) => {
    if (!file) return
    setImageError('')
    try {
      const dataUrl = await fileToDataUrl(file)
      setImageData(dataUrl)
      setForm((current) => ({ ...current, images: '' }))
    } catch (err) {
      setImageError(err.message || 'Could not read that image')
    }
  }

  const resetForm = () => {
    setEditingId(null)
    setForm(emptyForm)
    setImageData('')
    setImageError('')
  }

  const editProduct = (product) => {
    setEditingId(product._id)
    setImageData('')
    setImageError('')
    setForm({
      name: product.name || '',
      description: product.description || '',
      category: product.category || 'Men',
      price: product.price ?? '',
      images: product.images?.join(', ') || '',
      sizes: product.sizes?.join(', ') || '',
      colors: product.colors?.join(', ') || '',
      stock: product.stock ?? 0,
      featured: Boolean(product.featured)
    })
    setError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const saveProduct = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    const images = imageData ? [imageData] : splitList(form.images)
    const payload = {
      name: form.name,
      description: form.description,
      category: form.category,
      price: Number(form.price),
      images,
      sizes: splitList(form.sizes),
      colors: splitList(form.colors),
      stock: Number(form.stock || 0),
      featured: form.featured
    }
    const endpoint = editingId ? `${API_URL}/api/products/${editingId}` : `${API_URL}/api/products`
    try {
      const response = await fetch(endpoint, {
        method: editingId ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Could not save product')
      resetForm()
      await loadProducts()
    } catch (err) {
      setError(err.message || 'Could not save product')
    } finally {
      setSaving(false)
    }
  }

  const deleteProduct = async (id) => {
    if (!window.confirm('Delete this product? This cannot be undone.')) return
    setError('')
    try {
      const response = await fetch(`${API_URL}/api/products/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Could not delete product')
      if (editingId === id) resetForm()
      await loadProducts()
    } catch (err) {
      setError(err.message || 'Could not delete product')
    }
  }

  const updateOrder = async (id, field, value) => {
    setError('')
    try {
      const response = await fetch(`${API_URL}/api/orders/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ [field]: value })
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Could not update order')
      setOrders((current) => current.map((order) => (order._id === id ? data : order)))
    } catch (err) {
      setError(err.message || 'Could not update order')
    }
  }

  const changePassword = async (event) => {
    event.preventDefault()
    setPasswordError('')
    setPasswordSuccess('')
    if (passwordForm.new !== passwordForm.confirm) {
      setPasswordError('New passwords do not match.')
      return
    }
    if (passwordForm.new.length < 6) {
      setPasswordError('New password must be at least 6 characters.')
      return
    }
    if (passwordForm.current === passwordForm.new) {
      setPasswordError('New password must be different from the current password.')
      return
    }
    setPasswordSaving(true)
    try {
      const response = await fetch(`${API_URL}/api/auth/password`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          currentPassword: passwordForm.current,
          newPassword: passwordForm.new
        })
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Could not update password')
      setPasswordForm({ current: '', new: '', confirm: '' })
      setPasswordSuccess('Password updated successfully.')
    } catch (err) {
      setPasswordError(err.message || 'Could not update password')
    } finally {
      setPasswordSaving(false)
    }
  }

  const metrics = useMemo(() => {
    const paid = orders.filter((order) => order.paymentStatus === 'Paid')
    return {
      products: products.length,
      orders: orders.length,
      pending: orders.filter((order) => order.status !== 'Delivered' && order.status !== 'Cancelled').length,
      revenue: paid.reduce((total, order) => total + Number(order.totalAmount || 0), 0),
      lowStock: products.filter((product) => (product.stock ?? 0) <= 5).length
    }
  }, [products, orders])

  const previewImage = imageData || form.images.split(',')[0]?.trim() || ''
  const statusOptions = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled']

  if (!token) {
    return (
      <div className="admin-app auth-page">
        <div className="auth-card">
          <div className="auth-brand">JIMNERA <span>COLLECTION</span></div>
          <h1>{mode === 'register' ? 'Create admin account' : 'Admin sign in'}</h1>
          <p className="auth-copy">
            {mode === 'register'
              ? 'Create the account used to manage products, prices and orders.'
              : 'Sign in to manage your store. Keep these credentials private.'}
          </p>
          <form onSubmit={submitAuth}>
            {mode === 'register' && (
              <label>
                Name
                <input
                  required
                  value={authForm.name}
                  onChange={(event) => setAuthForm({ ...authForm, name: event.target.value })}
                  placeholder="Store owner"
                />
              </label>
            )}
            <label>
              Email
              <input
                required
                type="email"
                value={authForm.email}
                onChange={(event) => setAuthForm({ ...authForm, email: event.target.value })}
                placeholder="you@example.com"
              />
            </label>
            <label>
              Password
              <input
                required
                type="password"
                minLength={6}
                value={authForm.password}
                onChange={(event) => setAuthForm({ ...authForm, password: event.target.value })}
                placeholder="At least 6 characters"
              />
            </label>
            {authError && <p className="admin-error">{authError}</p>}
            <button className="primary-button auth-submit" type="submit" disabled={authBusy}>
              {authBusy ? 'Please wait...' : mode === 'register' ? 'Create account' : 'Sign in'}
            </button>
          </form>
          <button
            type="button"
            className="auth-switch"
            onClick={() => {
              setAuthError('')
              setMode(mode === 'register' ? 'login' : 'register')
            }}
          >
            {mode === 'register' ? 'Already have an account? Sign in' : 'Create an admin account'}
          </button>
          <a className="auth-back" href="/"><ArrowLeft size={16} /> Back to store</a>
        </div>
      </div>
    )
  }

  return (
    <div className="admin-app">
      <aside className="admin-sidebar">
        <div className="admin-brand">JIMNERA <span>COLLECTION</span></div>
        <nav className="admin-nav" aria-label="Admin navigation">
          <button className={tab === 'overview' ? 'active' : ''} onClick={() => setTab('overview')}>
            <LayoutDashboard size={18} /> Overview
          </button>
          <button className={tab === 'products' ? 'active' : ''} onClick={() => setTab('products')}>
            <Package size={18} /> Products
          </button>
          <button className={tab === 'orders' ? 'active' : ''} onClick={() => setTab('orders')}>
            <ShoppingBag size={18} /> Orders
          </button>
          <button className={tab === 'account' ? 'active' : ''} onClick={() => setTab('account')}>
            <Shield size={18} /> Account
          </button>
        </nav>
        <div className="sidebar-footer">
          <a href="/"><ArrowLeft size={16} /> Back to store</a>
          <button onClick={logout}><LogOut size={16} /> Sign out</button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <p className="admin-eyebrow">Store management</p>
            <h1>{tab === 'overview' ? 'Dashboard' : tab === 'products' ? 'Products' : tab === 'orders' ? 'Orders' : 'Account'}</h1>
          </div>
          <span className="admin-status"><i /> Online</span>
        </header>

        {error && (
          <div className="admin-error-bar">
            <AlertCircle size={18} /> {error}
            <button type="button" onClick={() => setError('')} aria-label="Dismiss error"><X size={16} /></button>
          </div>
        )}

        {tab === 'overview' && (
          <>
            <div className="metric-grid">
              <article><span>Products</span><strong>{metrics.products}</strong><small>Listed in the store</small></article>
              <article><span>Orders</span><strong>{metrics.orders}</strong><small>{metrics.pending} still active</small></article>
              <article><span>Paid revenue</span><strong>{formatPrice(metrics.revenue)}</strong><small>From paid orders</small></article>
              <article><span>Low stock</span><strong>{metrics.lowStock}</strong><small>Products at 5 or less</small></article>
            </div>

            <div className="admin-grid-2">
              <section className="admin-card">
                <div className="card-heading">
                  <h2>Recent orders</h2>
                  <button type="button" className="text-button" onClick={() => setTab('orders')}>View all</button>
                </div>
                {orders.length === 0 ? (
                  <p className="admin-empty">No orders yet. When a customer checks out, it will appear here.</p>
                ) : (
                  <div className="recent-list">
                    {orders.slice(0, 5).map((order) => (
                      <div className="recent-row" key={order._id}>
                        <div>
                          <strong>{order.customerName}</strong>
                          <p>{order.items?.length || 0} items · {new Date(order.createdAt).toLocaleDateString('en-KE')}</p>
                        </div>
                        <div className="recent-money">
                          <strong>{formatPrice(order.totalAmount)}</strong>
                          <span className={`status-pill ${order.status.toLowerCase()}`}>{order.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="admin-card">
                <div className="card-heading"><h2>Low stock</h2><span className="muted">{metrics.lowStock} flagged</span></div>
                {metrics.lowStock === 0 ? (
                  <p className="admin-empty">Everything is well stocked.</p>
                ) : (
                  <ul className="low-stock-list">
                    {products.filter((product) => (product.stock ?? 0) <= 5).map((product) => (
                      <li key={product._id}>
                        <span>{product.name}</span>
                        <strong>{formatPrice(product.price)} · {product.stock ?? 0} left</strong>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </>
        )}

        {tab === 'products' && (
          <>
            <section className="admin-card">
              <div className="card-heading">
                <h2>{editingId ? 'Edit product' : 'Post a product'}</h2>
                {editingId && <button type="button" className="text-button" onClick={resetForm}>Cancel edit</button>}
              </div>
              <form className="admin-form" onSubmit={saveProduct}>
                <div className="form-row">
                  <label>
                    Product name
                    <input
                      required
                      value={form.name}
                      onChange={(event) => setForm({ ...form, name: event.target.value })}
                      placeholder="Premium cotton boxers"
                    />
                  </label>
                  <label>
                    Category
                    <select
                      value={form.category}
                      onChange={(event) => setForm({ ...form, category: event.target.value })}
                    >
                      <option>Men</option>
                      <option>Women</option>
                    </select>
                  </label>
                </div>

                <div className="form-row">
                  <label>
                    Price (KSh)
                    <input
                      required
                      type="number"
                      min="0"
                      value={form.price}
                      onChange={(event) => setForm({ ...form, price: event.target.value })}
                      placeholder="1200"
                    />
                  </label>
                  <label>
                    Stock
                    <input
                      required
                      type="number"
                      min="0"
                      value={form.stock}
                      onChange={(event) => setForm({ ...form, stock: event.target.value })}
                      placeholder="25"
                    />
                  </label>
                </div>

                <label>
                  Description
                  <textarea
                    required
                    rows={3}
                    value={form.description}
                    onChange={(event) => setForm({ ...form, description: event.target.value })}
                    placeholder="Short description of the product"
                  />
                </label>

                <div className="photo-field">
                  <span className="photo-label">Product photo</span>
                  <div className="photo-row">
                    <label className="photo-button">
                      <Plus size={18} /> Upload photo
                      <input
                        type="file"
                        accept="image/*"
                        hidden
                        onChange={(event) => {
                          handleImageFile(event.target.files?.[0])
                          event.target.value = ''
                        }}
                      />
                    </label>
                    <label className="photo-button">
                      <Camera size={18} /> Take photo
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        hidden
                        onChange={(event) => {
                          handleImageFile(event.target.files?.[0])
                          event.target.value = ''
                        }}
                      />
                    </label>
                    {imageData && (
                      <button type="button" className="photo-remove" onClick={() => setImageData('')}>Remove photo</button>
                    )}
                  </div>
                  <div className="photo-preview">
                    {previewImage ? (
                      <>
                        <img src={previewImage} alt="Product preview" onError={(event) => { event.currentTarget.style.display = 'none' }} />
                        <span>Preview</span>
                      </>
                    ) : (
                      <span className="photo-placeholder">No photo selected — a placeholder will be used</span>
                    )}
                  </div>
                  {imageError && <p className="admin-error">{imageError}</p>}
                </div>

                <div className="form-row">
                  <label className="check-field">
                    <input
                      type="checkbox"
                      checked={form.featured}
                      onChange={(event) => setForm({ ...form, featured: event.target.checked })}
                    />
                    <span>
                      Featured product
                      <small>Shows the “Best seller” badge on the storefront</small>
                    </span>
                  </label>
                </div>

                <div className="form-row">
                  <label>
                    Sizes (comma separated)
                    <input
                      value={form.sizes}
                      onChange={(event) => setForm({ ...form, sizes: event.target.value })}
                      placeholder="S, M, L, XL"
                    />
                  </label>
                  <label>
                    Colors (comma separated)
                    <input
                      value={form.colors}
                      onChange={(event) => setForm({ ...form, colors: event.target.value })}
                      placeholder="Black, White"
                    />
                  </label>
                </div>

                {error && <p className="admin-error">{error}</p>}

                <button className="primary-button" type="submit" disabled={saving}>
                  <Plus size={18} />
                  {saving ? 'Saving...' : editingId ? 'Save changes' : 'Post product'}
                </button>
              </form>
            </section>

            <section className="admin-card">
              <div className="card-heading">
                <h2>Products</h2>
                <span className="muted">{products.length} total</span>
              </div>
              {loading ? (
                <p className="admin-empty">Loading products...</p>
              ) : products.length === 0 ? (
                <p className="admin-empty">No products yet. Post your first product above.</p>
              ) : (
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Category</th>
                        <th>Price</th>
                        <th>Stock</th>
                        <th>Featured</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map((product) => (
                        <tr key={product._id}>
                          <td>
                            <div className="product-cell">
                              <img src={product.images?.[0] || PLACEHOLDER} alt="" />
                              <div>
                                <strong>{product.name}</strong>
                                <small>{product.sizes?.join(' · ') || 'No sizes'}</small>
                              </div>
                            </div>
                          </td>
                          <td>{product.category}</td>
                          <td>{formatPrice(product.price)}</td>
                          <td>
                            <span className={(product.stock ?? 0) <= 5 ? 'stock low' : 'stock'}>
                              {product.stock ?? 0}
                            </span>
                          </td>
                          <td>{product.featured ? 'Yes' : '—'}</td>
                          <td className="row-actions">
                            <button type="button" onClick={() => editProduct(product)} aria-label={`Edit ${product.name}`}>
                              <Pencil size={16} />
                            </button>
                            <button type="button" className="danger" onClick={() => deleteProduct(product._id)} aria-label={`Delete ${product.name}`}>
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}

        {tab === 'orders' && (
          <section className="admin-card">
            <div className="card-heading">
              <h2>All orders</h2>
              <span className="muted">{orders.length} total</span>
            </div>
            {loading ? (
              <p className="admin-empty">Loading orders...</p>
            ) : orders.length === 0 ? (
              <p className="admin-empty">No orders yet. Customer checkouts will appear here.</p>
            ) : (
              <div className="order-list">
                {orders.map((order) => (
                  <article className="order-card" key={order._id}>
                    <div className="order-head">
                      <div>
                        <strong>{order.customerName}</strong>
                        <p>{order.phone} · {order.address}</p>
                      </div>
                      <div className="order-total">
                        <strong>{formatPrice(order.totalAmount)}</strong>
                        <span className={`status-pill ${order.status.toLowerCase()}`}>{order.status}</span>
                        <span className={`payment-pill ${order.paymentStatus.toLowerCase()}`}>{order.paymentStatus}</span>
                      </div>
                    </div>

                    <div className="order-items">
                      {order.items?.map((item, index) => (
                        <div key={`${order._id}-${index}`}>
                          <span>{item.quantity} x {item.name}</span>
                          <span>{formatPrice((item.price || 0) * (item.quantity || 1))}</span>
                        </div>
                      ))}
                    </div>

                    <div className="order-status-row">
                      <label>
                        Status
                        <select
                          value={order.status}
                          onChange={(event) => updateOrder(order._id, 'status', event.target.value)}
                        >
                          {statusOptions.map((status) => <option key={status}>{status}</option>)}
                        </select>
                      </label>
                      <label>
                        Payment
                        <select
                          value={order.paymentStatus}
                          onChange={(event) => updateOrder(order._id, 'paymentStatus', event.target.value)}
                        >
                          <option>Unpaid</option>
                          <option>Paid</option>
                        </select>
                      </label>
                      <small>{new Date(order.createdAt).toLocaleString('en-KE')}</small>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {tab === 'account' && (
          <section className="admin-card">
            <div className="card-heading">
              <h2>Account security</h2>
              <span className="muted">{adminEmail || 'Admin account'}</span>
            </div>
            <p className="admin-copy">Update the password used to sign in to this dashboard. Use a strong, unique password that you do not use elsewhere.</p>
            <form className="admin-form" onSubmit={changePassword}>
              <div className="form-row">
                <label>
                  Current password
                  <input type="password" autoComplete="current-password" required value={passwordForm.current} onChange={(event) => setPasswordForm({ ...passwordForm, current: event.target.value })} />
                </label>
                <label>
                  New password
                  <input type="password" autoComplete="new-password" required minLength={6} value={passwordForm.new} onChange={(event) => setPasswordForm({ ...passwordForm, new: event.target.value })} />
                </label>
              </div>
              <label>
                Confirm new password
                <input type="password" autoComplete="new-password" required minLength={6} value={passwordForm.confirm} onChange={(event) => setPasswordForm({ ...passwordForm, confirm: event.target.value })} />
              </label>
              {passwordError && <p className="admin-error">{passwordError}</p>}
              {passwordSuccess && <p className="admin-success">{passwordSuccess}</p>}
              <button className="primary-button" type="submit" disabled={passwordSaving}>
                {passwordSaving ? 'Saving...' : 'Update password'}
              </button>
            </form>
          </section>
        )}
      </main>
    </div>
  )
}