import { dateOffset, todayISO, uid } from './utils.js';

export const STORAGE_KEY = 'budgetku-static-v1';

function seedState() {
  const now = new Date();
  const currentDay = now.getDate();
  const monthDate = (monthsBack, day) => {
    const target = new Date(now.getFullYear(), now.getMonth() - monthsBack, 1);
    const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
    target.setDate(Math.min(lastDay, Math.max(1, day)));
    return `${target.getFullYear()}-${String(target.getMonth() + 1).padStart(2, '0')}-${String(target.getDate()).padStart(2, '0')}`;
  };
  const currentDate = daysAgo => monthDate(0, Math.max(1, currentDay - daysAgo));
  const wallets = [
    { id: 'wallet-bank', name: 'Rekening Utama', type: 'bank', openingBalance: 4250000, isDefault: true, isArchived: false },
    { id: 'wallet-cash', name: 'Tunai', type: 'cash', openingBalance: 350000, isDefault: false, isArchived: false },
    { id: 'wallet-ewallet', name: 'E-Wallet', type: 'ewallet', openingBalance: 275000, isDefault: false, isArchived: false }
  ];
  const categories = [
    { id: 'cat-salary', name: 'Gaji', type: 'income', targetLimit: 0, isDefault: true },
    { id: 'cat-freelance', name: 'Freelance', type: 'income', targetLimit: 0, isDefault: true },
    { id: 'cat-food', name: 'Makanan & Minuman', type: 'expense', targetLimit: 1500000, isDefault: true },
    { id: 'cat-transport', name: 'Transportasi', type: 'expense', targetLimit: 700000, isDefault: true },
    { id: 'cat-bills', name: 'Tagihan', type: 'expense', targetLimit: 900000, isDefault: true },
    { id: 'cat-shopping', name: 'Belanja', type: 'expense', targetLimit: 550000, isDefault: true },
    { id: 'cat-health', name: 'Kesehatan', type: 'expense', targetLimit: 300000, isDefault: true },
    { id: 'cat-leisure', name: 'Hiburan', type: 'expense', targetLimit: 400000, isDefault: true },
    { id: 'cat-other', name: 'Lainnya', type: 'expense', targetLimit: 300000, isDefault: true }
  ];
  const transactions = [
    { id: 'tx-01', type: 'income', walletId: 'wallet-bank', categoryId: 'cat-salary', amount: 6500000, date: currentDate(0), description: 'Gaji bulanan' },
    { id: 'tx-02', type: 'expense', walletId: 'wallet-bank', categoryId: 'cat-bills', amount: 425000, date: currentDate(1), description: 'Tagihan listrik dan air' },
    { id: 'tx-03', type: 'expense', walletId: 'wallet-cash', categoryId: 'cat-food', amount: 87500, date: currentDate(2), description: 'Belanja kebutuhan dapur' },
    { id: 'tx-04', type: 'expense', walletId: 'wallet-ewallet', categoryId: 'cat-transport', amount: 125000, date: currentDate(3), description: 'Bensin dan parkir' },
    { id: 'tx-05', type: 'income', walletId: 'wallet-bank', categoryId: 'cat-freelance', amount: 850000, date: currentDate(4), description: 'Pembuatan landing page' },
    { id: 'tx-06', type: 'expense', walletId: 'wallet-bank', categoryId: 'cat-shopping', amount: 235000, date: currentDate(5), description: 'Perlengkapan rumah' },
    { id: 'tx-07', type: 'expense', walletId: 'wallet-cash', categoryId: 'cat-food', amount: 68000, date: currentDate(6), description: 'Makan siang' },
    { id: 'tx-08', type: 'expense', walletId: 'wallet-ewallet', categoryId: 'cat-leisure', amount: 95000, date: currentDate(7), description: 'Langganan hiburan' },
    { id: 'tx-09', type: 'expense', walletId: 'wallet-bank', categoryId: 'cat-health', amount: 145000, date: currentDate(8), description: 'Vitamin dan kebutuhan kesehatan' },
    { id: 'tx-10', type: 'income', walletId: 'wallet-bank', categoryId: 'cat-salary', amount: 6200000, date: monthDate(1, 8), description: 'Gaji bulan lalu' },
    { id: 'tx-11', type: 'expense', walletId: 'wallet-bank', categoryId: 'cat-bills', amount: 510000, date: monthDate(1, 12), description: 'Tagihan bulanan' },
    { id: 'tx-12', type: 'expense', walletId: 'wallet-cash', categoryId: 'cat-food', amount: 690000, date: monthDate(1, 18), description: 'Belanja bulanan' },
    { id: 'tx-13', type: 'expense', walletId: 'wallet-ewallet', categoryId: 'cat-transport', amount: 280000, date: monthDate(1, 24), description: 'Transportasi' }
  ];
  return {
    authenticated: false,
    user: { name: 'Andra', email: 'andra@example.com', avatar: '' },
    wallets,
    categories,
    transactions,
    recurring: [
      { id: 'rec-01', type: 'expense', walletId: 'wallet-bank', categoryId: 'cat-bills', amount: 425000, description: 'Listrik dan air', frequency: 'monthly', dayOfMonth: 5, startDate: dateOffset(-60), endDate: '', isActive: true },
      { id: 'rec-02', type: 'expense', walletId: 'wallet-bank', categoryId: 'cat-bills', amount: 275000, description: 'Internet rumah', frequency: 'monthly', dayOfMonth: 12, startDate: dateOffset(-60), endDate: '', isActive: true },
      { id: 'rec-03', type: 'income', walletId: 'wallet-bank', categoryId: 'cat-salary', amount: 6500000, description: 'Gaji bulanan', frequency: 'monthly', dayOfMonth: 25, startDate: dateOffset(-60), endDate: '', isActive: true }
    ],
    goals: [
      { id: 'goal-01', name: 'Dana Darurat', targetAmount: 15000000, saved: 6250000, deadline: dateOffset(180), contributions: [] },
      { id: 'goal-02', name: 'Upgrade Laptop', targetAmount: 12000000, saved: 4200000, deadline: dateOffset(240), contributions: [] }
    ],
    transfers: []
  };
}

function normalizeState(raw) {
  const base = seedState();
  return {
    ...base,
    ...raw,
    user: { ...base.user, ...(raw?.user || {}) },
    wallets: Array.isArray(raw?.wallets) ? raw.wallets : base.wallets,
    categories: Array.isArray(raw?.categories) ? raw.categories : base.categories,
    transactions: Array.isArray(raw?.transactions) ? raw.transactions : base.transactions,
    recurring: Array.isArray(raw?.recurring) ? raw.recurring : base.recurring,
    goals: Array.isArray(raw?.goals) ? raw.goals : base.goals,
    transfers: Array.isArray(raw?.transfers) ? raw.transfers : base.transfers
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedState();
    return normalizeState(JSON.parse(raw));
  } catch (error) {
    console.warn('Data lokal tidak dapat dibaca. Menggunakan data awal.', error);
    return seedState();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (error) {
    console.error('Gagal menyimpan data lokal.', error);
    return false;
  }
}

export function freshState() { return seedState(); }
export const makeId = prefix => uid(prefix);
export const today = todayISO;
