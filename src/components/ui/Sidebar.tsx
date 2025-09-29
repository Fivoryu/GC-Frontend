import React, { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { getMenuItems, MenuItem } from '../../config/menuConfig.tsx';
import { MdExpandMore, MdExpandLess } from 'react-icons/md';
import { useNavigate, useLocation } from 'react-router-dom';

const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Inicializar elementos expandidos basados en la ruta actual
  const [expandedItems, setExpandedItems] = useState<Set<string>>(() => {
    const menuItems = user ? getMenuItems(user.role) : [];
    const expanded = new Set<string>();

    const findActiveParents = (items: MenuItem[]): void => {
      for (const item of items) {
        if (item.children) {
          const hasActiveChild = item.children.some(child =>
            child.path && (location.pathname === child.path || location.pathname.startsWith(child.path + '/'))
          );
          if (hasActiveChild) {
            expanded.add(item.id);
          }
          findActiveParents(item.children);
        }
      }
    };

    findActiveParents(menuItems);
    return expanded;
  });

  const menuItems = user ? getMenuItems(user.role) : [];  

  const toggleExpanded = (itemId: string) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(itemId)) {
      newExpanded.delete(itemId);
    } else {
      newExpanded.add(itemId);
    }
    setExpandedItems(newExpanded);
  };

  const handleMenuClick = (item: MenuItem) => {
    console.log('=== MENU CLICK DEBUG ===');
    console.log('Item clicked:', item.name);
    console.log('Item path:', item.path);
    console.log('Item has children:', !!(item.children && item.children.length > 0));
    console.log('Current location:', location.pathname);
    console.log('User role:', user?.role);
    
    if (item.children && item.children.length > 0) {
      // Es un menú padre, expandir/colapsar
      console.log('Toggling expansion for:', item.id);
      toggleExpanded(item.id);
    } else if (item.path) {
      // Es un elemento con ruta, navegar
      console.log('Attempting navigation to:', item.path);
      navigate(item.path);
      console.log('Navigation called');
    } else {
      console.log('No action defined for item:', item.name);
    }
    console.log('=== END DEBUG ===');
  };

  const isItemActive = (item: MenuItem): boolean => {
    if (item.path) {
      return location.pathname === item.path || location.pathname.startsWith(item.path + '/');
    }
    return false;
  };

  const isParentExpanded = (item: MenuItem): boolean => {
    return expandedItems.has(item.id);
  };

  const renderMenuItem = (item: MenuItem, level: number = 0) => {
    const isExpanded = isParentExpanded(item);
    const isActive = isItemActive(item);
    const hasChildren = item.children && item.children.length > 0;

    return (
      <div key={item.id}>
        <button
          onClick={() => handleMenuClick(item)}
          className={`w-full flex items-center justify-between px-4 py-3 text-sm font-medium rounded-lg transition-colors duration-200 ${
            isActive && !hasChildren
              ? 'bg-primary-100 text-primary-700 border-r-2 border-primary-500'
              : 'text-secondary-600 hover:bg-secondary-100 hover:text-secondary-800'
          }`}
          style={{ paddingLeft: `${16 + level * 12}px` }}
        >
          <div className="flex items-center space-x-3">
            <span className="text-lg">{item.icon}</span>
            <span>{item.name}</span>
          </div>
          {hasChildren && (
            <span className="text-secondary-400">
              {isExpanded ? <MdExpandLess /> : <MdExpandMore />}
            </span>
          )}
        </button>

        {hasChildren && isExpanded && (
          <div className="ml-4">
            {item.children?.map(child => renderMenuItem(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  if (!user) {
    return null;
  }

  // ...existing code...

  return (
    <aside className="w-64 bg-white shadow-lg min-h-screen border-r border-secondary-200 flex flex-col">
      {/* Logo/Header */}
      <div className="flex items-center justify-center h-16 bg-primary-600 border-b border-primary-700">
        <h2 className="text-white font-bold text-lg font-heading">GC</h2>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 overflow-y-auto">
        <div className="space-y-1">
          {menuItems.map(item => renderMenuItem(item))}
        </div>
      </nav>

      {/* Footer */}
      <div className="px-4 py-4 border-t border-secondary-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
              <span className="text-primary-600 font-medium">
                {(user.first_name || user.email || 'U').charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <p className="font-medium text-secondary-800 text-sm">
                {`${user.first_name || ''} ${user.last_name || ''}`.trim() || user.email}
              </p>
              <p className="text-xs text-secondary-500">
                {user.role === 'ADMINISTRADOR' && 'Administrador'}
                {user.role === 'RESIDENTE' && 'Residente'}
                {user.role === 'SEGURIDAD' && 'Personal de Seguridad'}
                {user.role === 'MANTENIMIENTO' && 'Personal de Mantenimiento'}
                {user.role === 'INQUILINO' && 'Inquilino'}
              </p>
            </div>
          </div>
          <button
            onClick={logout}
            className="text-secondary-400 hover:text-secondary-600 p-1"
            title="Cerrar sesión"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;