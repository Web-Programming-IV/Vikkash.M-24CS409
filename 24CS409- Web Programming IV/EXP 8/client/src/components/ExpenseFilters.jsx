export default function ExpenseFilters({ categories, filters, onChange }) {
  function update(name, value) {
    onChange((current) => ({ ...current, [name]: value }))
  }

  return (
    <div className="filters" aria-label="Filter expenses">
      <label className="search-field">
        <span aria-hidden="true">⌕</span>
        <input
          type="search"
          value={filters.search}
          onChange={(event) => update('search', event.target.value)}
          placeholder="Search description or category"
          aria-label="Search expenses by description or category"
        />
      </label>
      <label className="filter-field">
        <span className="visually-hidden">Category</span>
        <select value={filters.category} onChange={(event) => update('category', event.target.value)} aria-label="Filter by category">
          <option value="">All categories</option>
          {categories.map((category) => <option key={category}>{category}</option>)}
        </select>
      </label>
      <label className="filter-field">
        <span className="visually-hidden">Payment status</span>
        <select value={filters.status} onChange={(event) => update('status', event.target.value)} aria-label="Filter by payment status">
          <option value="">All statuses</option>
          <option>Paid</option>
          <option>Partial</option>
          <option>Unpaid</option>
        </select>
      </label>
      <label className="filter-field">
        <span className="visually-hidden">Sort expenses</span>
        <select value={filters.sort} onChange={(event) => update('sort', event.target.value)} aria-label="Sort expenses">
          <option value="date-desc">Newest first</option>
          <option value="date-asc">Oldest first</option>
          <option value="amount-desc">Amount: high to low</option>
          <option value="amount-asc">Amount: low to high</option>
        </select>
      </label>
    </div>
  )
}

