import { useState } from 'react';
import '../styles/Dashboard.css';

const mockResults = {
  matched: [
    { id: 1, txn_id: 'TXN001', settlement_id: 'SETTLE001', amount: 1250.5, status: 'Matched' },
    { id: 2, txn_id: 'TXN002', settlement_id: 'SETTLE002', amount: 3200.0, status: 'Matched' },
    { id: 3, txn_id: 'TXN003', settlement_id: 'SETTLE003', amount: 850.75, status: 'Matched' },
    { id: 4, txn_id: 'TXN004', settlement_id: 'SETTLE004', amount: 2100.0, status: 'Matched' },
    { id: 5, txn_id: 'TXN006', settlement_id: 'SETTLE006', amount: 5500.0, status: 'Matched' },
  ],
  missing: [
    { id: 1, txn_id: 'TXN015', settlement_id: null, amount: 2500.0, reason: 'No settlement found' },
    { id: 2, txn_id: 'TXN020', settlement_id: null, amount: 1800.0, reason: 'Awaiting bank data' },
    { id: 3, txn_id: 'TXN025', settlement_id: null, amount: 3250.75, reason: 'Processing delay' },
    { id: 4, txn_id: 'TXN032', settlement_id: null, amount: 950.0, reason: 'Pending review' },
  ],
  nextMonth: [
    { id: 1, txn_id: 'TXN101', settlement_id: 'SETTLE_FUTURE_001', amount: 5000.0, expected_date: '2024-04-15' },
    { id: 2, txn_id: 'TXN102', settlement_id: 'SETTLE_FUTURE_002', amount: 3500.0, expected_date: '2024-04-16' },
    { id: 3, txn_id: 'TXN103', settlement_id: 'SETTLE_FUTURE_003', amount: 7200.0, expected_date: '2024-04-17' },
  ],
  duplicates: [
    { id: 1, txn_id: 'TXN045', settlement_id: 'SETTLE045', duplicate_of: 'TXN044', amount: 1500.0, status: 'Review' },
    { id: 2, txn_id: 'TXN067', settlement_id: 'SETTLE067', duplicate_of: 'TXN066', amount: 2200.5, status: 'Review' },
    { id: 3, txn_id: 'TXN089', settlement_id: 'SETTLE089', duplicate_of: 'TXN088', amount: 950.0, status: 'Review' },
  ],
  rounding: [
    { id: 1, txn_id: 'TXN012', settlement_id: 'SETTLE012', platform_amount: 100.0, bank_amount: 100.01, difference: 0.01 },
    { id: 2, txn_id: 'TXN056', settlement_id: 'SETTLE056', platform_amount: 250.0, bank_amount: 249.99, difference: -0.01 },
    { id: 3, txn_id: 'TXN078', settlement_id: 'SETTLE078', platform_amount: 500.05, bank_amount: 500.04, difference: -0.01 },
  ],
  refund: [
    { id: 1, txn_id: 'DELETE001', settlement_id: null, amount: 150.0, reason: 'Orphan refund - no matching transaction' },
    { id: 2, txn_id: 'DELETE002', settlement_id: null, amount: 300.0, reason: 'Orphan refund - requires investigation' },
    { id: 3, txn_id: 'DELETE003', settlement_id: null, amount: 75.5, reason: 'Orphan refund - investigating' },
  ],
};

const tabs = [
  { id: 'matched', label: 'Matched', count: 12380 },
  { id: 'missing', label: 'Missing', count: 45 },
  { id: 'nextMonth', label: 'Next Month', count: 3 },
  { id: 'duplicates', label: 'Duplicates', count: 12 },
  { id: 'rounding', label: 'Rounding', count: 8 },
  { id: 'refund', label: 'Refund Issues', count: 5 },
];

export default function Results({ onNavigateDashboard }) {
  const [activeTab, setActiveTab] = useState('matched');

  const renderTabContent = () => {
    const data = mockResults[activeTab];

    if (activeTab === 'matched') {
      return (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Transaction ID</th>
                <th>Settlement ID</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {data.map((row) => (
                <tr key={row.id}>
                  <td><strong>{row.txn_id}</strong></td>
                  <td>{row.settlement_id}</td>
                  <td>${row.amount.toFixed(2)}</td>
                  <td>
                    <span className="badge badge-success">✓ {row.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    if (activeTab === 'missing') {
      return (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Transaction ID</th>
                <th>Amount</th>
                <th>Reason</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {data.map((row) => (
                <tr key={row.id}>
                  <td><strong>{row.txn_id}</strong></td>
                  <td>${row.amount.toFixed(2)}</td>
                  <td>{row.reason}</td>
                  <td>
                    <button className="btn btn-sm btn-secondary">Review</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    if (activeTab === 'nextMonth') {
      return (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Transaction ID</th>
                <th>Settlement ID</th>
                <th>Amount</th>
                <th>Expected Date</th>
              </tr>
            </thead>
            <tbody>
              {data.map((row) => (
                <tr key={row.id}>
                  <td><strong>{row.txn_id}</strong></td>
                  <td>{row.settlement_id}</td>
                  <td>${row.amount.toFixed(2)}</td>
                  <td>{new Date(row.expected_date).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    if (activeTab === 'duplicates') {
      return (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Transaction ID</th>
                <th>Duplicate Of</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {data.map((row) => (
                <tr key={row.id}>
                  <td><strong>{row.txn_id}</strong></td>
                  <td>{row.duplicate_of}</td>
                  <td>${row.amount.toFixed(2)}</td>
                  <td>
                    <span className="badge badge-warning">⚠ {row.status}</span>
                  </td>
                  <td>
                    <button className="btn btn-sm btn-secondary">Resolve</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    if (activeTab === 'rounding') {
      return (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Transaction ID</th>
                <th>Platform Amount</th>
                <th>Bank Amount</th>
                <th>Difference</th>
              </tr>
            </thead>
            <tbody>
              {data.map((row) => (
                <tr key={row.id}>
                  <td><strong>{row.txn_id}</strong></td>
                  <td>${row.platform_amount.toFixed(2)}</td>
                  <td>${row.bank_amount.toFixed(2)}</td>
                  <td>
                    <span style={{ color: row.difference > 0 ? 'var(--success-color)' : 'var(--error-color)' }}>
                      {row.difference > 0 ? '+' : ''}{row.difference.toFixed(4)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    if (activeTab === 'refund') {
      return (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Refund ID</th>
                <th>Amount</th>
                <th>Reason</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {data.map((row) => (
                <tr key={row.id}>
                  <td><strong>{row.txn_id}</strong></td>
                  <td>${row.amount.toFixed(2)}</td>
                  <td>{row.reason}</td>
                  <td>
                    <button className="btn btn-sm btn-secondary">Investigate</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
  };

  return (
    <div className="results-page">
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
            <h1 style={{ margin: 0 }}>✓ Reconciliation Results</h1>
          </div>
          <p>Detailed breakdown of reconciliation findings</p>
        </div>
      </div>

      <div style={{ backgroundColor: 'var(--card-bg)', borderRadius: '12px', overflow: 'hidden', boxShadow: 'var(--shadow-sm)' }}>
        <div className="tabs">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
              <span style={{ marginLeft: '8px', opacity: 0.7, fontSize: '12px' }}>({tab.count})</span>
            </button>
          ))}
        </div>

        <div style={{ padding: '24px' }}>
          {renderTabContent()}
        </div>
      </div>

      <div style={{ marginTop: '24px', textAlign: 'center', color: 'var(--text-secondary)' }}>
        <p>Last reconciliation run: March 31, 2024 at 2:30 PM</p>
      </div>
    </div>
  );
}
