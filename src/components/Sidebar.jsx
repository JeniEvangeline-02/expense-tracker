import {
  LayoutDashboard,
  ArrowLeftRight,
  BarChart3,
  Plus,
  X,
  TrendingUp,
  Download,
  Trash2,
  RotateCcw,
} from 'lucide-react';
import { formatCurrency } from '../utils/format';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'transactions', label: 'Transactions', icon: ArrowLeftRight },
  { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
];

export function Sidebar({
  activeView,
  onSelectView,
  transactionCount,
  totalBalance,
  onAddClick,
  onExportCSV,
  onClearAll,
  onLoadSample,
  mobileOpen,
  onCloseMobile,
}) {
  return (
    <>
      <div
        className={`sidebar-overlay${mobileOpen ? ' open' : ''}`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />
      <aside className={`sidebar${mobileOpen ? ' open' : ''}`} aria-label="Main navigation">
        <div className="sidebar-header">
          <div className="brand">
            <div className="brand-mark" aria-hidden="true">
              <TrendingUp size={20} strokeWidth={2.5} />
            </div>
            <div>
              <div className="brand-title">LedgerFlow</div>
              <div className="brand-subtitle">Expense Tracker</div>
            </div>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-cta-wrap">
          <button
            type="button"
            className="btn btn-primary btn-full"
            onClick={() => {
              onCloseMobile();
              onAddClick();
            }}
          >
            <Plus size={18} strokeWidth={2.5} />
            Add Transaction
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">Workspace</div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item${isActive ? ' active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => {
                  onSelectView(item.id);
                  onCloseMobile();
                }}
              >
                <Icon size={18} strokeWidth={2} aria-hidden="true" />
                <span>{item.label}</span>
                {item.id === 'transactions' && (
                  <span className="nav-item-badge tabular-nums">{transactionCount}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-mini-card">
            <div className="sidebar-mini-label">
              <span>Net Balance</span>
              <span
                style={{
                  color: totalBalance >= 0 ? 'var(--income-dark)' : 'var(--expense-dark)',
                }}
              >
                {totalBalance >= 0 ? 'Positive' : 'Deficit'}
              </span>
            </div>
            <div
              className="sidebar-mini-value tabular-nums"
              style={{
                color: totalBalance >= 0 ? 'var(--text-primary)' : 'var(--expense-dark)',
              }}
            >
              {formatCurrency(totalBalance)}
            </div>
          </div>

          <div className="sidebar-actions-row">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onExportCSV}
              disabled={transactionCount === 0}
              title="Export all transactions to CSV"
            >
              <Download size={14} />
              Export
            </button>
            {transactionCount > 0 ? (
              <button
                type="button"
                className="btn btn-danger-ghost btn-sm"
                onClick={() => {
                  onCloseMobile();
                  onClearAll();
                }}
                title="Clear all saved transactions"
              >
                <Trash2 size={14} />
                Clear
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  onCloseMobile();
                  onLoadSample();
                }}
                title="Load sample transactions"
              >
                <RotateCcw size={14} />
                Demo
              </button>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
