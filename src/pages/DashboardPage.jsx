import { useMemo } from 'react';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  ArrowRight,
  Pencil,
  Trash2,
  Plus,
  RotateCcw,
  PieChart,
  ReceiptText,
  Target,
} from 'lucide-react';
import { getCategoryMeta } from '../constants/categories';
import {
  calculateSummary,
  calculateCategoryBreakdown,
  buildRecentMonthlySeries,
  sortTransactions,
} from '../utils/analytics';
import {
  formatCurrency,
  formatFullMonthLabel,
  formatShortDate,
  formatSignedCurrency,
  roundCurrency,
} from '../utils/format';
import { CategoryIcon, CategoryBadge } from '../components/CategoryBadge';
import { MonthlyBarChart } from '../components/MonthlyBarChart';
import { CategoryDoughnutChart } from '../components/CategoryDoughnutChart';
import { EmptyState } from '../components/EmptyState';

export function DashboardPage({
  transactions,
  monthlyBudget,
  onEditBudget,
  onAddClick,
  onEditTransaction,
  onDeleteTransaction,
  onNavigate,
  onLoadSample,
}) {
  const summary = useMemo(() => calculateSummary(transactions), [transactions]);
  const monthlySeries = useMemo(
    () => buildRecentMonthlySeries(transactions, 6),
    [transactions]
  );
  const expenseBreakdown = useMemo(
    () => calculateCategoryBreakdown(transactions, 'expense'),
    [transactions]
  );
  const recentTransactions = useMemo(
    () => sortTransactions(transactions, 'date_desc').slice(0, 6),
    [transactions]
  );

  const hasTransactions = transactions.length > 0;
  const hasAnyMonthlyActivity = monthlySeries.some((m) => m.income > 0 || m.expense > 0);
  const currentMonthLabel = formatFullMonthLabel(summary.currentMonth);

  const hasBudget = monthlyBudget > 0;
  const budgetRemaining = roundCurrency(monthlyBudget - summary.monthlyExpenses);
  const budgetUsedPct = hasBudget
    ? Math.min(100, Math.round((summary.monthlyExpenses / monthlyBudget) * 1000) / 10)
    : 0;
  const overBudget = hasBudget && budgetRemaining < 0;

  return (
    <>
      {/* 4 Summary KPI Cards */}
      <section className="kpi-grid" aria-label="Financial summary">
        <article className="kpi-card balance-accent">
          <div className="kpi-top">
            <span className="kpi-label">Total Balance</span>
            <span className="kpi-icon balance" aria-hidden="true">
              <Wallet size={19} strokeWidth={2.1} />
            </span>
          </div>
          <div
            className="kpi-value tabular-nums"
            style={{
              color: summary.totalBalance < 0 ? 'var(--expense-dark)' : 'var(--text-primary)',
            }}
          >
            {formatCurrency(summary.totalBalance)}
          </div>
          <div className="kpi-footer">
            <span>All-time net balance</span>
            <span
              className={`kpi-pill ${
                summary.totalIncome === 0
                  ? 'neutral'
                  : summary.savingsRate >= 0
                  ? 'positive'
                  : 'negative'
              }`}
            >
              {summary.totalIncome > 0 ? `${summary.savingsRate}% saved` : 'No income yet'}
            </span>
          </div>
        </article>

        <article className="kpi-card income-accent">
          <div className="kpi-top">
            <span className="kpi-label">Total Income</span>
            <span className="kpi-icon income" aria-hidden="true">
              <TrendingUp size={19} strokeWidth={2.2} />
            </span>
          </div>
          <div className="kpi-value income tabular-nums">
            {formatCurrency(summary.totalIncome)}
          </div>
          <div className="kpi-footer">
            <span>
              {summary.incomeCount} {summary.incomeCount === 1 ? 'entry' : 'entries'}
            </span>
            <span className="kpi-pill positive tabular-nums">
              {formatCurrency(summary.monthlyIncome)} this mo.
            </span>
          </div>
        </article>

        <article className="kpi-card expense-accent">
          <div className="kpi-top">
            <span className="kpi-label">Total Expenses</span>
            <span className="kpi-icon expense" aria-hidden="true">
              <TrendingDown size={19} strokeWidth={2.2} />
            </span>
          </div>
          <div className="kpi-value expense tabular-nums">
            {formatCurrency(summary.totalExpenses)}
          </div>
          <div className="kpi-footer">
            <span>
              {summary.expenseCount} {summary.expenseCount === 1 ? 'entry' : 'entries'}
            </span>
            <span className="kpi-pill negative tabular-nums">
              {formatCurrency(summary.monthlyExpenses)} this mo.
            </span>
          </div>
        </article>

        <article className="kpi-card remaining-accent">
          <div className="kpi-top">
            <span className="kpi-label">Remaining Balance</span>
            <span className="kpi-icon remaining" aria-hidden="true">
              <PiggyBank size={19} strokeWidth={2.1} />
            </span>
          </div>
          <div
            className="kpi-value tabular-nums"
            style={{
              color: (hasBudget ? budgetRemaining : summary.monthlyRemaining) < 0
                ? 'var(--expense-dark)'
                : 'var(--text-primary)',
            }}
          >
            {formatCurrency(hasBudget ? budgetRemaining : summary.monthlyRemaining)}
          </div>
          <div className="kpi-footer">
            <span>
              {hasBudget ? `Budget left (${currentMonthLabel})` : `${currentMonthLabel} net`}
            </span>
            <button type="button" className="link-btn" onClick={onEditBudget}>
              <Target size={13} />
              {hasBudget ? 'Edit budget' : 'Set budget'}
            </button>
          </div>
        </article>
      </section>

      {/* Optional Monthly Budget Progress Bar */}
      {hasBudget && (
        <section className="budget-banner" aria-label="Monthly budget progress">
          <div className="budget-info">
            <div className="budget-header-row">
              <span className="budget-title">
                <Target size={16} color={overBudget ? '#dc2626' : '#059669'} />
                {currentMonthLabel} Spending Budget
              </span>
              <span
                className="tabular-nums"
                style={{
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  color: overBudget ? 'var(--expense-dark)' : 'var(--text-secondary)',
                }}
              >
                {formatCurrency(summary.monthlyExpenses)} of {formatCurrency(monthlyBudget)} (
                {budgetUsedPct}%)
              </span>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${budgetUsedPct}%`,
                  backgroundColor: overBudget
                    ? '#dc2626'
                    : budgetUsedPct >= 80
                    ? '#d97706'
                    : '#059669',
                }}
              />
            </div>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onEditBudget}>
            Adjust Target
          </button>
        </section>
      )}

      {/* Charts Row */}
      <section className="dashboard-charts-grid" aria-label="Financial charts">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Monthly Income vs Expenses</h2>
              <p className="card-description">Comparison over the last 6 months</p>
            </div>
            <div className="legend-inline">
              <span>
                <span className="legend-dot" style={{ backgroundColor: '#10b981' }} />
                Income
              </span>
              <span>
                <span className="legend-dot" style={{ backgroundColor: '#f43f5e' }} />
                Expenses
              </span>
            </div>
          </div>
          <div className="card-body">
            {hasAnyMonthlyActivity ? (
              <MonthlyBarChart series={monthlySeries} height={290} />
            ) : (
              <EmptyState
                compact
                icon={TrendingUp}
                title="No chart data yet"
                description="Add an income or expense transaction to visualize your monthly cashflow."
                actions={
                  <button type="button" className="btn btn-primary btn-sm" onClick={onAddClick}>
                    <Plus size={15} />
                    Add Transaction
                  </button>
                }
              />
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Expenses by Category</h2>
              <p className="card-description">Share of total spending</p>
            </div>
            <button
              type="button"
              className="link-btn"
              onClick={() => onNavigate('reports')}
            >
              Full report <ArrowRight size={13} />
            </button>
          </div>
          <div className="card-body">
            {expenseBreakdown.items.length > 0 ? (
              <>
                <CategoryDoughnutChart
                  items={expenseBreakdown.items}
                  total={expenseBreakdown.grandTotal}
                  centerLabel="Total Spent"
                />
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                    gap: '8px 14px',
                    marginTop: 14,
                  }}
                >
                  {expenseBreakdown.items.slice(0, 4).map((item) => {
                    const meta = getCategoryMeta(item.category);
                    return (
                      <div
                        key={item.category}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 6,
                          fontSize: '0.8rem',
                        }}
                      >
                        <span
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 6,
                            minWidth: 0,
                            color: 'var(--text-secondary)',
                          }}
                        >
                          <span
                            className="legend-dot"
                            style={{ backgroundColor: meta.color, marginRight: 0, flexShrink: 0 }}
                          />
                          <span
                            style={{
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {item.category}
                          </span>
                        </span>
                        <span className="tabular-nums" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                          {item.percentage}%
                        </span>
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              <EmptyState
                compact
                icon={PieChart}
                title="No expenses recorded"
                description="Once you log expenses, your category breakdown will appear here."
              />
            )}
          </div>
        </div>
      </section>

      {/* Bottom Row: Recent Transactions & Category Breakdown List */}
      <section className="dashboard-bottom-grid" aria-label="Recent activity and categories">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Recent Transactions</h2>
              <p className="card-description">Your latest recorded income and expense entries</p>
            </div>
            {hasTransactions && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onNavigate('transactions')}
              >
                View All
                <ArrowRight size={14} />
              </button>
            )}
          </div>

          {recentTransactions.length > 0 ? (
            <div className="recent-list">
              {recentTransactions.map((tx) => (
                <div key={tx.id} className="recent-item">
                  <div className="recent-left">
                    <CategoryIcon category={tx.category} size={18} boxSize={40} />
                    <div className="recent-details">
                      <div className="recent-title">{tx.title}</div>
                      <div className="recent-sub">
                        <CategoryBadge category={tx.category} />
                        <span>{formatShortDate(tx.date)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="recent-right">
                    <span className={`tx-amount tabular-nums ${tx.type}`}>
                      {formatSignedCurrency(tx.amount, tx.type)}
                    </span>
                    <div className="recent-actions">
                      <button
                        type="button"
                        className="icon-btn edit"
                        onClick={() => onEditTransaction(tx)}
                        aria-label={`Edit ${tx.title}`}
                        title="Edit"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn delete"
                        onClick={() => onDeleteTransaction(tx)}
                        aria-label={`Delete ${tx.title}`}
                        title="Delete"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={ReceiptText}
              title="No transactions yet"
              description="Start tracking your finances by adding your first income or expense, or load sample records."
              actions={
                <>
                  <button type="button" className="btn btn-primary btn-sm" onClick={onAddClick}>
                    <Plus size={15} />
                    Add First Transaction
                  </button>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={onLoadSample}>
                    <RotateCcw size={15} />
                    Load Sample Data
                  </button>
                </>
              }
            />
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Category Breakdown</h2>
              <p className="card-description">Top spending categories by amount</p>
            </div>
          </div>
          <div className="card-body">
            {expenseBreakdown.items.length > 0 ? (
              <div className="category-list">
                {expenseBreakdown.items.map((item) => {
                  const meta = getCategoryMeta(item.category);
                  return (
                    <div key={item.category} className="category-row">
                      <div className="category-row-top">
                        <div className="category-name-wrap">
                          <CategoryIcon category={item.category} size={15} boxSize={32} />
                          <div style={{ minWidth: 0 }}>
                            <div className="category-name">{meta.label}</div>
                            <div className="category-meta">
                              {item.count} {item.count === 1 ? 'transaction' : 'transactions'}
                            </div>
                          </div>
                        </div>
                        <div className="category-amount-col tabular-nums">
                          <div className="category-amount">{formatCurrency(item.total)}</div>
                          <div className="category-pct">{item.percentage}%</div>
                        </div>
                      </div>
                      <div className="progress-track">
                        <div
                          className="progress-fill"
                          style={{
                            width: `${Math.max(item.percentage, 2)}%`,
                            backgroundColor: meta.color,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                compact
                icon={PieChart}
                title="No spending categories yet"
                description="Expenses will be automatically grouped across Food, Travel, Bills, and more."
              />
            )}
          </div>
        </div>
      </section>
    </>
  );
}
