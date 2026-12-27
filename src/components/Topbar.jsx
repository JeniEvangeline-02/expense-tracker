import { Menu, Plus } from 'lucide-react';

const VIEW_META = {
  dashboard: {
    title: 'Dashboard',
    subtitle: 'Overview of your income, spending, and monthly balance',
  },
  transactions: {
    title: 'Transactions',
    subtitle: 'Search, filter, edit, and manage all recorded entries',
  },
  reports: {
    title: 'Reports & Analytics',
    subtitle: 'Detailed monthly trends, category insights, and savings analysis',
  },
};

export function Topbar({ activeView, onOpenMobileMenu, onAddClick }) {
  const meta = VIEW_META[activeView] || VIEW_META.dashboard;

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="menu-btn"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>
        <div style={{ minWidth: 0 }}>
          <h1 className="page-title">{meta.title}</h1>
          <p className="page-subtitle">{meta.subtitle}</p>
        </div>
      </div>

      <div className="topbar-right">
        <button
          type="button"
          className="btn btn-primary topbar-add-btn"
          onClick={onAddClick}
        >
          <Plus size={17} strokeWidth={2.5} />
          <span className="topbar-add-label">Add Transaction</span>
        </button>
      </div>
    </header>
  );
}
