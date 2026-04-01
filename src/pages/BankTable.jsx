import { useState, useEffect, useMemo } from 'react';
import { supabase } from '../lib/supabase';
import '../styles/Dashboard.css';

export default function BankTable({ onNavigateDashboard }) {
  const [settlements, setSettlements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'settlement_date', direction: 'desc' });

  useEffect(() => {
    const fetchSettlements = async () => {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('bank_settlements')
        .select('*');

      if (fetchError) {
        console.error('Error fetching bank_settlements:', fetchError);
        setError('Failed to load bank settlements.');
        setSettlements([]);
      } else {
        setSettlements(data || []);
      }

      setLoading(false);
    };

    fetchSettlements();
  }, []);


  const filteredData = useMemo(() => {
    return settlements.filter(
      (item) =>
        item.settlement_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.txn_id?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [settlements, searchTerm]);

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

  const totalAmount = sortedData.reduce((sum, item) => sum + item.amount, 0);

  return (
    <div className="bank-page">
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
            <h1 style={{ margin: 0 }}>🏦 Bank Settlements</h1>
          </div>
          <p>All bank settlement transactions</p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '24px' }}>
        <input
          type="text"
          placeholder="Search by Settlement ID or Transaction ID..."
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
          Loading bank settlements...
        </div>
      ) : error ? (
        <div className="card" style={{ padding: '18px', color: 'var(--error-color)' }}>
          {error}
        </div>
      ) : sortedData.length === 0 ? (
        <div className="card" style={{ padding: '18px' }}>
          No bank settlements available.
        </div>
      ) : (
        <div className="table-container">
          <table>
          <thead>
            <tr>
              <th onClick={() => handleSort('settlement_id')} style={{ cursor: 'pointer' }}>
                Settlement ID {getSortIndicator('settlement_id')}
              </th>
              <th onClick={() => handleSort('txn_id')} style={{ cursor: 'pointer' }}>
                Transaction ID {getSortIndicator('txn_id')}
              </th>
              <th onClick={() => handleSort('amount')} style={{ cursor: 'pointer' }}>
                Amount {getSortIndicator('amount')}
              </th>
              <th onClick={() => handleSort('settlement_date')} style={{ cursor: 'pointer' }}>
                Settlement Date {getSortIndicator('settlement_date')}
              </th>
            </tr>
          </thead>
          <tbody>
            {sortedData.map((row) => (
              <tr key={row.settlement_id}>
                <td>
                  <strong>{row.settlement_id}</strong>
                </td>
                <td>{row.txn_id}</td>
                <td>${row.amount.toFixed(2)}</td>
                <td>{new Date(row.settlement_date).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      )}

      <div style={{ marginTop: '24px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
        <div className="card">
          <div style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '8px' }}>
            Total Settlements
          </div>
          <div style={{ fontSize: '24px', fontWeight: '700', color: 'var(--text-primary)' }}>
            {sortedData.length}
          </div>
        </div>
        <div className="card">
          <div style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '8px' }}>
            Total Amount
          </div>
          <div style={{ fontSize: '24px', fontWeight: '700', color: 'var(--primary-color)' }}>
            ${totalAmount.toFixed(2)}
          </div>
        </div>
        <div className="card">
          <div style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '8px' }}>
            Average Amount
          </div>
          <div style={{ fontSize: '24px', fontWeight: '700', color: 'var(--text-secondary)' }}>
            ${(totalAmount / sortedData.length).toFixed(2)}
          </div>
        </div>
      </div>
    </div>
  );
}
