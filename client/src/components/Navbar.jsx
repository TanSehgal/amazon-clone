import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { cart } = useCart();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialValue = useMemo(() => (location.pathname === '/' ? searchParams.get('search') || '' : ''), [location.pathname, searchParams]);
  const [searchText, setSearchText] = useState(initialValue);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    setSearchText(initialValue);
  }, [initialValue]);

  useEffect(() => {
    if (location.pathname !== '/') return;

    window.clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = window.setTimeout(() => {
      const params = new URLSearchParams(searchParams);
      const trimmedSearch = searchText.trim();

      if (trimmedSearch) {
        params.set('search', trimmedSearch);
      } else {
        params.delete('search');
      }

      const nextUrl = `/?${params.toString()}`.replace(/\?$/, '');
      const currentUrl = `${location.pathname}${location.search}`;
      if (nextUrl !== currentUrl) {
        navigate(nextUrl, { replace: true });
      }
    }, 250);

    return () => window.clearTimeout(typingTimeoutRef.current);
  }, [searchText, location.pathname, location.search, navigate, searchParams]);

  const submitSearch = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();
    const trimmedSearch = searchText.trim();
    const currentCategory = searchParams.get('category') || '';

    if (trimmedSearch) params.set('search', trimmedSearch);
    if (currentCategory) params.set('category', currentCategory);

    navigate(`/?${params.toString()}`.replace(/\?$/, ''));
  };

  return (
    <header>
      <div className="topbar">
        <div className="nav-left">
          <Link to="/" className="logo-link">
            <span className="logo-main">amazon</span>
            <span className="logo-in">.in</span>
          </Link>
          <div className="deliver-box">
            <span className="deliver-small">Delivering to</span>
            <strong>India</strong>
          </div>
        </div>

        <form className="search-bar-nav" onSubmit={submitSearch}>
          <input
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search Amazon clone products"
          />
          <button type="submit" aria-label="Search products">🔍</button>
        </form>

        <div className="nav-right">
          <div className="nav-item">
            <span className="nav-small">Hello, User</span>
            <strong>Account & Lists</strong>
          </div>
          <div className="nav-item">
            <span className="nav-small">Returns</span>
            <strong>& Orders</strong>
          </div>
          <Link to="/cart" className="cart-link">
            🛒 Cart <span className="cart-count">{cart.summary?.itemCount || 0}</span>
          </Link>
        </div>
      </div>
      <div className="subnav">
        <span>All</span>
        <span>Today's Deals</span>
        <span>Customer Service</span>
        <span>Registry</span>
        <span>Gift Cards</span>
        <span>Sell</span>
      </div>
    </header>
  );
}
