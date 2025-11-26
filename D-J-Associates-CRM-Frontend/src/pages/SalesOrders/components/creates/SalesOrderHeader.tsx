import { useFormContext } from "react-hook-form";
import { LuArrowLeft } from "react-icons/lu";
import { useNavigate } from "react-router";
import { SearchableSelect } from "../../../../components/form/input/InputField";
import { PermissionChecker, User } from "../../../../context/AuthContext";
import { useFetchData } from "../../../../hooks/useFetchData";
import { SalesOrder } from "../../types/types";

export const SalesOrderHeader = ({
    salesOrderNumber,
    disabled,
    isActiveSalesOrder = true,
}: {
    salesOrderNumber?: string;
    disabled?: boolean;
    isActiveSalesOrder?: boolean;
}) => {
    const navigate = useNavigate();

    return (
        <div className="flex items-center pb-3 justify-between border-b border-gray-200 dark:border-gray-800 -mt-8">
            <div className="flex items-center gap-5">
                <button onClick={() => navigate("/sales-orders")}>
                    <LuArrowLeft size={24} />
                </button>
                <h3 className="font-bold text-gray-800 text-xl dark:text-white/90">
                    {!salesOrderNumber && "Create"} Sales Order
                    <span className="pl-2 font-semibold text-lg">
                        {salesOrderNumber}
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
                    <AssignedToSelector
                        disabled={disabled}
                        isActiveSalesOrder={isActiveSalesOrder}
                    />
                </div>
            </div>
        </div>
    );
};

export const StatusSelector = () => {
    const { watch } = useFormContext<SalesOrder>();
    const status = watch('status');

    const options = [
        {
            value: "PENDING",
            label: "Pending",
        },
        {
            value: "OA_SENT",
            label: "OA Sent",
        },
        {
            value: "IN_DISPATCHED",
            label: "In Dispatched",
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

export const AssignedToSelector = ({
    disabled,
    isActiveSalesOrder,
}: {
    disabled?: boolean;
    isActiveSalesOrder?: boolean;
}) => {
    const { data: users } = useFetchData<User[]>("users");
    const { setValue, watch, formState: { errors } } = useFormContext<SalesOrder>();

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
                disabled={disabled || !isActiveSalesOrder}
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