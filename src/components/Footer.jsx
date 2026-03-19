import React, { useState, useEffect } from 'react';
import { ThumbsUp, ThumbsDown, Send, MessageCircle, Eye } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function Footer() {
  const [liked, setLiked] = useState(false);
  const [disliked, setDisliked] = useState(false);
  
  const [visitorCount, setVisitorCount] = useState(0);
  const [likesCount, setLikesCount] = useState(0);
  const [dislikesCount, setDislikesCount] = useState(0);

  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);
  const [brandName, setBrandName] = useState('SHOP HERMET');

  useEffect(() => {
    const fetchBrand = async () => {
      const { data } = await supabase.from('settings').select('value').eq('key', 'brand_name').single();
      if (data) setBrandName(data.value);
    };
    fetchBrand();
  }, []);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    setIsSending(true);
    
    // Get sender username from localStorage if logged in, else 'Guest'
    const sender = localStorage.getItem('shophemer_user') || 'Guest';

    const { error } = await supabase.from('messages').insert([
      { content: message, sender: sender }
    ]);

    setIsSending(false);
    if (!error) {
      setSentSuccess(true);
      setMessage('');
      setTimeout(() => setSentSuccess(false), 3000);
    }
  };

  const handleLike = () => {
    if (liked) {
      setLiked(false);
      setLikesCount(prev => prev - 1);
    } else {
      setLiked(true);
      setLikesCount(prev => prev + 1);
      if (disliked) {
        setDisliked(false);
        setDislikesCount(prev => prev - 1);
      }
    }
  };

  const handleDislike = () => {
    if (disliked) {
      setDisliked(false);
      setDislikesCount(prev => prev - 1);
    } else {
      setDisliked(true);
      setDislikesCount(prev => prev + 1);
      if (liked) {
        setLiked(false);
        setLikesCount(prev => prev - 1);
      }
    }
  };

  return (
    <footer className="w-full mt-24 relative z-10 glass-panel border-x-0 border-b-0 rounded-none bg-slate-900/80 pt-10 pb-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* Top area: Left stats + Right community */}
        <div className="flex flex-col md:flex-row gap-10 mb-12">
          
          {/* Left Column: Stats and Actions */}
          <div className="md:w-64 flex-shrink-0 flex flex-col gap-6 md:border-r md:border-white/10 pr-8">
            <div>
              <div className="flex items-center gap-2 text-gray-400 mb-2">
                <Eye className="w-5 h-5" />
                <span className="text-sm font-medium uppercase tracking-wider">Lượt truy cập</span>
              </div>
              <p className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">
                {visitorCount.toLocaleString()}
              </p>
            </div>
            
            <div className="flex items-center gap-4">
              <button 
                onClick={handleLike}
                className={`flex-1 py-3 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 border ${liked ? 'bg-blue-500 border-blue-500 text-white shadow-lg shadow-blue-500/30' : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10 hover:text-white'}`}
                title="Like"
              >
                <ThumbsUp className={`w-5 h-5 ${liked ? 'fill-current' : ''}`} />
                <span className="font-semibold text-sm">{likesCount.toLocaleString()}</span>
              </button>
              <button 
                onClick={handleDislike}
                className={`flex-1 py-3 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 border ${disliked ? 'bg-red-500 border-red-500 text-white shadow-lg shadow-red-500/30' : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10 hover:text-white'}`}
                title="Dislike"
              >
                <ThumbsDown className={`w-5 h-5 ${disliked ? 'fill-current' : ''}`} />
                <span className="font-semibold text-sm">{dislikesCount.toLocaleString()}</span>
              </button>
            </div>
          </div>

          {/* Right Section: Community & Feedback */}
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-5">
              <MessageCircle className="w-6 h-6 text-blue-400" />
              <h3 className="text-xl font-bold text-white">Ý kiến người dùng</h3>
            </div>
            
            <div className="bg-white/5 rounded-2xl p-6 border border-white/10 shadow-inner">
              <p className="text-sm text-gray-400 mb-5 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                Bạn có ý điều gì hãy gửi cho Admin (để ngài khắc phục điểm yếu).
              </p>
              
              <form onSubmit={handleSendMessage} className="relative flex items-center group">
                <input 
                  type="text" 
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  placeholder="Gửi lên Admin..." 
                  className="w-full bg-black/30 border border-white/10 rounded-full py-4 px-6 pr-14 text-sm text-gray-100 placeholder-gray-500 outline-none transition-all group-hover:bg-black/50 focus:ring-2 focus:ring-blue-500/50"
                />
                <button 
                  type="submit" 
                  disabled={isSending || !message.trim()} 
                  className={`absolute right-2 p-3 rounded-full transition-all duration-300 ${message.trim() ? 'bg-blue-500 text-white hover:bg-blue-400 shadow-lg shadow-blue-500/30' : 'bg-white/5 text-gray-500 cursor-not-allowed'}`}
                >
                  <Send className="w-4 h-4 ml-0.5" />
                </button>
              </form>
              {sentSuccess && (
                <p className="text-xs text-green-400 font-bold mt-3 ml-2 flex items-center gap-1">✓ Đã gửi thông điệp thành công!</p>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Section: Disclaimer & Copyright */}
        <div className="pt-6 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-6 text-center md:text-left">
          <p className="text-xs text-gray-500 md:max-w-xl leading-relaxed">
            Một số liên kết trên website là liên kết tiếp thị liên kết, chúng tôi có thể nhận hoa hồng từ nhà cung cấp mà không làm tăng giá sản phẩm của bạn.
          </p>
          <p className="text-xs text-gray-400 font-medium whitespace-nowrap">
            &copy; {new Date().getFullYear()} {brandName.toUpperCase()} AFFILIATE. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
