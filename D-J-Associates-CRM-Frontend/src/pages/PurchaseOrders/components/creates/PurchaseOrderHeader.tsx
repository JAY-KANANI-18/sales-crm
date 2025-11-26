import { useFormContext } from "react-hook-form";
import { LuArrowLeft } from "react-icons/lu";
import { useNavigate } from "react-router";
import { SearchableSelect } from "../../../../components/form/input/InputField";
import { PermissionChecker, User } from "../../../../context/AuthContext";
import { useFetchData } from "../../../../hooks/useFetchData";
import { PurchaseOrder } from "../../types/types";

export const PurchaseOrderHeader = ({
    purchaseOrderNumber,
    disabled,
    isActivePurchaseOrder = true,
}: {
    purchaseOrderNumber?: string;
    disabled?: boolean;
    isActivePurchaseOrder?: boolean;
}) => {
    const navigate = useNavigate();

    return (
        <div className="flex items-center pb-3 justify-between border-b border-gray-200 dark:border-gray-800 -mt-8">
            <div className="flex items-center gap-5">
                <button onClick={() => navigate("/purchase-orders")}>
                    <LuArrowLeft size={24} />
                </button>
                <h3 className="font-bold text-gray-800 text-xl dark:text-white/90">
                    {!purchaseOrderNumber && "Create"} Purchase Order
                    <span className="pl-2 font-semibold text-lg">
                        {purchaseOrderNumber}
                    </span>
                </h3>
            </div>

            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                <PermissionChecker permission={true}>
                    <div className="max-w-[370px] flex items-center gap-2">
                        <StatusSelector />
                    </div>
                </PermissionChecker>
                <div className="flex gap-3 max-w-[370px] items-center justify-between">
                    <CreatedBySelector
                        disabled={disabled}
                        isActivePurchaseOrder={isActivePurchaseOrder}
                    />
                </div>
            </div>
        </div>
    );
};

export const StatusSelector = () => {
    const { watch } = useFormContext<PurchaseOrder>();
    const status = watch('status');

    const options = [
        {
            value: "DRAFT",
            label: "Draft",
        },
        {
            value: "IN_PROGRESS",
            label: "In Progress",
        },
        {
            value: "COMPLETED",
            label: "Completed",
        },
        {
            value: "CANCELLED",
            label: "Cancelled",
        }
    ];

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

export const CreatedBySelector = ({
    disabled,
    isActivePurchaseOrder,
}: {
    disabled?: boolean;
    isActivePurchaseOrder?: boolean;
}) => {
    const { data: users } = useFetchData<User[]>("users");
    const { setValue, watch, formState: { errors } } = useFormContext<PurchaseOrder>();

    return (
        <>
            <label className="block text-black dark:text-white">
                Created By<span className="text-red-500 remove-print">*</span>:
            </label>
            {errors?.createdById?.message && <p className="text-red-500">{errors?.createdById?.message}</p>}
            <SearchableSelect
                disableClearable
                width="250px"
                required
                disabled={disabled || !isActivePurchaseOrder}
                options={
                    users?.map((user) => ({
                        value: user.id,
                        label: user.firstName + " " + user.lastName,
                    })) || []
                }
                onSelect={(value) => {
                    setValue("createdById", Number(value));
                }}
                value={watch("createdById") || undefined}
            />
        </>
    );
}; 