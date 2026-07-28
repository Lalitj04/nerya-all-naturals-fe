import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AdminProducts } from './AdminProducts';
import { AdminInventory } from './AdminInventory';
import { AdminCategories } from './AdminCategories';
import { AdminOrders } from './AdminOrders';
import { AdminUsers } from './AdminUsers';
import { AdminBlog } from './AdminBlog';
import { AdminMedia } from './AdminMedia';
import './Admin.css';

const TABS = [
  { id: 'products', label: 'Products', Component: AdminProducts },
  { id: 'inventory', label: 'Inventory', Component: AdminInventory },
  { id: 'categories', label: 'Categories', Component: AdminCategories },
  { id: 'orders', label: 'Orders', Component: AdminOrders },
  { id: 'blog', label: 'Blog', Component: AdminBlog },
  { id: 'media', label: 'Media', Component: AdminMedia },
  { id: 'users', label: 'Users', Component: AdminUsers },
];

const Admin = () => {
  const [activeTab, setActiveTab] = useState('products');
  const ActiveComponent =
    TABS.find((t) => t.id === activeTab)?.Component || AdminProducts;

  return (
    <div className="admin-page">
      <div className="admin-header">
        <Link to="/" className="admin-back">← Back to Store</Link>
        <h1 className="admin-title">Admin Panel</h1>
        <p className="admin-subtitle">Manage the store</p>
      </div>

      <div className="admin-tabs">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`admin-tab ${activeTab === t.id ? 'active' : ''}`}
            onClick={() => setActiveTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <ActiveComponent />
    </div>
  );
};

export { Admin };
