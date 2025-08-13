import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import ThemeToggle from './components/ThemeToggle';
import ProductsPage from './ProductsPage';
import CustomersPage from './CustomersPage';
import SalesHistoryPage from './SalesHistoryPage';
import AddProductPage from './AddProductPage';
import AddCustomerPage from './AddCustomerPage';
import CustomerSalesDetailPage from './CustomerSalesDetailPage';

function App() {
  return (
    <ThemeProvider>
      <Router>
        <ThemeToggle />
        <Routes>
          <Route path="/" element={<Navigate to="/products" />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/add" element={<AddProductPage />} />
          <Route path="/products/edit/:id" element={<AddProductPage />} />
          <Route path="/customers" element={<CustomersPage />} />
          <Route path="/customers/add" element={<AddCustomerPage />} />
          <Route path="/sales-history" element={<SalesHistoryPage />} />
          <Route path="/sales-history/:customerId" element={<CustomerSalesDetailPage />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;
