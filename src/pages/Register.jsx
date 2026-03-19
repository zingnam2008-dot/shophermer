import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [status, setStatus] = useState({ type: null, message: '' });
  const [isLoading, setIsLoading] = useState(false);

  const handleRegister = (e) => {
    e.preventDefault();
    setIsLoading(true);
    setStatus({ type: null, message: '' });
    
    const formData = new FormData(e.target);
    const password = formData.get('password');
    const confirmPassword = formData.get('confirmPassword');

    setTimeout(() => {
      setIsLoading(false);
      // Logic không quá khắt khe: chỉ check trùng mật khẩu
      if (password !== confirmPassword) {
        setStatus({ type: 'error', message: 'Thất bại: Mật khẩu và xác nhận chưa khớp!' });
      } else {
        setStatus({ type: 'success', message: 'Đăng ký thành công! Đang chuyển trang...' });
        setTimeout(() => navigate('/login'), 1500);
      }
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
        <h2 className="text-3xl font-bold text-center mb-2">Đăng ký tài khoản</h2>
        <p className="text-center text-gray-400 mb-6">Tham gia hệ thống Affiliate của Hermer</p>
        
        {status.type && (
          <div className={`mb-6 p-4 rounded-xl text-sm font-medium text-center ${status.type === 'success' ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-red-500/20 text-red-500 border border-red-500/30'}`}>
            {status.message}
          </div>
        )}
        
        <form onSubmit={handleRegister} className="flex flex-col gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Tên đăng nhập</label>
            <input 
              type="text" 
              name="username"
              required
              className="w-full bg-black/30 border border-white/10 rounded-xl py-3 px-4 text-white placeholder-gray-500 outline-none focus:ring-2 focus:ring-blue-500/50 transition-all hover:bg-black/40" 
              placeholder="Chọn tên đăng nhập..." 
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
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Xác nhận mật khẩu</label>
            <div className="relative flex items-center">
              <input 
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                required
                autoComplete="new-password"
                className="w-full bg-black/30 border border-white/10 rounded-xl py-3 px-4 pr-12 text-white placeholder-gray-500 outline-none focus:ring-2 focus:ring-blue-500/50 transition-all hover:bg-black/40" 
                placeholder="••••••••" 
              />
              <button 
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 p-1 text-gray-400 hover:text-white transition-colors focus:outline-none"
              >
                {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>
          
          <button type="submit" disabled={isLoading} className="w-full py-3 mt-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 text-white font-medium rounded-xl transition-all duration-300 shadow-lg shadow-blue-500/30 active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed">
            {isLoading ? 'Đang xử lý...' : 'Đăng ký tham gia'}
          </button>
        </form>
        
        <p className="text-center text-gray-400 mt-8 text-sm">
          Đã có tài khoản? <Link to="/login" className="text-blue-400 hover:text-blue-300 font-medium">Đăng nhập ngay</Link>
        </p>
      </div>
    </div>
  );
}
