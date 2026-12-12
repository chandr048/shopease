import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import ProductCard from '../components/ProductCard';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart } from '../redux/cartSlice';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [sort, setSort] = useState('id,desc');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const user = useSelector((s) => s.auth.user);
  const navigate = useNavigate();
    const dispatch = useDispatch();

  useEffect(() => {
    api.get('/categories').then((r) => setCategories(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setError('');
    api
      .get('/products', {
        params: {
          search: search || undefined,
          categoryId: categoryId || undefined,
          page,
          size: 8,
          sort,
        },
      })
      .then((r) => {
        setProducts(r.data.content);
        setTotalPages(r.data.totalPages);
      })
      .catch(() => setError('Could not load products. Is the backend running?'))
      .finally(() => setLoading(false));
  }, [search, categoryId, sort, page]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(0);
    setSearch(searchInput.trim());
  };

   const handleAdd = async (product) => {
    if (!user) {
      navigate('/login');
      return;
    }
    const result = await dispatch(addToCart({ productId: product.id, quantity: 1 }));
    setNotice(
      addToCart.fulfilled.match(result)
        ? `${product.name} added to cart`
        : result.payload || 'Could not add to cart'
    );
    setTimeout(() => setNotice(''), 2500);
  };

  return (
    <div>
      <form onSubmit={handleSearch} className="mb-6 flex flex-wrap gap-3">
        <input
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search products..."
          className="min-w-48 flex-1 rounded border border-gray-300 px-3 py-2"
        />
        <select
          value={categoryId}
          onChange={(e) => { setPage(0); setCategoryId(e.target.value); }}
          className="rounded border border-gray-300 px-3 py-2">
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <select
          value={sort}
          onChange={(e) => { setPage(0); setSort(e.target.value); }}
          className="rounded border border-gray-300 px-3 py-2">
          <option value="id,desc">Newest</option>
          <option value="price,asc">Price: low to high</option>
          <option value="price,desc">Price: high to low</option>
          <option value="name,asc">Name: A to Z</option>
        </select>
        <button className="rounded bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700">
          Search
        </button>
      </form>

      {error && <p className="rounded bg-red-50 p-3 text-red-700">{error}</p>}
      {loading && <p className="py-10 text-center text-gray-500">Loading...</p>}

      {!loading && !error && products.length === 0 && (
        <p className="py-10 text-center text-gray-500">No products found.</p>
      )}

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} onAdd={handleAdd} />
        ))}
      </div>

      {totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-4">
          <button
            onClick={() => setPage((p) => p - 1)}
            disabled={page === 0}
            className="rounded border px-3 py-1 disabled:opacity-40">
            Previous
          </button>
          <span className="text-sm">Page {page + 1} of {totalPages}</span>
          <button
            onClick={() => setPage((p) => p + 1)}
            disabled={page >= totalPages - 1}
            className="rounded border px-3 py-1 disabled:opacity-40">
            Next
          </button>
        </div>
      )}

      {notice && (
        <div className="fixed bottom-6 right-6 rounded bg-gray-900 px-4 py-2 text-sm text-white shadow-lg">
          {notice}
        </div>
      )}
    </div>
  );
}