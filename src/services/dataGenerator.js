import { supabase } from '../lib/supabase';

const randomItem = (items) => items[Math.floor(Math.random() * items.length)];

const randomDateInMarch2026 = () => {
  const day = Math.floor(Math.random() * 31) + 1;
  const safeDay = Math.min(31, Math.max(1, day));
  return new Date(2026, 2, safeDay).toISOString().slice(0, 10);
};

const randomDecimal = (min, max) => {
  const value = Math.random() * (max - min) + min;
  return Math.round((value + Number.EPSILON) * 100) / 100;
};

const randomNumeric = (length) => {
  let str = '';
  for (let i = 0; i < length; i += 1) {
    str += Math.floor(Math.random() * 10).toString();
  }
  return str;
};

export async function generatePlatformTransactions() {
  const count = Math.floor(Math.random() * 11) + 20; // 20 to 30
  const paymentMethods = ['UPI', 'CARD', 'NETBANKING', 'WALLET'];
  const records = [];

  for (let i = 0; i < count; i += 1) {
    const txnId = `TXN${randomNumeric(8)}`;
    const orderId = `ORD-2026-${randomNumeric(4)}`;
    const customerId = `CUST-${randomNumeric(4)}`;

    records.push({
      txn_id: txnId,
      order_id: orderId,
      customer_id: customerId,
      payment_method: randomItem(paymentMethods),
      amount: randomDecimal(50, 7500),
      status: 'SUCCESS',
      date: randomDateInMarch2026(),
    });
  }

  const { error } = await supabase.from('platform_transactions').insert(records);

  if (error) {
    console.error('Failed to generate platform transactions', error);
    throw error;
  }

  return { count: records.length };
}

export async function generateBankSettlements() {
  const { data: platformData, error: fetchError } = await supabase
    .from('platform_transactions')
    .select('*');

  if (fetchError) {
    console.error('Failed to fetch platform transactions', fetchError);
    throw fetchError;
  }

  if (!platformData || platformData.length === 0) {
    throw new Error('No platform transactions available to generate settlements');
  }

  const records = [];
  const today = new Date();
  const baseDate = new Date(2026, 2, 1);

  const createSettlement = (txn, deltaDays, amountOffset = 0) => {
    const settlementDate = new Date(txn.date);
    settlementDate.setDate(settlementDate.getDate() + deltaDays);
    return {
      settlement_id: `SETTLE-${randomNumeric(8)}`,
      txn_id: txn.txn_id,
      amount: Math.round((txn.amount + amountOffset + Number.EPSILON) * 100) / 100,
      settlement_date: settlementDate.toISOString().slice(0, 10),
    };
  };

  const naturalSettleCount = Math.max(3, Math.floor(platformData.length * 0.6));
  for (let i = 0; i < naturalSettleCount; i += 1) {
    const txn = platformData[i];
    records.push(createSettlement(txn, randomItem([1, 2])));
  }

  // duplicate settlement for first transaction
  const firstTx = platformData[0];
  records.push(createSettlement(firstTx, 1));

  // next month settlement for second transaction
  const nextMonthTxn = platformData[1];
  const nextMonthDate = new Date(nextMonthTxn.date);
  nextMonthDate.setMonth(nextMonthDate.getMonth() + 1);
  records.push({
    settlement_id: `SETTLE-${randomNumeric(8)}`,
    txn_id: nextMonthTxn.txn_id,
    amount: nextMonthTxn.amount,
    settlement_date: nextMonthDate.toISOString().slice(0, 10),
  });

  // 2 rounding mismatches
  const roundingTx1 = platformData[2];
  records.push(createSettlement(roundingTx1, 1, 0.01));
  const roundingTx2 = platformData[3];
  records.push(createSettlement(roundingTx2, 2, -0.01));

  // one missing settlement: do not add for platformData[4]

  // orphan refund
  records.push({
    settlement_id: `SETTLE-${randomNumeric(8)}`,
    txn_id: `ORPHAN-${randomNumeric(6)}`,
    amount: randomDecimal(1, 500),
    settlement_date: randomItem(['2026-03-10', '2026-03-15', '2026-03-20']),
  });

  const { error: insertError } = await supabase.from('bank_settlements').insert(records);

  if (insertError) {
    console.error('Failed to insert bank settlements', insertError);
    throw insertError;
  }

  return { created: records.length };
}
