import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import * as xlsx from 'xlsx';
import { addDays, differenceInDays } from 'date-fns';
import { supabase } from '../lib/supabase';
import { Trash2, RefreshCw, AlertTriangle, ExternalLink, Link2Off, Clock, MessageCircle, CheckCircle } from 'lucide-react';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [messages, setMessages] = useState([]);
  const [noti, setNoti] = useState('');
  const [brandName, setBrandName] = useState('Shop Hermet');
  const [formData, setFormData] = useState({ name: '', description: '', price: '', link: '', image: '' });
  const fileInputRef = useRef(null);

  const loadData = async () => {
    const { data: pData } = await supabase.from('products').select('*').order('created_at', { ascending: false });
    if (pData) setProducts(pData);
    
    // Load messages
    const { data: mData } = await supabase.from('messages').select('*').order('created_at', { ascending: false }).limit(30);
    if (mData) setMessages(mData);
    
    // Load Brand Name
    const { data: sData } = await supabase.from('settings').select('value').eq('key', 'brand_name').single();
    if (sData) setBrandName(sData.value);
  };

  useEffect(() => {
    if (localStorage.getItem('shophemer_admin_auth') !== 'true') {
      navigate('/admin-login');
      return;
    }
    loadData();
    
    // Smart Lifecycle Interval (Check every 10 seconds for real-time vibe)
    const interval = setInterval(async () => {
      const now = new Date();
      loadData(); // Sync both products and messages
      
      const { data } = await supabase.from('products').select('*');
      if (!data) return;
      
      let deletedCount = 0;
      for (const p of data) {
         const expireDate = new Date(p.expire_at);
         const isExpired = now > expireDate;
         
         const inactiveTooLong = p.status === 'inactive' && p.inactive_at && new Date() > addDays(new Date(p.inactive_at), 5);
         
         if (isExpired || inactiveTooLong) {
            await supabase.from('products').delete().eq('id', p.id);
            deletedCount++;
         }
      }
      
      if (deletedCount > 0) {
        showNoti(`Sản phẩm đã hết hạn và bị xóa tự động (${deletedCount} cái)`);
        loadData();
      }
    }, 10000);
    
    return () => clearInterval(interval);
  }, [navigate]);

  const showNoti = (msg) => {
    setNoti(msg);
    setTimeout(() => setNoti(''), 3500);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.price || !formData.link) return;
    
    const now = new Date();
    const expireAt = addDays(now, 30);
    
    let submitLink = formData.link;
    if (!submitLink.startsWith('http://') && !submitLink.startsWith('https://')) {
      submitLink = 'https://' + submitLink;
    }

    const newProduct = {
      name: formData.name,
      description: formData.description,
      price: formData.price,
      link: submitLink,
      image: formData.image || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=600',
      status: 'active',
      created_at: now.toISOString(),
      expire_at: expireAt.toISOString()
    };
    
    const { error } = await supabase.from('products').insert([newProduct]);
    if (!error) {
       showNoti('Đã thêm sản phẩm thành công!');
       setFormData({ name: '', description: '', price: '', link: '', image: '' });
       loadData();
    } else {
       showNoti('Lỗi CSDL: ' + error.message);
       console.error(error);
    }
  };

  const handleImagePaste = (e) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        const file = items[i].getAsFile();
        const reader = new FileReader();
        reader.onload = (evt) => {
          setFormData(prev => ({...prev, image: evt.target.result}));
        };
        reader.readAsDataURL(file);
        e.preventDefault();
        break;
      }
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      setFormData(prev => ({...prev, image: evt.target.result}));
    };
    reader.readAsDataURL(file);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      const bstr = evt.target.result;
      const wb = xlsx.read(bstr, { type: 'binary' });
      const wsname = wb.SheetNames[0];
      const ws = wb.Sheets[wsname];
      const data = xlsx.utils.sheet_to_json(ws);
      
      const now = new Date();
      const newProducts = data.map(item => ({
        name: item['Tên sản phẩm'] || item.name || item.Name || 'Sản phẩm mới',
        description: item['Giới thiệu'] || item.description || '',
        price: item['Giá'] || item.price || 'Miễn phí',
        link: item['Link affiliate'] || item.link || 'https://shopee.vn/',
        image: item['Hình ảnh'] || 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&q=80&w=600',
        status: 'active',
        created_at: now.toISOString(),
        expire_at: addDays(now, 30).toISOString()
      }));

      if (newProducts.length > 0) {
        const { error } = await supabase.from('products').insert(newProducts);
        if (!error) {
           showNoti(`Đã import thành công ${newProducts.length} sản phẩm!`);
           loadData();
        } else {
           showNoti('Lỗi import CSDL: ' + error.message);
        }
      }
    };
    reader.readAsBinaryString(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDelete = async (id) => {
    await supabase.from('products').delete().eq('id', id);
    showNoti('Đã xóa sản phẩm.');
    loadData();
  };

  const handleRefresh = async (id) => {
    const expireAt = addDays(new Date(), 30);
    await supabase.from('products').update({ expire_at: expireAt.toISOString(), status: 'active', inactive_at: null }).eq('id', id);
    showNoti('Đã gia hạn +30 ngày cho sản phẩm.');
    loadData();
  };
  
  const handleToggleInactive = async (p) => {
    if (p.status === 'active') {
       await supabase.from('products').update({ status: 'inactive', inactive_at: new Date().toISOString() }).eq('id', p.id);
       showNoti('Đã đánh dấu báo lỗi / Link hỏng (Inactive).');
    } else {
       await supabase.from('products').update({ status: 'active', inactive_at: null }).eq('id', p.id);
       showNoti('Đã khôi phục trạng thái hoàn toàn (Active).');
    }
    loadData();
  };

  const handleTogglePriority = async (p) => {
    await supabase.from('products').update({ is_priority: !p.is_priority }).eq('id', p.id);
    showNoti(p.is_priority ? 'Đã gỡ thẻ NEW.' : 'Đã gắn thẻ NEW ưu tiên.');
    loadData();
  };

  const handleUpdateBrand = async () => {
    if (!brandName.trim()) return;
    await supabase.from('settings').upsert({ key: 'brand_name', value: brandName });
    showNoti('Đã cập nhật tên Website thành công!');
    // Allow local storage or just real-time refresh (page refresh works too)
  };

  const logout = () => {
    localStorage.removeItem('shophemer_admin_auth');
    navigate('/admin-login');
  };

  return (
    <div className="min-h-screen relative p-4 sm:p-8 pb-32 overflow-x-hidden text-white bg-slate-900">
      {noti && (
        <div className="fixed top-8 right-8 z-50 bg-blue-600 text-white px-8 py-4 rounded-xl shadow-2xl shadow-blue-500/40 animate-bounce flex items-center gap-2 font-medium">
          <CheckCircle className="w-5 h-5 text-white/80" /> {noti}
        </div>
      )}

      <div className="max-w-6xl mx-auto glass-panel border border-white/10 rounded-3xl p-6 sm:px-10 mb-8 flex flex-col sm:flex-row justify-between items-center bg-slate-800/80 shadow-2xl">
        <h1 className="text-3xl font-black tracking-tight flex-1 text-center sm:text-left bg-gradient-to-r from-white to-gray-400 text-transparent bg-clip-text">Công việc của Admin</h1>
        <button onClick={logout} className="mt-4 sm:mt-0 px-6 py-2.5 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded-xl transition-all font-bold text-sm shadow-lg shadow-red-500/5">Đăng xuất</button>
      </div>

      <div className="max-w-6xl mx-auto glass-panel rounded-3xl p-6 sm:p-10 border border-white/5 shadow-2xl space-y-12 bg-slate-800/50">
        <div className="bg-white/5 border border-white/10 p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 mt-[-10px] shadow-inner">
            <div className="flex-1">
               <h3 className="font-bold text-white mb-1">Cấu hình Tên Website (Brand Name)</h3>
               <p className="text-xs text-gray-400">Thay đổi tên xuất hiện trên thanh Header/Footer ở Trang Chủ.</p>
            </div>
            <div className="flex items-center gap-3">
               <input type="text" value={brandName} onChange={e => setBrandName(e.target.value)} className="bg-black/40 border border-white/10 rounded-xl px-5 py-3 outline-none text-white font-bold w-full md:w-64 focus:ring-2 focus:ring-blue-500/50" placeholder="Shop Hermet..." />
               <button onClick={handleUpdateBrand} className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all shadow-lg flex-shrink-0">Cập nhật</button>
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="bg-white/5 rounded-3xl p-8 border border-white/10 relative">
             <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
               <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-500 flex items-center justify-center">+</div>
               Thêm Sản Phẩm Mới
             </h2>
             <form onSubmit={handleAdd} className="space-y-5">
               <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Product Name (Tên sản phẩm)</label>
                  <input type="text" required value={formData.name} onChange={e=>setFormData({...formData, name: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-5 py-3 outline-none focus:ring-2 focus:ring-blue-500/50 hover:bg-black/50 transition-all font-medium" placeholder="VD: Balo chống nước..." />
               </div>
               <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Description (Giới thiệu sản phẩm)</label>
                  <textarea value={formData.description} onChange={e=>setFormData({...formData, description: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-5 py-3 outline-none focus:ring-2 focus:ring-blue-500/50 h-28 resize-none hover:bg-black/50 transition-all text-sm" placeholder="Nhập mô tả chi tiết..." />
               </div>
               <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Price (Giá)</label>
                  <input type="text" required value={formData.price} onChange={e=>setFormData({...formData, price: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-5 py-3 outline-none focus:ring-2 focus:ring-blue-500/50 hover:bg-black/50 transition-all font-medium text-green-400" placeholder="VD: 549.000đ" />
               </div>
               <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Affiliate Link (Redirect to Shopee)</label>
                  <input type="text" required value={formData.link} onChange={e=>setFormData({...formData, link: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-5 py-3 outline-none focus:ring-2 focus:ring-blue-500/50 hover:bg-black/50 transition-all text-blue-400" placeholder="https://shope.ee/... (Hoặc nhập shopee...)" />
               </div>
               <div onPaste={handleImagePaste}>
                  <label className="block text-sm font-medium text-gray-400 mb-2 flex items-center justify-between">
                     <span>Hình ảnh (Paste trực tiếp, Upload, hoặc Link)</span>
                     {formData.image && (
                       <button type="button" onClick={() => setFormData({...formData, image: ''})} className="text-xs text-red-500 hover:text-red-400 px-2 py-1 bg-red-500/10 rounded-lg">Xóa ảnh</button>
                     )}
                  </label>
                  {formData.image && formData.image.startsWith('data:image') && (
                     <div className="mb-4 w-full h-40 rounded-xl overflow-hidden border border-white/10 group relative">
                       <img src={formData.image} alt="Preview" className="w-full h-full object-cover" />
                       <div className="absolute inset-0 bg-blue-500/20 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity"></div>
                     </div>
                  )}
                  <div className="flex gap-3">
                     <input type="text" value={formData.image.startsWith('data:image') ? '[Ảnh tùy chỉnh đã được Upload/Dán]' : formData.image} onChange={e=> {
                         if (formData.image.startsWith('data:image')) return;
                         setFormData({...formData, image: e.target.value})
                     }} className="flex-1 w-full bg-black/40 border border-white/10 rounded-xl px-5 py-3 outline-none focus:ring-2 focus:ring-blue-500/50 hover:bg-black/50 transition-all text-gray-300 shadow-inner" placeholder="Tự động Upload khi Ctrl+V / Chụp Ảnh, hoặc Dán Link Ảnh..." />
                     
                     <label className="flex-shrink-0 cursor-pointer bg-blue-500/20 text-blue-400 hover:bg-blue-500 hover:text-white px-6 flex items-center justify-center rounded-xl transition-all font-bold text-sm shadow-lg border border-blue-500/30">
                        <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                        Tải Ảnh
                     </label>
                  </div>
               </div>
               <button type="submit" className="w-full py-4 mt-4 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-black text-lg tracking-wider rounded-xl transition-all shadow-lg shadow-blue-500/30 active:scale-[0.98]">
                 ADD PRODUCT
               </button>
             </form>
          </div>

          <div className="bg-white/5 rounded-3xl p-8 border border-white/10 h-fit space-y-8 relative">
             <div>
               <h2 className="text-xl font-bold text-white mb-6">Nhập kho Excel / CSV</h2>
               <div className="border border-dashed border-gray-600 hover:border-blue-500 hover:bg-blue-500/5 rounded-3xl p-10 text-center transition-all duration-300 group relative cursor-pointer shadow-inner">
                  <input type="file" ref={fileInputRef} accept=".xlsx, .csv" onChange={handleFileUpload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-green-500 to-emerald-400 text-white flex items-center justify-center mx-auto mb-4 shadow-lg shadow-green-500/30 group-hover:scale-110 transition-transform duration-300">
                    <ExternalLink className="w-8 h-8" />
                  </div>
                  <h3 className="font-bold text-white mb-1 text-base">Upload file Excel để thêm</h3>
                  <p className="text-gray-400 text-xs tracking-wide">Tự động convert (.xlsx, .csv)</p>
               </div>
             </div>
             
             {/* Chat Listeners Box */}
             <div className="border border-white/10 rounded-3xl bg-black/20 overflow-hidden flex flex-col h-[320px] shadow-inner">
                <div className="p-4 bg-gradient-to-r from-blue-600/20 to-purple-600/20 border-b border-white/5 flex justify-between items-center backdrop-blur-md">
                   <h3 className="font-bold text-blue-300 flex items-center gap-2 text-sm tracking-wide uppercase">
                      <MessageCircle className="w-4 h-4" />
                      Lắng nghe User
                   </h3>
                   <span className="text-[10px] font-bold text-green-400 bg-green-500/10 px-2 py-1 rounded-md flex items-center gap-1 border border-green-500/20"><span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>LIVE</span>
                </div>
                
                <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                  {messages.length === 0 ? (
                    <div className="text-center text-gray-500 text-sm mt-10">Chưa có tin nhắn nào...</div>
                  ) : (
                    messages.map((msg) => (
                      <div key={msg.id} className="bg-white/5 border border-white/5 rounded-2xl p-4 hover:bg-white/10 transition-colors">
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-bold text-sm text-blue-400 flex items-center gap-2">
                             <div className="w-5 h-5 rounded-full bg-blue-500/20 flex items-center justify-center text-[10px]">{msg.sender.charAt(0).toUpperCase()}</div>
                             {msg.sender === 'Guest' ? 'Khách Vãng Lai' : msg.sender}
                          </span>
                          <span className="text-[10px] font-medium text-gray-500 bg-black/30 px-2 py-0.5 rounded-full">{new Date(msg.created_at).toLocaleTimeString('vi-VN', {hour: '2-digit', minute:'2-digit'})}</span>
                        </div>
                        <p className="text-sm text-gray-300 leading-relaxed font-medium pl-1">{msg.content}</p>
                      </div>
                    ))
                  )}
                </div>
             </div>

          </div>
        </div>

        <div className="bg-black/20 rounded-3xl p-6 sm:p-8 border border-white/5">
           <div className="flex justify-between items-center border-b border-white/10 pb-5 mb-6">
              <h2 className="text-2xl font-black text-white">Quản lý kho hiện hành <span className="text-blue-500 ml-2">({products.length})</span></h2>
              <button onClick={loadData} className="flex items-center gap-2 px-4 py-2 bg-blue-500/20 text-blue-400 font-bold rounded-xl text-sm hover:bg-blue-500/30 transition-colors shadow-inner"><RefreshCw className="w-4 h-4"/> Sync DB</button>
           </div>
           
           <div className="hidden md:grid grid-cols-12 gap-6 text-sm font-bold text-gray-500 uppercase tracking-widest mb-4 px-6">
              <div className="col-span-3">Sản phẩm Info</div>
              <div className="col-span-3">Chẩn Số Status</div>
              <div className="col-span-3">Đếm ngược giờ</div>
              <div className="col-span-3 text-right">Menu Tác vụ</div>
           </div>

           <div className="space-y-4">
             {products.map(p => {
               const daysLeft = differenceInDays(new Date(p.expire_at), new Date());
               const isExpiringSoon = daysLeft > 0 && daysLeft <= 5;
               const isExpired = daysLeft <= 0;
               
               let statusColor = "bg-green-500";
               let statusText = "Active (Online)";
               
               if (p.status === 'inactive') {
                 statusColor = "bg-red-500";
                 statusText = "Inactive (Khóa Cứng)";
               } else if (isExpired) {
                 statusColor = "bg-gray-500";
                 statusText = "Đã Quá Hạn";
               } else if (isExpiringSoon) {
                 statusColor = "bg-yellow-500";
                 statusText = "Cảnh Báo Hết Hạn";
               }
               
               return (
                 <div key={p.id} className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center bg-white/5 border border-white/10 rounded-2xl p-5 hover:bg-white/10 hover:border-blue-500/30 transition-all duration-300">
                    <div className="col-span-1 md:col-span-3">
                       <h3 className="font-bold text-white text-lg truncate" title={p.name}>{p.name}</h3>
                       <p className="text-sm font-medium text-green-400 mt-1">{p.price}</p>
                    </div>
                    
                    <div className="col-span-1 md:col-span-3 flex items-center gap-3">
                       <span className={`w-3 h-3 rounded-full ${statusColor} shadow-[0_0_10px_currentColor] animate-pulse`}></span>
                       <span className={`font-bold ${statusColor.replace('bg-', 'text-')}`}>{statusText}</span>
                    </div>

                    <div className="col-span-1 md:col-span-3">
                       {p.status === 'inactive' ? (
                          <span className="text-sm font-bold text-red-500 flex items-center gap-2"><Link2Off className="w-4 h-4"/>Bị xoá do Inactive</span>
                       ) : isExpired ? (
                          <span className="text-sm font-bold text-gray-500 line-through">Đã bị vô hiệu hóa</span>
                       ) : (
                          <span className={`text-sm font-bold flex items-center gap-2 ${isExpiringSoon ? 'text-yellow-400' : 'text-gray-300'}`}>
                             <Clock className="w-4 h-4" /> Còn lại: {daysLeft} ngày
                          </span>
                       )}
                    </div>
                    
                    <div className="col-span-1 md:col-span-3 flex items-center justify-end gap-3">
                       <a href={p.link} target="_blank" rel="noreferrer" className="px-4 py-2 bg-slate-700 text-white rounded-lg text-sm font-bold hover:bg-blue-600 transition-colors">
                         Xem SP
                       </a>
                       <button onClick={() => handleTogglePriority(p)} className={`p-2.5 rounded-xl transition-colors ${p.is_priority ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/30' : 'bg-gray-500/10 text-gray-400 hover:bg-indigo-500/30'}`} title={p.is_priority ? "Bỏ thẻ NEW" : "Gắn thẻ Ưu tiên (NEW)"}>
                         <div className="flex items-center gap-1 font-black text-[10px]"><span className="text-xs">★</span> NEW</div>
                       </button>
                       <button onClick={() => handleToggleInactive(p)} className="p-2.5 bg-yellow-500/10 text-yellow-500 rounded-xl hover:bg-yellow-500 hover:text-white transition-colors" title="Gắn cờ link hỏng (Inactive)">
                         <Link2Off className="w-5 h-5" />
                       </button>
                       <button onClick={() => handleRefresh(p.id)} className="p-2.5 bg-green-500/10 text-green-500 rounded-xl hover:bg-green-500 hover:text-white transition-colors" title="Bơm máu 30 ngày (Refresh)">
                         <RefreshCw className="w-5 h-5" />
                       </button>
                       <button onClick={() => handleDelete(p.id)} className="p-2.5 bg-red-500/10 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-colors" title="Delete vĩnh viễn">
                         <Trash2 className="w-5 h-5" />
                       </button>
                    </div>
                 </div>
               );
             })}
           </div>
        </div>
      </div>
    </div>
  );
}
