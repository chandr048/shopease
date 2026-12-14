import { useState } from 'react';
import AdminProducts from './AdminProducts';
import AdminCategories from './AdminCategories';
import AdminOrders from './AdminOrders';

const TABS = ['Products', 'Categories', 'Orders'];

export default function AdminDashboard() {
  const [tab, setTab] = useState('Products');

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Admin dashboard</h1>
      <div className="mb-6 flex gap-2 border-b">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium ${
              tab === t ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}>
            {t}
          </button>
        ))}
      </div>
      {tab === 'Products' && <AdminProducts />}
      {tab === 'Categories' && <AdminCategories />}
      {tab === 'Orders' && <AdminOrders />}
    </div>
  );
}