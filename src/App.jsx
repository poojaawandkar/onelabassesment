import { useState } from 'react';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import PlatformTable from './pages/PlatformTable';
import BankTable from './pages/BankTable';
import Results from './pages/Results';
import './styles/index.css';

export default function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const handleToggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleNavigate = (pageId) => {
    setCurrentPage(pageId);
  };

  const renderContent = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'platform':
        return <PlatformTable onNavigateDashboard={() => handleNavigate('dashboard')} />;
      case 'bank':
        return <BankTable onNavigateDashboard={() => handleNavigate('dashboard')} />;
      case 'results':
        return <Results onNavigateDashboard={() => handleNavigate('dashboard')} />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="app-container">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        currentPage={currentPage}
        onNavigate={handleNavigate}
      />
      <div className="main-content">
        <Navbar onToggleSidebar={handleToggleSidebar} currentPage={currentPage} />
        <div className="content-area">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}
