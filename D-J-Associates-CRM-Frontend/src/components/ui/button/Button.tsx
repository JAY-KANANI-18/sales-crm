import { ButtonHTMLAttributes, ReactNode } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode; // Button text or content
  size?: "sm" | "md"; // Button size
  variant?: "primary" | "secondary" | "soft-primary" | "soft-secondary" | "outline"; // Button variant
  startIcon?: ReactNode; // Icon before the text
  endIcon?: ReactNode; // Icon after the text
  onClick?: () => void; // Click handler
  disabled?: boolean; // Disabled state
  className?: string; // Additional classes
  type?: "button" | "submit" | "reset"; // Button type
}

const Button: React.FC<ButtonProps> = ({
  children,
  size = "md",
  variant = "primary",
  startIcon,
  endIcon,
  onClick,
  className = "",
  disabled = false,
  type = "button",
  ...props
}) => {
  // Size Classes
  const sizeClasses = {
    sm: "px-4 py-2.5 text-sm",
    md: "px-5 py-3 text-sm",
  };

  // Variant Classes
  const variantClasses = {
    primary:
      "bg-brand-500/95 text-white shadow-theme-xs hover:bg-brand-600 active:bg-brand-700 disabled:bg-brand-200 disabled:text-white/80 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:ring-offset-2",
    secondary:
      "bg-secondary-500/95 text-white shadow-theme-xs hover:bg-secondary-600 active:bg-secondary-700 disabled:bg-secondary-200 disabled:text-white/80 focus:outline-none focus:ring-2 focus:ring-secondary-500/20 focus:ring-offset-2",
    "soft-primary":
      "bg-brand-50 text-brand-600 hover:bg-brand-100 active:bg-brand-200 disabled:bg-brand-25 disabled:text-brand-300 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:ring-offset-2 dark:bg-brand-500/10 dark:text-brand-400 dark:hover:bg-brand-500/20",
    "soft-secondary":
      "bg-secondary-50 text-secondary-600 hover:bg-secondary-100 active:bg-secondary-200 disabled:bg-secondary-25 disabled:text-secondary-300 focus:outline-none focus:ring-2 focus:ring-secondary-500/20 focus:ring-offset-2 dark:bg-secondary-500/10 dark:text-secondary-400 dark:hover:bg-secondary-500/20",
    outline:
      "bg-white text-gray-700 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 active:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:ring-offset-2 dark:bg-gray-800 dark:text-gray-300 dark:ring-gray-700 dark:hover:bg-white/[0.03] dark:hover:text-gray-200",
  };

  return (
    <button
      {...props}
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-lg transition-all duration-200  ${
        sizeClasses[size]
      } ${variantClasses[variant]} ${disabled ? "cursor-not-allowed" : ""} ${className}`}
      onClick={onClick}
      disabled={disabled}
    >
      {startIcon && <span className="flex items-center">{startIcon}</span>}
      {children}
      {endIcon && <span className="flex items-center">{endIcon}</span>}
    </button>
  );
};

export default Button;
