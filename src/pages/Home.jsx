import React, { useState, useEffect, useMemo } from 'react';
import { Heart } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { supabase } from '../lib/supabase';

export default function HomePage() {
  const [dbProducts, setDbProducts] = useState([]);
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    const fetchProducts = async () => {
      const { data } = await supabase.from('products').select('*').eq('status', 'active');
      if (data) {
        setDbProducts(data);
      }
    };
    fetchProducts();
    
    // Auto sync from remote Supabase every 10s
    const inter = setInterval(fetchProducts, 10000);
    return () => clearInterval(inter);
  }, []);

  const sortedProducts = useMemo(() => {
    return [...dbProducts].sort((a, b) => {
      const priceA = parseInt((a.price || '0').replace(/\D/g, '')) || 0;
      const priceB = parseInt((b.price || '0').replace(/\D/g, '')) || 0;
      
      if (sortBy === 'price_asc') return priceA - priceB;
      if (sortBy === 'price_desc') return priceB - priceA;
      return new Date(b.created_at) - new Date(a.created_at); 
    });
  }, [sortBy, dbProducts]);

  return (
    <>
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-32 pb-10">
        <div className="glass-panel p-6 sm:p-10 min-h-[50vh]">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6 mb-8">
            <div>
              <h2 className="text-2xl font-bold mb-2">All sản phẩm</h2>
              <p className="text-gray-400">Khám phá các sản phẩm nổi bật hôm nay</p>
            </div>
            
            <div className="flex flex-wrap items-center gap-2">
              <button 
                onClick={() => setSortBy('newest')}
                className={`px-4 py-2 text-sm font-medium rounded-xl border transition-all duration-200 ${sortBy === 'newest' ? 'bg-blue-500 border-blue-500 text-white shadow-lg shadow-blue-500/20' : 'border-white/10 text-gray-400 hover:text-white hover:bg-white/5'}`}
              >
                Mới nhất
              </button>
              <button 
                onClick={() => setSortBy('price_asc')}
                className={`px-4 py-2 text-sm font-medium rounded-xl border transition-all duration-200 ${sortBy === 'price_asc' ? 'bg-blue-500 border-blue-500 text-white shadow-lg shadow-blue-500/20' : 'border-white/10 text-gray-400 hover:text-white hover:bg-white/5'}`}
              >
                Giá tăng dần
              </button>
              <button 
                onClick={() => setSortBy('price_desc')}
                className={`px-4 py-2 text-sm font-medium rounded-xl border transition-all duration-200 ${sortBy === 'price_desc' ? 'bg-blue-500 border-blue-500 text-white shadow-lg shadow-blue-500/20' : 'border-white/10 text-gray-400 hover:text-white hover:bg-white/5'}`}
              >
                Giá giảm dần
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {sortedProducts.map((product) => (
              <div key={product.id} className="relative group glass-panel overflow-hidden transition-all duration-500 hover:-translate-y-3 hover:shadow-[0_0_60px_rgba(59,130,246,0.9)] hover:ring-2 hover:ring-blue-400 hover:border-blue-400 z-10 hover:z-20">
                {product.is_priority && (
                  <span className="absolute top-4 left-4 bg-gradient-to-r from-red-600 to-pink-500 text-white text-[10px] sm:text-xs font-black px-3 py-1.5 rounded-md uppercase tracking-widest shadow-[0_0_15px_rgba(239,68,68,0.7)] z-30 animate-pulse border border-white/20">🌟 Mới</span>
                )}
                <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/0 via-blue-500/0 to-blue-500/0 group-hover:from-blue-500/10 group-hover:via-transparent transition-all duration-700 pointer-events-none"></div>
                <div className="relative aspect-square overflow-hidden bg-black/40">
                  <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <a href={product.link} target="_blank" rel="noreferrer" className="absolute inset-0 z-10"></a>
                  <button className="absolute top-4 right-4 p-2 rounded-full bg-black/40 backdrop-blur-md text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-blue-500 z-20">
                    <Heart className="w-5 h-5" />
                  </button>
                </div>
                <div className="p-5">
                  <h3 className="text-lg font-medium text-white/90 mb-1 group-hover:text-blue-500 transition-colors line-clamp-1">{product.name}</h3>
                  <p className="text-xl font-bold text-white">{product.price}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
