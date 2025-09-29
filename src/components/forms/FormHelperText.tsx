import React from 'react';

interface FormHelperTextProps {
  children: React.ReactNode;
  className?: string;
}

const FormHelperText: React.FC<FormHelperTextProps> = ({ children, className = '' }) => {
  return (
    <p className={`mt-1 text-sm text-secondary-500 ${className}`}>
      {children}
    </p>
  );
};

export default FormHelperText;