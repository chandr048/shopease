import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import api from '../api/axios';
import { fetchCart, updateItem, removeItem } from '../redux/cartSlice';
import { payForOrder } from '../utils/payment';
import { formatINR } from '../utils/format';

export default function Cart() {
  const { items, total, loading } = useSelector((s) => s.cart);
  const user = useSelector((s) => s.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    dispatch(fetchCart());
  }, [dispatch]);

  const changeQty = async (item, qty) => {
    if (qty < 1) return;
    const result = await dispatch(updateItem({ itemId: item.itemId, quantity: qty }));
    setError(updateItem.rejected.match(result) ? result.payload : '');
  };

  const remove = async (item) => {
    const result = await dispatch(removeItem(item.itemId));
    setError(removeItem.rejected.match(result) ? result.payload : '');
  };

  const handleCheckout = async () => {
    setError('');
    setProcessing(true);

    let order;
    try {
      const { data } = await api.post('/orders');
      order = data;
    } catch (e) {
      setError(e.response?.data?.message || 'Could not place order');
      setProcessing(false);
      return;
    }

    dispatch(fetchCart()); // the backend emptied the cart when the order was created

    try {
      await payForOrder(order.id, user);
      navigate('/orders', { state: { notice: `Payment successful for order #${order.id}` } });
    } catch (e) {
      navigate('/orders', {
        state: { notice: `Order #${order.id} is waiting for payment. ${e.message}. You can pay or cancel it below.` },
      });
    }
  };

  if (!loading && items.length === 0) {
    return (
      <div className="py-20 text-center">
        <p className="text-lg text-gray-600">Your cart is empty.</p>
        <Link to="/" className="mt-4 inline-block rounded bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700">
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-4 text-2xl font-bold">Your cart</h1>
      {error && <p className="mb-3 rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <div className="divide-y rounded-lg bg-white shadow-sm">
        {items.map((item) => (
          <div key={item.itemId} className="flex flex-wrap items-center gap-4 p-4">
            <div className="min-w-40 flex-1">
              <p className="font-medium">{item.productName}</p>
              <p className="text-sm text-gray-500">{formatINR(item.price)} each</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => changeQty(item, item.quantity - 1)}
                disabled={loading || item.quantity <= 1}
                className="h-8 w-8 rounded border disabled:opacity-40">
                −
              </button>
              <span className="w-8 text-center">{item.quantity}</span>
              <button
                onClick={() => changeQty(item, item.quantity + 1)}
                disabled={loading}
                className="h-8 w-8 rounded border disabled:opacity-40">
                +
              </button>
            </div>
            <p className="w-28 text-right font-semibold">{formatINR(item.subtotal)}</p>
            <button onClick={() => remove(item)} disabled={loading} className="text-sm text-red-600 hover:underline">
              Remove
            </button>
          </div>
        ))}
      </div>

      <div className="mt-6 flex items-center justify-between rounded-lg bg-white p-4 shadow-sm">
        <p className="text-lg">
          Total: <span className="font-bold">{formatINR(total)}</span>
        </p>
        <button
          onClick={handleCheckout}
          disabled={processing || loading}
          className="rounded bg-indigo-600 px-5 py-2 text-white hover:bg-indigo-700 disabled:opacity-60">
          {processing ? 'Processing...' : 'Checkout & Pay'}
        </button>
      </div>
      <p className="mt-2 text-xs text-gray-500">Payments run in Razorpay test mode. No real money is charged.</p>
    </div>
  );
}