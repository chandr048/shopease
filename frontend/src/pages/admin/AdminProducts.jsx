import { useCallback, useEffect, useState } from 'react';
import api from '../../api/axios';
import { formatINR } from '../../utils/format';
import { apiError } from '../../utils/errors';

const emptyForm = { name: '', description: '', price: '', stockQuantity: '', imageUrl: '', categoryId: '' };

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(() => {
    return api
      .get('/products', { params: { page, size: 8, sort: 'id,desc' } })
      .then((r) => {
        setProducts(r.data.content);
        setTotalPages(r.data.totalPages);
      })
      .catch(() => setError('Could not load products'));
  }, [page]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    api.get('/categories').then((r) => setCategories(r.data)).catch(() => {});
  }, []);

  const change = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const startEdit = (p) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      description: p.description || '',
      price: p.price,
      stockQuantity: p.stockQuantity,
      imageUrl: p.imageUrl || '',
      categoryId: p.categoryId || '',
    });
    setError('');
    setNotice('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const reset = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      stockQuantity: Number(form.stockQuantity),
      imageUrl: form.imageUrl.trim() || null,
      categoryId: Number(form.categoryId),
    };
    try {
      if (editingId) {
        await api.put(`/admin/products/${editingId}`, payload);
        setNotice('Product updated');
      } else {
        await api.post('/admin/products', payload);
        setNotice('Product created');
      }
      reset();
      await load();
    } catch (err) {
      setError(apiError(err, 'Could not save product'));
    }
    setSaving(false);
  };

  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.name}"? It will be hidden from the shop.`)) return;
    setError('');
    setNotice('');
    try {
      await api.delete(`/admin/products/${p.id}`);
      setNotice('Product deleted');
      if (products.length === 1 && page > 0) setPage(page - 1);
      else await load();
    } catch (err) {
      setError(apiError(err, 'Could not delete product'));
    }
  };

  const input = 'w-full rounded border border-gray-300 px-3 py-2';

  return (
    <div>
      {notice && <p className="mb-3 rounded bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
      {error && <p className="mb-3 rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <form onSubmit={submit} className="mb-8 grid gap-3 rounded-lg bg-white p-4 shadow-sm sm:grid-cols-2">
        <h2 className="font-semibold sm:col-span-2">{editingId ? `Edit product #${editingId}` : 'Add product'}</h2>
        <input required placeholder="Name" value={form.name} onChange={change('name')} className={input} />
        <select required value={form.categoryId} onChange={change('categoryId')} className={input}>
          <option value="">Select category</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <input required type="number" min="0.01" step="0.01" placeholder="Price (₹)"
          value={form.price} onChange={change('price')} className={input} />
        <input required type="number" min="0" step="1" placeholder="Stock quantity"
          value={form.stockQuantity} onChange={change('stockQuantity')} className={input} />
        <input placeholder="Image URL (optional)" value={form.imageUrl}
          onChange={change('imageUrl')} className={`${input} sm:col-span-2`} />
        <textarea placeholder="Description" rows={2} value={form.description}
          onChange={change('description')} className={`${input} sm:col-span-2`} />
        <div className="flex gap-3 sm:col-span-2">
          <button disabled={saving}
            className="rounded bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700 disabled:opacity-60">
            {saving ? 'Saving...' : editingId ? 'Update product' : 'Create product'}
          </button>
          {editingId && (
            <button type="button" onClick={reset} className="rounded border px-4 py-2 hover:bg-gray-50">
              Cancel edit
            </button>
          )}
        </div>
      </form>

      <div className="overflow-x-auto rounded-lg bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-gray-50 text-gray-600">
            <tr>
              <th className="p-3">ID</th>
              <th className="p-3">Name</th>
              <th className="p-3">Category</th>
              <th className="p-3">Price</th>
              <th className="p-3">Stock</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {products.length === 0 && (
              <tr><td colSpan={6} className="p-4 text-center text-gray-500">No products.</td></tr>
            )}
            {products.map((p) => (
              <tr key={p.id}>
                <td className="p-3">{p.id}</td>
                <td className="p-3 font-medium">{p.name}</td>
                <td className="p-3">{p.categoryName}</td>
                <td className="p-3">{formatINR(p.price)}</td>
                <td className="p-3">{p.stockQuantity}</td>
                <td className="space-x-3 p-3 text-right">
                  <button onClick={() => startEdit(p)} className="text-indigo-600 hover:underline">Edit</button>
                  <button onClick={() => remove(p)} className="text-red-600 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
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