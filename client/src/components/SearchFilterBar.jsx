export default function SearchFilterBar({ category, setCategory, categories }) {
  return (
    <div className="search-filter-wrap">
      <div className="search-helper-text">Filter products by category</div>
      <select className="page-select" value={category} onChange={(e) => setCategory(e.target.value)}>
        <option value="">All Categories</option>
        {categories.map((cat) => (
          <option key={cat.id} value={cat.slug}>
            {cat.name}
          </option>
        ))}
      </select>
    </div>
  );
}
