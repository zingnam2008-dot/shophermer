import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';

export default function LoginPage() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState({ type: null, message: '' });
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = (e) => {
    e.preventDefault();
    setIsLoading(true);
    setStatus({ type: null, message: '' });

    const formData = new FormData(e.target);
    const username = formData.get('username') || 'Thành viên mới';
    const password = formData.get('password');

    setTimeout(() => {
      setIsLoading(false);
      
      // Admin Check Flow
      if (username === 'Nam' && password === '27082008') {
        localStorage.setItem('shophemer_admin_auth', 'true');
        setStatus({ type: 'success', message: 'Xác thực Admin thành công! Đang vào Dashboard...' });
        setTimeout(() => navigate('/Admin'), 1000);
        return;
      }

      // Normal User Flow
      localStorage.setItem('shophemer_user', username);
      setStatus({ type: 'success', message: 'Đăng nhập thành công! Đang vào hệ thống...' });
      setTimeout(() => navigate('/'), 1000);
    }, 800);
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-20 relative">
      <div className="absolute top-6 left-6 z-50">
        <Link to="/" className="text-gray-400 hover:text-white transition-colors text-sm flex items-center gap-2">
          &larr; Trở về trang chủ
        </Link>
      </div>

      <div className="glass-panel p-8 sm:p-12 w-full max-w-md relative z-10 border border-white/10 shadow-2xl shadow-blue-500/10">
        <div className="flex justify-center mb-8">
          <Link to="/" className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-400 to-blue-600 text-white flex items-center justify-center font-black text-3xl shadow-lg shadow-blue-500/30 hover:scale-110 transition-transform">
            H
          </Link>
        </div>
        <h2 className="text-3xl font-bold text-center mb-2">Đăng nhập</h2>
        <p className="text-center text-gray-400 mb-6">Chào mừng bạn trở lại Hermer</p>
        
        {status.type && (
          <div className="mb-6 p-4 rounded-xl text-sm font-medium text-center bg-green-500/20 text-green-400 border border-green-500/30">
            {status.message}
          </div>
        )}
        
        <form onSubmit={handleLogin} className="flex flex-col gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Tên đăng nhập</label>
            <input 
              type="text" 
              name="username"
              required
              className="w-full bg-black/30 border border-white/10 rounded-xl py-3 px-4 text-white placeholder-gray-500 outline-none focus:ring-2 focus:ring-blue-500/50 transition-all hover:bg-black/40" 
              placeholder="Nhập tên đăng nhập..." 
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Mật khẩu</label>
            <div className="relative flex items-center">
              <input 
                type={showPassword ? "text" : "password"}
                name="password"
                required
                autoComplete="new-password"
                className="w-full bg-black/30 border border-white/10 rounded-xl py-3 px-4 pr-12 text-white placeholder-gray-500 outline-none focus:ring-2 focus:ring-blue-500/50 transition-all hover:bg-black/40" 
                placeholder="••••••••" 
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 p-1 text-gray-400 hover:text-white transition-colors focus:outline-none"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>
          
          <div className="flex items-center justify-between text-sm mt-[-8px]">
            <label className="flex items-center gap-2 cursor-pointer group">
              <input type="checkbox" className="rounded border-white/10 bg-black/20 text-blue-500 focus:ring-blue-500/50 cursor-pointer" />
              <span className="text-gray-400 group-hover:text-gray-300 transition-colors">Ghi nhớ đăng nhập</span>
            </label>
            <Link to="#" className="text-blue-400 hover:text-blue-300 transition-colors">Quên mật khẩu?</Link>
          </div>
          
          <button type="submit" disabled={isLoading} className="w-full py-3 mt-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 text-white font-medium rounded-xl transition-all duration-300 shadow-lg shadow-blue-500/30 active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed">
            {isLoading ? 'Đang xử lý...' : 'Đăng nhập ngay'}
          </button>
        </form>
        
        <p className="text-center text-gray-400 mt-8 text-sm">
          Chưa có tài khoản? <Link to="/register" className="text-blue-400 hover:text-blue-300 font-medium">Đăng ký ngay</Link>
        </p>
      </div>
    </div>
  );
}
