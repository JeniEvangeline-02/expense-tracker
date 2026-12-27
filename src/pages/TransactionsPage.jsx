import { useMemo, useState } from 'react';
import {
  Search,
  X,
  Pencil,
  Trash2,
  ArrowUpDown,
  Download,
  Plus,
  FilterX,
  ReceiptText,
  ArrowDownLeft,
  ArrowUpRight,
  RotateCcw,
} from 'lucide-react';
import { CATEGORIES } from '../constants/categories';
import { filterTransactions, sortTransactions } from '../utils/analytics';
import {
  exportTransactionsToCSV,
  formatCurrency,
  formatDate,
  formatSignedCurrency,
  roundCurrency,
} from '../utils/format';
import { CategoryBadge, CategoryIcon } from '../components/CategoryBadge';
import { EmptyState } from '../components/EmptyState';

const DEFAULT_FILTERS = {
  search: '',
  type: 'all',
  category: 'all',
  startDate: '',
  endDate: '',
};

export function TransactionsPage({
  transactions,
  onAddClick,
  onEditTransaction,
  onDeleteTransaction,
  onLoadSample,
  onNotify,
}) {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [sortBy, setSortBy] = useState('date_desc');

  const updateFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS);
  };

  const hasActiveFilters = Boolean(
    filters.search.trim() ||
      filters.type !== 'all' ||
      filters.category !== 'all' ||
      filters.startDate ||
      filters.endDate
  );

  const filteredAndSorted = useMemo(() => {
    const filtered = filterTransactions(transactions, filters);
    return sortTransactions(filtered, sortBy);
  }, [transactions, filters, sortBy]);

  const filteredTotals = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const tx of filteredAndSorted) {
      if (tx.type === 'income') income += tx.amount;
      else expense += tx.amount;
    }
    income = roundCurrency(income);
    expense = roundCurrency(expense);
    return {
      income,
      expense,
      net: roundCurrency(income - expense),
    };
  }, [filteredAndSorted]);

  const toggleColumnSort = (column) => {
    setSortBy((prev) => {
      if (column === 'date') return prev === 'date_desc' ? 'date_asc' : 'date_desc';
      if (column === 'amount') return prev === 'amount_desc' ? 'amount_asc' : 'amount_desc';
      if (column === 'title') return prev === 'title_asc' ? 'title_desc' : 'title_asc';
      return 'date_desc';
    });
  };

  const handleExportFiltered = () => {
    if (!filteredAndSorted.length) {
      onNotify?.('No transactions available to export.', 'info');
      return;
    }
    exportTransactionsToCSV(filteredAndSorted);
    onNotify?.(
      `Exported ${filteredAndSorted.length} transaction${filteredAndSorted.length === 1 ? '' : 's'} to CSV.`,
      'success'
    );
  };

  return (
    <>
      {/* Filters Toolbar */}
      <section className="filters-card" aria-label="Search and filter transactions">
        <div className="filters-grid">
          <div className="filter-field search-field">
            <label htmlFor="tx-search" className="filter-label">
              Search
            </label>
            <div className="input-icon-wrap">
              <span className="input-icon-left" aria-hidden="true">
                <Search size={16} />
              </span>
              <input
                id="tx-search"
                type="text"
                className="form-input"
                placeholder="Search by title, note, or category..."
                value={filters.search}
                onChange={(e) => updateFilter('search', e.target.value)}
                style={{ paddingRight: filters.search ? 34 : 12 }}
              />
              {filters.search && (
                <button
                  type="button"
                  onClick={() => updateFilter('search', '')}
                  aria-label="Clear search"
                  style={{
                    position: 'absolute',
                    right: 8,
                    background: 'transparent',
                    border: 0,
                    color: 'var(--text-subtle)',
                    padding: 4,
                    display: 'flex',
                    borderRadius: 6,
                  }}
                >
                  <X size={15} />
                </button>
              )}
            </div>
          </div>

          <div className="filter-field">
            <label htmlFor="filter-type" className="filter-label">
              Type
            </label>
            <select
              id="filter-type"
              className="form-select"
              value={filters.type}
              onChange={(e) => updateFilter('type', e.target.value)}
            >
              <option value="all">All Types</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </div>

          <div className="filter-field">
            <label htmlFor="filter-category" className="filter-label">
              Category
            </label>
            <select
              id="filter-category"
              className="form-select"
              value={filters.category}
              onChange={(e) => updateFilter('category', e.target.value)}
            >
              <option value="all">All Categories</option>
              {CATEGORIES.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.label}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-field">
            <label htmlFor="filter-start-date" className="filter-label">
              From Date
            </label>
            <input
              id="filter-start-date"
              type="date"
              className="form-input"
              value={filters.startDate}
              max={filters.endDate || undefined}
              onChange={(e) => updateFilter('startDate', e.target.value)}
            />
          </div>

          <div className="filter-field">
            <label htmlFor="filter-end-date" className="filter-label">
              To Date
            </label>
            <input
              id="filter-end-date"
              type="date"
              className="form-input"
              value={filters.endDate}
              min={filters.startDate || undefined}
              onChange={(e) => updateFilter('endDate', e.target.value)}
            />
          </div>
        </div>

        <div className="filter-meta-row">
          <div className="filtered-totals tabular-nums">
            <span className="filtered-stat">
              Showing{' '}
              <strong>
                {filteredAndSorted.length} of {transactions.length}
              </strong>
            </span>
            <span className="filtered-stat income">
              Income: <strong>+{formatCurrency(filteredTotals.income)}</strong>
            </span>
            <span className="filtered-stat expense">
              Expenses: <strong>-{formatCurrency(filteredTotals.expense)}</strong>
            </span>
            <span className="filtered-stat">
              Net:{' '}
              <strong
                style={{
                  color:
                    filteredTotals.net > 0
                      ? 'var(--income-dark)'
                      : filteredTotals.net < 0
                      ? 'var(--expense-dark)'
                      : 'var(--text-primary)',
                }}
              >
                {filteredTotals.net < 0 ? '-' : ''}
                {formatCurrency(Math.abs(filteredTotals.net))}
              </strong>
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {hasActiveFilters && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={resetFilters}>
                <FilterX size={14} />
                Reset Filters
              </button>
            )}
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleExportFiltered}
              disabled={filteredAndSorted.length === 0}
            >
              <Download size={14} />
              Export CSV
            </button>
          </div>
        </div>
      </section>

      {/* Transactions Table / Mobile Cards */}
      <section className="card" aria-label="Transactions list">
        {filteredAndSorted.length > 0 ? (
          <>
            {/* Desktop / Tablet Table */}
            <div className="table-wrap desktop-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>
                      <button
                        type="button"
                        className="sort-th-btn"
                        onClick={() => toggleColumnSort('title')}
                      >
                        Transaction
                        <ArrowUpDown size={13} />
                      </button>
                    </th>
                    <th>Category</th>
                    <th>
                      <button
                        type="button"
                        className="sort-th-btn"
                        onClick={() => toggleColumnSort('date')}
                      >
                        Date
                        <ArrowUpDown size={13} />
                      </button>
                    </th>
                    <th>Type</th>
                    <th className="align-right">
                      <button
                        type="button"
                        className="sort-th-btn"
                        onClick={() => toggleColumnSort('amount')}
                      >
                        Amount
                        <ArrowUpDown size={13} />
                      </button>
                    </th>
                    <th className="align-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAndSorted.map((tx) => (
                    <tr key={tx.id}>
                      <td>
                        <div className="tx-cell-main">
                          <CategoryIcon category={tx.category} size={17} boxSize={36} />
                          <div style={{ minWidth: 0 }}>
                            <div className="tx-cell-title">{tx.title}</div>
                            {tx.description && (
                              <div className="tx-cell-desc" title={tx.description}>
                                {tx.description}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>
                        <CategoryBadge category={tx.category} />
                      </td>
                      <td className="tabular-nums" style={{ whiteSpace: 'nowrap', color: 'var(--text-secondary)' }}>
                        {formatDate(tx.date)}
                      </td>
                      <td>
                        <span className={`badge badge-${tx.type}`}>
                          {tx.type === 'income' ? (
                            <ArrowDownLeft size={12} />
                          ) : (
                            <ArrowUpRight size={12} />
                          )}
                          {tx.type === 'income' ? 'Income' : 'Expense'}
                        </span>
                      </td>
                      <td className="align-right" style={{ whiteSpace: 'nowrap' }}>
                        <span className={`tx-amount tabular-nums ${tx.type}`}>
                          {formatSignedCurrency(tx.amount, tx.type)}
                        </span>
                      </td>
                      <td className="align-right">
                        <div className="table-actions">
                          <button
                            type="button"
                            className="icon-btn edit"
                            onClick={() => onEditTransaction(tx)}
                            aria-label={`Edit ${tx.title}`}
                            title="Edit transaction"
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            type="button"
                            className="icon-btn delete"
                            onClick={() => onDeleteTransaction(tx)}
                            aria-label={`Delete ${tx.title}`}
                            title="Delete transaction"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="mobile-tx-list">
              {filteredAndSorted.map((tx) => (
                <div key={tx.id} className="mobile-tx-card">
                  <div className="mobile-tx-top">
                    <div className="recent-left">
                      <CategoryIcon category={tx.category} size={17} boxSize={38} />
                      <div className="recent-details">
                        <div className="tx-cell-title">{tx.title}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>
                          {formatDate(tx.date)}
                        </div>
                      </div>
                    </div>
                    <span className={`tx-amount tabular-nums ${tx.type}`}>
                      {formatSignedCurrency(tx.amount, tx.type)}
                    </span>
                  </div>
                  {tx.description && (
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      {tx.description}
                    </p>
                  )}
                  <div className="mobile-tx-bottom">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <CategoryBadge category={tx.category} />
                      <span className={`badge badge-${tx.type}`}>
                        {tx.type === 'income' ? 'Income' : 'Expense'}
                      </span>
                    </div>
                    <div className="table-actions">
                      <button
                        type="button"
                        className="icon-btn edit"
                        onClick={() => onEditTransaction(tx)}
                        aria-label={`Edit ${tx.title}`}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn delete"
                        onClick={() => onDeleteTransaction(tx)}
                        aria-label={`Delete ${tx.title}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : transactions.length === 0 ? (
          <EmptyState
            icon={ReceiptText}
            title="No transactions recorded yet"
            description="Add your first income or expense entry to start building your personal ledger."
            actions={
              <>
                <button type="button" className="btn btn-primary btn-sm" onClick={onAddClick}>
                  <Plus size={15} />
                  Add Transaction
                </button>
                <button type="button" className="btn btn-secondary btn-sm" onClick={onLoadSample}>
                  <RotateCcw size={15} />
                  Load Sample Data
                </button>
              </>
            }
          />
        ) : (
          <EmptyState
            icon={Search}
            title="No matching transactions"
            description="Try adjusting your search query, type, category, or date range filters."
            actions={
              <button type="button" className="btn btn-secondary btn-sm" onClick={resetFilters}>
                <FilterX size={15} />
                Reset Filters
              </button>
            }
          />
        )}
      </section>
    </>
  );
}
