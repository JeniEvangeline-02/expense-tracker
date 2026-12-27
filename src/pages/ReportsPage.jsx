import { useMemo, useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Percent,
  Download,
  BarChart3,
  PieChart,
  Plus,
} from 'lucide-react';
import {
  buildAllTimeMonthlySeries,
  buildYearlyMonthlySeries,
  calculateCategoryBreakdown,
  calculateSummary,
  getAvailableYears,
} from '../utils/analytics';
import { exportTransactionsToCSV, formatCurrency } from '../utils/format';
import { MonthlyBarChart } from '../components/MonthlyBarChart';
import { SavingsTrendChart } from '../components/SavingsTrendChart';
import { CategoryDoughnutChart } from '../components/CategoryDoughnutChart';
import { IncomeCategoryChart } from '../components/IncomeCategoryChart';
import { CategoryBadge } from '../components/CategoryBadge';
import { EmptyState } from '../components/EmptyState';

export function ReportsPage({ transactions, onAddClick, onNotify }) {
  const availableYears = useMemo(() => getAvailableYears(transactions), [transactions]);
  const [selectedPeriod, setSelectedPeriod] = useState(() => String(new Date().getFullYear()));

  const effectivePeriod =
    selectedPeriod === 'all' || availableYears.includes(selectedPeriod)
      ? selectedPeriod
      : availableYears[0];

  const scopedTransactions = useMemo(() => {
    if (effectivePeriod === 'all') return transactions;
    return transactions.filter((tx) => tx.date.startsWith(`${effectivePeriod}-`));
  }, [transactions, effectivePeriod]);

  const summary = useMemo(() => calculateSummary(scopedTransactions), [scopedTransactions]);

  const monthlySeries = useMemo(() => {
    if (effectivePeriod === 'all') {
      return buildAllTimeMonthlySeries(scopedTransactions);
    }
    return buildYearlyMonthlySeries(scopedTransactions, effectivePeriod);
  }, [scopedTransactions, effectivePeriod]);

  const expenseBreakdown = useMemo(
    () => calculateCategoryBreakdown(scopedTransactions, 'expense'),
    [scopedTransactions]
  );

  const incomeBreakdown = useMemo(
    () => calculateCategoryBreakdown(scopedTransactions, 'income'),
    [scopedTransactions]
  );

  const hasMonthlyActivity = monthlySeries.some((m) => m.income > 0 || m.expense > 0);
  const periodLabel = effectivePeriod === 'all' ? 'All Time' : `Year ${effectivePeriod}`;

  const handleExport = () => {
    if (!scopedTransactions.length) {
      onNotify?.('No data in this period to export.', 'info');
      return;
    }
    exportTransactionsToCSV(scopedTransactions);
    onNotify?.(`Exported ${scopedTransactions.length} entries for ${periodLabel}.`, 'success');
  };

  return (
    <>
      {/* Period Selector Toolbar */}
      <section className="reports-toolbar" aria-label="Report period controls">
        <div>
          <h2 style={{ fontSize: '1.08rem', fontWeight: 700 }}>
            Financial Overview — {periodLabel}
          </h2>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 2 }}>
            All charts and calculations update instantly whenever transactions change.
          </p>
        </div>

        <div className="reports-controls">
          <div className="segmented-control" role="group" aria-label="Select report period">
            <button
              type="button"
              className={`segment-btn${effectivePeriod === 'all' ? ' active' : ''}`}
              onClick={() => setSelectedPeriod('all')}
            >
              All Time
            </button>
            {availableYears.map((yr) => (
              <button
                key={yr}
                type="button"
                className={`segment-btn${effectivePeriod === yr ? ' active' : ''}`}
                onClick={() => setSelectedPeriod(yr)}
              >
                {yr}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleExport}
            disabled={scopedTransactions.length === 0}
          >
            <Download size={14} />
            Export CSV
          </button>
        </div>
      </section>

      {/* Report KPI Cards */}
      <section className="kpi-grid" aria-label="Report summary metrics">
        <article className="kpi-card income-accent">
          <div className="kpi-top">
            <span className="kpi-label">Total Income</span>
            <span className="kpi-icon income" aria-hidden="true">
              <TrendingUp size={18} />
            </span>
          </div>
          <div className="kpi-value income tabular-nums">
            {formatCurrency(summary.totalIncome)}
          </div>
          <div className="kpi-footer">
            <span>{summary.incomeCount} income entries</span>
          </div>
        </article>

        <article className="kpi-card expense-accent">
          <div className="kpi-top">
            <span className="kpi-label">Total Spending</span>
            <span className="kpi-icon expense" aria-hidden="true">
              <TrendingDown size={18} />
            </span>
          </div>
          <div className="kpi-value expense tabular-nums">
            {formatCurrency(summary.totalExpenses)}
          </div>
          <div className="kpi-footer">
            <span>{summary.expenseCount} expense entries</span>
          </div>
        </article>

        <article className="kpi-card remaining-accent">
          <div className="kpi-top">
            <span className="kpi-label">Total Savings</span>
            <span className="kpi-icon remaining" aria-hidden="true">
              <PiggyBank size={18} />
            </span>
          </div>
          <div
            className="kpi-value tabular-nums"
            style={{
              color: summary.totalBalance < 0 ? 'var(--expense-dark)' : 'var(--income-dark)',
            }}
          >
            {formatCurrency(summary.totalBalance)}
          </div>
          <div className="kpi-footer">
            <span>Income minus spending</span>
          </div>
        </article>

        <article className="kpi-card balance-accent">
          <div className="kpi-top">
            <span className="kpi-label">Savings Rate</span>
            <span className="kpi-icon balance" aria-hidden="true">
              <Percent size={18} />
            </span>
          </div>
          <div
            className="kpi-value tabular-nums"
            style={{
              color:
                summary.totalIncome === 0
                  ? 'var(--text-primary)'
                  : summary.savingsRate >= 0
                  ? 'var(--income-dark)'
                  : 'var(--expense-dark)',
            }}
          >
            {summary.totalIncome > 0 ? `${summary.savingsRate}%` : '—'}
          </div>
          <div className="kpi-footer">
            <span>
              {summary.totalIncome === 0
                ? 'Requires income data'
                : summary.savingsRate >= 20
                ? 'Healthy savings margin'
                : summary.savingsRate >= 0
                ? 'Positive net savings'
                : 'Spending exceeds income'}
            </span>
          </div>
        </article>
      </section>

      {/* Primary Charts */}
      <section className="reports-charts-grid">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Monthly Income vs Expenses</h2>
              <p className="card-description">Month-by-month comparison for {periodLabel}</p>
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
            {hasMonthlyActivity ? (
              <MonthlyBarChart series={monthlySeries} height={310} />
            ) : (
              <EmptyState
                compact
                icon={BarChart3}
                title="No activity in this period"
                description="Add transactions to generate monthly income and expense comparisons."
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
              <h2 className="card-title">Net Savings Trend</h2>
              <p className="card-description">Monthly surplus or deficit across {periodLabel}</p>
            </div>
          </div>
          <div className="card-body">
            {hasMonthlyActivity ? (
              <SavingsTrendChart series={monthlySeries} height={310} />
            ) : (
              <EmptyState
                compact
                icon={TrendingUp}
                title="No savings trend yet"
                description="Record income and spending to monitor your monthly savings trend."
              />
            )}
          </div>
        </div>
      </section>

      {/* Category Charts & Breakdown Table */}
      <section className="reports-charts-grid">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Category-wise Spending</h2>
              <p className="card-description">Distribution of expenses across categories</p>
            </div>
          </div>
          <div className="card-body">
            {expenseBreakdown.items.length > 0 ? (
              <>
                <CategoryDoughnutChart
                  items={expenseBreakdown.items}
                  total={expenseBreakdown.grandTotal}
                  centerLabel="Total Spending"
                />
                <div className="table-wrap" style={{ marginTop: 18 }}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Category</th>
                        <th className="align-right">Count</th>
                        <th className="align-right">Avg</th>
                        <th className="align-right">Total</th>
                        <th className="align-right">Share</th>
                      </tr>
                    </thead>
                    <tbody>
                      {expenseBreakdown.items.map((item) => (
                        <tr key={item.category}>
                          <td>
                            <CategoryBadge category={item.category} />
                          </td>
                          <td className="align-right tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                            {item.count}
                          </td>
                          <td className="align-right tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                            {formatCurrency(item.average)}
                          </td>
                          <td className="align-right tabular-nums" style={{ fontWeight: 700 }}>
                            {formatCurrency(item.total)}
                          </td>
                          <td className="align-right tabular-nums" style={{ color: 'var(--text-muted)' }}>
                            {item.percentage}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <EmptyState
                compact
                icon={PieChart}
                title="No expense data available"
                description="Add expenses in this period to view category-wise spending analytics."
              />
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Income by Category</h2>
              <p className="card-description">Breakdown of inflows by source</p>
            </div>
          </div>
          <div className="card-body">
            {incomeBreakdown.items.length > 0 ? (
              <>
                <IncomeCategoryChart items={incomeBreakdown.items} height={240} />
                <div className="table-wrap" style={{ marginTop: 18 }}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Source</th>
                        <th className="align-right">Entries</th>
                        <th className="align-right">Total</th>
                        <th className="align-right">Share</th>
                      </tr>
                    </thead>
                    <tbody>
                      {incomeBreakdown.items.map((item) => (
                        <tr key={item.category}>
                          <td>
                            <CategoryBadge category={item.category} />
                          </td>
                          <td className="align-right tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                            {item.count}
                          </td>
                          <td
                            className="align-right tabular-nums"
                            style={{ fontWeight: 700, color: 'var(--income-dark)' }}
                          >
                            {formatCurrency(item.total)}
                          </td>
                          <td className="align-right tabular-nums" style={{ color: 'var(--text-muted)' }}>
                            {item.percentage}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <EmptyState
                compact
                icon={TrendingUp}
                title="No income recorded"
                description="Add salary, freelancing, or other income entries to compare sources."
              />
            )}
          </div>
        </div>
      </section>
    </>
  );
}
