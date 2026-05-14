import React from 'react';
import { AlertCircle } from 'lucide-react';

const inputClass =
  "w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800/50 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm transition-all duration-200";

const labelClass =
  "block text-xs font-bold text-gray-400 dark:text-gray-500  tracking-widest mb-2 ml-1";

export const Field = ({
  label,
  name,
  type = 'text',
  placeholder,
  icon: Icon,
  value,
  onChange,
  error,
  children,
  ...props
}) => {
  return (
    <div className="space-y-1">
      {label && (
        <label htmlFor={name} className={labelClass}>
          {label}
        </label>
      )}

      <div className="relative group">
        {Icon && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-500 transition-colors">
            <Icon size={18} />
          </div>
        )}

        {children ? (
          React.cloneElement(children, {
            id: name,
            name: name,
            value: value,
            onChange: onChange,
            className: `${inputClass} ${Icon ? 'pl-11' : ''} ${error ? 'border-red-400' : ''} ${children.props.className || ''}`
          })
        ) : (
          <input
            id={name}
            name={name}
            type={type}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            className={`${inputClass} ${Icon ? 'pl-11' : ''} ${error ? 'border-red-400' : ''}`}
            {...props}
          />
        )}
      </div>

      {error && (
        <div className="flex items-center gap-1 text-red-500 mt-1 animate-in slide-in-from-top-1">
          <AlertCircle size={12} />
          <p className="text-[11px] font-medium">{error}</p>
        </div>
      )}
    </div>
  );
};
