import { useFormContext } from "react-hook-form";
import React from "react";
import { useLocation } from "react-router";

import { FormInput, SearchableSelect } from "../../../../components/form/input/InputField";
import { Lager } from "../../../Ledgers/Ledgers";
import { Quotation } from "../../types/types";
import { CustomerSelector } from "./CustomerSelector";
import { DateSelector } from "./DateSelector";
import { QuotationHeader } from "./QuotationHeader";

const sourceOptions = [
  { value: "whatsapp", label: "By WhatsApp" },
  { value: "phone", label: "By Phone" },
  { value: "email", label: "By Email" },
  { value: "sms", label: "By SMS" },
  { value: "other", label: "Other" },
];

const contactOptions = [
  { value: "079-2656-2301", label: "079-2656 2301" },
  { value: "4006-9856", label: "4006 9856" },
  { value: "97129-46766", label: "97129 46766" },
];

const emailOptions = [{ value: "djassociates.2011@gmail.com", label: "djassociates.2011@gmail.com" }];

export const BillingDetails = ({ disabled, quotation, customerData }: { disabled: boolean; quotation?: Quotation; customerData?: Lager[] }) => {
  const { watch, setValue } = useFormContext<Quotation>();
  const location = useLocation();
  const originalQuotationId = location.state?.originalQuotationId ?? 0;

  // Add an effect to update the representative name only if it's empty
  React.useEffect(() => {
    const currentValue = watch("representativeName");
    const contactName = customerData?.find((c) => c.id === watch("customerId"))?.contactName;
    if (contactName && !currentValue) {
      setValue("representativeName", contactName);
    }
  }, [watch("customerId"), customerData, setValue]);

  return (
    <div className="">
      <QuotationHeader isPurchaseOrder={false} isPump={false} setIsPump={() => {}} disabled={disabled} isActiveQuotation={true} quotationNumber={quotation?.quotationNumber} />
      <div className="m-3"></div>
      <div className="flex justify-between">
        <div className="flex flex-col gap-4">
          <div className="static">
            <DateSelector
              date={watch("date") || new Date()}
              setDate={(date) => {
                setValue("date", date);
              }}
              disabled={disabled}
              isActiveQuotation={true}
            />
          </div>
          <div className="flex-1">
            <span className="mb-4 w-[370px] text-md flex gap-2 items-center justify-between font-medium text-gray-700 dark:text-gray-400">
              <CustomerSelector disabled={disabled || !!originalQuotationId} isActiveQuotation={true} />
            </span>
            <h5 className="mb-2 text-base font-semibold text-gray-800 dark:text-white/90">{customerData?.find((c) => c.id === watch("customerId"))?.name}</h5>
            <p className="mb-4 text-md text-gray-500 dark:text-gray-400 max-w-[350px]">{customerData?.find((c) => c.id === watch("customerId"))?.address}</p>
            <p className="mb-4 text-md text-gray-500 dark:text-gray-400">{customerData?.find((c) => c.id === watch("customerId"))?.pinCode}</p>
          </div>
        </div>
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-7">
            <span className="block text-md font-medium text-gray-700 dark:text-gray-400">
              Ref. Source<span className="text-red-500 remove-print">*</span>:
            </span>
            <div className="w-[250px] border-2 border-gray-200 rounded-md">
              <SearchableSelect
                width="full"
                options={sourceOptions}
                value={watch("source") ?? ""}
                onSelect={(value) => setValue("source", value as string)}
                disabled={disabled}
                required={true}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    border: "none",
                    backgroundColor: "white",
                    "& fieldset": {
                      border: "none",
                    },
                    "&:hover fieldset": {
                      border: "none",
                    },
                    "&.Mui-focused": {
                      backgroundColor: !disabled ? "rgb(255 251 235)" : "white",
                    },
                    "&.Mui-focused fieldset": {
                      border: "1px solid rgb(156 185 255 / 1)",
                      boxShadow: "rgb(255, 255, 255) 0px 0px 0px 0px, rgba(70, 95, 255, 0.2) 0px 0px 0px 3px, rgba(16, 24, 40, 0.05) 0px 1px 2px 0px",
                    },
                  },
                  "& .MuiInputBase-root": {
                    backgroundColor: "white",
                    "&.Mui-focused": {
                      backgroundColor: !disabled ? "rgb(255 251 235)" : "white",
                    },
                  },
                }}
              />
            </div>
          </div>
          {(watch("source") === "whatsapp" || watch("source") === "phone" || watch("source") === "sms") && (
            <div className="flex items-center gap-13">
              <span className="block text-md font-medium text-gray-700 dark:text-gray-400">
                Number<span className="text-red-500 remove-print">*</span>:
              </span>
              <div className="w-[250px] border-2 border-gray-200 rounded-md">
                <SearchableSelect
                  width="full"
                  options={contactOptions}
                  value={watch("contactNumber") || quotation?.contactNumber || ""}
                  onSelect={(value) => {
                    if (value) {
                      setValue("contactNumber", value as string, { shouldDirty: true });
                    }
                  }}
                  disabled={disabled}
                  required={true}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      border: "none",
                      backgroundColor: "white",
                      "& fieldset": {
                        border: "none",
                      },
                      "&:hover fieldset": {
                        border: "none",
                      },
                      "&.Mui-focused": {
                        backgroundColor: !disabled ? "rgb(255 251 235)" : "white",
                      },
                      "&.Mui-focused fieldset": {
                        border: "1px solid rgb(156 185 255 / 1)",
                        boxShadow: "rgb(255, 255, 255) 0px 0px 0px 0px, rgba(70, 95, 255, 0.2) 0px 0px 0px 3px, rgba(16, 24, 40, 0.05) 0px 1px 2px 0px",
                      },
                    },
                    "& .MuiInputBase-root": {
                      backgroundColor: "white",
                      "&.Mui-focused": {
                        backgroundColor: !disabled ? "rgb(255 251 235)" : "white",
                      },
                    },
                  }}
                />
              </div>
            </div>
          )}
          {watch("source") === "email" && (
            <div className="flex items-center gap-13">
              <span className="block text-md font-medium text-gray-700 dark:text-gray-400">
                Select Email<span className="text-red-500 remove-print">*</span>:
              </span>
              <div className="w-[250px] border-2 border-gray-200 rounded-md">
                <SearchableSelect
                  width="full"
                  options={emailOptions}
                  value={watch("contactNumber") || quotation?.contactNumber || ""}
                  onSelect={(value) => {
                    if (value) {
                      setValue("contactNumber", value as string, { shouldDirty: true });
                    }
                  }}
                  disabled={disabled}
                  required={true}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      border: "none",
                      backgroundColor: "white",
                      "& fieldset": {
                        border: "none",
                      },
                      "&:hover fieldset": {
                        border: "none",
                      },
                      "&.Mui-focused": {
                        backgroundColor: !disabled ? "rgb(255 251 235)" : "white",
                      },
                      "&.Mui-focused fieldset": {
                        border: "1px solid rgb(156 185 255 / 1)",
                        boxShadow: "rgb(255, 255, 255) 0px 0px 0px 0px, rgba(70, 95, 255, 0.2) 0px 0px 0px 3px, rgba(16, 24, 40, 0.05) 0px 1px 2px 0px",
                      },
                    },
                    "& .MuiInputBase-root": {
                      backgroundColor: "white",
                      "&.Mui-focused": {
                        backgroundColor: !disabled ? "rgb(255 251 235)" : "white",
                      },
                    },
                  }}
                />
              </div>
            </div>
          )}
          <div>
            <DateSelector
              label="Ref Date"
              date={watch("referenceDate")}
              setDate={(date) => {
                setValue("referenceDate", date);
              }}
              disabled={disabled}
              isActiveQuotation={true}
            />
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-2 mb-4">
        <div className="flex gap-2 max-w-[370px] items-center">
          <label className="block text-black no-wrap min-w-[160px] dark:text-white">Kind Attention</label>
          <FormInput className="w-[200px]" name="representativeName" disabled={disabled} />
        </div>
        <div className="text-gray-500 dark:text-gray-400">Thank you so much for you inquiry Please find the rate as per below.</div>
      </div>
    </div>
  );
};
