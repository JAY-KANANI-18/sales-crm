import { useFormContext } from "react-hook-form";

import { FormInput } from "../../../components/form/input/InputField";
import { Inputs } from "../CreateLedger";

export const OtherDetails = ({ forceDisabled, lightDisabled, loading }: { forceDisabled: boolean; lightDisabled: boolean; loading: boolean }) => {
  const {
    formState: { errors },
  } = useFormContext<Inputs>();
  return (
    <div className="break-inside-avoid bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200">
      <h3 className="text-lg font-semibold mb-4 text-gray-800 border-b border-gray-200 pb-3">Other Details</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
        <div>
          <FormInput
            withoutBox
            label="Opening Balance"
            disabled={forceDisabled || lightDisabled || loading}
            placeholder="Opening Balance"
            name="openingBalance"
            type="number"
            step={0.01}
            error={!!errors.openingBalance?.message}
            hint={errors.openingBalance?.message}
          />
        </div>
        <div>
          <FormInput
            withoutBox
            label="Position Index"
            disabled={forceDisabled || lightDisabled || loading}
            placeholder="Position Index"
            name="positionIndex"
            type="number"
            error={!!errors.positionIndex?.message}
            hint={errors.positionIndex?.message}
          />
        </div>
      </div>
    </div>
  );
};
