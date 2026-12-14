import { useCallback, useEffect, useState } from 'react';
import api from '../../api/axios';
import { formatINR, formatDate } from '../../utils/format';
import { apiError } from '../../utils/errors';

const STATUS_STYLES = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  PAID: 'bg-green-100 text-green-800',
  SHIPPED: 'bg-blue-100 text-blue-800',
  DELIVERED: 'bg-emerald-100 text-emerald-800',
  CANCELLED: 'bg-gray-200 text-gray-700',
};

// the only sensible next step for each status
const NEXT = {
  PAID: { status: 'SHIPPED', label: 'Mark shipped' },
  SHIPPED: { status: 'DELIVERED', label: 'Mark delivered' },
};

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    return api
      .get('/admin/orders', { params: { page, size: 10 } })
      .then((r) => {
        setOrders(r.data.content);
        setTotalPages(r.data.totalPages);
      })
      .catch(() => setError('Could not load orders'));
  }, [page]);

  useEffect(() => {
    load();
  }, [load]);

  const advance = async (order) => {
    setBusyId(order.id);
    setError('');
    try {
      await api.put(`/admin/orders/${order.id}/status`, { status: NEXT[order.status].status });
      await load();
    } catch (e) {
      setError(apiError(e, 'Could not update status'));
    }
    setBusyId(null);
  };

  return (
    <div>
      {error && <p className="mb-3 rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {orders.length === 0 && <p className="py-10 text-center text-gray-500">No orders yet.</p>}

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
                  <span>{item.productName} × {item.quantity}</span>
                  <span>{formatINR(item.subtotal)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex items-center justify-between">
              <p className="font-bold">Total: {formatINR(order.totalAmount)}</p>
              {NEXT[order.status] && (
                <button
                  onClick={() => advance(order)}
                  disabled={busyId === order.id}
                  className="rounded bg-indigo-600 px-3 py-1.5 text-sm text-white hover:bg-indigo-700 disabled:opacity-60">
                  {NEXT[order.status].label}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-4">
          <button onClick={() => setPage((p) => p - 1)} disabled={page === 0}
            className="rounded border px-3 py-1 disabled:opacity-40">Previous</button>
          <span className="text-sm">Page {page + 1} of {totalPages}</span>
          <button onClick={() => setPage((p) => p + 1)} disabled={page >= totalPages - 1}
            className="rounded border px-3 py-1 disabled:opacity-40">Next</button>
        </div>
      )}
    </div>
  );
}