import { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';

const categories = [
  { id: 'all', name: '全部', icon: '🔥' },
  { id: 'veg', name: '蔬菜', icon: '🥬' },
  { id: 'fruit', name: '水果', icon: '🍎' },
  { id: 'melon', name: '瓜果', icon: '🍉' },
  { id: 'seafood', name: '海鲜', icon: '🦐' },
  { id: 'grocery', name: '杂货', icon: '🧂' },
];

function App() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [products, setProducts] = useState([]);

  useEffect(() => {
    async function fetchProducts() {
      // 尝试获取数据
      const { data, error } = await supabase.from('products').select('*');
      
      if (error) {
        // 如果有错误，直接弹窗显示
        alert("数据库报错了: " + error.message);
      } else {
        // 如果成功，弹窗提示拿到了几条数据
        
        setProducts(data);
      }
    }
    fetchProducts();
  }, []);

  const filteredProducts = products.filter(
    (product) => activeCategory === 'all' || product.category === activeCategory
  );

  return (
    <div className="flex flex-col h-screen bg-gray-50 font-sans">
      <header className="bg-green-600 text-white p-4 shadow-md">
        <h1 className="text-xl font-bold">CK Enterprise</h1>
        <p className="text-sm mt-1 opacity-90">📢 今日配送：下午2点前下单当天送</p>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-24 bg-white overflow-y-auto border-r">
          {categories.map((cat) => (
            <div
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`p-4 text-center cursor-pointer transition-colors ${
                activeCategory === cat.id
                  ? 'bg-green-100 text-green-700 font-bold border-l-4 border-green-600'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <div className="text-xl mb-1">{cat.icon}</div>
              <div className="text-sm">{cat.name}</div>
            </div>
          ))}
        </aside>

        <main className="flex-1 p-2 overflow-y-auto">
          <div className="grid grid-cols-2 gap-2">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className={`bg-white p-2 rounded-lg shadow-sm flex flex-col ${
                  !product.in_stock ? 'opacity-50 grayscale' : ''
                }`}
              >
                <div className="w-full h-24 bg-gray-200 rounded mb-2 flex items-center justify-center text-gray-400 text-xs overflow-hidden">
                  {product.image_url ? (
                    <img src={product.image_url} alt={product.name} className="w-full h-full object-cover rounded" />
                  ) : (
                    '暂无图片'
                  )}
                </div>
                
                <h3 className="text-sm font-bold text-gray-800 truncate">{product.name}</h3>
                <div className="mt-auto pt-2 flex justify-between items-end">
                  <p className="text-green-600 font-bold text-sm">
                    RM {Number(product.price).toFixed(2)}
                    <span className="text-xs text-gray-500 font-normal"> / {product.unit}</span>
                  </p>
                  {product.in_stock ? (
                    <span className="text-xs text-green-500 bg-green-50 px-1 rounded">有货</span>
                  ) : (
                    <span className="text-xs text-red-500 bg-red-50 px-1 rounded">售罄</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
