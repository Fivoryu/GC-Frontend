import React from 'react';

interface ListItem {
  id: string;
  title: string;
  subtitle?: string;
  status?: string;
  statusColor?: 'green' | 'yellow' | 'red' | 'blue' | 'gray';
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

interface ListWidgetProps {
  title: string;
  items: ListItem[];
  emptyMessage?: string;
  className?: string;
}

export const ListWidget: React.FC<ListWidgetProps> = ({
  title,
  items,
  emptyMessage = 'No hay elementos para mostrar',
  className = ''
}) => {
  const getStatusColor = (status: string) => {
    const colors = {
      green: 'bg-green-100 text-green-800',
      yellow: 'bg-yellow-100 text-yellow-800',
      red: 'bg-red-100 text-red-800',
      blue: 'bg-blue-100 text-blue-800',
      gray: 'bg-gray-100 text-gray-800'
    };
    return colors[status as keyof typeof colors] || colors.gray;
  };

  return (
    <div className={`bg-white rounded-lg shadow-sm border border-secondary-200 ${className}`}>
      <div className="p-6 border-b border-secondary-200">
        <h3 className="text-lg font-semibold text-secondary-900 font-heading">{title}</h3>
      </div>
      <div className="divide-y divide-secondary-200">
        {items.length === 0 ? (
          <div className="p-6 text-center text-secondary-500">
            {emptyMessage}
          </div>
        ) : (
          items.map((item) => (
            <div key={item.id} className="p-4 hover:bg-secondary-50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center flex-1">
                  {item.icon && (
                    <div className="mr-3 text-secondary-400">
                      {item.icon}
                    </div>
                  )}
                  <div className="flex-1">
                    <h4 className="text-sm font-medium text-secondary-900">{item.title}</h4>
                    {item.subtitle && (
                      <p className="text-sm text-secondary-500 mt-1">{item.subtitle}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {item.status && (
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(item.statusColor || 'gray')}`}>
                      {item.status}
                    </span>
                  )}
                  {item.action && (
                    <div>{item.action}</div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};