import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { FaBoxOpen, FaShoppingCart, FaCheckCircle, FaExclamationCircle, FaTimes } from 'react-icons/fa';

const SALES_API_URL = 'http://localhost:5000/api/sales';
const PRODUCTS_API_URL = 'http://localhost:5000/api/products';

function SalesHistoryPage() {
  const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [partialAmounts, setPartialAmounts] = useState({});
  const [payingOffId, setPayingOffId] = useState(null);
  const [showDebtModal, setShowDebtModal] = useState(false);
  const [payAllLoading, setPayAllLoading] = useState({});
  const navigate = useNavigate();

  const fetchSales = async () => {
    try {
      const res = await axios.get(SALES_API_URL);
      setSales(res.data);
    } catch (err) {
      setError('Failed to fetch sales');
    }
  };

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

  useEffect(() => {
    fetchProducts();
    fetchSales();
  }, []);

  useEffect(() => {
    fetchSales();
  }, [products]);

  // Calculate total price for each sale and total sum
  const salesWithTotal = sales.map(sale => ({
    ...sale,
    total: (products.find(p => p.id === sale.product_id)?.price || 0) * sale.quantity
  }));
  const paidSum = salesWithTotal.reduce((sum, sale) => sum + Number(sale.amount_paid || 0), 0);
  const deferredSum = salesWithTotal.filter(sale => sale.payment_status === 'deferred').reduce((sum, sale) => sum + Math.max(0, Number(sale.total) - Number(sale.amount_paid || 0)), 0);

  // Group sales by purchase event (customer_id + sold_at)
  const salesByEvent = {};
  salesWithTotal.forEach(sale => {
    const eventKey = `${sale.customer_id}__${sale.sold_at}`;
    if (!salesByEvent[eventKey]) {
      salesByEvent[eventKey] = {
        customer: sale.customer,
        customer_id: sale.customer_id,
        sold_at: sale.sold_at,
        totalQuantity: 0,
        totalPaid: 0,
        totalDeferred: 0,
        sales: [],
      };
    }
    salesByEvent[eventKey].totalQuantity += sale.quantity;
    salesByEvent[eventKey].totalPaid += Number(sale.amount_paid || 0);
    if (sale.payment_status === 'deferred') {
      salesByEvent[eventKey].totalDeferred += Math.max(0, Number(sale.total) - Number(sale.amount_paid || 0));
    }
    salesByEvent[eventKey].sales.push(sale);
  });
  const eventRows = Object.values(salesByEvent).sort((a, b) => new Date(b.sold_at) - new Date(a.sold_at));

  return (
    <div className="products-page-bg">
      <div className="products-page-container" style={{ marginTop: '2.5rem' }}>
        <div className="products-page-nav-row">
          <a href="/products" className="products-page-nav-btn">
            <span role="img" aria-label="inventory" style={{ marginRight: 6, fontSize: 20, verticalAlign: 'middle' }}>📦</span> Inventory Management
          </a>
          <a href="/customers" className="products-page-nav-btn">
            <span role="img" aria-label="products" style={{ marginRight: 6, fontSize: 20, verticalAlign: 'middle' }}>🕋</span> Products
          </a>
          <a href="/sales-history" className="products-page-nav-btn products-page-nav-btn-active">
            <span role="img" aria-label="sales">💸</span> Sales History
          </a>
        </div>
        {error && <div className="products-page-error" style={{ marginBottom: 18 }}>{error}</div>}
        {loading ? (
          <div className="products-page-spinner"><div className="spinner"></div> Loading...</div>
        ) : eventRows.length === 0 ? (
          <div className="customer-empty-state" style={{ margin: '48px 0' }}>
            <span role="img" aria-label="empty" style={{ fontSize: 48, color: '#e6fffb', marginBottom: 8 }}>📉</span>
            <div style={{ color: '#888', fontSize: 20, fontWeight: 500 }}>No sales history yet</div>
          </div>
        ) : (
          <>
            <div className="sales-history-table-container" style={{
              background: 'linear-gradient(135deg, #f8fafc 60%, #e6fffb 100%)',
              borderRadius: 24,
              boxShadow: '0 8px 32px rgba(56,158,138,0.10)',
              marginBottom: 40,
              padding: '32px 18px 18px 18px',
              border: '1.5px solid #e6fffb',
              overflowX: 'auto',
              maxWidth: 1200,
              marginLeft: 'auto',
              marginRight: 'auto',
            }}>
              <table className="sales-history-table" style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0, background: 'transparent', minWidth: 1000 }}>
                <thead style={{ background: '#f5f6fa', position: 'sticky', top: 0, zIndex: 2 }}>
                  <tr>
                    <th style={{ padding: '18px 14px', textAlign: 'left', fontSize: 17, fontWeight: 700, color: '#389e8a', background: 'rgba(230,255,251,0.7)', letterSpacing: 0.5 }}>Customer</th>
                    <th style={{ padding: '18px 14px', textAlign: 'left', fontSize: 17, fontWeight: 700, color: '#389e8a', background: 'rgba(230,255,251,0.7)', letterSpacing: 0.5 }}>Purchase Date</th>
                    <th style={{ padding: '18px 14px', textAlign: 'left', fontSize: 17, fontWeight: 700, color: '#389e8a', background: 'rgba(230,255,251,0.7)', letterSpacing: 0.5 }}>Total Quantity</th>
                    <th style={{ padding: '18px 14px', textAlign: 'left', fontSize: 17, fontWeight: 700, color: '#389e8a', background: 'rgba(230,255,251,0.7)', letterSpacing: 0.5 }}>Paid</th>
                    <th style={{ padding: '18px 14px', textAlign: 'left', fontSize: 17, fontWeight: 700, color: '#389e8a', background: 'rgba(230,255,251,0.7)', letterSpacing: 0.5 }}>Deferred</th>
                    <th style={{ padding: '18px 14px', textAlign: 'left', fontSize: 17, fontWeight: 700, color: '#389e8a', background: 'rgba(230,255,251,0.7)', letterSpacing: 0.5 }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {eventRows.map((row, idx) => (
                    <tr key={row.customer_id + '__' + row.sold_at} style={{ background: idx % 2 === 0 ? '#f9fafb' : '#fff', transition: 'background 0.2s', cursor: 'pointer' }}
                      onClick={() => navigate(`/sales-history/${row.customer_id}?sold_at=${encodeURIComponent(row.sold_at)}`)}
                      onMouseEnter={e => e.currentTarget.style.background = '#e6fffb'}
                      onMouseLeave={e => e.currentTarget.style.background = idx % 2 === 0 ? '#f9fafb' : '#fff'}>
                      <td style={{ padding: '14px 12px', fontWeight: 600 }}>{row.customer}</td>
                      <td style={{ padding: '14px 12px' }}>{new Date(row.sold_at).toLocaleString()}</td>
                      <td style={{ padding: '14px 12px' }}>{row.totalQuantity}</td>
                      <td style={{ padding: '14px 12px', color: '#389e8a', fontWeight: 700 }}>${row.totalPaid}</td>
                      <td style={{ padding: '14px 12px', color: '#d48806', fontWeight: 700 }}>${row.totalDeferred}</td>
                      <td style={{ padding: '14px 12px' }}>
                        {row.totalDeferred > 0 && (
                          <button
                            className="modern-btn"
                            style={{ background: '#52c41a', color: '#fff', border: 'none', borderRadius: 6, padding: '6px 12px', fontWeight: 600, fontSize: 14, cursor: payAllLoading[row.customer_id + '__' + row.sold_at] ? 'not-allowed' : 'pointer', boxShadow: '0 2px 8px rgba(56,158,138,0.07)' }}
                            disabled={payAllLoading[row.customer_id + '__' + row.sold_at]}
                            onClick={async (e) => {
                              e.stopPropagation();
                              setPayAllLoading(prev => ({ ...prev, [row.customer_id + '__' + row.sold_at]: true }));
                              try {
                                const requestData = { 
                                  customer_id: row.customer_id, 
                                  sold_at: row.sold_at 
                                };
                                const response = await axios.patch('http://localhost:5000/api/sales/pay-all-deferred', requestData);
                                await fetchSales();
                              } catch (err) {
                                alert(`Failed to pay all deferred: ${err.response?.data?.error || err.message}`);
                              }
                              setPayAllLoading(prev => ({ ...prev, [row.customer_id + '__' + row.sold_at]: false }));
                            }}
                          >
                            {payAllLoading[row.customer_id + '__' + row.sold_at] ? 'Paying...' : 'Pay All Deferred'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="products-summary-row" style={{ marginTop: 40, display: 'flex', gap: 32, flexWrap: 'wrap', justifyContent: 'center', maxWidth: 700, marginLeft: 'auto', marginRight: 'auto' }}>
              <div style={{ flex: 1, minWidth: 220, background: '#e6fffb', color: '#389e8a', borderRadius: 16, padding: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: '0 6px 32px rgba(56,158,138,0.13)', fontSize: 18, margin: 0 }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 20, marginBottom: 4 }}>Paid Total</div>
                  <div style={{ fontWeight: 800, fontSize: 28, letterSpacing: 1 }}><span style={{ marginRight: 6 }}>$</span>{paidSum}</div>
                </div>
                <img src="https://upload.wikimedia.org/wikipedia/commons/5/5e/Money_font_awesome.svg" alt="Cash" style={{ width: 40, height: 40, marginLeft: 18 }} onError={e => { e.target.style.display = 'none'; }} />
              </div>
              <div style={{ flex: 1, minWidth: 220, background: '#fffbe6', color: '#d48806', borderRadius: 16, padding: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: '0 6px 32px rgba(218,168,32,0.13)', fontSize: 18, margin: 0 }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 20, marginBottom: 4 }}>Deferred Total</div>
                  <div style={{ fontWeight: 800, fontSize: 28, letterSpacing: 1, display: 'flex', alignItems: 'center' }}>
                    <span style={{ display: 'flex', alignItems: 'center', marginRight: 6, fontSize: 28 }}>
                      {/* Hourglass emoji as a deferred/pending icon */}
                      <span role="img" aria-label="hourglass" style={{ opacity: 0.7, marginRight: 2 }}>⏳</span>
                    </span>
                    {deferredSum}
                  </div>
                </div>
                <img src="https://upload.wikimedia.org/wikipedia/commons/3/3a/Font_Awesome_5_regular_clock.svg" alt="Clock" style={{ width: 40, height: 40, marginLeft: 18 }} onError={e => { e.target.style.display = 'none'; }} />
              </div>
            </div>
          </>
        )}
      </div>
      {/* Pretty modal for debt error */}
      {showDebtModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.25)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div style={{
            background: '#fff', borderRadius: 16, boxShadow: '0 4px 32px rgba(56,158,138,0.13)', padding: '32px 40px', minWidth: 320, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18
          }}>
            <div style={{ fontSize: 28, color: '#faad14', marginBottom: 8 }}>⚠️</div>
            <div style={{ fontWeight: 700, fontSize: 20, color: '#d48806', marginBottom: 8, textAlign: 'center' }}>
              Input price greater than debt
            </div>
            <button className="modern-btn" onClick={() => setShowDebtModal(false)} style={{ marginTop: 8, background: '#52c41a', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 32px', fontWeight: 700, fontSize: 16, cursor: 'pointer', boxShadow: '0 2px 8px rgba(56,158,138,0.07)' }}>
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default SalesHistoryPage; 