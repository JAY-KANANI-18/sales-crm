import { FieldValues, Path, UseFormRegister } from "react-hook-form";
import clsx from "clsx";

interface CheckboxProps<T extends FieldValues> {
  label?: string;
  name: Path<T>;
  register: UseFormRegister<T>;
  disabled?: boolean;
  defaultChecked?: boolean;
  className?: string;
}

const Checkbox = <T extends FieldValues>({ label, name, register, disabled = false, defaultChecked = false, className = "" }: CheckboxProps<T>) => {
  return (
    <label className={clsx("flex items-center space-x-3 cursor-pointer text-gray-800 dark:text-gray-200", { "cursor-not-allowed opacity-50": disabled }, className)}>
      <input
        type="checkbox"
        className="w-4 h-4 border-gray-300 rounded focus:ring-1 focus:ring-brand-500 dark:bg-gray-700 dark:border-gray-600 dark:checked:bg-brand-500 dark:checked:border-brand-500 focus:ring-offset-0 focus:outline-none checked:bg-brand-500 checked:focus:bg-brand-500"
        defaultChecked={defaultChecked}
        disabled={disabled}
        {...register(name)}
      />
      {label && <span className="text-sm font-medium">{label}</span>}
    </label>
  );
};

export default Checkbox;
