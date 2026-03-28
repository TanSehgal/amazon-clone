import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiFetch } from '../api/api';

export default function OrderConfirmationPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    apiFetch(`/orders/${id}`).then(setOrder);
  }, [id]);

  if (!order) return <p className="status-text">Loading order confirmation...</p>;

  return (
    <div className="confirmation-card">
      <h2>✅ Order placed successfully</h2>
      <p>Your order has been confirmed.</p>
      <p><strong>Order ID:</strong> #{order.id}</p>
      <p><strong>Delivery to:</strong> {order.full_name}, {order.address_line1}, {order.city}, {order.postal_code}</p>
      <div className="confirmation-items">
        {order.items.map((item) => (
          <div key={item.id} className="summary-product-row">
            <span>{item.name} x {item.quantity}</span>
            <strong>₹{Number(item.total_price).toLocaleString('en-IN')}</strong>
          </div>
        ))}
      </div>
      <p className="order-total">Total Paid: ₹{Number(order.total_amount).toLocaleString('en-IN')}</p>
      <Link to="/" className="amazon-btn">Back to Home</Link>
    </div>
  );
}
