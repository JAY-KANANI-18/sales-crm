import { useFormContext } from "react-hook-form";
import { LuArrowLeft } from "react-icons/lu";
import { useLocation, useNavigate } from "react-router";
import { SearchableSelect } from "../../../../components/form/input/InputField";
import { PermissionChecker, User } from "../../../../context/AuthContext";
import { useFetchData } from "../../../../hooks/useFetchData";
import { Quotation, QuotationStatus } from "../../types/types";

export const QuotationHeader = ({
  quotationNumber,
  isPurchaseOrder,
  isPump,
  setIsPump,
  disabled,
  resetPartialQuotation,
  isActiveQuotation = true,
  isOemPo,
  isCreated,
  oemPoNumber,
}: {
  quotationNumber?: string;
  isPurchaseOrder?: boolean;
  isPump: boolean;
  setIsPump?: (value: boolean) => void;
  disabled?: boolean;
  resetPartialQuotation?: () => void;
  isActiveQuotation?: boolean;
  isOemPo?: boolean;
  isCreated?: boolean;
  oemPoNumber?: string;
}) => {

  const getTitle = () => {
    return " Quotation";
  };

  const navigate = useNavigate();

  return (
    <div className="flex items-center pb-3 justify-between border-b border-gray-200 dark:border-gray-800">
      {/* add back button */}
      <div className="flex items-center gap-5">
        <button
          onClick={() =>
            navigate(
              isOemPo
                ? "/oemPo"
                : isPurchaseOrder
                  ? "/purchaseOrder"
                  : "/quotations"
            )
          }
        >
          <LuArrowLeft size={24} />
        </button>
        <h3 className="font-bold text-gray-800 text-xl dark:text-white/90">
          {!quotationNumber && !isCreated && "Create"}
          {getTitle()}
          <span className="pl-2 font-semibold text-lg">
            {quotationNumber}
          </span>
        </h3>
      </div>

      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <PermissionChecker permission={!isPurchaseOrder}>
          <div className="max-w-[370px] flex items-center gap-2">
            <StatusSelector />
          </div>
        </PermissionChecker>
        <div className="flex gap-3 max-w-[370px] items-center justify-between">
          <AssignedToSelector
            disabled={disabled}
            isActiveQuotation={!!isActiveQuotation}
          />
        </div>
      </div>
    </div>
  );
};

export const StatusSelector = () => {

  const { watch } = useFormContext<Quotation>();
  const status = watch('status');

  const options = [
    {
      value: QuotationStatus.DRAFT,
      label: "Draft",
    },
    {
      value: QuotationStatus.UNDER_REVIEW,
      label: "Under Review",
    },
    {
      value: QuotationStatus.APPROVED,
      label: "Approved",
    },
    {
      value: QuotationStatus.CORRECTION_REQUIRED,
      label: "Correction Required",
    },
    {
      value: QuotationStatus.SENT_TO_CUSTOMER,
      label: "Sent to Customer",
    },
    {
      value: QuotationStatus.WON,
      label: "Won",
    },
    {
      value: QuotationStatus.LOST,
      label: "Lost",
    },
    {
      value: QuotationStatus.REVISED,
      label: "Revised",
    },
  ]
  return (
    <>
      <label className="block text-black dark:text-white">
        Status<span className="text-red-500 remove-print">*</span>:
      </label>
      <SearchableSelect
        disableClearable
        width="150px"
        disabled={true}
        options={options}
        value={status}
      />
    </>
  );
};

export const AssignedToSelector = ({
  disabled,
  isActiveQuotation,
}: {
  disabled?: boolean;
  isActiveQuotation?: boolean;
}) => {
  const { data: users } = useFetchData<User[]>("users");

  const { setValue, watch, formState: { errors } } = useFormContext<Quotation>();

  return (
    <>
      <label className="block text-black dark:text-white">
        Assigned To<span className="text-red-500 remove-print">*</span>:
      </label>
      {errors?.assignedToId?.message && <p className="text-red-500">{errors?.assignedToId?.message}</p>}
      <SearchableSelect
        disableClearable
        width="250px"
        required
        disabled={disabled || !isActiveQuotation}
        options={
          users?.map((user) => ({
            value: user.id,
            label: user.firstName + " " + user.lastName,
          })) || []
        }
        onSelect={(value) => {
          setValue("assignedToId", Number(value));
        }}
        value={watch("assignedToId") || undefined}
      />
    </>
  );
};
