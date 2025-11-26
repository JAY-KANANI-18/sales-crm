import { useFormContext } from "react-hook-form";
import { LuPlus } from "react-icons/lu";

import "react-quill/dist/quill.snow.css";
import Button from "../../../components/ui/button/Button";
import { Inputs } from "../CreateLedger";
import { useGetAddressOptions } from "../hooks/useGetAddressOptions";
import { AddressCard } from "./AddressCard";

export const MailingDetails = ({
  forceDisabled,
  lightDisabled,
  loading,
  addAlterAddress,
  removeAlterAddress,
}: {
  forceDisabled: boolean;
  lightDisabled: boolean;
  loading: boolean;
  addAlterAddress: () => void;
  removeAlterAddress: (index: number) => void;
}) => {
  const { watch } = useFormContext<Inputs>();
  const { stateOptions, countryOptions } = useGetAddressOptions();

  const isDisabled = forceDisabled || lightDisabled || loading;
  const alterAddresses = watch("alterAddresses") || [];

  return (
    <div className="break-inside-avoid bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-800">Alternate Mailing Details</h3>
        <Button type="button" variant="primary" size="sm" onClick={addAlterAddress} disabled={isDisabled}>
          <LuPlus /> Add Address
        </Button>
      </div>

      {alterAddresses.map((_, index) => (
        <AddressCard key={index} index={index} isDisabled={isDisabled} stateOptions={stateOptions} countryOptions={countryOptions} onRemove={removeAlterAddress} />
      ))}

      {alterAddresses.length === 0 && (
        <div className="text-center py-4">
          <p className="text-gray-500">No alternate addresses added yet.</p>
        </div>
      )}
    </div>
  );
};
