import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { apiFetch } from '../api/api';
import ImageCarousel from '../components/ImageCarousel';
import { useCart } from '../context/CartContext';

export default function ProductDetailPage() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setLoading(true);
    apiFetch(`/products/${id}`)
      .then(setProduct)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="status-text">Loading product...</p>;
  if (!product) return <p className="status-text">Product not found.</p>;

  const canPurchase = product.stock > 0;

  const handleAddToCart = async () => {
    if (!canPurchase || busy) return;
    setBusy(true);
    try {
      await addToCart(product.id, 1);
    } finally {
      setBusy(false);
    }
  };

  const buyNow = async () => {
    if (!canPurchase || busy) return;
    setBusy(true);
    try {
      await addToCart(product.id, 1);
      navigate('/checkout');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="detail-layout">
      <ImageCarousel images={product.images} alt={product.name} />

      <section className="detail-info">
        <h2>{product.name}</h2>
        <p className="detail-category">Category: {product.category}</p>
        <div className="price-row detail-price-row">
          <span className="currency">₹</span>
          <span className="price">{Number(product.price).toLocaleString('en-IN')}</span>
        </div>
        <p className={`stock-badge ${canPurchase ? 'in-stock' : 'out-stock'}`}>
          {canPurchase ? `In stock (${product.stock} left)` : 'Out of stock'}
        </p>

        <div className="detail-block">
          <h3>About this item</h3>
          <p>{product.description}</p>
        </div>

        <div className="detail-block">
          <h3>Specifications</h3>
          <ul>
            {product.specifications.map((spec, index) => (
              <li key={index}>{spec}</li>
            ))}
          </ul>
        </div>
      </section>

      <aside className="buy-box">
        <div className="price-row">
          <span className="currency">₹</span>
          <span className="price">{Number(product.price).toLocaleString('en-IN')}</span>
        </div>
        <p className="buy-box-line">FREE delivery by tomorrow</p>
        <p className={`stock-badge ${canPurchase ? 'in-stock' : 'out-stock'}`}>
          {canPurchase ? 'In Stock' : 'Currently unavailable'}
        </p>
        <button className="amazon-btn" onClick={handleAddToCart} disabled={!canPurchase || busy}>
          {busy ? 'Updating...' : 'Add to Cart'}
        </button>
        <button className="amazon-btn buy-now-btn" onClick={buyNow} disabled={!canPurchase || busy}>
          Buy Now
        </button>
      </aside>
    </div>
  );
}
