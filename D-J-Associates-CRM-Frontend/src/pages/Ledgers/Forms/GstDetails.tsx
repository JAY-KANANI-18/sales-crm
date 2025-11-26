import { useFormContext } from "react-hook-form";

import { FormInput } from "../../../components/form/input/InputField";
import { FormSelect } from "../../../components/form/Select";
import { gstRegistrationTypeOptions } from "../constants/constants";
import { Inputs } from "../CreateLedger";

const GstDetails = ({ isDisabled }: { isDisabled: boolean }) => {
  const {
    formState: { errors },
  } = useFormContext<Inputs>();

  return (
    <div className="break-inside-avoid bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200">
      <h3 className="text-lg font-semibold mb-4 text-gray-800 border-b border-gray-200 pb-3">GST Details</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
        <div>
          <label className="mb-2.5 block text-black dark:text-white">GST Registration Type</label>
          <FormSelect className="bg-white" name="gstRegistrationType" options={gstRegistrationTypeOptions} placeholder="GST Registration Type" disabled={isDisabled} />
        </div>
        <div>
          <FormInput
            withoutBox
            label="GSTIN/UIN"
            disabled={isDisabled}
            placeholder="GSTIN/UIN"
            name="gstin"
            type="text"
            error={!!errors.gstin?.message}
            hint={errors.gstin?.message}
          />
        </div>
        <div>
          <FormInput withoutBox label="PAN No." disabled={isDisabled} placeholder="PAN No." name="panNo" type="text" error={!!errors.panNo?.message} hint={errors.panNo?.message} />
        </div>
        <div>
          <FormInput withoutBox label="TIN No." disabled={isDisabled} placeholder="TIN No." name="tinNo" type="text" error={!!errors.tinNo?.message} hint={errors.tinNo?.message} />
        </div>
        <div>
          <FormInput
            withoutBox
            label="MSME Number"
            disabled={isDisabled}
            placeholder="MSME Number"
            name="msmeNumber"
            type="text"
            error={!!errors.msmeNumber?.message}
            hint={errors.msmeNumber?.message}
          />
        </div>
        <div>
          <FormInput
            withoutBox
            label="IEC Code"
            disabled={isDisabled}
            placeholder="IEC Code"
            name="iecCode"
            type="text"
            error={!!errors.iecCode?.message}
            hint={errors.iecCode?.message}
          />
        </div>
        <div>
          <FormInput
            withoutBox
            label="Default Credit Period"
            disabled={isDisabled}
            placeholder="Default Credit Period"
            name="defaultCreditPeriod"
            type="number"
            error={!!errors.defaultCreditPeriod?.message}
            hint={errors.defaultCreditPeriod?.message}
          />
        </div>
        <div>
          <FormInput
            withoutBox
            label="Credit Limit"
            disabled={isDisabled}
            placeholder="Credit Limit"
            name="creditLimit"
            type="number"
            step={0.01}
            error={!!errors.creditLimit?.message}
            hint={errors.creditLimit?.message}
          />
        </div>
      </div>
    </div>
  );
};

export default GstDetails;
