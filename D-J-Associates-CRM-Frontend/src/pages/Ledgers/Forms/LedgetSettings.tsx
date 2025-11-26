import { FieldValues, useFormContext, UseFormRegister } from "react-hook-form";

import "react-quill/dist/quill.snow.css";
import Checkbox from "../../../components/form/Checkbox";

export const LedgetSettings = ({ forceDisabled, lightDisabled, loading }: { forceDisabled: boolean; lightDisabled: boolean; loading: boolean }) => {
  const { register } = useFormContext();
  const formRegister = register as unknown as UseFormRegister<FieldValues>;
  const isDisabled = forceDisabled || lightDisabled || loading;

  const checkboxOptions = [
    { name: "maintainBalance", label: "Maintain Balances Bill-by-Bill" },
    {
      name: "checkCreditDays",
      label: "Check Credit Days During Voucher Entry",
    },
    { name: "activeInterest", label: "Active Interest Calculation" },
    { name: "isTDSDeductable", label: "Is TDS Deductable" },
    { name: "isTCSApplication", label: "Is TCS Application" },
  ];

  return (
    <div className="break-inside-avoid bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200">
      <h3 className="text-lg font-semibold mb-4 text-gray-800 border-b border-gray-200 pb-3">Ledger Settings</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {checkboxOptions.map(({ name, label }) => (
          <div className="flex items-center" key={name}>
            <Checkbox register={formRegister} name={name} disabled={isDisabled} className="mr-2" />
            <label htmlFor={name}>{label}</label>
          </div>
        ))}
      </div>
    </div>
  );
};
