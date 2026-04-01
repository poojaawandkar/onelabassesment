import { useState, useEffect, useMemo } from 'react';
import { supabase } from '../lib/supabase';
import '../styles/Dashboard.css';

export default function PlatformTable({ onNavigateDashboard }) {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'date', direction: 'desc' });

  useEffect(() => {
    const fetchTransactions = async () => {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('platform_transactions')
        .select('*');

      if (fetchError) {
        console.error('Error fetching platform_transactions:', fetchError);
        setError('Failed to load platform transactions.');
        setTransactions([]);
      } else {
        setTransactions(data || []);
      }

      setLoading(false);
    };

    fetchTransactions();
  }, []);


  const filteredData = useMemo(() => {
    return transactions.filter(
      (item) =>
        item.txn_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.type?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [transactions, searchTerm]);

  const sortedData = useMemo(() => {
    const sorted = [...filteredData];
    sorted.sort((a, b) => {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];

      if (typeof aValue === 'string') {
        return sortConfig.direction === 'asc'
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }

      return sortConfig.direction === 'asc' ? aValue - bValue : bValue - aValue;
    });
    return sorted;
  }, [filteredData, sortConfig]);

  const handleSort = (key) => {
    setSortConfig({
      key,
      direction: sortConfig.key === key && sortConfig.direction === 'asc' ? 'desc' : 'asc',
    });
  };

  const getSortIndicator = (columnKey) => {
    if (sortConfig.key !== columnKey) return null;
    return sortConfig.direction === 'asc' ? ' ↑' : ' ↓';
  };

  return (
    <div className="platform-page">
      <div className="dashboard-header">
        <div className="dashboard-title">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
            <button
              className="btn btn-secondary btn-sm"
              onClick={onNavigateDashboard}
              style={{ padding: '8px 12px', cursor: 'pointer' }}
            >
              ← Back
            </button>
            <h1 style={{ margin: 0 }}>💳 Platform Transactions</h1>
          </div>
          <p>All transactions from the payment platform</p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '24px' }}>
        <input
          type="text"
          placeholder="Search by Transaction ID or Type..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            width: '100%',
            padding: '12px 16px',
            border: '1px solid var(--border-color)',
            borderRadius: '8px',
            fontSize: '14px',
          }}
        />
      </div>

      {loading ? (
        <div className="card" style={{ padding: '18px' }}>
          Loading platform transactions...
        </div>
      ) : error ? (
        <div className="card" style={{ padding: '18px', color: 'var(--error-color)' }}>
          {error}
        </div>
      ) : sortedData.length === 0 ? (
        <div className="card" style={{ padding: '18px' }}>
          No platform transactions available.
        </div>
      ) : (
        <div className="table-container">
          <table>
          <thead>
            <tr>
              <th onClick={() => handleSort('txn_id')} style={{ cursor: 'pointer' }}>
                Transaction ID {getSortIndicator('txn_id')}
              </th>
              <th onClick={() => handleSort('amount')} style={{ cursor: 'pointer' }}>
                Amount {getSortIndicator('amount')}
              </th>
              <th onClick={() => handleSort('date')} style={{ cursor: 'pointer' }}>
                Date {getSortIndicator('date')}
              </th>
              <th onClick={() => handleSort('type')} style={{ cursor: 'pointer' }}>
                Type {getSortIndicator('type')}
              </th>
            </tr>
          </thead>
          <tbody>
            {sortedData.map((row) => (
              <tr key={row.txn_id}>
                <td>
                  <strong>{row.txn_id}</strong>
                </td>
                <td>${row.amount.toFixed(2)}</td>
                <td>{new Date(row.date).toLocaleDateString()}</td>
                <td>
                  <span className={`badge badge-${row.type === 'Payment' ? 'success' : 'info'}`}>
                    {row.type}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      )}

      <div style={{ marginTop: '20px', color: 'var(--text-secondary)' }}>
        <p>Showing {sortedData.length} transactions</p>
      </div>
    </div>
  );
}
