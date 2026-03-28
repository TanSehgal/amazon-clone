import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();

  return (
    <div className="product-card">
      <Link to={`/products/${product.id}`} className="product-image-wrap">
        <img src={product.image} alt={product.name} className="product-image" />
      </Link>
      <div className="product-content">
        <Link to={`/products/${product.id}`} className="product-title-link">
          {product.name}
        </Link>
        <p className="product-category">{product.category}</p>
        <p className="product-short">{product.short_description}</p>
        <div className="price-row">
          <span className="currency">₹</span>
          <span className="price">{Number(product.price).toLocaleString('en-IN')}</span>
        </div>
        <button className="amazon-btn" onClick={() => addToCart(product.id, 1)}>
          Add to Cart
        </button>
      </div>
    </div>
  );
}
