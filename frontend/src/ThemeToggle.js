import React from 'react';
import { useTheme } from './contexts/ThemeContext';
import { FaSun, FaMoon } from 'react-icons/fa';
import './components/ThemeToggle.css';

const ThemeToggle = () => {
  const { isDarkMode, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      style={{
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        padding: '8px',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '18px',
        color: isDarkMode ? '#52c41a' : '#389e8a',
        transition: 'all 0.2s ease',
        position: 'fixed',
        top: '20px',
        right: '20px',
        zIndex: 1000,
        background: isDarkMode ? 'rgba(58, 58, 58, 0.8)' : 'rgba(255, 255, 255, 0.8)',
        backdropFilter: 'blur(10px)',
        border: `2px solid ${isDarkMode ? '#52c41a' : '#389e8a'}`,
        boxShadow: isDarkMode 
          ? '0 4px 12px rgba(82, 196, 26, 0.3)' 
          : '0 4px 12px rgba(56, 158, 138, 0.3)'
      }}
      onMouseEnter={(e) => {
        e.target.style.transform = 'scale(1.1)';
        e.target.style.boxShadow = isDarkMode 
          ? '0 6px 20px rgba(82, 196, 26, 0.4)' 
          : '0 6px 20px rgba(56, 158, 138, 0.4)';
      }}
      onMouseLeave={(e) => {
        e.target.style.transform = 'scale(1)';
        e.target.style.boxShadow = isDarkMode 
          ? '0 4px 12px rgba(82, 196, 26, 0.3)' 
          : '0 4px 12px rgba(56, 158, 138, 0.3)';
      }}
      title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
    >
      {isDarkMode ? <FaSun /> : <FaMoon />}
    </button>
  );
};

export default ThemeToggle; 