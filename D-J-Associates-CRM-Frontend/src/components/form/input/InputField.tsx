import { Autocomplete, TextField } from "@mui/material";
import { ChangeEvent, forwardRef, Ref } from "react";
import { FieldValues, Path, useFormContext, UseFormRegister } from "react-hook-form";

interface InputProps<T extends FieldValues> {
  label?: string;
  type?: "text" | "number" | "email" | "password" | "date" | "time" | string;
  id?: string;
  name?: string;
  placeholder?: string;
  value?: string | number;
  className?: string;
  min?: string | number;
  max?: string | number;
  step?: number;
  disabled?: boolean;
  success?: boolean;
  error?: boolean;
  hint?: string;
  register?: UseFormRegister<T>;
  required?: boolean;
  multiple?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  autofocus?: boolean;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  isRupee?: boolean;
  withoutBox?: boolean;
}

export interface Option {
  value: string | number;
  label: string;
  children?: Option[];
  isChild?: boolean;
  parentLabel?: string;
  isGrandchild?: boolean;
  grandParentLabel?: string;
}

const Input = forwardRef(
  <T extends FieldValues>(
    {
      label,
      type = "text",
      id,
      placeholder,
      value,
      className = "",
      min,
      max,
      step,
      disabled = false,
      success = false,
      error = false,
      hint,
      register,
      required = false,
      multiple = false,
      minLength,
      maxLength,
      pattern,
      onChange,
      autofocus = false,
      withoutBox = false,
      ...props
    }: InputProps<T>,
    ref: Ref<HTMLInputElement>,
  ) => {
    const getInputClasses = () => {
      const baseClasses = `h-11 w-full rounded-lg border appearance-none px-4 py-2.5 text-sm shadow-theme-xs placeholder:text-gray-300 focus:outline-none focus:ring dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 ${className}`;

      if (disabled) {
        return `${baseClasses} text-black border-gray-300 cursor-not-allowed dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700`;
      }
      if (error) {
        return `${baseClasses} border-error-500 focus:border-error-300 focus:ring-error-500/20 dark:text-error-400 dark:border-error-500 dark:focus:border-error-800`;
      }
      if (success) {
        return `${baseClasses} border-success-500 focus:border-success-300 focus:ring-success-500/20 dark:text-success-400 dark:border-success-500 dark:focus:border-success-800`;
      }
      return `${baseClasses} bg-white text-gray-800 border-gray-300 focus:border-brand-300 focus:ring-brand-500/20 dark:border-gray-700 dark:text-white/90 dark:focus:border-brand-800`;
    };

    return (
      <div className={!withoutBox ? "mb-2 md:mb-6 w-full" : "w-full"}>
        {label && (
          <label className="mb-2 block text-black dark:text-white">
            {label}
            {required && <span style={{ color: "red" }}>*</span>}
          </label>
        )}

        <div className="relative">
          <input
            type={type}
            id={id}
            placeholder={placeholder}
            value={value}
            min={min}
            max={max}
            step={step}
            disabled={disabled}
            className={getInputClasses()}
            pattern={pattern}
            autoFocus={false}
            {...(register && name
              ? register(name as Path<T>, {
                required: {
                  value: required,
                  message: `${String(name)[0].toUpperCase()}${String(name).slice(1)} is required`,
                },
                ...(minLength && {
                  minLength: {
                    value: minLength,
                    message: `${String(name)[0].toUpperCase()}${String(name).slice(1)} should be at least ${minLength} characters long.`,
                  },
                }),
                ...(maxLength && {
                  maxLength: {
                    value: maxLength,
                    message: `${String(name)[0].toUpperCase()}${String(name).slice(1)} should be at most ${maxLength} characters long.`,
                  },
                }),
              })
              : {})}
            onChange={onChange}
            multiple={multiple}
            minLength={minLength}
            maxLength={maxLength}
            ref={ref}
            {...props}
          />
          {hint && <p className={`mt-1.5 text-xs ${error ? "text-error-500" : success ? "text-success-500" : "text-gray-500"}`}>{hint}</p>}
        </div>
      </div>
    );
  },
);

// export const InputWithoutBox = <T extends FieldValues>({
//   ...props
// }: InputProps<T>) => {
//   return <Input {...props} withoutBox />;
// };

export const FormInput = (
  props: InputProps<Omit<FieldValues, "register">> & {
    name: string;
    withoutBox?: boolean;
  },
) => {
  const { register } = useFormContext();
  const options = {
    required: {
      value: props.required || false,
      message: `${String(props.name)[0].toUpperCase()}${String(props.name).slice(1)} is required`,
    },
    ...(props.minLength && {
      minLength: {
        value: props.minLength,
        message: `${String(props.name)[0].toUpperCase()}${String(props.name).slice(1)} should be at least ${props.minLength} characters long.`,
      },
    }),
    ...(props.maxLength && {
      maxLength: {
        value: props.maxLength,
        message: `${String(props.name)[0].toUpperCase()}${String(props.name).slice(1)} should be at most ${props.maxLength} characters long.`,
      },
    }),
  };

  return <Input {...props} {...register(props.name as Path<FieldValues>, options)} withoutBox={true} />;
};

interface SearchableSelectProps {
  options: Option[];
  placeholder?: string;
  onChange?: (value: string | number) => void;
  onSelect?: (value: string | number) => void;
  value?: string | number;
  disabled?: boolean;
  disableClearable?: boolean;
  width?: string;
  required?: boolean;
  size?: "small" | "medium" | "large";
  onlyValue?: boolean;
  autoFocus?: boolean;
  sx?: any;
}

export const SearchableSelect: React.FC<SearchableSelectProps> = ({
  options,
  placeholder = "Select...",
  onChange,
  onSelect,
  value,
  disabled,
  disableClearable = false,
  width = "200px",
  required,
  size = "medium",
  onlyValue = true,
  autoFocus = false,
  sx,
}) => {
  const handleSelect = (changedValue: string | number) => {
    if (onChange) onChange(changedValue);
    if (onSelect) onSelect(changedValue);
  };

  // Flatten hierarchical options for value lookup (support up to 3 levels)
  const flattenOptions = (opts: Option[]): Option[] =>
    opts?.reduce((acc: Option[], option) => {
      acc.push(option);
      if (option.children?.length) {
        option.children.forEach((child) => {
          acc.push({ ...child, isChild: true, parentLabel: option.label });
          if (child.children?.length) {
            child.children.forEach((grandchild) => {
              acc.push({
                ...grandchild,
                isChild: true,
                isGrandchild: true,
                parentLabel: child.label,
                grandParentLabel: option.label,
              });
            });
          }
        });
      }
      return acc;
    }, []);

  const flatOptions = options ? flattenOptions(options) : [];

  // Recursive function to create grouped options (support up to 3 levels)
  const createOptionGroups = (opts: Option[]) =>
    opts.flatMap((option) => {
      const result: Option[] = [option];
      if (option.children?.length) {
        option.children.forEach((child) => {
          result.push({ ...child, isChild: true, parentLabel: option.label });
          if (child.children?.length) {
            child.children.forEach((grandchild) => {
              result.push({
                ...grandchild,
                isChild: true,
                isGrandchild: true,
                parentLabel: child.label,
                grandParentLabel: option.label,
              });
            });
          }
        });
      }
      return result;
    });

  const groupedOptions = options ? createOptionGroups(options) : [];

  const getInputClasses = (size?: string) => {
    switch (size) {
      case "small":
        return {
          height: "30px",
          fontSize: "14px",
        };
      case "medium":
        return {
          height: "45px",
        };
      case "large":
        return {
          height: "45px",
        };
      default:
        return {
          height: "45px",
        };
    }
  };

  return (
    <div className={`relative `} key={JSON.stringify(options)}>
      {disabled && onlyValue ? (
        flatOptions.find((option) => option.value === value)?.label
      ) : (
        <Autocomplete
          disableClearable={disableClearable}
          disabled={disabled}
          autoFocus={autoFocus}
          onChange={(_e, v) => {
            handleSelect(v?.value as string | number);
          }}
          value={flatOptions.find((option) => option.value === value) || null}
          options={groupedOptions}
          renderOption={(props, option) => (
            <li
              {...props}
              className={`${props.className} ${option.isGrandchild ? "!pl-[45px] text-gray-500 dark:text-gray-500 relative" : option.isChild ? "!pl-[30px] border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 relative" : "font-medium bg-gray-50 dark:bg-gray-800"}`}
              style={{
                paddingTop: option.isChild ? "8px" : "10px",
                paddingBottom: option.isChild ? "8px" : "10px",
              }}
            >
              {option.isGrandchild && (
                <>
                  <span className="absolute left-4 top-0 h-full w-px bg-gray-300 dark:bg-gray-700" style={{ height: "100%" }}></span>
                  <span className="absolute left-9   top-0 h-full w-px bg-gray-300 dark:bg-gray-700" style={{ height: "100%" }}></span>
                </>
              )}
              {option.isChild && !option.isGrandchild && <span className="absolute left-4 top-0 h-full w-px bg-gray-300 dark:bg-gray-700" style={{ height: "100%" }}></span>}
              {option.isGrandchild ? (
                <span className="flex items-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="mr-1.5 text-gray-400"
                  >
                    <polyline points="13 18 17 12 13 6"></polyline>
                  </svg>
                  {option.label}
                </span>
              ) : option.isChild ? (
                <span className="flex items-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="mr-1.5 text-gray-400"
                  >
                    <polyline points="9 18 15 12 9 6"></polyline>
                  </svg>
                  {option.label}
                </span>
              ) : (
                <span className="flex items-center">{option.label}</span>
              )}
            </li>
          )}
          groupBy={(option) => (option.isGrandchild && option.parentLabel ? option.parentLabel : option.isChild && option.parentLabel ? option.parentLabel : "")}
          renderGroup={(params) => (
            <li key={params.key}>
              <div className="text-gray-600 dark:text-gray-400 font-medium">{params.children}</div>
            </li>
          )}
          sx={{
            width: "100%",
            minWidth: { width },
            height: getInputClasses(size)["height"],
            "& .MuiAutocomplete-root": {
              background: "white",
            },
            "& .Mui-focused": {
              border: "none !important",
              outline: "none !important",
              boxShadow: "none !important",
            },
            "& .MuiOutlinedInput-root": {
              "& fieldset": {
                borderColor: "rgb(208, 213, 221)",
              },
              "&:hover fieldset": {
                borderColor: "rgb(208, 213, 221)",
              },
              "&.Mui-focused fieldset": {
                border: "1px solid rgb(156 185 255 / 1);",
                boxShadow: "rgb(255, 255, 255) 0px 0px 0px 0px, rgba(70, 95, 255, 0.2) 0px 0px 0px 3px, rgba(16, 24, 40, 0.05) 0px 1px 2px 0px",
              },
            },
            ...sx,
          }}
          size="small"
          slotProps={{
            paper: {
              style: {
                width: "max-content",
                fontSize: getInputClasses(size)["fontSize"],
              },
              className: "!w-max !max-w-[300px] !min-w-full bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 text-black dark:text-white shadow-lg",
            },
          }}
          slot="paper"
          renderInput={(params) => {
            return (
              <TextField
                {...params}
                label={null}
                required={required}
                placeholder={placeholder}
                sx={{
                  "& .MuiAutocomplete-root": {
                    background: "white",
                  },
                  "& .MuiInputBase-root": {
                    borderRadius: "8px !important",
                    height: getInputClasses(size)["height"],
                    background: "white",
                    fontSize: getInputClasses(size)["fontSize"],
                  },
                  "& .MuiOutlinedInput-root > input": {
                    boxShadow: "none !important",
                  },
                }}
              />
            );
          }}
        />
      )}
    </div>
  );
};

export default Input;