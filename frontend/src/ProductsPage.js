import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { FaBoxOpen } from 'react-icons/fa';
import { useTheme } from './contexts/ThemeContext';

const API_URL = 'http://localhost:5000/api/products';
const UPLOAD_URL = 'http://localhost:5000/api/products/upload';
const SALES_API_URL = 'http://localhost:5000/api/sales';
const CUSTOMERS_API_URL = 'http://localhost:5000/api/customers';

function ProductsPage() {
  const { isDarkMode } = useTheme();
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [form, setForm] = useState({
    name: '',
    price: '',
    description: '',
    category: '',
    imageUrl: '',
    count: '',
    active: true,
  });
  const [specificFields, setSpecificFields] = useState([{ key: '', value: '' }]);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [newCustomerName, setNewCustomerName] = useState('');
  const [customers, setCustomers] = useState([]);
  const [payingOffId, setPayingOffId] = useState(null);
  const [partialAmounts, setPartialAmounts] = useState({});
  const [toggleLoadingId, setToggleLoadingId] = useState(null);
  const [deleteProductId, setDeleteProductId] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const navigate = useNavigate();

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await axios.get(API_URL);
      setProducts(res.data);
      setError('');
    } catch (err) {
      setError('Failed to fetch products');
    }
    setLoading(false);
  };

  const fetchSales = async () => {
    try {
      const res = await axios.get(SALES_API_URL);
      setSales(res.data);
    } catch (err) {
      // ignore for now
    }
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
    fetchSales();
    fetchCustomers();
  }, []);

  useEffect(() => {
    fetchSales();
  }, [products]);

  const handleChange = e => {
    const { name, value, type, checked } = e.target;
    setForm(f => ({
      ...f,
      [name]: type === 'checkbox' ? checked : value
    }));
  };
  const handleSpecificFieldChange = (idx, field, value) => {
    setSpecificFields(fields => fields.map((f, i) => i === idx ? { ...f, [field]: value } : f));
  };
  const handleAddSpecificField = () => {
    setSpecificFields(fields => [...fields, { key: '', value: '' }]);
  };
  const handleRemoveSpecificField = idx => {
    setSpecificFields(fields => fields.length > 1 ? fields.filter((_, i) => i !== idx) : fields);
  };

  const handleImageChange = e => {
    const file = e.target.files[0];
    setImageFile(file);
    if (file) {
      setImagePreview(URL.createObjectURL(file));
    } else {
      setImagePreview(null);
    }
  };

  const handleEdit = (product) => {
    setForm({
      name: product.name,
      price: product.price,
      description: product.description,
      category: product.category,
      imageUrl: product.imageurl || '',
      count: product.count || '',
      active: product.active !== undefined ? product.active : true,
    });
    let parsed = [];
    if (product.specific_field) {
      try {
        parsed = Array.isArray(product.specific_field)
          ? product.specific_field
          : Object.entries(typeof product.specific_field === 'string' ? JSON.parse(product.specific_field) : product.specific_field).map(([key, value]) => ({ key, value }));
      } catch {
        parsed = [{ key: '', value: '' }];
      }
    } else {
      parsed = [{ key: '', value: '' }];
    }
    setSpecificFields(parsed.length ? parsed : [{ key: '', value: '' }]);
    setEditingId(product.id);
    setImageFile(null);
    setImagePreview(product.imageurl ? `http://localhost:5000${product.imageurl}` : null);
  };

  const handleDelete = async (id) => {
    setDeleteProductId(id);
    setShowDeleteModal(true);
  };
  const confirmDelete = async () => {
    setDeleteLoading(true);
    try {
      await axios.delete(`${API_URL}/${deleteProductId}`);
      setShowDeleteModal(false);
      setDeleteProductId(null);
      fetchProducts();
    } catch (err) {
      setError('Failed to delete product');
    }
    setDeleteLoading(false);
  };
  const cancelDelete = () => {
    setShowDeleteModal(false);
    setDeleteProductId(null);
  };

  const handleSell = async (id, count) => {
    if (count <= 0) return;
    try {
      await axios.post(`${API_URL}/${id}/sell`);
      fetchProducts();
    } catch (err) {
      setError('Product out of stock or could not be sold');
    }
  };

  const handleAddCustomer = async e => {
    e.preventDefault();
    if (!newCustomerName.trim()) return;
    try {
      await axios.post(CUSTOMERS_API_URL, { name: newCustomerName.trim() });
      setNewCustomerName('');
      fetchCustomers();
    } catch (err) {
      // ignore for now
    }
  };

  const handleSubmit = async e => {
    e.preventDefault();
    let imageUrl = form.imageUrl || '';
    if (imageFile) {
      const data = new FormData();
      data.append('image', imageFile);
      try {
        const uploadRes = await axios.post(UPLOAD_URL, data, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        imageUrl = uploadRes.data.imageUrl;
      } catch (err) {
        setError('Failed to upload image');
        return;
      }
    }
    // Prepare specific fields as object
    const specific_field_obj = {};
    specificFields.forEach(f => {
      if (f.key && f.value) specific_field_obj[f.key] = f.value;
    });
    try {
      if (editingId) {
        await axios.put(`${API_URL}/${editingId}`, {
          ...form,
          price: parseFloat(form.price),
          count: parseInt(form.count, 10),
          imageUrl,
          specific_field: specific_field_obj,
          active: form.active,
        });
      } else {
        await axios.post(API_URL, {
          ...form,
          price: parseFloat(form.price),
          count: parseInt(form.count, 10),
          imageUrl,
          specific_field: specific_field_obj,
          active: form.active,
        });
      }
      setForm({ name: '', price: '', description: '', category: '', imageUrl: '', count: '', active: true });
      setSpecificFields([{ key: '', value: '' }]);
      setImageFile(null);
      setImagePreview(null);
      setEditingId(null);
      fetchProducts();
      setError('');
    } catch (err) {
      setError(editingId ? 'Failed to update product' : 'Failed to add product');
    }
  };

  const handleCancelEdit = () => {
    setForm({ name: '', price: '', description: '', category: '', imageUrl: '', count: '', active: true });
    setSpecificFields([{ key: '', value: '' }]);
    setImageFile(null);
    setImagePreview(null);
    setEditingId(null);
  };

  const handlePayOff = async (saleId) => {
    setPayingOffId(saleId);
    try {
      await axios.patch(`http://localhost:5000/api/sales/${saleId}/pay`);
      await fetchSales();
    } catch (err) {
      alert('Failed to mark as paid');
    }
    setPayingOffId(null);
  };

  const handleToggleActive = async (id, currentActive) => {
    setToggleLoadingId(id);
    try {
      await axios.patch(`http://localhost:5000/api/products/${id}/active`, { active: !currentActive });
      setProducts(products => products.map(p => p.id === id ? { ...p, active: !currentActive } : p));
    } catch (err) {
      alert('Failed to update product status');
    }
    setToggleLoadingId(null);
  };

  // Calculate total price for each sale and total sum
  const salesWithTotal = sales.map(sale => ({
    ...sale,
    total: (products.find(p => p.id === sale.product_id)?.price || 0) * sale.quantity
  }));
  const totalSum = salesWithTotal.reduce((sum, sale) => sum + Number(sale.total), 0);
  const paidSum = salesWithTotal.reduce((sum, sale) => sum + Number(sale.amount_paid || 0), 0);
  const deferredSum = salesWithTotal.filter(sale => sale.payment_status === 'deferred').reduce((sum, sale) => sum + Math.max(0, Number(sale.total) - Number(sale.amount_paid || 0)), 0);

  return (
    <div className="products-page-bg">
      <div className="products-page-container">
        <div className="products-page-nav-row">
          <a href="/products" className="products-page-nav-btn products-page-nav-btn-active">
            <span className="nav-icon">📦</span> Inventory Management
          </a>
          <a href="/customers" className="products-page-nav-btn">
            <span className="nav-icon">🕋</span> Products
          </a>
          <a href="/sales-history" className="products-page-nav-btn">
            <span className="nav-icon">💸</span> Sales History
          </a>
        </div>
        <div className="products-page-buttons-container">
          <button
            className="add-product-btn modern-btn"
            onClick={() => navigate('/products/add')}
          >
            + Add Product
          </button>
          <button
            className="add-product-btn modern-btn"
            onClick={() => navigate('/customers/add')}
          >
            + Add Customer
          </button>
        </div>
        {error && <div className="products-page-error">{error}</div>}
        {loading ? (
          <div className="products-page-spinner">Loading...</div>
        ) : (
          <>
            <div className="products-table-container">
              <table className="products-table">
                <thead>
                  <tr>
                    <th>Status</th>
                    <th>Image</th>
                    <th>Name</th>
                    <th>Price</th>
                    <th>Category</th>
                    <th>Description</th>
                    <th>Count</th>
                    <th>Specific Field</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map(p => (
                    <tr key={p.id}>
                      <td>
                        <label className="product-status-label">
                          <input
                            type="checkbox"
                            checked={!!p.active}
                            onChange={() => handleToggleActive(p.id, p.active)}
                            disabled={toggleLoadingId === p.id}
                            className="product-status-checkbox"
                          />
                          <span>{p.active ? 'Active' : 'Inactive'}</span>
                        </label>
                      </td>
                      <td>{p.imageurl ? <img src={`http://localhost:5000${p.imageurl}`} alt="" className="product-table-image" /> : <span className="no-image-placeholder">No image</span>}</td>
                      <td className="product-name-cell">{p.name}</td>
                      <td className="product-price-cell">{p.price}</td>
                      <td>{p.category ? <span className="badge-category">{p.category}</span> : '-'}</td>
                      <td className="product-description-cell">{p.description}</td>
                      <td className="product-count-cell">{p.count}</td>
                      <td className="product-specific-field-cell">{
                        p.specific_field == null || p.specific_field === ''
                          ? '-' // Show dash if empty/null
                          : Array.isArray(p.specific_field)
                            ? p.specific_field.map((item, idx) => (
                                <div key={idx} className="product-specific-field">{String(item)}</div>
                              ))
                            : (typeof p.specific_field === 'object' && p.specific_field !== null)
                              ? Object.entries(p.specific_field).map(([k, v]) => (
                                  <div key={k} className="product-specific-field"><b>{k}:</b> {String(v)}</div>
                                ))
                              : (typeof p.specific_field === 'string' || typeof p.specific_field === 'number')
                                ? String(p.specific_field)
                                : JSON.stringify(p.specific_field)
                      }</td>
                      <td>
                        <div className="product-actions">
                          <button className="product-btn edit modern-btn" onClick={() => navigate(`/products/edit/${p.id}`)}>Edit</button>
                          <button className="product-btn delete modern-btn" onClick={() => handleDelete(p.id)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Sales History section removed: now in SalesHistoryPage.js */}
          </>
        )}
      </div>
      {showDeleteModal && (
        <div className="delete-modal-overlay">
          <div className="delete-modal-card">
            <div className="delete-modal-icon">🗑️</div>
            <div className="delete-modal-title">Are you sure you want to delete this product?</div>
            <div className="delete-modal-warning">This action cannot be undone.</div>
            <div className="delete-modal-actions">
              <button onClick={cancelDelete} className="modern-btn delete-modal-cancel">Cancel</button>
              <button onClick={confirmDelete} disabled={deleteLoading} className="modern-btn delete-modal-delete">{deleteLoading ? 'Deleting...' : 'Delete'}</button>
            </div>
          </div>
        </div>
      )}
      <style>{`
        .products-page-container {
          max-width: 90%;
          margin: 2.5rem auto 0 auto;
          padding: 0 48px 48px 48px;
        }
        @media (max-width: 900px) {
          .products-page-container {
            max-width: 100vw;
            padding: 0 4vw 48px 4vw;
          }
        }
        @media (max-width: 600px) {
          .delete-modal-card {
            min-width: 90vw;
            padding: 24px 8vw 18px 8vw;
          }
        }
      `}</style>
    </div>
  );
}

export default ProductsPage; 