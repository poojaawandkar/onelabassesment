import { useState, useEffect } from 'react';
import SummaryCard from '../components/SummaryCard';
import '../styles/Dashboard.css';
import { generatePlatformTransactions, generateBankSettlements } from '../services/dataGenerator';
import { runReconciliation } from '../services/reconciliation';

export default function Dashboard() {
  const [reconciliationStatus, setReconciliationStatus] = useState('idle');
  const [lastRun, setLastRun] = useState('2024-03-31 14:30:00');
  const [stats, setStats] = useState({
    totalTransactions: 0,
    matched: 0,
    missing: 0,
    duplicates: 0,
    rounding: 0,
    nextMonth: 0,
    orphan: 0,
  });
  const [actionStatus, setActionStatus] = useState('idle');
  const [actionError, setActionError] = useState(null);
  const [results, setResults] = useState(null);

  useEffect(() => {
    const loadSummary = async () => {
      try {
        setActionStatus('loading');
        const data = await runReconciliation();
        setResults(data);
        setStats(data.summary);
      } catch (error) {
        console.error('Initial reconciliation load error', error);
      } finally {
        setActionStatus('idle');
      }
    };

    loadSummary();
  }, []);

  const updateSummary = async () => {
    try {
      setActionStatus('loading');
      const data = await runReconciliation();
      setResults(data);
      setStats(data.summary);
      setLastRun(new Date().toLocaleString());
      setReconciliationStatus('success');
    } catch (error) {
      console.error('Failed to update summary', error);
      setActionError('Failed to update reconciliation summary.');
      setReconciliationStatus('error');
    } finally {
      setActionStatus('idle');
    }
  };

  const handleGenerateTransactions = async () => {
    try {
      setActionError(null);
      setActionStatus('generating_transactions');
      await generatePlatformTransactions();
      await updateSummary();
    } catch (error) {
      setActionError('Generate transactions failed.');
    } finally {
      setActionStatus('idle');
    }
  };

  const handleGenerateSettlements = async () => {
    try {
      setActionError(null);
      setActionStatus('generating_settlements');
      await generateBankSettlements();
      await updateSummary();
    } catch (error) {
      setActionError('Generate settlements failed.');
    } finally {
      setActionStatus('idle');
    }
  };

  const cardData = [
    {
      title: 'Total Transactions',
      value: stats.totalTransactions.toLocaleString(),
      icon: '📈',
      subtitle: 'Current count',
      trend: '',
      trendType: 'neutral',
      type: 'matched',
    },
    {
      title: 'Matched',
      value: stats.matched.toLocaleString(),
      icon: '✓',
      subtitle: 'Reconciled',
      trend: '',
      trendType: 'positive',
      type: 'matched',
    },
    {
      title: 'Missing',
      value: stats.missing.toLocaleString(),
      icon: '❌',
      subtitle: 'No settlement',
      trend: '',
      trendType: stats.missing > 0 ? 'negative' : 'positive',
      type: 'missing',
    },
    {
      title: 'Duplicates',
      value: stats.duplicates.toLocaleString(),
      icon: '📋',
      subtitle: 'Potential duplicates',
      trend: '',
      trendType: stats.duplicates > 0 ? 'negative' : 'positive',
      type: 'duplicates',
    },
    {
      title: 'Rounding Issues',
      value: stats.rounding.toLocaleString(),
      icon: '🔹',
      subtitle: 'Precision mismatch',
      trend: '',
      trendType: stats.rounding > 0 ? 'negative' : 'positive',
      type: 'rounding',
    },
    {
      title: 'Next Month',
      value: stats.nextMonth.toLocaleString(),
      icon: '📅',
      subtitle: 'Future settlements',
      trend: '',
      trendType: stats.nextMonth > 0 ? 'negative' : 'positive',
      type: 'matched',
    },
    {
      title: 'Orphan Refunds',
      value: stats.orphan.toLocaleString(),
      icon: '💔',
      subtitle: 'Orphans',
      trend: '',
      trendType: stats.orphan > 0 ? 'negative' : 'positive',
      type: 'orphan',
    },
  ];

  const handleRunReconciliation = async () => {
    try {
      setActionError(null);
      setActionStatus('reconciliation_running');
      setReconciliationStatus('running');

      const data = await runReconciliation();
      setResults(data);
      setStats(data.summary);
      setLastRun(new Date().toLocaleString());
      setReconciliationStatus('success');
    } catch (error) {
      console.error('Run reconciliation failed', error);
      setActionError('Run reconciliation failed.');
      setReconciliationStatus('error');
    } finally {
      setActionStatus('idle');
    }
  };

  const getStatusIndicatorClass = () => {
    switch (reconciliationStatus) {
      case 'running':
        return 'running';
      case 'success':
        return 'success';
      case 'error':
        return 'error';
      default:
        return 'idle';
    }
  };

  const getStatusText = () => {
    switch (reconciliationStatus) {
      case 'running':
        return 'Reconciliation running...';
      case 'success':
        return 'Reconciliation completed successfully!';
      case 'error':
        return 'Reconciliation failed';
      default:
        return `Last run: ${lastRun}`;
    }
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div className="dashboard-title">
          <h1>📊 Dashboard</h1>
          <p>Monitor and manage your transaction reconciliation</p>
        </div>
          <div className="dashboard-actions" style={{ gap: 10 }}>
          <button
            className="btn btn-secondary"
            onClick={handleGenerateTransactions}
            disabled={actionStatus !== 'idle'}
          >
            Generate Transactions
          </button>
          <button
            className="btn btn-secondary"
            onClick={handleGenerateSettlements}
            disabled={actionStatus !== 'idle'}
          >
            Generate Settlements
          </button>
          <button
            className="btn btn-primary"
            onClick={handleRunReconciliation}
            disabled={actionStatus !== 'idle'}
          >
            Run Reconciliation
          </button>
        </div>
      </div>

      {actionError && (
        <div className="card" style={{ marginBottom: '16px', color: 'var(--error-color)' }}>
          {actionError}
        </div>
      )}

      <div className="stats-grid">
        {cardData.map((stat, index) => (
          <SummaryCard key={index} {...stat} />
        ))}
      </div>

      {results?.missingList?.length > 0 && (
        <div className="reconciliation-section" style={{ marginTop: '20px' }}>
          <h3 className="section-title">Missing Settlements Table</h3>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Txn ID</th>
                  <th>Platform Amount</th>
                  <th>Bank Amount</th>
                  <th>Difference</th>
                  <th>Platform Date</th>
                  <th>Settlement Date</th>
                  <th>Reason</th>
                </tr>
              </thead>
              <tbody>
                {results.missingList.map((row, index) => (
                  <tr key={`missing-${index}`}>
                    <td>{row.txn_id}</td>
                    <td>{row.platform_amount ?? '-'}</td>
                    <td>{row.bank_amount ?? '-'}</td>
                    <td>{row.difference ?? '-'}</td>
                    <td>{row.platform_date ?? '-'}</td>
                    <td>{row.settlement_date ?? '-'}</td>
                    <td>{row.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {results?.duplicateList?.length > 0 && (
        <div className="reconciliation-section" style={{ marginTop: '20px' }}>
          <h3 className="section-title">Duplicate Settlements Table</h3>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Txn ID</th>
                  <th>Platform Amount</th>
                  <th>Bank Amount</th>
                  <th>Difference</th>
                  <th>Platform Date</th>
                  <th>Settlement Date</th>
                  <th>Reason</th>
                </tr>
              </thead>
              <tbody>
                {results.duplicateList.map((row, index) => (
                  <tr key={`duplicate-${index}`}>
                    <td>{row.txn_id}</td>
                    <td>{row.platform_amount ?? '-'}</td>
                    <td>{row.bank_amount ?? '-'}</td>
                    <td>{row.difference ?? '-'}</td>
                    <td>{row.platform_date ?? '-'}</td>
                    <td>{row.settlement_date ?? '-'}</td>
                    <td>{row.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {results?.roundingList?.length > 0 && (
        <div className="reconciliation-section" style={{ marginTop: '20px' }}>
          <h3 className="section-title">Rounding Differences Table</h3>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Txn ID</th>
                  <th>Platform Amount</th>
                  <th>Bank Amount</th>
                  <th>Difference</th>
                  <th>Platform Date</th>
                  <th>Settlement Date</th>
                  <th>Reason</th>
                </tr>
              </thead>
              <tbody>
                {results.roundingList.map((row, index) => (
                  <tr key={`rounding-${index}`}>
                    <td>{row.txn_id}</td>
                    <td>{row.platform_amount ?? '-'}</td>
                    <td>{row.bank_amount ?? '-'}</td>
                    <td>{row.difference ?? '-'}</td>
                    <td>{row.platform_date ?? '-'}</td>
                    <td>{row.settlement_date ?? '-'}</td>
                    <td>{row.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {results?.nextMonthList?.length > 0 && (
        <div className="reconciliation-section" style={{ marginTop: '20px' }}>
          <h3 className="section-title">Next Month Settlements Table</h3>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Txn ID</th>
                  <th>Platform Amount</th>
                  <th>Bank Amount</th>
                  <th>Difference</th>
                  <th>Platform Date</th>
                  <th>Settlement Date</th>
                  <th>Reason</th>
                </tr>
              </thead>
              <tbody>
                {results.nextMonthList.map((row, index) => (
                  <tr key={`nextmonth-${index}`}>
                    <td>{row.txn_id}</td>
                    <td>{row.platform_amount ?? '-'}</td>
                    <td>{row.bank_amount ?? '-'}</td>
                    <td>{row.difference ?? '-'}</td>
                    <td>{row.platform_date ?? '-'}</td>
                    <td>{row.settlement_date ?? '-'}</td>
                    <td>{row.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {results?.orphanList?.length > 0 && (
        <div className="reconciliation-section" style={{ marginTop: '20px' }}>
          <h3 className="section-title">Orphan Refunds Table</h3>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Txn ID</th>
                  <th>Platform Amount</th>
                  <th>Bank Amount</th>
                  <th>Difference</th>
                  <th>Platform Date</th>
                  <th>Settlement Date</th>
                  <th>Reason</th>
                </tr>
              </thead>
              <tbody>
                {results.orphanList.map((row, index) => (
                  <tr key={`orphan-${index}`}>
                    <td>{row.txn_id}</td>
                    <td>{row.platform_amount ?? '-'}</td>
                    <td>{row.bank_amount ?? '-'}</td>
                    <td>{row.difference ?? '-'}</td>
                    <td>{row.platform_date ?? '-'}</td>
                    <td>{row.settlement_date ?? '-'}</td>
                    <td>{row.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="reconciliation-section">
        <h3 className="section-title">Reconciliation Status</h3>
        <div className="reconciliation-controls">
          <div className="reconciliation-status">
            <div className={`status-indicator ${getStatusIndicatorClass()}`}></div>
            <span>{getStatusText()}</span>
          </div>
        </div>
      </div>

      <div className="reconciliation-section" style={{ marginTop: '20px' }}>
        <h3 className="section-title">Quick Actions</h3>
        <div className="reconciliation-controls">
          <button className="btn btn-secondary btn-sm">
            <span>📥</span>
            Import Bank Data
          </button>
          <button className="btn btn-secondary btn-sm">
            <span>📤</span>
            Export Report
          </button>
          <button className="btn btn-secondary btn-sm">
            <span>⚙️</span>
            Settings
          </button>
          <button className="btn btn-secondary btn-sm">
            <span>📞</span>
            Support
          </button>
        </div>
      </div>
    </div>
  );
}
