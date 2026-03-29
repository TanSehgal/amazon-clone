import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { pool, query } from './db.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const DEFAULT_USER_ID = 1;

const allowedOrigins = [
  'http://localhost:5173',
  process.env.CLIENT_URL
].filter(Boolean);

const corsOptions = {
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true
};

app.use(cors(corsOptions));
app.options(/.*/, cors(corsOptions));

app.use(express.json());

async function getOrCreateCart(userId) {
  const carts = await query(
    'SELECT id FROM carts WHERE user_id = ? AND status = "active" LIMIT 1',
    [userId]
  );

  if (carts.length) return carts[0].id;

  const [result] = await pool.execute(
    'INSERT INTO carts (user_id, status) VALUES (?, "active")',
    [userId]
  );
  return result.insertId;
}

async function getCartDetails(userId) {
  const cartId = await getOrCreateCart(userId);

  const items = await query(
    `SELECT
      ci.id,
      ci.quantity,
      p.id AS product_id,
      p.name,
      p.price,
      p.stock,
      (
        SELECT image_url
        FROM product_images pi
        WHERE pi.product_id = p.id
        ORDER BY pi.sort_order ASC
        LIMIT 1
      ) AS image,
      (ci.quantity * p.price) AS line_total
    FROM cart_items ci
    JOIN products p ON p.id = ci.product_id
    WHERE ci.cart_id = ?`,
    [cartId]
  );

  const subtotal = items.reduce((sum, item) => sum + Number(item.line_total), 0);
  const shipping = subtotal > 0 ? 49 : 0;
  const total = subtotal + shipping;

  return {
    cartId,
    items,
    summary: {
      subtotal: Number(subtotal.toFixed(2)),
      shipping: Number(shipping.toFixed(2)),
      total: Number(total.toFixed(2)),
      itemCount: items.reduce((sum, item) => sum + item.quantity, 0)
    }
  };
}

app.get('/api/health', async (_req, res) => {
  try {
    await query('SELECT 1');
    res.json({ ok: true, message: 'Server and database are connected.' });
  } catch (error) {
    res.status(500).json({ ok: false, message: error.message });
  }
});

app.get('/api/categories', async (_req, res) => {
  try {
    const categories = await query(
      'SELECT id, name, slug FROM categories ORDER BY name'
    );
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.get('/api/products', async (req, res) => {
  try {
    const rawSearch = String(req.query.search || '');
    const search = rawSearch.trim();
    const normalizedSearch = search.toLowerCase().replace(/[\s-]+/g, '');
    const { category = '' } = req.query;

    const products = await query(
      `SELECT
        p.id,
        p.name,
        p.price,
        p.short_description,
        p.stock,
        c.name AS category,
        c.slug AS category_slug,
        (
          SELECT image_url
          FROM product_images pi
          WHERE pi.product_id = p.id
          ORDER BY pi.sort_order ASC
          LIMIT 1
        ) AS image
      FROM products p
      JOIN categories c ON c.id = p.category_id
      WHERE (
        ? = ''
        OR REPLACE(REPLACE(LOWER(p.name), ' ', ''), '-', '') LIKE CONCAT('%', ?, '%')
        OR REPLACE(REPLACE(LOWER(p.short_description), ' ', ''), '-', '') LIKE CONCAT('%', ?, '%')
        OR REPLACE(REPLACE(LOWER(p.description), ' ', ''), '-', '') LIKE CONCAT('%', ?, '%')
        OR REPLACE(REPLACE(LOWER(c.name), ' ', ''), '-', '') LIKE CONCAT('%', ?, '%')
        OR REPLACE(REPLACE(LOWER(c.slug), ' ', ''), '-', '') LIKE CONCAT('%', ?, '%')
      )
      AND (? = '' OR c.slug = ?)
      ORDER BY p.id DESC`,
      [
        normalizedSearch,
        normalizedSearch,
        normalizedSearch,
        normalizedSearch,
        normalizedSearch,
        normalizedSearch,
        category,
        category
      ]
    );

    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.get('/api/products/:id', async (req, res) => {
  try {
    const productId = Number(req.params.id);

    if (!Number.isInteger(productId) || productId < 1) {
      return res.status(400).json({ message: 'Invalid product id' });
    }

    const products = await query(
      `SELECT
        p.id,
        p.name,
        p.price,
        p.stock,
        p.description,
        p.specifications,
        c.name AS category,
        c.slug AS category_slug
      FROM products p
      JOIN categories c ON c.id = p.category_id
      WHERE p.id = ?
      LIMIT 1`,
      [productId]
    );

    if (!products.length) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const images = await query(
      `SELECT id, image_url, sort_order
       FROM product_images
       WHERE product_id = ?
       ORDER BY sort_order ASC, id ASC`,
      [productId]
    );

    let specifications = products[0].specifications || [];
    if (typeof specifications === 'string') {
      try {
        specifications = JSON.parse(specifications || '[]');
      } catch {
        specifications = [];
      }
    }

    const product = {
      ...products[0],
      images,
      specifications: Array.isArray(specifications) ? specifications : []
    };

    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.get('/api/cart', async (_req, res) => {
  try {
    const cart = await getCartDetails(DEFAULT_USER_ID);
    res.json(cart);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.post('/api/cart/add', async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;

    if (!productId) {
      return res.status(400).json({ message: 'productId is required' });
    }

    const cartId = await getOrCreateCart(DEFAULT_USER_ID);

    const existing = await query(
      'SELECT id, quantity FROM cart_items WHERE cart_id = ? AND product_id = ?',
      [cartId, productId]
    );

    if (existing.length) {
      await pool.execute(
        'UPDATE cart_items SET quantity = quantity + ? WHERE id = ?',
        [quantity, existing[0].id]
      );
    } else {
      await pool.execute(
        'INSERT INTO cart_items (cart_id, product_id, quantity) VALUES (?, ?, ?)',
        [cartId, productId, quantity]
      );
    }

    const cart = await getCartDetails(DEFAULT_USER_ID);
    res.status(201).json(cart);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.put('/api/cart/items/:itemId', async (req, res) => {
  try {
    const { quantity } = req.body;

    if (!quantity || quantity < 1) {
      return res.status(400).json({ message: 'Quantity must be at least 1' });
    }

    await pool.execute(
      'UPDATE cart_items SET quantity = ? WHERE id = ?',
      [quantity, req.params.itemId]
    );

    const cart = await getCartDetails(DEFAULT_USER_ID);
    res.json(cart);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.delete('/api/cart/items/:itemId', async (req, res) => {
  try {
    await pool.execute(
      'DELETE FROM cart_items WHERE id = ?',
      [req.params.itemId]
    );

    const cart = await getCartDetails(DEFAULT_USER_ID);
    res.json(cart);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.post('/api/orders', async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const { shippingAddress } = req.body;

    if (
      !shippingAddress?.fullName ||
      !shippingAddress?.addressLine1 ||
      !shippingAddress?.city ||
      !shippingAddress?.postalCode
    ) {
      return res.status(400).json({ message: 'Incomplete shipping address' });
    }

    const cart = await getCartDetails(DEFAULT_USER_ID);

    if (!cart.items.length) {
      return res.status(400).json({ message: 'Your cart is empty' });
    }

    await connection.beginTransaction();

    const [orderResult] = await connection.execute(
      `INSERT INTO orders (
        user_id, subtotal, shipping_fee, total_amount,
        full_name, phone, address_line1, address_line2,
        city, state, postal_code, country, order_status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'placed')`,
      [
        DEFAULT_USER_ID,
        cart.summary.subtotal,
        cart.summary.shipping,
        cart.summary.total,
        shippingAddress.fullName,
        shippingAddress.phone || '',
        shippingAddress.addressLine1,
        shippingAddress.addressLine2 || '',
        shippingAddress.city,
        shippingAddress.state || '',
        shippingAddress.postalCode,
        shippingAddress.country || 'India'
      ]
    );

    const orderId = orderResult.insertId;

    for (const item of cart.items) {
      await connection.execute(
        `INSERT INTO order_items (
          order_id, product_id, quantity, unit_price, total_price
        ) VALUES (?, ?, ?, ?, ?)`,
        [orderId, item.product_id, item.quantity, item.price, item.line_total]
      );

      await connection.execute(
        'UPDATE products SET stock = GREATEST(stock - ?, 0) WHERE id = ?',
        [item.quantity, item.product_id]
      );
    }

    await connection.execute(
      'UPDATE carts SET status = "converted" WHERE id = ?',
      [cart.cartId]
    );

    await connection.commit();

    res.status(201).json({
      orderId,
      message: 'Order placed successfully'
    });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ message: error.message });
  } finally {
    connection.release();
  }
});

app.get('/api/orders/:id', async (req, res) => {
  try {
    const orders = await query(
      'SELECT * FROM orders WHERE id = ?',
      [req.params.id]
    );

    if (!orders.length) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const items = await query(
      `SELECT
        oi.*,
        p.name,
        (
          SELECT image_url
          FROM product_images pi
          WHERE pi.product_id = p.id
          ORDER BY pi.sort_order ASC
          LIMIT 1
        ) AS image
       FROM order_items oi
       JOIN products p ON p.id = oi.product_id
       WHERE oi.order_id = ?`,
      [req.params.id]
    );

    res.json({ ...orders[0], items });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});