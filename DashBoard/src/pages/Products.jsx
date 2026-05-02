import { useEffect, useState } from 'react';
import PageHeader from '../components/PageHeader';
import Panel from '../components/Panel';
import { apiRequest } from '../lib/api';

const initialForm = {
  name: '',
  price: '',
  category: '',
  image: null,
};

export default function Products() {
  const [form, setForm] = useState(initialForm);
  const [products, setProducts] = useState([]);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadProducts = async () => {
    try {
      const response = await apiRequest('/medicines');
      setProducts(response.data || []);
      setError('');
    } catch (loadError) {
      setError(loadError.message);
    }
  };

  useEffect(() => {
    const bootstrapProducts = async () => {
      await loadProducts();
    };

    void bootstrapProducts();
  }, []);

  const handleChange = (event) => {
    const { name, value, files } = event.target;
    setForm((current) => ({
      ...current,
      [name]: files ? files[0] : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setIsSubmitting(true);
      setError('');
      setSuccessMessage('');

      const payload = new FormData();
      payload.append('name', form.name);
      payload.append('price', form.price);
      payload.append('category', form.category);
      payload.append('image', form.image);

      await apiRequest('/medicines', {
        method: 'POST',
        body: payload,
      });

      setForm(initialForm);
      setSuccessMessage('Product added successfully.');
      await loadProducts();
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (productId) => {
    try {
      setError('');
      setSuccessMessage('');
      await apiRequest(`/medicines/${productId}`, {
        method: 'DELETE',
      });
      setSuccessMessage('Product deleted successfully.');
      await loadProducts();
    } catch (deleteError) {
      setError(deleteError.message);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Products"
        title="Product page to add medicine"
        description="Create new medicine products with image, price, and category, then review everything already added."
      />

      {error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      ) : null}
      {successMessage ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {successMessage}
        </div>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.25fr]">
        <Panel>
          <h3 className="text-lg font-semibold text-slate-900">Add product</h3>
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Medicine name</span>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:border-cyan-500"
                placeholder="Enter medicine name"
                required
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Category</span>
              <input
                type="text"
                name="category"
                value={form.category}
                onChange={handleChange}
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:border-cyan-500"
                placeholder="Tablet, syrup, ointment..."
                required
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Price</span>
              <input
                type="number"
                name="price"
                value={form.price}
                onChange={handleChange}
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:border-cyan-500"
                placeholder="Enter price"
                min="0"
                required
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Image</span>
              <input
                type="file"
                name="image"
                accept="image/*"
                onChange={handleChange}
                className="w-full rounded-2xl border border-dashed border-slate-300 px-4 py-3 text-sm text-slate-600"
                required
              />
            </label>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              {isSubmitting ? 'Adding product...' : 'Add product'}
            </button>
          </form>
        </Panel>

        <Panel>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-900">Product list</h3>
            <span className="text-sm text-slate-500">{products.length} total</span>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {products.length ? (
              products.map((product) => (
                <article
                  key={product._id}
                  className="overflow-hidden rounded-3xl border border-slate-200"
                >
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="h-44 w-full object-cover"
                  />
                  <div className="space-y-3 p-4">
                    <div>
                      <h4 className="font-semibold text-slate-900">{product.name}</h4>
                      <p className="text-sm text-slate-500">{product.category}</p>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-semibold text-slate-900">
                        Rs. {product.price}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDelete(product._id)}
                        className="rounded-xl border border-rose-200 px-3 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-50"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              ))
            ) : (
              <p className="text-sm text-slate-500">No products added yet.</p>
            )}
          </div>
        </Panel>
      </div>
    </div>
  );
}
