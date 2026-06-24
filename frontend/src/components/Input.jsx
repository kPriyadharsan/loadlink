import React, { forwardRef } from 'react';

export const Input = forwardRef(({
  label,
  name,
  type = 'text',
  placeholder,
  value,
  onChange,
  error,
  icon: Icon,
  className = '',
  required = false,
  ...props
}, ref) => {
  return (
    <div className={`flex flex-col w-full gap-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={name}
          className="text-sm font-semibold text-slate-700 dark:text-slate-300 select-none"
        >
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <div className="relative flex items-center">
        {Icon && (
          <div className="absolute left-4 text-slate-400 pointer-events-none transition-colors">
            <Icon className="w-5 h-5" />
          </div>
        )}
        <input
          ref={ref}
          id={name}
          name={name}
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          className={`w-full px-4 py-3 rounded-xl border bg-slate-50/30 dark:bg-slate-950/20 text-slate-900 dark:text-slate-100 transition-all duration-300 outline-none placeholder-slate-400 dark:placeholder-slate-650
            ${Icon ? 'pl-11' : 'pl-4'}
            ${
              error
                ? 'border-rose-400 dark:border-rose-500/50 focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10'
                : 'border-slate-200/80 dark:border-slate-800/80 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:bg-white dark:focus:bg-slate-900/70'
            }
          `}
          {...props}
        />
      </div>
      {error && (
        <span className="text-xs font-medium text-red-500 mt-0.5 animate-fadeIn">
          {error}
        </span>
      )}
    </div>
  );
});

Input.displayName = 'Input';
