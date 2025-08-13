import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';

function AddCustomerPage() {
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [customers, setCustomers] = useState([]);
  const [deleteCustomerId, setDeleteCustomerId] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  // Fetch all customers
  useEffect(() => {
    fetchCustomers();
  }, []);
  const fetchCustomers = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/customers');
      setCustomers(res.data);
    } catch (err) {
      // ignore
    }
  };

  // Fetch customer for editing
  useEffect(() => {
    if (isEdit) {
      setLoading(true);
      axios.get(`http://localhost:5000/api/customers/${id}`)
        .then(res => {
          setName(res.data.name || '');
          setLoading(false);
        })
        .catch(() => {
          setError('Failed to fetch customer');
          setLoading(false);
        });
    } else {
      setName('');
    }
  }, [id, isEdit]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (isEdit) {
        await axios.put(`http://localhost:5000/api/customers/${id}`, { name });
      } else {
        await axios.post('http://localhost:5000/api/customers', { name });
      }
      fetchCustomers();
      setName('');
      navigate('/customers/add');
    } catch (err) {
      setError(isEdit ? 'Failed to update customer' : 'Failed to add customer');
    }
    setLoading(false);
  };

  const handleEdit = (customer) => {
    navigate(`/customers/edit/${customer.id}`);
  };
  const handleDelete = (id) => {
    setDeleteCustomerId(id);
    setShowDeleteModal(true);
  };
  const confirmDelete = async () => {
    setDeleteLoading(true);
    try {
      await axios.delete(`http://localhost:5000/api/customers/${deleteCustomerId}`);
      setShowDeleteModal(false);
      setDeleteCustomerId(null);
      fetchCustomers();
      if (String(id) === String(deleteCustomerId)) {
        setName('');
        navigate('/customers/add');
      }
    } catch (err) {
      setError('Failed to delete customer');
    }
    setDeleteLoading(false);
  };
  const cancelDelete = () => {
    setShowDeleteModal(false);
    setDeleteCustomerId(null);
  };

  return (
    <div className="products-page-bg" style={{ minHeight: '100vh', paddingBottom: 48 }}>
      <div className="add-customer-container">
        <div className="add-customer-title">{isEdit ? 'Edit Customer' : 'Add Customer'}</div>
        <form onSubmit={handleSubmit} className="add-customer-form">
          <div className="add-customer-field">
            <label className="add-customer-label">Customer Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="add-customer-input"
              placeholder="Enter customer name"
              required
              disabled={loading}
            />
          </div>
          <div className="add-customer-buttons-row">
            <button
              type="submit"
              className="add-customer-submit-btn"
              disabled={loading || !name.trim()}
            >
              {loading ? 'Saving...' : (isEdit ? 'Update Customer' : 'Add Customer')}
            </button>
            <button
              type="button"
              onClick={() => navigate('/customers')}
              className="add-customer-cancel-btn"
              disabled={loading}
            >
              Cancel
            </button>
          </div>
        </form>
        {error && <div className="add-customer-error">{error}</div>}
        
        {/* Customer List */}
        <div className="customers-list-section">
          <h3 className="customers-list-title">All Customers</h3>
          <div className="customers-list">
            {customers.map(customer => (
              <div key={customer.id} className="customer-item">
                <span className="customer-name">{customer.name}</span>
                <div className="customer-actions">
                  <button
                    onClick={() => handleEdit(customer)}
                    className="customer-edit-btn modern-btn"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(customer.id)}
                    className="customer-delete-btn modern-btn"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="delete-modal-overlay">
          <div className="delete-modal">
            <div className="delete-modal-icon">⚠️</div>
            <div className="delete-modal-title">Delete Customer</div>
            <div className="delete-modal-message">
              Are you sure you want to delete this customer? This action cannot be undone.
            </div>
            <div className="delete-modal-buttons">
              <button
                onClick={confirmDelete}
                className="delete-modal-confirm-btn modern-btn"
                disabled={deleteLoading}
              >
                {deleteLoading ? 'Deleting...' : 'Delete'}
              </button>
              <button
                onClick={cancelDelete}
                className="delete-modal-cancel-btn modern-btn"
                disabled={deleteLoading}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AddCustomerPage; 