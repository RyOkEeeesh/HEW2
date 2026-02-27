'use client';

import { useEffect, useState } from 'react';
import { getMyItems, toggleStatus, deleteProduct } from './action';
import MainNavgation from '@/app/lib/@MainNavgation/page';
import { Loader2, Trash2, Eye, EyeOff } from 'lucide-react';
import { useSession } from 'next-auth/react';

export default function Home() {
  const { status } = useSession();
  const [items, setItems] = useState<
    | {
        image: string;
        id: string;
        isShare: boolean;
        name: string;
      }[]
    | undefined
  >();
  const [loading, setLoading] = useState(true);

  const fetchItems = async () => {
    setLoading(true);
    const t = await getMyItems();
    setItems(t);
    setLoading(false);
  };

  useEffect(() => {
    if (status === 'authenticated') {
      fetchItems();
    }
  }, [status]);

  const handleToggle = async (id: string, currentStatus: boolean) => {
    // Optimistic update
    setItems(prev =>
      prev?.map(item => (item.id === id ? { ...item, isShare: !currentStatus } : item)),
    );

    const res = await toggleStatus(id);
    if (res?.error) {
      // Revert on error
      setItems(prev =>
        prev?.map(item => (item.id === id ? { ...item, isShare: currentStatus } : item)),
      );
      alert(res.error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this design?')) return;

    // Optimistic update (remove from list immediately)
    const previousItems = items;
    setItems(prev => prev?.filter(item => item.id !== id));

    const res = await deleteProduct(id);
    if (res?.error) {
      // Revert on error
      setItems(previousItems);
      alert(res.error);
    }
  };

  if (status === 'loading' || (status === 'authenticated' && loading && !items)) {
    return (
      <MainNavgation>
        <div className="absolute inset-0 flex items-center justify-center bg-zinc-50 text-gray-400">
          <div className="flex flex-col items-center">
            <Loader2 className="mb-4 animate-spin opacity-50" size={48} />
            <span className="text-sm font-light tracking-widest">LOADING</span>
          </div>
        </div>
      </MainNavgation>
    );
  }

  return (
    <MainNavgation>
      <div className="flex min-h-screen flex-col items-center bg-zinc-100 p-8 pt-24">
        <div className="w-full max-w-7xl">
          <h1 className="mb-8 text-3xl font-light tracking-wide text-gray-800">My Designs</h1>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items?.map(item => (
              <div
                key={item.id}
                className="group flex flex-col overflow-hidden rounded-xl bg-white shadow-sm transition-all duration-300 hover:shadow-md"
              >
                <div
                  className="relative aspect-square w-full cursor-pointer overflow-hidden bg-gray-50"
                  onClick={() => {
                    if (!item.name) {
                      window.location.href = `/listing/${item.id}`;
                    }
                  }}
                >
                  <img
                    src={item.image}
                    alt={item.name || 'Untitled Design'}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute top-2 right-2 flex gap-2">
                    <div
                      className={`rounded-full px-2 py-1 text-xs font-medium backdrop-blur-md ${item.isShare ? 'bg-green-500/10 text-green-600' : 'bg-gray-500/10 text-gray-600'}`}
                    >
                      {item.isShare ? 'Public' : 'Private'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-gray-100 bg-white p-4">
                  <div className="mr-2 min-w-0 flex-1">
                    <h3
                      className={`truncate text-sm font-medium ${!item.name ? 'text-blue-500 italic' : 'text-gray-900'}`}
                    >
                      {item.name || 'Click to name this design'}
                    </h3>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleToggle(item.id, item.isShare)}
                      className={`rounded-full p-2 transition-colors ${
                        item.isShare
                          ? 'text-blue-500 hover:bg-blue-50'
                          : 'text-gray-400 hover:bg-gray-100'
                      }`}
                      title={item.isShare ? 'Make Private' : 'Make Public'}
                    >
                      {item.isShare ? <Eye size={20} /> : <EyeOff size={20} />}
                    </button>

                    <button
                      onClick={() => handleDelete(item.id)}
                      className="rounded-full p-2 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500"
                      title="Delete Design"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {items?.length === 0 && (
              <div className="col-span-full flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 py-20 text-gray-400">
                <p className="text-lg font-light">No designs found.</p>
                <a
                  href="/customize"
                  className="mt-4 rounded-full bg-blue-600 px-6 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
                >
                  Create New Design
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </MainNavgation>
  );
}
