import React from "react";
import { useFormContext, UseFormRegister } from "react-hook-form";

export interface Option {
  value?: number | string | null;
  label: string;
  children?: Option[];
  isChild?: boolean;
}

interface SelectProps {
  options: Option[];
  placeholder?: string;
  className?: string;
  defaultValue?: string;
  register?: UseFormRegister<any>;
  name?: string;
  required?: boolean;
  disabled?: boolean;
  hint?: string;
  error?: boolean;
  success?: boolean;
  onChange?: (value: string) => void;
}

const Select: React.FC<SelectProps> = ({
  options,
  placeholder = "Select an option",
  className = "",
  defaultValue = "",
  register,
  name = "something",
  required = false,
  disabled = false,
  hint,
  error = false,
  success = false,
  onChange,
  ...props
}) => {
  // Manage the selected value

  let inputClasses = ` h-11 w-full rounded-lg border appearance-none px-4 py-2.5 text-sm shadow-theme-xs placeholder:text-gray-400 focus:outline-none focus:ring  dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 ${className}`;

  if (disabled) {
    inputClasses += ` text-gray-500 border-gray-300 bg-gray-100 cursor-not-allowed dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700`;
  } else if (error) {
    console.log(" error:", error);

    inputClasses += `  border-error-500 focus:border-error-300 focus:ring-error-500/20 dark:text-error-400 dark:border-error-500 dark:focus:border-error-800`;
  } else {
    inputClasses += ` bg-transparent text-gray-800 border-gray-300 focus:border-brand-300 focus:ring-brand-500/20 dark:border-gray-700 dark:text-white/90  dark:focus:border-brand-800`;
  }

  // Function to render options recursively
  const renderOptions = (options: Option[]): React.ReactNode => {
    return options.map((option) => (
      <React.Fragment key={`${option.value}-${option.label}`}>
        <option value={option.value as string} className={`text-gray-700 dark:bg-gray-900 dark:text-gray-400 ${option.isChild ? "pl-8" : ""}`}>
          {option.isChild ? "↳ " : ""}
          {option.label}
        </option>
        {option.children && renderOptions(option.children.map((child) => ({ ...child, isChild: true })))}
      </React.Fragment>
    ));
  };

  return (
    <>
      <select
        disabled={disabled}
        defaultValue={defaultValue}
        className={`h-11 w-full appearance-none rounded-lg border border-gray-300 bg-transparent px-4 py-2.5 pr-11 text-sm shadow-theme-xs placeholder:text-gray-400 focus:border-brand-300 focus:outline-none focus:ring focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 dark:focus:border-brand-800 ${"text-gray-800 dark:text-white/90"} ${className} ${inputClasses}`}
        {...(register ? register(name, { required }) : {})}
        {...props}
        onChange={(e) => {
          if (onChange) onChange(e.target.value);
        }}
      >
        {/* Placeholder option */}
        <option value="" disabled className="text-gray-700 dark:bg-gray-900 dark:text-gray-400">
          {placeholder}
        </option>
        {/* Map over options with hierarchy */}
        {renderOptions(options)}
      </select>
      {!disabled && hint && <p className={`mt-1.5 text-xs ${error ? "text-error-500" : success ? "text-success-500" : "text-gray-500"}`}>{hint}</p>}
    </>
  );
};

export default Select;

export const FormSelect = ({
  name,
  required,
  disabled,
  error,
  success,
  hint,
  className,
  placeholder,
  options,
  onChange,
}: {
  name: string;
  required?: boolean;
  disabled?: boolean;
  error?: boolean;
  success?: boolean;
  hint?: string;
  placeholder?: string;
  className?: string;
  options: Option[];
  onChange?: (value: string) => void;
}) => {
  const { register } = useFormContext();

  const registerOptions = {
    required: {
      value: required || false,
      message: `${String(name)[0].toUpperCase()}${String(name).slice(1)} is required`,
    },
  };

  let inputClasses = ` h-11 w-full rounded-lg border appearance-none px-4 py-2.5 text-sm shadow-theme-xs placeholder:text-gray-400 focus:outline-none focus:ring  dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 ${className}`;

  if (disabled) {
    inputClasses += ` text-gray-500 border-gray-300 bg-gray-100 cursor-not-allowed dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700`;
  } else if (error) {
    console.log(" error:", error);

    inputClasses += `  border-error-500 focus:border-error-300 focus:ring-error-500/20 dark:text-error-400 dark:border-error-500 dark:focus:border-error-800`;
  } else {
    inputClasses += ` bg-transparent text-gray-800 border-gray-300 focus:border-brand-300 focus:ring-brand-500/20 dark:border-gray-700 dark:text-white/90  dark:focus:border-brand-800`;
  }

  // Function to render options recursively
  const renderOptions = (options: Option[]): React.ReactNode => {
    return options.map((option) => (
      <React.Fragment key={`${option.value}-${option.label}`}>
        <option value={option.value as string} className={`text-gray-700 dark:bg-gray-900 dark:text-gray-400 ${option.isChild ? "pl-8" : ""}`}>
          {option.isChild ? "↳ " : ""}
          {option.label}
        </option>
        {option.children && renderOptions(option.children.map((child) => ({ ...child, isChild: true })))}
      </React.Fragment>
    ));
  };

  return (
    <>
      <select
        disabled={disabled}
        className={`h-11 w-full appearance-none rounded-lg border border-gray-300 bg-transparent px-4 py-2.5 pr-11 text-sm shadow-theme-xs placeholder:text-gray-400 focus:border-brand-300 focus:outline-none focus:ring focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 dark:focus:border-brand-800 ${"text-gray-800 dark:text-white/90"} ${className} ${inputClasses}`}
        {...(register
          ? register(name, {
              onChange: (e) => {
                if (onChange) onChange(e.target.value);
              },
              ...registerOptions,
            })
          : {})}
      >
        {/* Placeholder option */}
        <option value="" disabled className="text-gray-700 dark:bg-gray-900 dark:text-gray-400">
          {placeholder}
        </option>
        {/* Map over options with hierarchy */}
        {renderOptions(options)}
      </select>
      {!disabled && hint && <p className={`mt-1.5 text-xs ${error ? "text-error-500" : success ? "text-success-500" : "text-gray-500"}`}>{hint}</p>}
    </>
  );
};
