import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { TransactionModal } from './components/TransactionModal';
import { ConfirmDialog } from './components/ConfirmDialog';
import { BudgetModal } from './components/BudgetModal';
import { ToastContainer } from './components/ToastContainer';
import { DashboardPage } from './pages/DashboardPage';
import { TransactionsPage } from './pages/TransactionsPage';
import { ReportsPage } from './pages/ReportsPage';
import {
  buildSampleTransactions,
  loadInitialTransactions,
  loadMonthlyBudget,
  saveMonthlyBudget,
  saveTransactions,
} from './utils/storage';
import { calculateSummary } from './utils/analytics';
import {
  exportTransactionsToCSV,
  formatDate,
  formatSignedCurrency,
  generateId,
} from './utils/format';

export default function App() {
  const [transactions, setTransactions] = useState(() => loadInitialTransactions());
  const [monthlyBudget, setMonthlyBudget] = useState(() => loadMonthlyBudget());
  const [activeView, setActiveView] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);
  const [budgetModalOpen, setBudgetModalOpen] = useState(false);
  const [pendingDeleteTx, setPendingDeleteTx] = useState(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const [toasts, setToasts] = useState([]);
  const toastTimersRef = useRef(new Map());

  const dismissToast = useCallback((id) => {
    const timer = toastTimersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      toastTimersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (message, type = 'success') => {
      const id = generateId();
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
      const timer = setTimeout(() => {
        dismissToast(id);
      }, 3600);
      toastTimersRef.current.set(id, timer);
    },
    [dismissToast]
  );

  useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const persistTransactions = useCallback(
    (nextList) => {
      const result = saveTransactions(nextList);
      if (!result.ok) {
        notify(result.error, 'error');
        return result;
      }
      setTransactions(nextList);
      return { ok: true };
    },
    [notify]
  );

  const globalSummary = useMemo(() => calculateSummary(transactions), [transactions]);

  const handleOpenAddModal = () => {
    setEditingTx(null);
    setTxModalOpen(true);
  };

  const handleOpenEditModal = (tx) => {
    setEditingTx(tx);
    setTxModalOpen(true);
  };

  const handleSaveTransaction = (sanitized, editingId) => {
    const now = Date.now();
    if (editingId) {
      const next = transactions.map((tx) =>
        tx.id === editingId ? { ...tx, ...sanitized, updatedAt: now } : tx
      );
      const res = persistTransactions(next);
      if (res.ok) {
        notify(`Updated "${sanitized.title}".`, 'success');
      }
      return res;
    }

    const newTx = {
      id: generateId(),
      ...sanitized,
      createdAt: now,
      updatedAt: now,
    };
    const next = [newTx, ...transactions];
    const res = persistTransactions(next);
    if (res.ok) {
      notify(
        `Added ${sanitized.type === 'income' ? 'income' : 'expense'} "${sanitized.title}".`,
        'success'
      );
    }
    return res;
  };

  const handleConfirmDelete = () => {
    if (!pendingDeleteTx) return;
    const deletedTitle = pendingDeleteTx.title;
    const next = transactions.filter((tx) => tx.id !== pendingDeleteTx.id);
    const res = persistTransactions(next);
    setPendingDeleteTx(null);
    if (res.ok) {
      notify(`Deleted "${deletedTitle}".`, 'success');
    }
  };

  const handleClearAll = () => {
    const res = persistTransactions([]);
    setConfirmClearOpen(false);
    if (res.ok) {
      notify('All transactions have been cleared.', 'info');
    }
  };

  const handleLoadSample = () => {
    const sample = buildSampleTransactions();
    const res = persistTransactions(sample);
    if (res.ok) {
      notify(`Loaded ${sample.length} sample transactions.`, 'success');
    }
  };

  const handleSaveBudget = (value) => {
    saveMonthlyBudget(value);
    setMonthlyBudget(value);
    setBudgetModalOpen(false);
    notify(
      value > 0 ? 'Monthly budget target updated.' : 'Monthly budget target removed.',
      'success'
    );
  };

  const handleExportAllCSV = () => {
    if (transactions.length === 0) {
      notify('No transactions to export yet.', 'info');
      return;
    }
    exportTransactionsToCSV(transactions);
    notify(`Exported ${transactions.length} transactions to CSV.`, 'success');
  };

  return (
    <div className="app-shell">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        transactionCount={transactions.length}
        totalBalance={globalSummary.totalBalance}
        onAddClick={handleOpenAddModal}
        onExportCSV={handleExportAllCSV}
        onClearAll={() => setConfirmClearOpen(true)}
        onLoadSample={handleLoadSample}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="main-area">
        <Topbar
          activeView={activeView}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onAddClick={handleOpenAddModal}
        />

        <main className="content-container">
          {activeView === 'dashboard' && (
            <DashboardPage
              transactions={transactions}
              monthlyBudget={monthlyBudget}
              onEditBudget={() => setBudgetModalOpen(true)}
              onAddClick={handleOpenAddModal}
              onEditTransaction={handleOpenEditModal}
              onDeleteTransaction={setPendingDeleteTx}
              onNavigate={setActiveView}
              onLoadSample={handleLoadSample}
            />
          )}

          {activeView === 'transactions' && (
            <TransactionsPage
              transactions={transactions}
              onAddClick={handleOpenAddModal}
              onEditTransaction={handleOpenEditModal}
              onDeleteTransaction={setPendingDeleteTx}
              onLoadSample={handleLoadSample}
              onNotify={notify}
            />
          )}

          {activeView === 'reports' && (
            <ReportsPage
              transactions={transactions}
              onAddClick={handleOpenAddModal}
              onNotify={notify}
            />
          )}
        </main>
      </div>

      <TransactionModal
        open={txModalOpen}
        editingTransaction={editingTx}
        onSave={handleSaveTransaction}
        onClose={() => {
          setTxModalOpen(false);
          setEditingTx(null);
        }}
      />

      <BudgetModal
        open={budgetModalOpen}
        currentBudget={monthlyBudget}
        onSave={handleSaveBudget}
        onClose={() => setBudgetModalOpen(false)}
      />

      <ConfirmDialog
        open={Boolean(pendingDeleteTx)}
        title="Delete Transaction"
        message="Are you sure you want to delete this transaction? Your dashboard totals and charts will recalculate immediately."
        confirmLabel="Delete Transaction"
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDeleteTx(null)}
        summary={
          pendingDeleteTx && (
            <>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                  {pendingDeleteTx.title}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  {pendingDeleteTx.category} · {formatDate(pendingDeleteTx.date)}
                </div>
              </div>
              <span className={`tx-amount tabular-nums ${pendingDeleteTx.type}`}>
                {formatSignedCurrency(pendingDeleteTx.amount, pendingDeleteTx.type)}
              </span>
            </>
          )
        }
      />

      <ConfirmDialog
        open={confirmClearOpen}
        title="Clear All Transactions"
        message={`This will permanently remove all ${transactions.length} saved transactions from your browser storage. Consider exporting a CSV backup first.`}
        confirmLabel="Clear All Data"
        onConfirm={handleClearAll}
        onCancel={() => setConfirmClearOpen(false)}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
