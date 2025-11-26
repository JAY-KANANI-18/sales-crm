import { useFormContext } from "react-hook-form";
import { LuPlus, LuTrash } from "react-icons/lu";

import "react-quill/dist/quill.snow.css";
import { FormInput } from "../../../components/form/input/InputField";
import Button from "../../../components/ui/button/Button";
import { jsonParser } from "../../Products/CreateProduct";
import { Inputs } from "../CreateLedger";

export const BankDetails = ({
  forceDisabled,
  lightDisabled,
  loading,
  addBankDetail,
  removeBankDetail,
}: {
  forceDisabled: boolean;
  lightDisabled: boolean;
  loading: boolean;
  addBankDetail: () => void;
  removeBankDetail: (index: number) => void;
}) => {
  const {
    watch,
    formState: { errors },
  } = useFormContext<Inputs>();

  return (
    <div className="break-inside-avoid bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-800">Bank Details</h3>
        <Button type="button" variant="primary" size="sm" onClick={addBankDetail} disabled={forceDisabled || lightDisabled || loading}>
          <LuPlus /> Add Bank Account
        </Button>
      </div>

      {(jsonParser(watch("otherBankDetails")) || []).map((_: any, index: number) => (
        <div key={index} className="mb-6 p-4 border rounded shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h4 className="font-medium">Account {index + 1}</h4>
            <Button type="button" variant="outline" size="sm" onClick={() => removeBankDetail(Number(index))} disabled={forceDisabled || lightDisabled || loading}>
              <LuTrash /> Remove
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-[24px] gap-y-[20px]">
            <div>
              <FormInput
                withoutBox
                label="Bank Name"
                disabled={forceDisabled || lightDisabled || loading}
                placeholder="Bank Name"
                name={`otherBankDetails.${index}.bankName`}
                type="text"
                error={!!errors.otherBankDetails?.[index]?.bankName?.message}
                hint={errors.otherBankDetails?.[index]?.bankName?.message}
              />
            </div>
            <div>
              <FormInput
                withoutBox
                label="Account Number"
                disabled={forceDisabled || lightDisabled || loading}
                placeholder="Account Number"
                name={`otherBankDetails.${index}.accountNo`}
                type="text"
                error={!!errors.otherBankDetails?.[index]?.accountNo?.message}
                hint={errors.otherBankDetails?.[index]?.accountNo?.message}
              />
            </div>
            <div>
              <FormInput
                withoutBox
                label="IFSC Code"
                disabled={forceDisabled || lightDisabled || loading}
                placeholder="IFSC Code"
                name={`otherBankDetails.${index}.ifscCode`}
                type="text"
                error={!!errors.otherBankDetails?.[index]?.ifscCode?.message}
                hint={errors.otherBankDetails?.[index]?.ifscCode?.message}
              />
            </div>
            <div>
              <FormInput
                withoutBox
                label="Branch Name"
                disabled={forceDisabled || lightDisabled || loading}
                placeholder="Branch Name"
                name={`otherBankDetails.${index}.branchName`}
                type="text"
                error={!!errors.otherBankDetails?.[index]?.branchName?.message}
                hint={errors.otherBankDetails?.[index]?.branchName?.message}
              />
            </div>
          </div>
        </div>
      ))}

      {(jsonParser(watch("otherBankDetails"))?.length || 0) === 0 && (
        <div className="text-center py-4">
          <p className="text-gray-500">No bank accounts added yet.</p>
        </div>
      )}
    </div>
  );
};
