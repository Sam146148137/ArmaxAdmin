import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { FaBoxOpen, FaUser, FaShoppingCart, FaCheckCircle, FaExclamationCircle, FaTimes, FaExpand, FaRegSquare } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const PRODUCTS_API_URL = 'http://localhost:5000/api/products';
const CUSTOMERS_API_URL = 'http://localhost:5000/api/customers';

function CustomersPage() {
  const [products, setProducts] = useState([]);
  const activeProducts = products.filter(p => p.active);
  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [customerSearch, setCustomerSearch] = useState('');
  const [customerDropdownOpen, setCustomerDropdownOpen] = useState(false);
  const [quantities, setQuantities] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState('paid');
  const [previewImage, setPreviewImage] = useState(null);
  const [imageFits, setImageFits] = useState({}); // { [productId]: 'contain' | 'cover' }
  const navigate = useNavigate();
  // Remove edit/delete logic and modal

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await axios.get(PRODUCTS_API_URL);
      setProducts(res.data);
      setError('');
    } catch (err) {
      setError('Failed to fetch products');
    }
    setLoading(false);
  };

  const fetchCustomers = async () => {
    try {
      const res = await axios.get(CUSTOMERS_API_URL);
      setCustomers(res.data);
    } catch (err) {
      // ignore for now
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchCustomers();
  }, []);

  const handleCustomerInputFocus = () => {
    setCustomerDropdownOpen(true);
  };
  const handleCustomerInputBlur = () => {
    setTimeout(() => setCustomerDropdownOpen(false), 150);
  };
  const handleCustomerInputChange = value => {
    setCustomerSearch(value);
    setSelectedCustomer('');
    setCustomerDropdownOpen(true);
  };
  const handleCustomerSelect = customer => {
    setSelectedCustomer(customer.id);
    setCustomerSearch(customer.name);
    setCustomerDropdownOpen(false);
  };

  const handleQuantityChange = (id, value, max) => {
    let qty = parseInt(value, 10);
    if (isNaN(qty) || qty < 0) qty = 0;
    if (qty > max) qty = max;
    setQuantities(q => ({ ...q, [id]: qty }));
  };

  // Remove handleEditCustomer, handleDeleteCustomer, confirmDeleteCustomer, cancelDeleteCustomer, deleteCustomerId, showDeleteModal, deleteLoading

  // Calculate subtotals and total
  const subtotals = activeProducts.map(p => (quantities[p.id] || 0) * p.price);
  const total = subtotals.reduce((sum, s) => sum + s, 0);

  const handleBuy = async () => {
    if (!selectedCustomer) return;
    const items = activeProducts
      .filter(p => (quantities[p.id] || 0) > 0)
      .map(p => ({ product_id: p.id, quantity: quantities[p.id] }));
    if (items.length === 0) return;
    const soldAt = new Date().toISOString();
    try {
      for (const item of items) {
        await axios.post(`${PRODUCTS_API_URL}/${item.product_id}/sell`, {
          quantity: item.quantity,
          customer_id: selectedCustomer,
          payment_status: paymentStatus,
          sold_at: soldAt,
        });
      }
      fetchProducts();
      setQuantities({});
      setError('');
    } catch (err) {
      setError('Could not complete purchase');
    }
  };

  return (
    <div className="customer-page-bg" style={{ minHeight: '100vh', background: '#f6f8fa', paddingBottom: 48 }}>
      <div style={{ maxWidth: 900, margin: '2rem auto' }}>
        <div style={{ display: 'flex', gap: 16, marginBottom: 32, justifyContent: 'center' }}>
          <a href="/" className="nav-btn">
            <span role="img" aria-label="inventory" style={{ marginRight: 6, fontSize: 20, verticalAlign: 'middle' }}>📦</span> Inventory Management
          </a>
          <a href="/customers" className="nav-btn nav-btn-active">
            <span role="img" aria-label="products" style={{ marginRight: 6, fontSize: 20, verticalAlign: 'middle' }}>🕋</span> Products
          </a>
          <a href="/sales-history" className="nav-btn">
            <span role="img" aria-label="sales">💸</span> Sales History
          </a>
        </div>
        <h2 className="customer-page-title">Buy from Inventory</h2>
        <div className="customer-selector-row">
          <div className="customer-dropdown-wrapper">
            <label><FaUser /> Customer:</label>
            <div className="customer-dropdown-container">
              <input
                type="text"
                placeholder="Search customer"
                value={customerSearch || (customers.find(c => c.id === selectedCustomer)?.name || '')}
                onFocus={handleCustomerInputFocus}
                onBlur={handleCustomerInputBlur}
                onChange={e => handleCustomerInputChange(e.target.value)}
                className="customer-input"
              />
              <FaUser className="customer-input-icon" />
              {customerDropdownOpen && (
                <div className="customer-dropdown-list">
                  {customers
                    .filter(c => customerSearch.trim() === '' || c.name.toLowerCase().includes(customerSearch.toLowerCase()))
                    .map(c => (
                      <div
                        key={c.id}
                        onMouseDown={() => handleCustomerSelect(c)}
                        className={selectedCustomer === c.id ? 'customer-dropdown-item selected' : 'customer-dropdown-item'}
                      >
                        {c.name}
                      </div>
                    ))}
                  {customers.filter(c => customerSearch.trim() === '' || c.name.toLowerCase().includes(customerSearch.toLowerCase())).length === 0 && (
                    <div className="customer-dropdown-item no-results">No customers found</div>
                  )}
                </div>
              )}
            </div>
          </div>
          <div className="payment-status-group">
            <button
              className={paymentStatus === 'paid' ? 'pay-btn active' : 'pay-btn'}
              onClick={() => setPaymentStatus('paid')}
              type="button"
            ><FaCheckCircle />Pay now</button>
            <button
              className={paymentStatus === 'deferred' ? 'pay-btn active' : 'pay-btn'}
              onClick={() => setPaymentStatus('deferred')}
              type="button"
            ><FaExclamationCircle />Pay later</button>
          </div>
        </div>
        {error && <div className="customer-error-alert"><FaExclamationCircle style={{ marginRight: 8, color: '#f5222d' }} />{error}</div>}
        {loading ? (
          <div className="customer-spinner"><div className="spinner"></div> Loading...</div>
        ) : activeProducts.length === 0 ? (
          <div className="customer-empty-state">
            <FaShoppingCart size={48} style={{ color: '#e6fffb', marginBottom: 8 }} />
            <div style={{ color: '#888', fontSize: 20, fontWeight: 500 }}>No products available</div>
          </div>
        ) : (
          <div className="product-list-vertical">
            {activeProducts.map((p, idx) => (
              <div key={p.id} className={p.count <= 0 ? 'product-row-card out-of-stock' : 'product-row-card'}>
                <div className="product-row-image-wrap" onClick={e => { if (e.target.className !== 'image-fit-toggle-btn') p.imageurl && setPreviewImage(`http://localhost:5000${p.imageurl}`); }}>
                  {p.imageurl ? (
                    <>
                      <img
                        src={`http://localhost:5000${p.imageurl}`}
                        alt=""
                        className="product-row-image"
                        style={{ objectFit: imageFits[p.id] === 'contain' ? 'contain' : 'cover' }}
                      />
                      <button
                        className="image-fit-toggle-btn modern-btn"
                        type="button"
                        title={imageFits[p.id] === 'contain' ? 'Fill box' : 'Show whole image'}
                        onClick={e => { e.stopPropagation(); setImageFits(f => ({ ...f, [p.id]: f[p.id] === 'contain' ? 'cover' : 'contain' })); }}
                      >
                        {imageFits[p.id] === 'contain' ? <FaExpand /> : <FaRegSquare />}
                      </button>
                    </>
                  ) : (
                    <div className="product-image-placeholder">No Image</div>
                  )}
                </div>
                <div className="product-row-info">
                  <div className="product-name">{p.name}</div>
                  {p.description && (
                    <div className="product-description">
                      {p.description}
                    </div>
                  )}
                  {p.specific_field &&
                    (Array.isArray(p.specific_field)
                      ? p.specific_field.map((item, idx) => (
                          <div className="product-specific-field" key={idx}>{String(item)}</div>
                        ))
                      : (typeof p.specific_field === 'object' && p.specific_field !== null)
                        ? Object.entries(p.specific_field).map(([k, v]) => (
                            <div className="product-specific-field" key={k}><b>{k}:</b> {String(v)}</div>
                          ))
                        : (typeof p.specific_field === 'string' || typeof p.specific_field === 'number')
                          ? <div className="product-specific-field">{p.specific_field}</div>
                          : <div className="product-specific-field">{JSON.stringify(p.specific_field)}</div>
                    )
                  }
                  <div className="product-price"><span className="product-price-dollar">$</span>{p.price}</div>
                  <div className="product-count-badge"><span className="product-count-value">{p.count}</span> <span className="available-label">available</span></div>
                  <div className="product-qty-row">
                    <button
                      type="button"
                      onClick={() => handleQuantityChange(p.id, (quantities[p.id] || 0) - 1, p.count)}
                      disabled={p.count <= 0 || (quantities[p.id] || 0) <= 0}
                      className="product-qty-btn minus modern-btn"
                    >-</button>
                    <input
                      type="number"
                      min={0}
                      max={p.count}
                      value={quantities[p.id] || 0}
                      onChange={e => handleQuantityChange(p.id, e.target.value, p.count)}
                      className="product-qty-input"
                      disabled={p.count <= 0}
                    />
                    <button
                      type="button"
                      onClick={() => handleQuantityChange(p.id, (quantities[p.id] || 0) + 1, p.count)}
                      disabled={p.count <= 0 || (quantities[p.id] || 0) >= p.count}
                      className="product-qty-btn plus modern-btn"
                    >+</button>
                    <span className="product-subtotal">Subtotal: <b>${quantities[p.id] ? subtotals[idx] : 0}</b></span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        <div className="summary-and-buy-container">
          <div className="summary-card">
            <FaShoppingCart style={{ color: '#389e8a', fontSize: 18, marginRight: 4 }} />
            <div className="summary-label">Total to pay:</div>
            <div className="summary-value">${total}</div>
          </div>
          <div className="buy-btn-row">
            <button
              onClick={handleBuy}
              disabled={!selectedCustomer || Object.values(quantities).every(q => !q || q < 1)}
              className="buy-btn modern-btn"
              style={{ display: 'flex', alignItems: 'center', gap: 10 }}
            >
              <FaCheckCircle style={{ fontSize: 22, marginRight: 2 }} /> Buy
            </button>
          </div>
        </div>
        {/* Customer List without Edit/Delete */}
      </div>
      {/* Image Preview Modal */}
      {previewImage && (
        <div className="image-modal-overlay" onClick={() => setPreviewImage(null)}>
          <div className="image-modal" onClick={e => e.stopPropagation()}>
            <img src={previewImage} alt="Preview" className="image-modal-img" />
            <button className="image-modal-close modern-btn" onClick={() => setPreviewImage(null)}><FaTimes /></button>
          </div>
        </div>
      )}
      {/* Remove delete modal */}
      <style>{`
        input[type=number]::-webkit-inner-spin-button, 
        input[type=number]::-webkit-outer-spin-button {
          -webkit-appearance: none;
          margin: 0;
        }
        input[type=number] {
          -moz-appearance: textfield;
        }
      `}</style>
    </div>
  );
}

export default CustomersPage; 