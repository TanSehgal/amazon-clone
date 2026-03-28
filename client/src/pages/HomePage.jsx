import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiFetch } from '../api/api';
import ProductCard from '../components/ProductCard';
import SearchFilterBar from '../components/SearchFilterBar';

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/categories').then(setCategories);
  }, []);

  useEffect(() => {
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await apiFetch(`/products?search=${encodeURIComponent(search)}&category=${encodeURIComponent(category)}`);
        setProducts(data);
      } finally {
        setLoading(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [search, category]);

  const setCategory = (nextCategory) => {
    const params = new URLSearchParams(searchParams);
    if (nextCategory) {
      params.set('category', nextCategory);
    } else {
      params.delete('category');
    }
    setSearchParams(params);
  };

  return (
    <div>
      <section className="hero-banner">
        <div>
          <h1>Amazon-style shopping experience</h1>
          <p>Browse products, explore details, add items to cart, and place your order.</p>
          {search && <p className="active-search-copy">Showing results for “{search}”</p>}
          {!loading && !!search && products.length > 0 && <p className="active-search-copy">{products.length} matching product{products.length > 1 ? 's' : ''} found</p>}
        </div>
      </section>

      <SearchFilterBar
        category={category}
        setCategory={setCategory}
        categories={categories}
      />

      {loading ? (
        <p className="status-text">Loading products...</p>
      ) : products.length === 0 ? (
        <div className="empty-box">
          <p>No products matched your search.</p>
        </div>
      ) : (
        <section className="product-grid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </section>
      )}
    </div>
  );
}
