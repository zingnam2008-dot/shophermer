import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';

export default function AdminLogin() {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleAdminLogin = (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const formData = new FormData(e.target);
    const username = formData.get('username');
    const password = formData.get('password');

    setTimeout(() => {
      setIsLoading(false);
      // Hardcoded Admin Auth MVP
      if (username === 'Nam' && password === '27082008') {
        localStorage.setItem('shophemer_admin_auth', 'true');
        navigate('/Admin');
      } else {
        setError('Sai tên đăng nhập hoặc mật khẩu Admin!');
      }
    }, 800);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
         <div className="absolute top-[20%] left-[50%] w-[30%] h-[30%] bg-red-500/10 rounded-full blur-[100px] -translate-x-1/2"></div>
      </div>
      
      <div className="glass-panel p-8 sm:p-12 w-full max-w-md relative z-10 border border-red-500/20 shadow-2xl shadow-red-500/10">
        <div className="flex flex-col items-center justify-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-red-500 to-rose-700 text-white flex items-center justify-center shadow-lg shadow-red-500/30 mb-4 animate-pulse">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h2 className="text-3xl font-bold text-center">Quản Trị Viên</h2>
          <p className="text-center text-gray-400 mt-2">Dành riêng cho Admin vận hành</p>
        </div>
        
        {error && (
          <div className="mb-6 p-4 rounded-xl text-sm font-medium text-center bg-red-500/20 text-red-400 border border-red-500/30">
            {error}
          </div>
        )}
        
        <form onSubmit={handleAdminLogin} className="flex flex-col gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Tên định danh</label>
            <input 
              type="text" 
              name="username"
              required
              autoComplete="off"
              className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 text-white placeholder-gray-600 outline-none focus:ring-2 focus:ring-red-500/50 transition-all hover:bg-black/50" 
              placeholder="Nhập ID Quản trị..." 
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Mã bảo mật</label>
            <input 
              type="password"
              name="password"
              required
              autoComplete="new-password"
              className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 text-white placeholder-gray-600 outline-none focus:ring-2 focus:ring-red-500/50 transition-all hover:bg-black/50" 
              placeholder="••••••••" 
            />
          </div>
          
          <button type="submit" disabled={isLoading} className="w-full py-4 mt-2 bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-red-600 text-white font-medium rounded-xl transition-all duration-300 shadow-lg shadow-red-500/20 active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed">
            {isLoading ? 'Đang xác thực...' : 'Truy Cập Hệ Thống'}
          </button>
        </form>
      </div>
    </div>
  );
}
