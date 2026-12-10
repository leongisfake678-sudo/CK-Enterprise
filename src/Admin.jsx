import { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';

function Admin() {
  const [products, setProducts] = useState([]);
  const [formData, setFormData] = useState({ name: '', category: 'veg', price: '', unit: '1kg' });
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  // 获取商品列表
  const fetchProducts = async () => {
    const { data } = await supabase.from('products').select('*').order('created_at', { ascending: false });
    if (data) setProducts(data);
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // 提交新增商品
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    let imageUrl = null;

    // 如果有选图片，先上传图片
    if (file) {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage.from('product-images').upload(fileName, file);
      
      if (uploadError) {
        alert('图片上传失败: ' + uploadError.message);
        setLoading(false);
        return;
      }
      const { data: urlData } = supabase.storage.from('product-images').getPublicUrl(fileName);
      imageUrl = urlData.publicUrl;
    }

    // 写入数据库
    const { error } = await supabase.from('products').insert([
      { name: formData.name, category: formData.category, price: parseFloat(formData.price), unit: formData.unit, image_url: imageUrl, in_stock: true }
    ]);

    if (error) {
      alert('保存失败: ' + error.message);
    } else {
      alert('添加成功！');
      setFormData({ name: '', category: 'veg', price: '', unit: '1kg' }); // 清空表单
      setFile(null);
      fetchProducts(); // 刷新列表
    }
    setLoading(false);
  };

  // 切换上下架状态
  const toggleStock = async (id, currentStatus) => {
    await supabase.from('products').update({ in_stock: !currentStatus }).eq('id', id);
    fetchProducts();
  };

  return (
    <div className="p-4 bg-gray-100 min-h-screen">
      <div className="max-w-md mx-auto">
        <h1 className="text-2xl font-bold mb-4 text-gray-800">店铺后台管理</h1>
        
        {/* 新增商品表单 */}
        <form onSubmit={handleSubmit} className="bg-white p-4 rounded shadow mb-6 flex flex-col gap-3">
          <h2 className="text-lg font-bold text-gray-700">新增商品</h2>
          
          <input required placeholder="商品名称 (如: 新鲜小白菜)" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="border p-2 rounded" />
          
          <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="border p-2 rounded">
            <option value="veg">蔬菜</option>
            <option value="fruit">水果</option>
            <option value="melon">瓜果</option>
            <option value="seafood">海鲜</option>
            <option value="grocery">杂货</option>
          </select>

          <input required type="number" step="0.01" placeholder="价格 (如: 3.50)" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} className="border p-2 rounded" />
          
          <input required placeholder="单位 (如: 1kg)" value={formData.unit} onChange={e => setFormData({...formData, unit: e.target.value})} className="border p-2 rounded" />
          
          <div className="flex flex-col">
            <label className="text-sm text-gray-600 mb-1">商品图片</label>
            <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} className="border p-2 rounded" />
          </div>

          <button disabled={loading} type="submit" className="bg-green-600 text-white p-2 rounded font-bold hover:bg-green-700">
            {loading ? '保存中...' : '保存并上架'}
          </button>
        </form>

        {/* 商品列表 */}
        <div className="bg-white p-4 rounded shadow">
          <h2 className="text-lg font-bold mb-2 text-gray-700">商品列表</h2>
          {products.length === 0 && <p className="text-gray-500">暂无商品</p>}
          
          <div className="flex flex-col gap-2">
            {products.map(p => (
              <div key={p.id} className="flex justify-between items-center border-b pb-2">
                <div>
                  <p className="font-bold text-gray-800">{p.name}</p>
                  <p className="text-sm text-gray-500">RM {p.price} / {p.unit}</p>
                </div>
                <button onClick={() => toggleStock(p.id, p.in_stock)} className={`px-3 py-1 rounded text-sm text-white ${p.in_stock ? 'bg-red-500 hover:bg-red-600' : 'bg-green-500 hover:bg-green-600'}`}>
                  {p.in_stock ? '设为售罄' : '设为有货'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Admin;