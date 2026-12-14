import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../redux/authSlice';
import { fetchCart } from '../redux/cartSlice';

export default function Navbar() {
  const user = useSelector((s) => s.auth.user);
  const cartCount = useSelector((s) => s.cart.items.reduce((n, i) => n + i.quantity, 0));
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) dispatch(fetchCart());
  }, [user, dispatch]);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <header className="bg-white shadow-sm">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="text-xl font-bold text-indigo-600">ShopEase</Link>
        <div className="flex items-center gap-4 text-sm">
          <Link to="/" className="hover:text-indigo-600">Products</Link>
          {user ? (
            <>
              <Link to="/cart" className="hover:text-indigo-600">
                Cart{cartCount > 0 && (
                  <span className="ml-1 rounded-full bg-indigo-600 px-2 py-0.5 text-xs text-white">{cartCount}</span>
                )}
              </Link>
             <Link to="/orders" className="hover:text-indigo-600">My Orders</Link>
{user.role === 'ADMIN' && (
  <Link to="/admin" className="font-medium text-indigo-600 hover:underline">Admin</Link>
)}
<span className="hidden text-gray-600 sm:inline">Hi, {user.name}</span>
              
              <span className="hidden text-gray-600 sm:inline">Hi, {user.name}</span>
              <button onClick={handleLogout}
                className="rounded bg-gray-900 px-3 py-1.5 text-white hover:bg-gray-700">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="hover:text-indigo-600">Login</Link>
              <Link to="/register"
                className="rounded bg-indigo-600 px-3 py-1.5 text-white hover:bg-indigo-700">
                Register
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}