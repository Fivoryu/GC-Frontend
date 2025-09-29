import React from 'react';

interface BarChartProps {
  title: string;
  data: Array<{
    label: string;
    value: number;
    color?: string;
  }>;
  className?: string;
}

export const BarChart: React.FC<BarChartProps> = ({
  title,
  data,
  className = ''
}) => {
  const maxValue = Math.max(...data.map(d => d.value));
  const chartHeight = 200;
  const chartWidth = 400;

  return (
    <div className={`bg-white rounded-lg shadow-sm border border-secondary-200 p-6 ${className}`}>
      <h3 className="text-lg font-semibold text-secondary-900 font-heading mb-4">{title}</h3>
      <div className="flex items-end justify-between h-48 space-x-2">
        {data.map((item, index) => {
          const height = maxValue > 0 ? (item.value / maxValue) * chartHeight : 0;
          const color = item.color || '#10B981'; // Default green

          return (
            <div key={index} className="flex-1 flex flex-col items-center">
              <div className="w-full flex justify-center mb-2">
                <div
                  className="w-8 bg-primary-500 rounded-t transition-all duration-300 hover:bg-primary-600"
                  style={{
                    height: `${height}px`,
                    backgroundColor: color
                  }}
                />
              </div>
              <span className="text-xs text-secondary-600 text-center max-w-16 truncate">
                {item.label}
              </span>
              <span className="text-sm font-medium text-secondary-900 mt-1">
                {item.value}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};