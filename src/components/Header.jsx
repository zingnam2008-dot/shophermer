import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, LogOut } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function Header() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [brandName, setBrandName] = useState('SHOP HERMET');

  useEffect(() => {
    const loggedUser = localStorage.getItem('shophemer_user');
    if (loggedUser) {
      setUser(loggedUser);
    }
    
    const fetchBrand = async () => {
      const { data } = await supabase.from('settings').select('value').eq('key', 'brand_name').single();
      if (data) setBrandName(data.value);
    };
    fetchBrand();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('shophemer_user');
    setUser(null);
    navigate('/');
  };

  return (
    <header className="fixed top-0 w-full z-50 glass-panel border-x-0 border-t-0 rounded-none bg-slate-900/70 px-6 mt-0">
      <div className="max-w-7xl mx-auto h-20 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 cursor-pointer group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-400 to-blue-600 text-white flex items-center justify-center font-black text-xl shadow-lg shadow-blue-500/30 group-hover:scale-105 transition-transform">
            {brandName.charAt(0).toUpperCase()}
          </div>
          <h1 className="text-2xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-300">{brandName.slice(1)}</h1>
        </Link>
        <div className="flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-gray-300 bg-white/5 py-1.5 px-3 rounded-full border border-white/10 hover:bg-white/10 transition-colors cursor-pointer">
                <div className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center">
                  <User className="w-3.5 h-3.5" />
                </div>
                <span className="text-sm font-medium mr-1">{user}</span>
              </div>
              <button onClick={handleLogout} className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition-colors" title="Đăng xuất">
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <>
              <Link to="/login" className="btn-secondary hidden sm:block">Đăng nhập</Link>
              <Link to="/register" className="btn-primary flex items-center justify-center">Đăng ký</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
