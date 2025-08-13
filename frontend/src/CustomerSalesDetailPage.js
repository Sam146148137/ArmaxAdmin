import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { FaBoxOpen, FaShoppingCart, FaCheckCircle, FaExclamationCircle, FaTimes } from 'react-icons/fa';

const SALES_API_URL = 'http://localhost:5000/api/sales';
const PRODUCTS_API_URL = 'http://localhost:5000/api/products';

function CustomerSalesDetailPage() {
  const { customerId } = useParams();
  const location = useLocation();
  const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]);
  const [customerName, setCustomerName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const [partialAmounts, setPartialAmounts] = useState({});
  const [payingOffId, setPayingOffId] = useState(null);
  const [showDebtModal, setShowDebtModal] = useState(false);

  // Get sold_at from query string
  const searchParams = new URLSearchParams(location.search);
  const soldAt = searchParams.get('sold_at');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [salesRes, productsRes] = await Promise.all([
          axios.get(SALES_API_URL),
          axios.get(PRODUCTS_API_URL)
        ]);
        const allSales = salesRes.data;
        const allProducts = productsRes.data;
        // Filter by customer_id and sold_at (exact match)
        let filteredSales = allSales.filter(sale => String(sale.customer_id) === String(customerId) && String(sale.sold_at) === String(soldAt));
        // Sort by sale id ascending for stable order
        filteredSales = filteredSales.sort((a, b) => a.id - b.id);
        setSales(filteredSales);
        setProducts(allProducts);
        if (filteredSales.length > 0) setCustomerName(filteredSales[0].customer);
      } catch (err) {
        setError('Failed to fetch sales or products');
      }
      setLoading(false);
    };
    fetchData();
  }, [customerId, soldAt]);

  const getProductName = (productId) => {
    const p = products.find(p => p.id === productId);
    return p ? p.name : 'Unknown';
  };

  return (
    <div className="products-page-bg" style={{ minHeight: '100vh', paddingBottom: 48 }}>
      <div className="customer-sales-detail-container">
        <button
          onClick={() => navigate('/sales-history')}
          className="add-product-btn modern-btn back-button"
        >
          <span className="back-arrow">‹</span>
          <span>Back to Sales History</span>
        </button>
        <h2 className="customer-sales-detail-title">Sales Details for {customerName || 'User'}</h2>
        {error && <div className="products-page-error" style={{ marginBottom: 18 }}>{error}</div>}
        {loading ? (
          <div className="products-page-spinner"><div className="spinner"></div> Loading...</div>
        ) : sales.length === 0 ? (
          <div className="customer-empty-state" style={{ margin: '48px 0' }}>
            <span role="img" aria-label="inventory" style={{ marginRight: 6, fontSize: 20, verticalAlign: 'middle' }}>📦</span> Inventory Management
            <div className="no-sales-message">No sales for this user</div>
          </div>
        ) : (
          <table className="sales-history-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Quantity</th>
                <th>Payment</th>
                <th>Paid</th>
                <th>Deferred</th>
                <th>Sold At</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sales.map((sale, idx) => {
                const paid = Number(sale.amount_paid || 0);
                const total = (products.find(p => p.id === sale.product_id)?.price || 0) * sale.quantity;
                const deferred = sale.payment_status === 'deferred' ? Math.max(0, total - paid) : 0;
                const partialAmount = partialAmounts[sale.id] || "";
                return (
                  <tr key={sale.id} className={idx % 2 === 0 ? 'table-row-even' : 'table-row-odd'}>
                    <td>{getProductName(sale.product_id)}</td>
                    <td>{sale.quantity}</td>
                    <td>{sale.payment_status === 'paid' ? <span className="payment-status-paid">Paid</span> : <span className="payment-status-deferred">Deferred</span>}</td>
                    <td className="amount-paid">${paid}</td>
                    <td className="amount-deferred">${deferred}</td>
                    <td>{new Date(sale.sold_at).toLocaleDateString()}</td>
                    <td>
                      {sale.payment_status === 'deferred' && deferred > 0 && (
                        <button
                          onClick={() => setShowDebtModal(true)}
                          className="pay-debt-btn modern-btn"
                        >
                          Pay Debt
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default CustomerSalesDetailPage; 