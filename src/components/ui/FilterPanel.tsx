import React from 'react';

interface FilterPanelProps {
  children: React.ReactNode;
  className?: string;
}

const FilterPanel: React.FC<FilterPanelProps> = ({ children, className = '' }) => {
  return (
    <div className={`bg-white p-4 border border-secondary-200 rounded-md shadow-sm ${className}`}>
      <h3 className="text-lg font-medium text-secondary-900 mb-4">Filtros</h3>
      <div className="space-y-4">
        {children}
      </div>
    </div>
  );
};

export default FilterPanel;