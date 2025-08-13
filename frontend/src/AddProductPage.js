import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';
import './AddProductPage.css';

const API_URL = 'http://localhost:5000/api/products';
const UPLOAD_URL = 'http://localhost:5000/api/products/upload';

function AddProductPage() {
  const { id } = useParams();
  const [form, setForm] = useState({
    name: '',
    price: '',
    description: '',
    category: '',
    imageUrl: '',
    count: '',
  });
  const [specificFields, setSpecificFields] = useState([{ key: '', value: '' }]);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  useEffect(() => {
    if (isEdit) {
      (async () => {
        setLoading(true);
        try {
          const res = await axios.get(`${API_URL}/${id}`);
          const product = res.data;
          setForm({
            name: product.name || '',
            price: product.price || '',
            description: product.description || '',
            category: product.category || '',
            imageUrl: product.imageurl || '',
            count: product.count || '',
          });
          setImagePreview(product.imageurl ? `http://localhost:5000${product.imageurl}` : null);
          if (product.specific_field && typeof product.specific_field === 'object') {
            setSpecificFields(Object.entries(product.specific_field).map(([key, value]) => ({ key, value })));
          } else {
            setSpecificFields([{ key: '', value: '' }]);
          }
        } catch (err) {
          setError('Failed to fetch product');
        }
        setLoading(false);
      })();
    }
  }, [id, isEdit]);

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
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
  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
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
        setLoading(false);
        return;
      }
    }
    // Prepare specific fields as object
    const specific_field_obj = {};
    specificFields.forEach(f => {
      if (f.key && f.value) specific_field_obj[f.key] = f.value;
    });
    try {
      if (isEdit) {
        await axios.put(`${API_URL}/${id}`, {
          ...form,
          price: parseFloat(form.price),
          count: parseInt(form.count, 10),
          imageUrl,
          specific_field: specific_field_obj,
          active: true,
        });
      } else {
        await axios.post(API_URL, {
          ...form,
          price: parseFloat(form.price),
          count: parseInt(form.count, 10),
          imageUrl,
          specific_field: specific_field_obj,
          active: true,
        });
      }
      setLoading(false);
      navigate('/products');
    } catch (err) {
      setError(isEdit ? 'Failed to update product' : 'Failed to add product');
      setLoading(false);
    }
  };

  return (
    <div className="add-product-page-bg">
      <div className="add-product-container">
        <form onSubmit={handleSubmit} className="add-product-form">
          <div className="add-product-title">{isEdit ? 'Edit Product' : 'Create Product'}</div>
          <div className="add-product-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 36, marginBottom: 0 }}>
            <div className="add-product-field" style={{ marginBottom: 18 }}>
              <label htmlFor="add-product-name" className="add-product-label">Name</label>
              <input id="add-product-name" name="name" value={form.name} onChange={handleChange} placeholder="Product name" required className="add-product-input" />
            </div>
            <div className="add-product-field" style={{ marginBottom: 18 }}>
              <label htmlFor="add-product-price" className="add-product-label">Price</label>
              <input id="add-product-price" name="price" value={form.price} onChange={handleChange} placeholder="Price" type="number" step="0.01" required className="add-product-input" />
            </div>
            <div className="add-product-field" style={{ marginBottom: 18 }}>
              <label htmlFor="add-product-category" className="add-product-label">Category</label>
              <input id="add-product-category" name="category" value={form.category} onChange={handleChange} placeholder="Category" className="add-product-input" />
            </div>
            <div className="add-product-field" style={{ marginBottom: 18 }}>
              <label htmlFor="add-product-count" className="add-product-label">Count</label>
              <input id="add-product-count" name="count" value={form.count} onChange={handleChange} placeholder="Count" type="number" min="0" className="add-product-input" />
            </div>
          </div>
          <div className="add-product-section">
            <label className="add-product-label" style={{ marginBottom: 4 }}>Custom Fields</label>
            {specificFields.map((f, idx) => (
              <div key={idx} className="add-product-custom-row">
                <input
                  value={f.key}
                  onChange={e => handleSpecificFieldChange(idx, 'key', e.target.value)}
                  placeholder="Field name"
                  className="add-product-custom-input"
                />
                <input
                  value={f.value}
                  onChange={e => handleSpecificFieldChange(idx, 'value', e.target.value)}
                  placeholder="Value"
                  className="add-product-custom-input"
                />
                <button type="button" onClick={() => handleRemoveSpecificField(idx)} className="add-product-remove-btn modern-btn" disabled={specificFields.length === 1}>×</button>
              </div>
            ))}
            <button type="button" onClick={handleAddSpecificField} className="add-product-add-btn modern-btn">+ Add Field</button>
          </div>
          <div className="add-product-section">
            <label className="add-product-label" style={{ marginBottom: 4 }}>Product Image</label>
            <div className="add-product-image-upload" onClick={() => document.getElementById('add-product-image-input').click()}>
              <input id="add-product-image-input" type="file" accept="image/*" onChange={handleImageChange} style={{ display: 'none' }} />
              {imagePreview ? (
                <img src={imagePreview} alt="Preview" className="add-product-image-preview" />
              ) : (
                <span className="add-product-image-placeholder">Click or drag to upload</span>
              )}
            </div>
          </div>
          <div className="add-product-section">
            <label htmlFor="add-product-description" className="add-product-label" style={{ marginBottom: 4 }}>Description</label>
            <textarea id="add-product-description" name="description" value={form.description} onChange={handleChange} placeholder="Description" rows={2} className="add-product-textarea" />
          </div>
          <div className="add-product-buttons-row">
            <button
              type="submit"
              className="add-product-submit-btn modern-btn"
              disabled={loading}
            >
              {loading ? (isEdit ? 'Saving...' : 'Adding...') : (isEdit ? 'Edit Product' : 'Create Product')}
            </button>
            <button type="button" onClick={() => navigate('/products')} className="add-product-cancel-btn modern-btn">Cancel</button>
          </div>
          {error && <div className="add-product-error">{error}</div>}
        </form>
      </div>
    </div>
  );
}

export default AddProductPage; 