import React from 'react';

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'error';
  timestamp: string;
  isRead?: boolean;
}

interface NotificationWidgetProps {
  title: string;
  notifications: NotificationItem[];
  className?: string;
}

export const NotificationWidget: React.FC<NotificationWidgetProps> = ({
  title,
  notifications,
  className = ''
}) => {
  const getTypeStyles = (type: string) => {
    const styles = {
      info: 'border-blue-200 bg-blue-50',
      warning: 'border-yellow-200 bg-yellow-50',
      success: 'border-green-200 bg-green-50',
      error: 'border-red-200 bg-red-50'
    };
    return styles[type as keyof typeof styles] || styles.info;
  };

  const getTypeIcon = (type: string) => {
    const icons = {
      info: (
        <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      warning: (
        <svg className="w-5 h-5 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
        </svg>
      ),
      success: (
        <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      error: (
        <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      )
    };
    return icons[type as keyof typeof icons] || icons.info;
  };

  return (
    <div className={`bg-white rounded-lg shadow-sm border border-secondary-200 ${className}`}>
      <div className="p-6 border-b border-secondary-200">
        <h3 className="text-lg font-semibold text-secondary-900 font-heading">{title}</h3>
      </div>
      <div className="max-h-96 overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="p-6 text-center text-secondary-500">
            No hay notificaciones
          </div>
        ) : (
          <div className="divide-y divide-secondary-200">
            {notifications.map((notification) => (
              <div
                key={notification.id}
                className={`p-4 ${getTypeStyles(notification.type)} ${!notification.isRead ? 'border-l-4 border-l-current' : ''}`}
              >
                <div className="flex items-start">
                  <div className="mr-3 mt-0.5">
                    {getTypeIcon(notification.type)}
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-medium text-secondary-900 mb-1">
                      {notification.title}
                    </h4>
                    <p className="text-sm text-secondary-600 mb-2">
                      {notification.message}
                    </p>
                    <span className="text-xs text-secondary-500">
                      {notification.timestamp}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};