import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  shadow?: 'none' | 'sm' | 'md' | 'lg';
  border?: boolean;
  rounded?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  background?: 'white' | 'gray' | 'transparent';
}

const Card: React.FC<CardProps> = ({
  children,
  className = '',
  padding = 'md',
  shadow = 'sm',
  border = true,
  rounded = 'lg',
  background = 'white'
}) => {
  // Clases base
  let cardClasses = 'card';
  
  // Padding
  const paddingClasses = {
    none: '',
    sm: 'p-2',
    md: 'p-4',
    lg: 'p-6'
  };
  
  // Shadow
  const shadowClasses = {
    none: '',
    sm: 'shadow-sm',
    md: 'shadow-md',
    lg: 'shadow-lg'
  };
  
  // Border
  const borderClasses = border ? 'border border-secondary-200' : '';
  
  // Rounded
  const roundedClasses = {
    none: '',
    sm: 'rounded-sm',
    md: 'rounded-md',
    lg: 'rounded-lg',
    xl: 'rounded-xl'
  };
  
  // Background
  const backgroundClasses = {
    white: 'bg-white',
    gray: 'bg-gray-50',
    transparent: 'bg-transparent'
  };
  
  // Combinar todas las clases
  const finalClasses = [
    backgroundClasses[background],
    paddingClasses[padding],
    shadowClasses[shadow],
    borderClasses,
    roundedClasses[rounded],
    className
  ].filter(Boolean).join(' ');

  return (
    <div className={finalClasses}>
      {children}
    </div>
  );
};

export default Card;