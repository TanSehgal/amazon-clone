import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../api/api';
import { useCart } from '../context/CartContext';

const initialForm = {
  fullName: '',
  phone: '',
  addressLine1: '',
  addressLine2: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India'
};

export default function CheckoutPage() {
  const [form, setForm] = useState(initialForm);
  const [placing, setPlacing] = useState(false);
  const { cart, fetchCart } = useCart();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const placeOrder = async (e) => {
    e.preventDefault();
    setPlacing(true);
    try {
      const response = await apiFetch('/orders', {
        method: 'POST',
        body: JSON.stringify({ shippingAddress: form })
      });
      await fetchCart();
      navigate(`/order/${response.orderId}`);
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="checkout-layout">
      <form className="checkout-form" onSubmit={placeOrder}>
        <h2>Checkout</h2>
        <div className="form-grid">
          <input name="fullName" placeholder="Full Name" value={form.fullName} onChange={handleChange} required />
          <input name="phone" placeholder="Phone Number" value={form.phone} onChange={handleChange} />
          <input name="addressLine1" placeholder="Address Line 1" value={form.addressLine1} onChange={handleChange} required />
          <input name="addressLine2" placeholder="Address Line 2" value={form.addressLine2} onChange={handleChange} />
          <input name="city" placeholder="City" value={form.city} onChange={handleChange} required />
          <input name="state" placeholder="State" value={form.state} onChange={handleChange} />
          <input name="postalCode" placeholder="Postal Code" value={form.postalCode} onChange={handleChange} required />
          <input name="country" placeholder="Country" value={form.country} onChange={handleChange} required />
        </div>
        <button className="amazon-btn" disabled={placing || cart.items.length === 0}>
          {placing ? 'Placing Order...' : 'Place Order'}
        </button>
      </form>

      <aside className="checkout-summary">
        <h3>Review your order</h3>
        {cart.items.map((item) => (
          <div key={item.id} className="summary-product-row">
            <span>{item.name} x {item.quantity}</span>
            <strong>₹{Number(item.line_total).toLocaleString('en-IN')}</strong>
          </div>
        ))}
        <hr />
        <div className="summary-line"><span>Subtotal</span><strong>₹{Number(cart.summary.subtotal).toLocaleString('en-IN')}</strong></div>
        <div className="summary-line"><span>Shipping</span><strong>₹{Number(cart.summary.shipping).toLocaleString('en-IN')}</strong></div>
        <div className="summary-line total-line"><span>Total</span><strong>₹{Number(cart.summary.total).toLocaleString('en-IN')}</strong></div>
      </aside>
    </div>
  );
}
