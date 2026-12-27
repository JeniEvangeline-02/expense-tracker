import { useEffect, useState } from 'react';
import { X, ArrowDownLeft, ArrowUpRight, AlertCircle } from 'lucide-react';
import { CATEGORIES } from '../constants/categories';
import { getTodayISO } from '../utils/format';
import { validateTransactionInput } from '../utils/analytics';

function getInitialValues(transaction) {
  if (transaction) {
    return {
      title: transaction.title || '',
      amount: transaction.amount != null ? String(transaction.amount) : '',
      type: transaction.type === 'income' ? 'income' : 'expense',
      category: transaction.category || 'Food',
      date: transaction.date || getTodayISO(),
      description: transaction.description || '',
    };
  }
  return {
    title: '',
    amount: '',
    type: 'expense',
    category: 'Food',
    date: getTodayISO(),
    description: '',
  };
}

export function TransactionModal({ open, editingTransaction, onSave, onClose }) {
  const [values, setValues] = useState(() => getInitialValues(editingTransaction));
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  const isEditing = Boolean(editingTransaction);

  useEffect(() => {
    if (open) {
      setValues(getInitialValues(editingTransaction));
      setErrors({});
      setSubmitError('');
    }
  }, [open, editingTransaction]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const updateField = (field, nextValue) => {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (submitError) setSubmitError('');
  };

  const handleTypeChange = (nextType) => {
    setValues((prev) => {
      let nextCategory = prev.category;
      if (!isEditing) {
        if (nextType === 'income' && !['Salary', 'Freelancing', 'Other'].includes(prev.category)) {
          nextCategory = 'Salary';
        } else if (nextType === 'expense' && ['Salary', 'Freelancing'].includes(prev.category)) {
          nextCategory = 'Food';
        }
      }
      return { ...prev, type: nextType, category: nextCategory };
    });
    if (errors.type) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.type;
        return next;
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const { isValid, errors: nextErrors, sanitized } = validateTransactionInput(values);
    if (!isValid) {
      setErrors(nextErrors);
      setSubmitError('Please fix the highlighted fields before saving.');
      return;
    }

    const result = onSave(sanitized, editingTransaction?.id);
    if (result && result.ok === false) {
      setSubmitError(result.error || 'Unable to save transaction. Please try again.');
      return;
    }
    onClose();
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel">
        <div className="modal-header">
          <div>
            <h2 id="tx-modal-title" className="modal-title">
              {isEditing ? 'Edit Transaction' : 'Add New Transaction'}
            </h2>
            <p className="modal-subtitle">
              {isEditing
                ? 'Update the details below to recalculate your dashboard totals.'
                : 'Record an income or expense entry. All totals update automatically.'}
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
            {submitError && (
              <div className="form-banner-error" role="alert">
                <AlertCircle size={17} />
                <span>{submitError}</span>
              </div>
            )}

            <div className="form-grid">
              <div className="form-field full">
                <span className="form-label">
                  Transaction Type<span className="req">*</span>
                </span>
                <div className="type-toggle" role="radiogroup" aria-label="Transaction Type">
                  <button
                    type="button"
                    role="radio"
                    aria-checked={values.type === 'income'}
                    className={`type-option${values.type === 'income' ? ' active-income' : ''}`}
                    onClick={() => handleTypeChange('income')}
                  >
                    <ArrowDownLeft size={18} />
                    Income
                  </button>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={values.type === 'expense'}
                    className={`type-option${values.type === 'expense' ? ' active-expense' : ''}`}
                    onClick={() => handleTypeChange('expense')}
                  >
                    <ArrowUpRight size={18} />
                    Expense
                  </button>
                </div>
                {errors.type && (
                  <span className="form-error">
                    <AlertCircle size={13} />
                    {errors.type}
                  </span>
                )}
              </div>

              <div className="form-field full">
                <label htmlFor="tx-title" className="form-label">
                  Title<span className="req">*</span>
                </label>
                <input
                  id="tx-title"
                  type="text"
                  maxLength={80}
                  placeholder={
                    values.type === 'income'
                      ? 'e.g. Monthly Salary, Freelance UI Project'
                      : 'e.g. Grocery Shopping, Electric Bill'
                  }
                  className={`form-input${errors.title ? ' invalid' : ''}`}
                  value={values.title}
                  onChange={(e) => updateField('title', e.target.value)}
                  autoFocus
                />
                {errors.title && (
                  <span className="form-error">
                    <AlertCircle size={13} />
                    {errors.title}
                  </span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="tx-amount" className="form-label">
                  Amount (USD)<span className="req">*</span>
                </label>
                <div className="amount-input-wrap">
                  <span className="amount-prefix">$</span>
                  <input
                    id="tx-amount"
                    type="number"
                    step="0.01"
                    min="0.01"
                    inputMode="decimal"
                    placeholder="0.00"
                    className={`form-input tabular-nums${errors.amount ? ' invalid' : ''}`}
                    value={values.amount}
                    onChange={(e) => updateField('amount', e.target.value)}
                  />
                </div>
                {errors.amount && (
                  <span className="form-error">
                    <AlertCircle size={13} />
                    {errors.amount}
                  </span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="tx-date" className="form-label">
                  Date<span className="req">*</span>
                </label>
                <input
                  id="tx-date"
                  type="date"
                  className={`form-input${errors.date ? ' invalid' : ''}`}
                  value={values.date}
                  onChange={(e) => updateField('date', e.target.value)}
                />
                {errors.date && (
                  <span className="form-error">
                    <AlertCircle size={13} />
                    {errors.date}
                  </span>
                )}
              </div>

              <div className="form-field full">
                <label htmlFor="tx-category" className="form-label">
                  Category<span className="req">*</span>
                </label>
                <select
                  id="tx-category"
                  className={`form-select${errors.category ? ' invalid' : ''}`}
                  value={values.category}
                  onChange={(e) => updateField('category', e.target.value)}
                >
                  {CATEGORIES.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.label}
                    </option>
                  ))}
                </select>
                {errors.category && (
                  <span className="form-error">
                    <AlertCircle size={13} />
                    {errors.category}
                  </span>
                )}
              </div>

              <div className="form-field full">
                <label htmlFor="tx-description" className="form-label">
                  Description <span style={{ color: 'var(--text-subtle)', fontWeight: 400 }}>(Optional)</span>
                </label>
                <textarea
                  id="tx-description"
                  maxLength={300}
                  placeholder="Add notes, payment method, vendor, or context..."
                  className={`form-textarea${errors.description ? ' invalid' : ''}`}
                  value={values.description}
                  onChange={(e) => updateField('description', e.target.value)}
                />
                <div className="form-hint">
                  <span>
                    {errors.description ? (
                      <span className="form-error">
                        <AlertCircle size={13} />
                        {errors.description}
                      </span>
                    ) : (
                      'Helpful for searching and reviewing later'
                    )}
                  </span>
                  <span className="tabular-nums">{values.description.length}/300</span>
                </div>
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {isEditing ? 'Save Changes' : 'Add Transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
