import { useEffect } from "react";
import { Controller, useFormContext } from "react-hook-form";

import "react-quill/dist/quill.snow.css";
import { FormInput } from "../../../components/form/input/InputField";
import { FormSelect } from "../../../components/form/Select";
import { Inputs } from "../CreateLedger";
import { useGetAddressOptions } from "../hooks/useGetAddressOptions";
import { usePincodeDetails } from "../hooks/usePincodeDetails";

const BasicDetails = ({ isDisabled }: { isDisabled: boolean }) => {
  const { fetchPincodeDetails, toggleManualEntry, isLoading: isLoadingArea, setUseManualEntry, areaOptions, cityOptions, useManualEntry } = usePincodeDetails();

  const clearLocationFields = () => {
    setValue("area", "");
    setValue("city", "");
  };

  const { stateOptions, countryOptions, ledgerTypeOptions } = useGetAddressOptions();

  const {
    watch,
    setValue,
    formState: { errors, dirtyFields },
    control,
  } = useFormContext<Inputs>();
  const pinCode = watch("pinCode");
  const stateId = watch("stateId");

  useEffect(() => {
    const isPinCodeDirty = dirtyFields?.pinCode;

    if (pinCode) {
      fetchPincodeDetails(pinCode || "").then((result) => {
        if (!result) return;

        if (isPinCodeDirty) {
          // If we have state information and the field is empty, auto-fill it
          if (result.state && !stateId) {
            // Find matching state option
            const stateOption = stateOptions.find((option) => option.label.toLowerCase() === result.state?.toLowerCase());
            if (stateOption) {
              setValue("stateId", +stateOption.value);
            }
          }

          // Auto-fill if only one option exists
          if (result.areas.length === 1) {
            setValue("area", String(result.areas[0].value));
          }
          if (result.cities.length === 1) {
            setValue("city", String(result.cities[0].value));
          }
        } else {
          setUseManualEntry(true);
        }
      });
    }
  }, [pinCode]);

  return (
    <div className="break-inside-avoid bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200">
      <h3 className="text-lg font-semibold mb-4 text-gray-800 border-b border-gray-200 pb-3">Basic Details</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
        <div className="md:col-span-2">
          <FormInput
            withoutBox
            label="Party Name"
            disabled={isDisabled}
            placeholder="Party Name"
            name="name"
            type="text"
            required={true}
            error={!!errors.name?.message}
            hint={errors.name?.message}
          />
        </div>
        <div>
          <FormInput withoutBox label="Alias" disabled={isDisabled} placeholder="Alias" name="alias" type="text" error={!!errors.alias?.message} hint={errors.alias?.message} />
        </div>
        <div>
          <div className="flex justify-between mb-2">
            <label className="block text-black dark:text-white">
              Ledger / Party Type <span className="text-red-500">*</span>
            </label>
          </div>
          <FormSelect
            required
            className="bg-white"
            name="ledgerTypeId"
            options={ledgerTypeOptions}
            placeholder="Select ledger type"
            disabled={isDisabled}
            error={!!errors.ledgerTypeId?.message}
            hint={errors.ledgerTypeId?.message}
          />
        </div>
        <div className="md:col-span-2">
          <FormInput
            withoutBox
            label="Registered Address"
            disabled={isDisabled}
            placeholder="Address"
            name="address"
            type="text"
            error={!!errors.address?.message}
            hint={errors.address?.message}
          />
        </div>
        <div>
          <div className="flex justify-between mb-2">
            <label className="block text-black dark:text-white">Country</label>
          </div>
          <FormSelect className="bg-white" name="countryId" options={countryOptions} placeholder="Select country" disabled={isDisabled} />
        </div>
        <div>
          <div className="flex justify-between mb-2">
            <label className="block text-black dark:text-white">State</label>
          </div>
          <FormSelect className="bg-white" name="stateId" options={stateOptions} placeholder="Select state" disabled={isDisabled} />
        </div>
        <div>
          <div className=" mb-2">Pin Code</div>
          <FormInput withoutBox disabled={isDisabled} placeholder="Pin Code" name="pinCode" type="text" error={!!errors.pinCode?.message} hint={errors.pinCode?.message} />
        </div>
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="block text-black dark:text-white">Area</label>
            {areaOptions?.length > 0 && (
              <button type="button" onClick={() => toggleManualEntry(clearLocationFields)} className="text-sm text-blue-600 hover:text-blue-800" disabled={isDisabled}>
                {useManualEntry ? "Use suggestions" : "Enter manually"}
              </button>
            )}
          </div>
          {areaOptions?.length > 0 && !useManualEntry ? (
            <Controller
              name="area"
              control={control}
              render={() => <FormSelect className="bg-white" name="area" options={areaOptions} placeholder="Select Area" disabled={isDisabled || isLoadingArea} />}
            />
          ) : (
            <Controller
              name="area"
              control={control}
              render={({ field }) => (
                <FormInput
                  withoutBox
                  label=""
                  disabled={isDisabled}
                  placeholder="Enter Area"
                  name="area"
                  type="text"
                  value={field.value || ""}
                  error={!!errors.area?.message}
                  hint={errors.area?.message}
                />
              )}
            />
          )}
          {isLoadingArea && !useManualEntry && <div className="text-sm text-gray-500 mt-1">Loading area suggestions...</div>}
        </div>

        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="block text-black dark:text-white">City</label>
            {cityOptions?.length > 0 && (
              <button type="button" onClick={() => toggleManualEntry(clearLocationFields)} className="text-sm text-blue-600 hover:text-blue-800" disabled={isDisabled}>
                {useManualEntry ? "Use suggestions" : "Enter manually"}
              </button>
            )}
          </div>
          {cityOptions?.length > 0 && !useManualEntry ? (
            <Controller
              name="city"
              control={control}
              render={() => <FormSelect className="bg-white" name="city" options={cityOptions} placeholder="Select City" disabled={isDisabled || isLoadingArea} />}
            />
          ) : (
            <Controller
              name="city"
              control={control}
              render={({ field }) => (
                <FormInput
                  withoutBox
                  label=""
                  disabled={isDisabled}
                  placeholder="Enter City"
                  name="city"
                  type="text"
                  value={field.value || ""}
                  onChange={(e) => {
                    field.onChange(e);
                    setValue("city", e.target.value);
                  }}
                  error={!!errors.city?.message}
                  hint={errors.city?.message}
                />
              )}
            />
          )}
          {isLoadingArea && !useManualEntry && <div className="text-sm text-gray-500 mt-1">Loading city suggestions...</div>}
        </div>

        <div>
          <FormInput
            withoutBox
            label="Landmark"
            disabled={isDisabled}
            placeholder="Enter Landmark"
            name="landmark"
            type="text"
            error={!!errors.landmark?.message}
            hint={errors.landmark?.message}
          />
        </div>
      </div>
    </div>
  );
};

export default BasicDetails;
