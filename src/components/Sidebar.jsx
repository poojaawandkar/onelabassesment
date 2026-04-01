import { useState } from 'react';
import '../styles/Sidebar.css';

export default function Sidebar({ isOpen, onClose, currentPage, onNavigate }) {
  const navItems = [
    {
      section: 'Main',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: '📊' },
        { id: 'platform', label: 'Platform Transactions', icon: '💳' },
        { id: 'bank', label: 'Bank Settlements', icon: '🏦' },
        { id: 'results', label: 'Reconciliation Results', icon: '✓' },
      ],
    },
  ];

  const handleNavClick = (pageId) => {
    onNavigate(pageId);
    if (isOpen) {
      onClose();
    }
  };

  return (
    <div className={`sidebar ${!isOpen ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <span>⚖️</span>
          <span>ReconciliationPro</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((section) => (
          <div key={section.section} className="nav-section">
            <div className="nav-section-title">{section.section}</div>
            {section.items.map((item) => (
              <a
                key={item.id}
                className={`nav-link ${currentPage === item.id ? 'active' : ''}`}
                onClick={() => handleNavClick(item.id)}
              >
                <span className="nav-icon">{item.icon}</span>
                <span>{item.label}</span>
              </a>
            ))}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="user-info">
          <div className="user-name">Admin</div>
          <div className="user-role">Reconciliation Officer</div>
        </div>
      </div>
    </div>
  );
}
