import React from 'react';

interface FormErrorMessageProps {
  children: React.ReactNode;
  className?: string;
}

const FormErrorMessage: React.FC<FormErrorMessageProps> = ({ children, className = '' }) => {
  return (
    <p className={`mt-1 text-sm text-red-600 ${className}`}>
      {children}
    </p>
  );
};

export default FormErrorMessage;