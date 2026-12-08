import { useMemo, useState } from "react";
import {
  Wallet,
  Plus,
  X,
  Trash2,
  ReceiptText,
  CalendarDays,
  Tag,
  IndianRupee,
  Search,
  ArrowDownUp,
  TrendingUp,
} from "lucide-react";
import useLocalStorage from "./useLocalStorage";

const DEFAULT_CATEGORIES = [
  "Food",
  "Travel",
  "Shopping",
  "Bills",
  "Entertainment",
  "Health",
  "Other",
];

const CATEGORY_STYLES = {
  Food: "tag-orange",
  Travel: "tag-blue",
  Shopping: "tag-purple",
  Bills: "tag-red",
  Entertainment: "tag-pink",
  Health: "tag-green",
  Other: "tag-gray",
};

const todayLocal = () => {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
};

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

const formatDate = (date) => {
  if (!date) return "—";
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

function App() {
  const [expenses, setExpenses] = useLocalStorage("expenses", []);
  const [categories] = useLocalStorage("categories", DEFAULT_CATEGORIES);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [sortOrder, setSortOrder] = useState("newest");
  const [form, setForm] = useState({
    amount: "",
    category: "",
    date: todayLocal(),
    note: "",
  });
  const [error, setError] = useState("");

  const sortedExpenses = useMemo(() => {
    const filtered = expenses.filter((expense) => {
      const matchesSearch =
        `${expense.note || ""} ${expense.category || ""}`
          .toLowerCase()
          .includes(searchTerm.toLowerCase());
      const matchesCategory =
        categoryFilter === "All" || expense.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });

    return filtered.sort((a, b) => {
      const comparison = new Date(`${a.date}T00:00:00`) -
        new Date(`${b.date}T00:00:00`);
      return sortOrder === "newest" ? -comparison : comparison;
    });
  }, [expenses, searchTerm, categoryFilter, sortOrder]);

  const total = expenses.reduce(
    (sum, expense) => sum + (Number(expense.amount) || 0),
    0
  );

  const openModal = () => {
    setForm({
      amount: "",
      category: "",
      date: todayLocal(),
      note: "",
    });
    setError("");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setError("");
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setError("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const amount = Number(form.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Please enter an amount greater than zero.");
      return;
    }
    if (!form.category) {
      setError("Please choose a category.");
      return;
    }
    if (!form.date) {
      setError("Please choose a date.");
      return;
    }

    const newExpense = {
      id: globalThis.crypto?.randomUUID?.() ??
        `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      amount,
      category: form.category,
      date: form.date,
      note: form.note.trim(),
    };

    setExpenses((current) => [...current, newExpense]);
    closeModal();
  };

  const deleteExpense = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this expense?"
    );
    if (confirmed) {
      setExpenses((current) => current.filter((expense) => expense.id !== id));
    }
  };

  return (
    <div className="app-shell">
      <header className="navbar">
        <a className="brand" href="/" aria-label="Expense Tracker home">
          <span className="brand-icon"><Wallet size={21} /></span>
          <span>Expense<span className="brand-accent">Track</span></span>
        </a>
        <button className="primary-button nav-add" onClick={openModal}>
          <Plus size={18} /> Add Expense
        </button>
      </header>

      <main className="main-content">
        <section className="page-heading">
          <div>
            <p className="eyebrow">PERSONAL FINANCE</p>
            <h1>My expenses</h1>
            <p className="subtitle">A clear picture of where your money goes.</p>
          </div>
          <div className="heading-date"><CalendarDays size={16} /> {formatDate(todayLocal())}</div>
        </section>

        <section className="summary-grid" aria-label="Expense summary">
          <article className="summary-card total-card">
            <div className="summary-icon"><IndianRupee size={20} /></div>
            <p className="summary-label">Total expenses</p>
            <h2>{formatCurrency(total)}</h2>
            <span className="summary-foot"><TrendingUp size={14} /> Across all records</span>
          </article>
          <article className="summary-card count-card">
            <div className="summary-icon"><ReceiptText size={20} /></div>
            <p className="summary-label">Transactions</p>
            <h2>{expenses.length}</h2>
            <span className="summary-foot">Expense entries recorded</span>
          </article>
        </section>

        <section className="list-panel">
          <div className="list-top">
            <div>
              <h2>Recent transactions</h2>
              <p>Review and manage your expenses.</p>
            </div>
            {expenses.length > 0 && (
              <button className="primary-button desktop-add" onClick={openModal}>
                <Plus size={17} /> Add expense
              </button>
            )}
          </div>

          {expenses.length === 0 ? (
            <div className="empty-state">
              <div className="empty-illustration"><ReceiptText size={32} /></div>
              <h3>No expenses yet</h3>
              <p>Your expense list is looking a little quiet. Add your first expense to start tracking your spending.</p>
              <button className="primary-button" onClick={openModal}>
                <Plus size={18} /> Add your first expense
              </button>
            </div>
          ) : (
            <>
              <div className="toolbar">
                <label className="search-box">
                  <Search size={17} />
                  <input
                    type="search"
                    placeholder="Search notes or categories"
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                  />
                </label>
                <select
                  aria-label="Filter by category"
                  value={categoryFilter}
                  onChange={(event) => setCategoryFilter(event.target.value)}
                >
                  <option value="All">All categories</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
                <button
                  className="secondary-button sort-button"
                  onClick={() => setSortOrder((order) => order === "newest" ? "oldest" : "newest")}
                >
                  <ArrowDownUp size={16} /> {sortOrder === "newest" ? "Newest first" : "Oldest first"}
                </button>
              </div>

              <div className="table-wrap">
                <table className="expense-table">
                  <thead>
                    <tr>
                      <th>Expense</th>
                      <th>Category</th>
                      <th>Date</th>
                      <th>Note</th>
                      <th><span className="sr-only">Actions</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedExpenses.map((expense) => (
                      <tr key={expense.id}>
                        <td className="amount-cell">{formatCurrency(expense.amount)}</td>
                        <td>
                          <span className={`category-tag ${CATEGORY_STYLES[expense.category] || "tag-gray"}`}>
                            <Tag size={12} /> {expense.category}
                          </span>
                        </td>
                        <td className="date-cell">{formatDate(expense.date)}</td>
                        <td className="note-cell">{expense.note || "—"}</td>
                        <td className="action-cell">
                          <button
                            className="icon-button delete-button"
                            onClick={() => deleteExpense(expense.id)}
                            aria-label={`Delete ${expense.category} expense`}
                            title="Delete expense"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {sortedExpenses.length === 0 && (
                      <tr>
                        <td className="no-results" colSpan="5">No expenses match your filters.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className="table-footer">
                Showing {sortedExpenses.length} of {expenses.length} expenses
              </div>
            </>
          )}
        </section>
        <p className="privacy-note">Your data is saved in this browser using local storage.</p>
      </main>

      {isModalOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) closeModal();
        }}>
          <section
            className="expense-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
          >
            <div className="modal-header">
              <div>
                <p className="eyebrow">NEW TRANSACTION</p>
                <h2 id="modal-title">Add an expense</h2>
                <p className="modal-subtitle">Enter the details of your purchase.</p>
              </div>
              <button className="icon-button close-button" onClick={closeModal} aria-label="Close dialog">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate>
              <div className="form-field">
                <label htmlFor="amount">Amount <span>*</span></label>
                <div className="amount-input-wrap">
                  <span>₹</span>
                  <input
                    id="amount"
                    name="amount"
                    type="number"
                    min="0.01"
                    step="0.01"
                    placeholder="0.00"
                    value={form.amount}
                    onChange={handleChange}
                    autoFocus
                    required
                  />
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="category">Category <span>*</span></label>
                <select id="category" name="category" value={form.category} onChange={handleChange} required>
                  <option value="">Choose a category</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="date">Date <span>*</span></label>
                <input id="date" name="date" type="date" value={form.date} onChange={handleChange} required />
              </div>

              <div className="form-field">
                <label htmlFor="note">Note <small>Optional</small></label>
                <textarea
                  id="note"
                  name="note"
                  rows="3"
                  maxLength="180"
                  placeholder="What was this expense for?"
                  value={form.note}
                  onChange={handleChange}
                />
              </div>

              {error && <p className="form-error" role="alert">{error}</p>}

              <div className="modal-actions">
                <button type="button" className="secondary-button" onClick={closeModal}>Cancel</button>
                <button type="submit" className="primary-button"><Plus size={17} /> Save expense</button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

export default App;
