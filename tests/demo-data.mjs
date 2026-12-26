// Made-up data for the tests. Never put real data in this repository.
const now = new Date(), day = n => new Date(now - n * 864e5).toISOString().slice(0, 10);
const tx = (id, d, type, amt, cat, desc, acc) => ({ id, date: day(d), type, amt, cat, desc, acc });
export const base = {
  fx: { rate: 3.5, date: day(10) }, ROUND: 0, rates: {},
  accounts: [{ id: 'ACC-001', name: 'Main bank', type: 'Bank', cur: 'ILS', bal: 12400 }, { id: 'ACC-002', name: 'Savings', type: 'Savings', cur: 'ILS', bal: 30000 },
    { id: 'ACC-003', name: 'Card', type: 'Credit card', cur: 'ILS', bal: null }, { id: 'ACC-004', name: 'Broker cash', type: 'Brokerage cash', cur: 'USD', bal: 0 }],
  tx: [tx('TXN-1', 3, 'expense', 62.5, 'Food', 'Supermarket', 'ACC-003'), tx('TXN-2', 5, 'expense', 18, 'Eating out', 'Coffee', 'ACC-003'), tx('TXN-3', 6, 'expense', 120, 'Transport', 'Fuel', 'ACC-003'), tx('TXN-4', 9, 'income', 9000, 'Salary', 'Salary December', 'ACC-001'), tx('TXN-5', 35, 'expense', 240, 'Food', 'Supermarket', 'ACC-003')],
  ACT: [[day(200), 'D', null, null, null, 3000, 0], [day(199), 'B', 'VOO', 3, 500, -1500, 0], [day(190), 'B', 'AAPL', 5, 200, -1000, 0], [day(90), 'S', 'AAPL', 2, 230, 460, 0]],
  PRICE: { VOO: 600, AAPL: 240 }, PDATE: day(10), crypto: [['BTC', 0.01, 60000]], cryptoDepositsILS: [2000], CBUY: [[day(100), 'BTC', 0.01, 50000, 500]]
};
export const state = { app: 'flux', flux_base: base, flux_tx: [], flux_prof: { name: 'Demo', rem: 1 }, flux_bud: { limit: 1500, cats: { Food: 600 }, al: [75, 90] },
  flux_fut: [{ id: 'F-1', title: 'Phone bill', amt: 49.9, due: new Date(+now + 5 * 864e5).toISOString().slice(0, 10), cat: 'Subscriptions', rec: true, st: 'planned' }],
  flux_wish: [{ id: 'WS-1', name: 'Headphones', price: 250, cur: 'USD', prio: 'high', st: 'considering', cat: 'Shopping' }] };
