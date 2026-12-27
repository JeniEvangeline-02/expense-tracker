import { CATEGORY_IDS } from '../constants/categories';
import { getCurrentYearMonth, isValidISODate, roundCurrency } from './format';

export function sortTransactions(transactions, sortBy = 'date_desc') {
  const copy = [...transactions];
  copy.sort((a, b) => {
    switch (sortBy) {
      case 'date_asc':
        return a.date.localeCompare(b.date) || (a.createdAt || 0) - (b.createdAt || 0);
      case 'amount_desc':
        return b.amount - a.amount || b.date.localeCompare(a.date);
      case 'amount_asc':
        return a.amount - b.amount || b.date.localeCompare(a.date);
      case 'title_asc':
        return a.title.localeCompare(b.title);
      case 'title_desc':
        return b.title.localeCompare(a.title);
      case 'date_desc':
      default:
        return b.date.localeCompare(a.date) || (b.createdAt || 0) - (a.createdAt || 0);
    }
  });
  return copy;
}

export function calculateSummary(transactions) {
  const currentMonth = getCurrentYearMonth();
  let totalIncome = 0;
  let totalExpenses = 0;
  let incomeCount = 0;
  let expenseCount = 0;
  let monthlyIncome = 0;
  let monthlyExpenses = 0;

  for (const tx of transactions) {
    const amt = Number(tx.amount) || 0;
    const isCurrentMonth = tx.date.startsWith(currentMonth);
    if (tx.type === 'income') {
      totalIncome += amt;
      incomeCount += 1;
      if (isCurrentMonth) monthlyIncome += amt;
    } else if (tx.type === 'expense') {
      totalExpenses += amt;
      expenseCount += 1;
      if (isCurrentMonth) monthlyExpenses += amt;
    }
  }

  totalIncome = roundCurrency(totalIncome);
  totalExpenses = roundCurrency(totalExpenses);
  monthlyIncome = roundCurrency(monthlyIncome);
  monthlyExpenses = roundCurrency(monthlyExpenses);

  const totalBalance = roundCurrency(totalIncome - totalExpenses);
  const monthlyRemaining = roundCurrency(monthlyIncome - monthlyExpenses);
  const savingsRate =
    totalIncome > 0 ? Math.round(((totalIncome - totalExpenses) / totalIncome) * 1000) / 10 : 0;
  const monthlySavingsRate =
    monthlyIncome > 0
      ? Math.round(((monthlyIncome - monthlyExpenses) / monthlyIncome) * 1000) / 10
      : 0;

  return {
    totalIncome,
    totalExpenses,
    totalBalance,
    incomeCount,
    expenseCount,
    monthlyIncome,
    monthlyExpenses,
    monthlyRemaining,
    savingsRate,
    monthlySavingsRate,
    currentMonth,
  };
}

export function calculateCategoryBreakdown(transactions, type = 'expense') {
  const totals = new Map();
  let grandTotal = 0;

  for (const tx of transactions) {
    if (tx.type !== type) continue;
    const amt = Number(tx.amount) || 0;
    grandTotal += amt;
    const existing = totals.get(tx.category) || {
      category: tx.category,
      total: 0,
      count: 0,
    };
    existing.total = roundCurrency(existing.total + amt);
    existing.count += 1;
    totals.set(tx.category, existing);
  }

  grandTotal = roundCurrency(grandTotal);

  const items = Array.from(totals.values())
    .map((item) => ({
      ...item,
      percentage: grandTotal > 0 ? Math.round((item.total / grandTotal) * 1000) / 10 : 0,
      average: item.count > 0 ? roundCurrency(item.total / item.count) : 0,
    }))
    .sort((a, b) => b.total - a.total);

  return { items, grandTotal };
}

export function buildRecentMonthlySeries(transactions, monthsCount = 6) {
  const now = new Date();
  const buckets = [];
  const bucketMap = new Map();

  for (let i = monthsCount - 1; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
    const entry = { key, label, income: 0, expense: 0, savings: 0 };
    buckets.push(entry);
    bucketMap.set(key, entry);
  }

  for (const tx of transactions) {
    const key = tx.date.slice(0, 7);
    const entry = bucketMap.get(key);
    if (!entry) continue;
    if (tx.type === 'income') {
      entry.income = roundCurrency(entry.income + tx.amount);
    } else {
      entry.expense = roundCurrency(entry.expense + tx.amount);
    }
  }

  for (const entry of buckets) {
    entry.savings = roundCurrency(entry.income - entry.expense);
  }

  return buckets;
}

export function buildYearlyMonthlySeries(transactions, year) {
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const buckets = monthNames.map((label, idx) => ({
    key: `${year}-${String(idx + 1).padStart(2, '0')}`,
    label,
    income: 0,
    expense: 0,
    savings: 0,
  }));

  for (const tx of transactions) {
    if (!tx.date.startsWith(`${year}-`)) continue;
    const monthIndex = Number(tx.date.slice(5, 7)) - 1;
    if (monthIndex < 0 || monthIndex > 11) continue;
    if (tx.type === 'income') {
      buckets[monthIndex].income = roundCurrency(buckets[monthIndex].income + tx.amount);
    } else {
      buckets[monthIndex].expense = roundCurrency(buckets[monthIndex].expense + tx.amount);
    }
  }

  for (const entry of buckets) {
    entry.savings = roundCurrency(entry.income - entry.expense);
  }

  return buckets;
}

export function buildAllTimeMonthlySeries(transactions) {
  const map = new Map();
  for (const tx of transactions) {
    const key = tx.date.slice(0, 7);
    if (!map.has(key)) {
      const [y, m] = key.split('-').map(Number);
      const label = new Date(y, m - 1, 1).toLocaleDateString('en-US', {
        month: 'short',
        year: '2-digit',
      });
      map.set(key, { key, label, income: 0, expense: 0, savings: 0 });
    }
    const entry = map.get(key);
    if (tx.type === 'income') {
      entry.income = roundCurrency(entry.income + tx.amount);
    } else {
      entry.expense = roundCurrency(entry.expense + tx.amount);
    }
  }

  return Array.from(map.values())
    .sort((a, b) => a.key.localeCompare(b.key))
    .map((entry) => ({
      ...entry,
      savings: roundCurrency(entry.income - entry.expense),
    }));
}

export function getAvailableYears(transactions) {
  const years = new Set([String(new Date().getFullYear())]);
  for (const tx of transactions) {
    const yr = tx.date.slice(0, 4);
    if (/^\d{4}$/.test(yr)) years.add(yr);
  }
  return Array.from(years).sort((a, b) => b.localeCompare(a));
}

export function filterTransactions(transactions, filters) {
  const query = (filters.search || '').trim().toLowerCase();
  const type = filters.type || 'all';
  const category = filters.category || 'all';
  const startDate = filters.startDate || '';
  const endDate = filters.endDate || '';

  return transactions.filter((tx) => {
    if (type !== 'all' && tx.type !== type) return false;
    if (category !== 'all' && tx.category !== category) return false;
    if (startDate && tx.date < startDate) return false;
    if (endDate && tx.date > endDate) return false;
    if (query) {
      const inTitle = tx.title.toLowerCase().includes(query);
      const inDesc = (tx.description || '').toLowerCase().includes(query);
      const inCat = tx.category.toLowerCase().includes(query);
      if (!inTitle && !inDesc && !inCat) return false;
    }
    return true;
  });
}

export function validateTransactionInput(values) {
  const errors = {};
  const title = (values.title || '').trim();
  const rawAmount = String(values.amount ?? '').trim();
  const amount = Number(rawAmount);
  const type = values.type;
  const category = values.category;
  const date = (values.date || '').trim();
  const description = (values.description || '').trim();

  if (!title) {
    errors.title = 'Please enter a transaction title.';
  } else if (title.length < 2) {
    errors.title = 'Title must be at least 2 characters long.';
  } else if (title.length > 80) {
    errors.title = 'Title must be 80 characters or fewer.';
  }

  if (!rawAmount) {
    errors.amount = 'Please enter an amount.';
  } else if (!Number.isFinite(amount) || amount <= 0) {
    errors.amount = 'Amount must be a positive number greater than 0.';
  } else if (amount > 999999999) {
    errors.amount = 'Amount exceeds the maximum allowed limit.';
  } else if (!/^\d+(\.\d{1,2})?$/.test(rawAmount)) {
    errors.amount = 'Enter a valid amount with up to 2 decimal places.';
  }

  if (type !== 'income' && type !== 'expense') {
    errors.type = 'Please select either Income or Expense.';
  }

  if (!CATEGORY_IDS.includes(category)) {
    errors.category = 'Please choose a valid category.';
  }

  if (!date) {
    errors.date = 'Please choose a transaction date.';
  } else if (!isValidISODate(date)) {
    errors.date = 'Please provide a valid calendar date.';
  }

  if (description.length > 300) {
    errors.description = 'Description must be 300 characters or fewer.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      title,
      amount: roundCurrency(amount),
      type,
      category,
      date,
      description,
    },
  };
}
