import React from 'react';

interface FormLabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  required?: boolean;
}

const FormLabel: React.FC<FormLabelProps> = ({ children, required, className = '', ...props }) => {
  return (
    <label className={`block text-sm font-medium text-secondary-700 ${className}`} {...props}>
      {children}
      {required && <span className="text-red-500 ml-1">*</span>}
    </label>
  );
};

export default FormLabel;