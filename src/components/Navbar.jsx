import '../styles/Navbar.css';

export default function Navbar({ onToggleSidebar, currentPage }) {
  const pageNames = {
    dashboard: 'Dashboard',
    platform: 'Platform Transactions',
    bank: 'Bank Settlements',
    results: 'Reconciliation Results',
  };

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <button className="toggle-btn" onClick={onToggleSidebar}>
          ☰
        </button>
        <h1 className="navbar-title">{pageNames[currentPage] || 'ReconciliationPro'}</h1>
      </div>

      <div className="navbar-right">
        <div className="user-avatar">A</div>
      </div>
    </nav>
  );
}
