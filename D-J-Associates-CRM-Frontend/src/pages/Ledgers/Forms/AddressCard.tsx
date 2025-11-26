import { useEffect } from "react";
import { Controller, useFormContext } from "react-hook-form";
import { LuTrash } from "react-icons/lu";

import { FormInput } from "../../../components/form/input/InputField";
import { FormSelect, Option } from "../../../components/form/Select";
import Button from "../../../components/ui/button/Button";
import { Inputs } from "../CreateLedger";
import { usePincodeDetails } from "../hooks/usePincodeDetails";

// Define allowed field names to avoid TypeScript errors
type AddressFieldName = "addressType" | "address" | "state" | "country" | "pinCode" | "area" | "city" | "landmark";

interface AddressCardProps {
  index: number;
  isDisabled: boolean;
  stateOptions: Option[];
  countryOptions: Option[];
  onRemove: (index: number) => void;
}

export const AddressCard = ({ index, isDisabled, stateOptions, countryOptions, onRemove }: AddressCardProps) => {
  const {
    control,
    formState: { errors, dirtyFields },
    setValue,
    watch,
  } = useFormContext<Inputs>();

  const { fetchPincodeDetails, toggleManualEntry, setUseManualEntry, isLoading: isLoadingArea, areaOptions, cityOptions, useManualEntry } = usePincodeDetails();

  const address = watch(`alterAddresses.${index}`);

  const clearLocationFields = () => {
    setValue(`alterAddresses.${index}.area` as any, "");
    setValue(`alterAddresses.${index}.city` as any, "");
  };

  // Watch for PIN code changes and auto-fill data
  useEffect(() => {
    const isPinCodeDirty = dirtyFields?.alterAddresses && typeof dirtyFields.alterAddresses === "object" && dirtyFields.alterAddresses[index]?.pinCode;

    if (address?.pinCode) {
      fetchPincodeDetails(address.pinCode).then((result) => {
        if (!result) return;

        if (isPinCodeDirty) {
          // If we have state information and the field is empty, auto-fill it
          if (result.state && !address.state) {
            // Find matching state option
            const stateOption = stateOptions.find((option) => option.label.toLowerCase() === result.state?.toLowerCase());
            if (stateOption) {
              setValue(`alterAddresses.${index}.state` as any, stateOption.label);
            }
          }

          if (address.area) {
            toggleManualEntry();
          } else {
            if (result.areas?.length === 1) {
              setValue(`alterAddresses.${index}.area` as any, result.areas[0].value);
            }
            if (result.cities?.length === 1) {
              setValue(`alterAddresses.${index}.city` as any, result.cities[0].value);
            }
          }
        } else {
          setUseManualEntry(true);
        }
      });
    }
  }, [address?.pinCode, index]);

  const renderField = (fieldName: AddressFieldName, label: string, placeholder: string) => (
    <div>
      <FormInput
        withoutBox
        label={label}
        disabled={isDisabled}
        placeholder={placeholder}
        name={`alterAddresses.${index}.${fieldName}` as any}
        type="text"
        error={!!errors.alterAddresses?.[index]?.[fieldName]}
        hint={errors.alterAddresses?.[index]?.[fieldName]?.message}
      />
    </div>
  );

  const renderSelectField = (fieldName: AddressFieldName, label: string, options: Option[]) => (
    <div>
      <div className="flex justify-between mb-2">
        <label className="block text-black dark:text-white">{label}</label>
      </div>
      <FormSelect className="bg-white" name={`alterAddresses.${index}.${fieldName}` as any} options={options} placeholder={`Select ${label}`} disabled={isDisabled} />
    </div>
  );

  const renderLocationField = (fieldName: AddressFieldName, label: string, options: Option[]) => {
    const hasOptions = options?.length > 0;
    const isFieldLoading = isLoadingArea && !useManualEntry;

    return (
      <div>
        <div className="flex justify-between items-center mb-2">
          <label className="block text-black dark:text-white">{label}</label>
          {hasOptions && (
            <button type="button" onClick={() => toggleManualEntry(clearLocationFields)} className="text-sm text-blue-600 hover:text-blue-800" disabled={isDisabled}>
              {useManualEntry ? "Use suggestions" : "Enter manually"}
            </button>
          )}
        </div>

        {hasOptions && !useManualEntry ? (
          <Controller
            name={`alterAddresses.${index}.${fieldName}` as any}
            control={control}
            render={() => (
              <FormSelect
                className="bg-white"
                name={`alterAddresses.${index}.${fieldName}` as any}
                options={options}
                placeholder={`Select ${label}`}
                disabled={isDisabled || isFieldLoading}
              />
            )}
          />
        ) : (
          <Controller
            name={`alterAddresses.${index}.${fieldName}` as any}
            control={control}
            render={({ field }) => (
              <FormInput
                withoutBox
                label=""
                disabled={isDisabled}
                placeholder={`Enter ${label}`}
                name={`alterAddresses.${index}.${fieldName}` as any}
                type="text"
                value={field.value || ""}
                error={!!errors.alterAddresses?.[index]?.[fieldName]}
                hint={errors.alterAddresses?.[index]?.[fieldName]?.message}
              />
            )}
          />
        )}

        {isFieldLoading && <div className="text-sm text-gray-500 mt-1">Loading {label.toLowerCase()} suggestions...</div>}
      </div>
    );
  };

  return (
    <div className="mb-6 p-4 border rounded shadow-sm">
      <div className="flex justify-between items-center mb-4">
        <h4 className="font-medium">Address {index + 1}</h4>
        <Button type="button" variant="outline" size="sm" onClick={() => onRemove(index)} disabled={isDisabled}>
          <LuTrash /> Remove
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-[24px] gap-y-[20px]">
        {renderField("addressType", "Address Type", "Address Type")}
        {renderField("address", "Address", "Address")}
        {renderSelectField("state", "State", stateOptions)}
        {renderSelectField("country", "Country", countryOptions)}
        {renderField("pinCode", "Pincode", "Pincode")}
        {renderLocationField("area", "Area", areaOptions)}
        {renderLocationField("city", "City", cityOptions)}
        {renderField("landmark", "Landmark", "Enter Landmark")}
      </div>
    </div>
  );
};
