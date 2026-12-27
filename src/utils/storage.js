import { CATEGORY_IDS } from '../constants/categories';
import { generateId, isValidISODate, roundCurrency, shiftDateISO } from './format';

const STORAGE_KEY = 'ledgerflow_transactions_v1';
const INITIALIZED_KEY = 'ledgerflow_initialized_v1';
const BUDGET_KEY = 'ledgerflow_monthly_budget_v1';

export function buildSampleTransactions() {
  const now = Date.now();
  const sampleRows = [
    // Current month
    { title: 'Monthly Software Salary', amount: 4850, type: 'income', category: 'Salary', date: shiftDateISO(0, 1), description: 'Primary full-time paycheck' },
    { title: 'Apartment Rent & Utilities', amount: 1420, type: 'expense', category: 'Bills', date: shiftDateISO(0, 3), description: 'Monthly rent, water, and electricity' },
    { title: 'Whole Foods Groceries', amount: 164.8, type: 'expense', category: 'Food', date: shiftDateISO(0, 6), description: 'Weekly groceries and produce' },
    { title: 'UI Design Freelance Project', amount: 920, type: 'income', category: 'Freelancing', date: shiftDateISO(0, 9), description: 'Landing page redesign milestone' },
    { title: 'Flight & Metro Pass', amount: 215.5, type: 'expense', category: 'Travel', date: shiftDateISO(0, 11), description: 'Commuter pass and regional trip' },
    { title: 'Online React Course', amount: 79, type: 'expense', category: 'Education', date: shiftDateISO(0, 14), description: 'Advanced patterns & performance module' },
    { title: 'Pharmacy & Dental Checkup', amount: 112.4, type: 'expense', category: 'Healthcare', date: shiftDateISO(0, 17), description: 'Routine checkup and prescription' },
    { title: 'Winter Jacket & Sneakers', amount: 189.99, type: 'expense', category: 'Shopping', date: shiftDateISO(0, 20), description: 'Seasonal wardrobe refresh' },
    { title: 'Concert & Streaming Bundle', amount: 68.5, type: 'expense', category: 'Entertainment', date: shiftDateISO(0, 22), description: 'Weekend show tickets & subscriptions' },

    // 1 month ago
    { title: 'Monthly Software Salary', amount: 4850, type: 'income', category: 'Salary', date: shiftDateISO(1, 1), description: 'Primary full-time paycheck' },
    { title: 'Apartment Rent & Utilities', amount: 1395, type: 'expense', category: 'Bills', date: shiftDateISO(1, 3), description: 'Monthly rent and internet bill' },
    { title: 'Freelance API Integration', amount: 650, type: 'income', category: 'Freelancing', date: shiftDateISO(1, 12), description: 'Webhook integration for client app' },
    { title: 'Restaurants & Coffee', amount: 248.6, type: 'expense', category: 'Food', date: shiftDateISO(1, 15), description: 'Team lunches and weekend brunch' },
    { title: 'Electronics Accessories', amount: 134, type: 'expense', category: 'Shopping', date: shiftDateISO(1, 19), description: 'USB-C hub and desk lamp' },
    { title: 'Movie Night & Gaming', amount: 54.99, type: 'expense', category: 'Entertainment', date: shiftDateISO(1, 24), description: 'Cinema tickets and indie game' },

    // 2 months ago
    { title: 'Monthly Software Salary', amount: 4700, type: 'income', category: 'Salary', date: shiftDateISO(2, 1), description: 'Primary full-time paycheck' },
    { title: 'Apartment Rent & Utilities', amount: 1380, type: 'expense', category: 'Bills', date: shiftDateISO(2, 3), description: 'Rent, gas, and electric' },
    { title: 'Weekend Coastal Trip', amount: 390, type: 'expense', category: 'Travel', date: shiftDateISO(2, 10), description: 'Hotel stay and fuel split' },
    { title: 'Groceries & Meal Prep', amount: 276.4, type: 'expense', category: 'Food', date: shiftDateISO(2, 16), description: 'Monthly supermarket orders' },
    { title: 'Technical Books Bundle', amount: 64.5, type: 'expense', category: 'Education', date: shiftDateISO(2, 21), description: 'System design and TypeScript guides' },

    // 3 months ago
    { title: 'Monthly Software Salary', amount: 4700, type: 'income', category: 'Salary', date: shiftDateISO(3, 1), description: 'Primary full-time paycheck' },
    { title: 'Portfolio Consulting Fee', amount: 780, type: 'income', category: 'Freelancing', date: shiftDateISO(3, 8), description: 'Short-term frontend advisory' },
    { title: 'Apartment Rent & Utilities', amount: 1410, type: 'expense', category: 'Bills', date: shiftDateISO(3, 3), description: 'Rent and utility charges' },
    { title: 'Annual Health Screening', amount: 185, type: 'expense', category: 'Healthcare', date: shiftDateISO(3, 14), description: 'Clinic bloodwork and copay' },
    { title: 'Home Essentials & Apparel', amount: 229.3, type: 'expense', category: 'Shopping', date: shiftDateISO(3, 18), description: 'Kitchen items and casual shoes' },
    { title: 'Cashback & Gift Refund', amount: 125, type: 'income', category: 'Other', date: shiftDateISO(3, 25), description: 'Credit card rewards statement credit' },

    // 4 months ago
    { title: 'Monthly Software Salary', amount: 4600, type: 'income', category: 'Salary', date: shiftDateISO(4, 1), description: 'Primary full-time paycheck' },
    { title: 'Apartment Rent & Utilities', amount: 1365, type: 'expense', category: 'Bills', date: shiftDateISO(4, 4), description: 'Rent and mobile plan' },
    { title: 'Groceries & Dining Out', amount: 298.75, type: 'expense', category: 'Food', date: shiftDateISO(4, 13), description: 'Groceries and family dinner' },
    { title: 'Train Tickets', amount: 148, type: 'expense', category: 'Travel', date: shiftDateISO(4, 20), description: 'Intercity round-trip tickets' },
    { title: 'Streaming & Events', amount: 72, type: 'expense', category: 'Entertainment', date: shiftDateISO(4, 24), description: 'Music, video, and local event' },
  ];

  return sampleRows.map((row, index) => ({
    id: generateId(),
    title: row.title,
    amount: roundCurrency(row.amount),
    type: row.type,
    category: row.category,
    date: row.date,
    description: row.description,
    createdAt: now - (sampleRows.length - index) * 60000,
    updatedAt: now - (sampleRows.length - index) * 60000,
  }));
}

export function normalizeTransaction(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const title = typeof raw.title === 'string' ? raw.title.trim() : '';
  const amount = roundCurrency(Number(raw.amount));
  const type = raw.type === 'income' || raw.type === 'expense' ? raw.type : null;
  const category = CATEGORY_IDS.includes(raw.category) ? raw.category : 'Other';
  const date = isValidISODate(raw.date) ? raw.date : null;
  const description = typeof raw.description === 'string' ? raw.description.trim() : '';

  if (!title || !Number.isFinite(amount) || amount <= 0 || !type || !date) {
    return null;
  }

  return {
    id: typeof raw.id === 'string' && raw.id.trim() ? raw.id : generateId(),
    title: title.slice(0, 80),
    amount,
    type,
    category,
    date,
    description: description.slice(0, 300),
    createdAt: Number.isFinite(raw.createdAt) ? raw.createdAt : Date.now(),
    updatedAt: Number.isFinite(raw.updatedAt) ? raw.updatedAt : Date.now(),
  };
}

export function loadInitialTransactions() {
  try {
    const initialized = localStorage.getItem(INITIALIZED_KEY);
    const raw = localStorage.getItem(STORAGE_KEY);

    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map(normalizeTransaction).filter(Boolean);
      }
    }

    if (initialized === 'true') {
      return [];
    }

    const seeded = buildSampleTransactions();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
    localStorage.setItem(INITIALIZED_KEY, 'true');
    return seeded;
  } catch (err) {
    console.warn('Unable to read transactions from localStorage:', err);
    return [];
  }
}

export function saveTransactions(transactions) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
    localStorage.setItem(INITIALIZED_KEY, 'true');
    return { ok: true };
  } catch (err) {
    console.error('Failed to save transactions to localStorage:', err);
    return {
      ok: false,
      error: 'Could not save to browser storage. Storage may be full or restricted.',
    };
  }
}

export function loadMonthlyBudget() {
  try {
    const raw = localStorage.getItem(BUDGET_KEY);
    if (!raw) return 0;
    const value = roundCurrency(Number(raw));
    return Number.isFinite(value) && value > 0 ? value : 0;
  } catch {
    return 0;
  }
}

export function saveMonthlyBudget(budget) {
  try {
    const value = roundCurrency(Number(budget));
    if (!Number.isFinite(value) || value <= 0) {
      localStorage.removeItem(BUDGET_KEY);
    } else {
      localStorage.setItem(BUDGET_KEY, String(value));
    }
    return { ok: true };
  } catch {
    return { ok: false };
  }
}
