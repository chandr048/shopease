import { useCallback, useEffect, useState } from 'react';
import api from '../../api/axios';
import { apiError } from '../../utils/errors';

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(() => {
    api.get('/categories').then((r) => setCategories(r.data)).catch(() => setError('Could not load categories'));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const add = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    try {
      await api.post('/admin/categories', { name: name.trim() });
      setName('');
      setNotice('Category added');
      load();
    } catch (err) {
      setError(apiError(err, 'Could not add category'));
    }
  };

  return (
    <div className="max-w-xl">
      {notice && <p className="mb-3 rounded bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
      {error && <p className="mb-3 rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <form onSubmit={add} className="mb-6 flex gap-3">
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New category name"
          className="flex-1 rounded border border-gray-300 px-3 py-2"
        />
        <button className="rounded bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700">Add</button>
      </form>

      <ul className="divide-y rounded-lg bg-white shadow-sm">
        {categories.length === 0 && <li className="p-4 text-gray-500">No categories yet.</li>}
        {categories.map((c) => (
          <li key={c.id} className="flex justify-between p-4">
            <span>{c.name}</span>
            <span className="text-sm text-gray-400">id {c.id}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}