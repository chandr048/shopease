import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../api/axios';
import { payForOrder } from '../utils/payment';
import { formatINR, formatDate } from '../utils/format';

const STATUS_STYLES = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  PAID: 'bg-green-100 text-green-800',
  SHIPPED: 'bg-blue-100 text-blue-800',
  DELIVERED: 'bg-emerald-100 text-emerald-800',
  CANCELLED: 'bg-gray-200 text-gray-700',
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const location = useLocation();
  const [notice, setNotice] = useState(location.state?.notice || '');
  const user = useSelector((s) => s.auth.user);

  const load = useCallback(() => {
    return api
      .get('/orders')
      .then((r) => setOrders(r.data))
      .catch(() => setError('Could not load orders'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const pay = async (order) => {
    setBusyId(order.id);
    setError('');
    try {
      await payForOrder(order.id, user);
      setNotice(`Payment successful for order #${order.id}`);
    } catch (e) {
      setError(e.message);
    }
    await load();
    setBusyId(null);
  };

  const cancel = async (order) => {
    setBusyId(order.id);
    setError('');
    try {
      await api.post(`/orders/${order.id}/cancel`);
      setNotice(`Order #${order.id} cancelled`);
    } catch (e) {
      setError(e.response?.data?.message || 'Could not cancel order');
    }
    await load();
    setBusyId(null);
  };

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-4 text-2xl font-bold">My orders</h1>

      {notice && <p className="mb-3 rounded bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
      {error && <p className="mb-3 rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {loading && <p className="py-10 text-center text-gray-500">Loading...</p>}

      {!loading && orders.length === 0 && (
        <div className="py-16 text-center">
          <p className="text-gray-600">You have no orders yet.</p>
          <Link to="/" className="mt-4 inline-block rounded bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700">
            Start shopping
          </Link>
        </div>
      )}

      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order.id} className="rounded-lg bg-white p-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-semibold">Order #{order.id}</p>
                <p className="text-xs text-gray-500">{formatDate(order.createdAt)}</p>
              </div>
              <span className={`rounded px-2 py-1 text-xs font-medium ${STATUS_STYLES[order.status] || ''}`}>
                {order.status}
              </span>
            </div>

            <ul className="mt-3 divide-y text-sm">
              {order.items.map((item) => (
                <li key={item.productId} className="flex justify-between py-1.5">
                  <span>
                    {item.productName} × {item.quantity}
                  </span>
                  <span>{formatINR(item.subtotal)}</span>
                </li>
              ))}
            </ul>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <p className="font-bold">Total: {formatINR(order.totalAmount)}</p>
              {order.status === 'PENDING' && (
                <div className="flex gap-2">
                  <button
                    onClick={() => pay(order)}
                    disabled={busyId === order.id}
                    className="rounded bg-indigo-600 px-3 py-1.5 text-sm text-white hover:bg-indigo-700 disabled:opacity-60">
                    Pay now
                  </button>
                  <button
                    onClick={() => cancel(order)}
                    disabled={busyId === order.id}
                    className="rounded border px-3 py-1.5 text-sm hover:bg-gray-50 disabled:opacity-60">
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}