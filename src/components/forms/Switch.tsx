import React, { forwardRef } from 'react';

interface SwitchProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  error?: string;
  helperText?: string;
}

const Switch = forwardRef<HTMLInputElement, SwitchProps>(
  ({ label, error, helperText, className = '', ...props }, ref) => {
    return (
      <div className="mb-4">
        <div className="flex items-center">
          <input
            ref={ref}
            type="checkbox"
            className="sr-only"
            {...props}
          />
          <div
            className={`relative inline-block w-10 mr-2 align-middle select-none transition duration-200 ease-in ${
              props.checked ? 'bg-primary-600' : 'bg-secondary-300'
            } rounded-full h-6`}
            onClick={() => props.onChange?.({ target: { checked: !props.checked } } as any)}
          >
            <span
              className={`absolute block w-4 h-4 bg-white rounded-full transition-transform duration-200 ease-in ${
                props.checked ? 'translate-x-5' : 'translate-x-1'
              } top-1`}
            />
          </div>
          {label && <label className="text-sm font-medium text-secondary-700">{label}</label>}
        </div>
        {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
        {helperText && !error && <p className="mt-1 text-sm text-secondary-500">{helperText}</p>}
      </div>
    );
  }
);

Switch.displayName = 'Switch';

export default Switch;