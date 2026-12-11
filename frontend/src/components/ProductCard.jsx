export default function ProductCard({ product, onAdd }) {
  const outOfStock = product.stockQuantity === 0;

  return (
    <div className="flex flex-col overflow-hidden rounded-lg bg-white shadow-sm">
      <div className="flex h-40 items-center justify-center bg-gray-200 text-4xl font-bold text-gray-400">
        {product.imageUrl ? (
          <img src={product.imageUrl} alt={product.name}
            className="h-full w-full object-cover"
            onError={(e) => { e.currentTarget.style.display = 'none'; }} />
        ) : (
          product.name.charAt(0)
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs uppercase tracking-wide text-gray-500">{product.categoryName}</p>
        <h3 className="mt-1 font-semibold">{product.name}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-gray-600">{product.description}</p>
        <div className="mt-auto pt-4">
          <p className="text-lg font-bold">₹{Number(product.price).toLocaleString('en-IN')}</p>
          <p className={`text-xs ${outOfStock ? 'text-red-600' : 'text-gray-500'}`}>
            {outOfStock ? 'Out of stock' : `${product.stockQuantity} in stock`}
          </p>
          <button
            onClick={() => onAdd(product)}
            disabled={outOfStock}
            className="mt-3 w-full rounded bg-indigo-600 py-2 text-sm text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-gray-300">
            Add to cart
          </button>
        </div>
      </div>
    </div>
  );
}