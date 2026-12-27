import { useEffect, useState } from 'react';
import { X, AlertCircle } from 'lucide-react';
import { formatCurrency } from '../utils/format';

export function BudgetModal({ open, currentBudget, onSave, onClose }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setValue(currentBudget > 0 ? String(currentBudget) : '');
      setError('');
    }
  }, [open, currentBudget]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) {
      onSave(0);
      return;
    }
    const num = Number(trimmed);
    if (!Number.isFinite(num) || num < 0) {
      setError('Enter a valid non-negative budget amount.');
      return;
    }
    if (num > 999999999) {
      setError('Budget amount is too large.');
      return;
    }
    onSave(Math.round(num * 100) / 100);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="budget-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel narrow">
        <div className="modal-header">
          <div>
            <h2 id="budget-modal-title" className="modal-title">
              Monthly Spending Budget
            </h2>
            <p className="modal-subtitle">
              Track your monthly spending against a personal target.
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-body">
            <div className="form-field">
              <label htmlFor="budget-input" className="form-label">
                Monthly Budget Limit (USD)
              </label>
              <div className="amount-input-wrap">
                <span className="amount-prefix">$</span>
                <input
                  id="budget-input"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="e.g. 2500.00"
                  className={`form-input tabular-nums${error ? ' invalid' : ''}`}
                  value={value}
                  onChange={(e) => {
                    setValue(e.target.value);
                    if (error) setError('');
                  }}
                  autoFocus
                />
              </div>
              {error ? (
                <span className="form-error">
                  <AlertCircle size={13} />
                  {error}
                </span>
              ) : (
                <span className="form-hint">
                  <span>
                    {currentBudget > 0
                      ? `Current budget: ${formatCurrency(currentBudget)}`
                      : 'Leave empty to disable the budget target.'}
                  </span>
                </span>
              )}
            </div>
          </div>

          <div className="modal-footer">
            {currentBudget > 0 && (
              <button
                type="button"
                className="btn btn-danger-ghost"
                style={{ marginRight: 'auto' }}
                onClick={() => onSave(0)}
              >
                Remove Target
              </button>
            )}
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save Budget
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
