"use client";

import { useEffect, useState } from "react";
import { getMyItems, toggleStatus, deleteProduct } from "./action";
import MainNavgation from "@/app/lib/@MainNavgation/page";
import { Loader2, Trash2, Eye, EyeOff } from "lucide-react";
import { useSession } from "next-auth/react";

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
    if (status === "authenticated") {
      fetchItems();
    }
  }, [status]);

  const handleToggle = async (id: string, currentStatus: boolean) => {
    // Optimistic update
    setItems((prev) =>
      prev?.map((item) =>
        item.id === id ? { ...item, isShare: !currentStatus } : item
      )
    );
    
    const res = await toggleStatus(id);
    if (res?.error) {
      // Revert on error
      setItems((prev) =>
        prev?.map((item) =>
          item.id === id ? { ...item, isShare: currentStatus } : item
        )
      );
      alert(res.error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this design?")) return;
    
    // Optimistic update (remove from list immediately)
    const previousItems = items;
    setItems((prev) => prev?.filter((item) => item.id !== id));

    const res = await deleteProduct(id);
    if (res?.error) {
       // Revert on error
      setItems(previousItems);
      alert(res.error);
    }
  };

  if (status === "loading" || (status === "authenticated" && loading && !items)) {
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
      <div className="min-h-screen bg-zinc-100 p-8 pt-24 items-center flex flex-col">
        <div className="w-full max-w-7xl">
            <h1 className="text-3xl font-light text-gray-800 mb-8 tracking-wide">My Designs</h1>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {items?.map((item) => (
                <div 
                key={item.id} 
                className="group bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden flex flex-col"
                >
                <div className="aspect-square w-full bg-gray-50 relative overflow-hidden cursor-pointer" onClick={() => {
                  if (!item.name) {
                    window.location.href = `/listing/${item.id}`;
                  }
                }}>
                    <img
                    src={item.image}
                    alt={item.name || "Untitled Design"}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-2 right-2 flex gap-2">
                        <div className={`px-2 py-1 rounded-full text-xs font-medium backdrop-blur-md ${item.isShare ? 'bg-green-500/10 text-green-600' : 'bg-gray-500/10 text-gray-600'}`}>
                            {item.isShare ? "Public" : "Private"}
                        </div>
                    </div>
                </div>
                
                <div className="p-4 border-t border-gray-100 flex items-center justify-between bg-white">
                    <div className="flex-1 min-w-0 mr-2">
                        <h3 className={`text-sm font-medium truncate ${!item.name ? 'text-blue-500 italic' : 'text-gray-900'}`}>
                            {item.name || "Click to name this design"}
                        </h3>
                    </div>
                    <div className="flex items-center gap-1">
                    <button
                        onClick={() => handleToggle(item.id, item.isShare)}
                        className={`p-2 rounded-full transition-colors ${
                            item.isShare 
                            ? "text-blue-500 hover:bg-blue-50" 
                            : "text-gray-400 hover:bg-gray-100"
                        }`}
                        title={item.isShare ? "Make Private" : "Make Public"}
                    >
                        {item.isShare ? <Eye size={20} /> : <EyeOff size={20} />}
                    </button>
                    
                    <button
                        onClick={() => handleDelete(item.id)}
                        className="p-2 rounded-full text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                        title="Delete Design"
                    >
                        <Trash2 size={20} />
                    </button>
                </div>
                </div>
              </div>
            ))}
            
            {items?.length === 0 && (
                <div className="col-span-full py-20 flex flex-col items-center justify-center text-gray-400 border-2 border-dashed border-gray-200 rounded-2xl">
                    <p className="text-lg font-light">No designs found.</p>
                    <a href="/customize" className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors text-sm font-medium">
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
