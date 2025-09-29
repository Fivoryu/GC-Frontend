import React from 'react';

const Navbar: React.FC = () => {
  return (
    <nav className="bg-white shadow-md px-6 py-4 flex justify-between items-center">
      <div className="flex items-center">
        <h1 className="text-xl font-bold text-secondary-800 font-heading">Gestión de Condominios</h1>
      </div>
      <div className="flex items-center space-x-4">
        <button className="text-secondary-600 hover:text-secondary-800">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5v-5zM4.868 12.683A17.925 17.925 0 0112 21c7.962 0 12-1.21 12-2.683m-12 2.683a17.925 17.925 0 01-7.132-8.317M12 21c4.411 0 8-4.03 8-9s-3.589-9-8-9-8 4.03-8 9a9.06 9.06 0 001.832 5.683L4 21l4.868-8.317z" />
          </svg>
        </button>
        <div className="flex items-center space-x-2">
          <img src="/avatar-placeholder.png" alt="Usuario" className="w-8 h-8 rounded-full" />
          <span className="text-secondary-700">Admin</span>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;