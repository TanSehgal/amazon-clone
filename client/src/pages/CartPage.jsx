import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function CartPage() {
  const { cart, loading, updateQuantity, removeItem } = useCart();

  if (loading) return <p className="status-text">Loading cart...</p>;

  return (
    <div className="cart-layout">
      <section className="cart-items-panel">
        <h2>Shopping Cart</h2>
        {cart.items.length === 0 ? (
          <div className="empty-box">
            <p>Your Amazon clone cart is empty.</p>
            <Link to="/" className="text-link">Continue shopping</Link>
          </div>
        ) : (
          cart.items.map((item) => (
            <article className="cart-item" key={item.id}>
              <img src={item.image} alt={item.name} className="cart-item-image" />
              <div className="cart-item-info">
                <h3>{item.name}</h3>
                <p className="stock-badge in-stock">In stock</p>
                <div className="cart-actions-row">
                  <label>
                    Qty
                    <select value={item.quantity} onChange={(e) => updateQuantity(item.id, Number(e.target.value))}>
                      {[1, 2, 3, 4, 5].map((qty) => (
                        <option key={qty} value={qty}>{qty}</option>
                      ))}
                    </select>
                  </label>
                  <button className="text-link button-link" onClick={() => removeItem(item.id)}>
                    Delete
                  </button>
                </div>
              </div>
              <div className="cart-item-price">₹{Number(item.line_total).toLocaleString('en-IN')}</div>
            </article>
          ))
        )}
      </section>

      <aside className="cart-summary-panel">
        <h3>Order Summary</h3>
        <div className="summary-line"><span>Subtotal</span><strong>₹{Number(cart.summary.subtotal).toLocaleString('en-IN')}</strong></div>
        <div className="summary-line"><span>Shipping</span><strong>₹{Number(cart.summary.shipping).toLocaleString('en-IN')}</strong></div>
        <div className="summary-line total-line"><span>Total</span><strong>₹{Number(cart.summary.total).toLocaleString('en-IN')}</strong></div>
        <Link to="/checkout" className={`amazon-btn checkout-link ${cart.items.length === 0 ? 'disabled-link' : ''}`}>
          Proceed to Buy
        </Link>
      </aside>
    </div>
  );
}
