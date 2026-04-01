import { supabase } from '../lib/supabase';

export async function runReconciliation() {
  const [{ data: platformData, error: platformError }, { data: bankData, error: bankError }] = await Promise.all([
    supabase.from('platform_transactions').select('*'),
    supabase.from('bank_settlements').select('*'),
  ]);

  if (platformError || bankError) {
    console.error('Reconciliation fetch error', { platformError, bankError });
    throw platformError || bankError;
  }

  const platformByTxn = new Map();
  platformData.forEach((item) => platformByTxn.set(item.txn_id, item));

  const bankByTxn = new Map();
  bankData.forEach((item) => {
    const key = item.txn_id;
    if (!bankByTxn.has(key)) bankByTxn.set(key, []);
    bankByTxn.get(key).push(item);
  });

  const missing = [];
  const duplicates = [];
  const rounding = [];
  const nextMonth = [];
  const orphan = [];

  platformData.forEach((txn) => {
    const bankList = bankByTxn.get(txn.txn_id);

    if (!bankList || bankList.length === 0) {
      missing.push(txn);
      return;
    }

    if (bankList.length > 1) {
      duplicates.push(...bankList);
    }

    const matchedEntry = bankList[0];
    if (matchedEntry) {
      const platformAmount = Number(txn.amount);
      const bankAmount = Number(matchedEntry.amount);
      const diff = Math.abs(platformAmount - bankAmount);
      if (diff > 0.005) {
        rounding.push({ txn, bank: matchedEntry, diff });
      }

      const platformDate = new Date(txn.date);
      const settlementDate = new Date(matchedEntry.settlement_date);
      const platformMonth = platformDate.getMonth();
      const settlementMonth = settlementDate.getMonth();
      if (settlementMonth > platformMonth) {
        nextMonth.push({ txn, bank: matchedEntry });
      }
    }
  });

  bankData.forEach((settlement) => {
    if (!platformByTxn.has(settlement.txn_id)) {
      orphan.push(settlement);
    }
  });

  const totalPlatform = platformData.reduce((sum, t) => sum + Number(t.amount), 0);
  const totalBank = bankData.reduce((sum, b) => sum + Number(b.amount), 0);
  const totalDifference = Math.abs(totalPlatform - totalBank);

  if (totalDifference > 0.01) {
    rounding.push({
      txn: { txn_id: 'AGGREGATE', amount: totalPlatform, date: null },
      bank: { txn_id: 'AGGREGATE', amount: totalBank, settlement_date: null },
      diff: totalDifference,
      isAggregate: true,
    });
  }

  const matched = platformData.length - missing.length;

  const mapRow = (txn, bank, reason) => ({
    txn_id: txn?.txn_id || bank?.txn_id || '',
    platform_amount: txn?.amount ?? null,
    bank_amount: bank?.amount ?? null,
    difference: txn && bank ? Number((Number(txn.amount) - Number(bank.amount)).toFixed(2)) : null,
    platform_date: txn?.date || null,
    settlement_date: bank?.settlement_date || null,
    reason,
  });

  const missingList = missing.map((txn) => mapRow(txn, null, 'Missing settlement'));

  const duplicateList = duplicates.map((bank) => {
    const txn = platformByTxn.get(bank.txn_id) || null;
    return mapRow(txn, bank, 'Duplicate settlement');
  });

  const roundingList = rounding.map(({ txn, bank, diff }) => ({
    txn_id: txn.txn_id,
    platform_amount: txn.amount,
    bank_amount: bank.amount,
    difference: Number(diff.toFixed(2)),
    platform_date: txn.date,
    settlement_date: bank.settlement_date,
    reason: 'Rounding mismatch',
  }));

  const nextMonthList = nextMonth.map(({ txn, bank }) => mapRow(txn, bank, 'Next month settlement'));

  const orphanList = orphan.map((bank) => mapRow(null, bank, 'Orphan settlement'));

  return {
    summary: {
      totalTransactions: platformData.length,
      matched: Math.max(0, matched),
      missing: missing.length,
      duplicates: duplicates.length,
      rounding: rounding.length,
      nextMonth: nextMonth.length,
      orphan: orphan.length,
    },
    missingList,
    duplicateList,
    roundingList,
    nextMonthList,
    orphanList,
  };
}
