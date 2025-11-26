import { useFormContext } from "react-hook-form";
import { FormInput, SearchableSelect } from "../../../../components/form/input/InputField";
import { Lager } from "../../../Ledgers/Ledgers";
import { PurchaseOrder } from "../../types/types";
import { useEffect } from "react";
import { CalenderIcon } from "../../../../icons";
import Flatpickr from "react-flatpickr";

interface QuotationData {
    quotationNumber?: string;
    date?: string | Date;
    source?: string;
    referenceDate?: string | Date;
    representativeName?: string;
}

const sourceOptions = [
    { value: "whatsapp", label: "By WhatsApp" },
    { value: "phone", label: "By Phone" },
    { value: "email", label: "By Email" },
    { value: "sms", label: "By SMS" },
    { value: "other", label: "Other" },
];

const CustomDateInput = ({
    date,
    setDate,
    disabled
}: {
    date: Date;
    setDate: (date: Date) => void;
    disabled: boolean;
}) => {
    return (
        <div className="relative">
            <Flatpickr
                required
                value={date}
                disabled={disabled}
                onChange={(dates) => setDate(dates[0])}
                options={{
                    dateFormat: "d-m-Y",
                }}
                className="h-9 w-[250px] rounded-lg border appearance-none px-3 py-2 text-sm shadow-theme-xs placeholder:text-gray-400 focus:outline-none focus:ring dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 bg-white text-gray-800 border-gray-300 focus:border-brand-300 focus:ring-brand-500/20 dark:border-gray-700 dark:focus:border-brand-800 disabled:text-gray-500 disabled:border-gray-300"
            />
            <span className="absolute text-gray-500 -translate-y-1/2 pointer-events-none right-2 top-1/2 dark:text-gray-400">
                <CalenderIcon className="size-5" />
            </span>
        </div>
    );
};

const SupplierSelector = ({
    disabled,
    supplierData
}: {
    disabled?: boolean;
    supplierData?: Lager[];
}) => {
    const { setValue, watch } = useFormContext<PurchaseOrder>();

    return (
        <>
            <label htmlFor="supplier" className="block text-black dark:text-white">
                Supplier<span className="text-red-500 remove-print">*</span>:
            </label>
            <SearchableSelect
                disableClearable
                width="250px"
                disabled={disabled}
                options={
                    supplierData?.map((s: Lager) => ({
                        value: s.id,
                        label: s.name,
                    })) ?? []
                }
                onSelect={(value) => {
                    setValue("supplierId", Number(value));
                }}
                value={watch("supplierId")}
            />
        </>
    );
};

export const PurchaseOrderBillingDetails = ({
    disabled,
    supplierData,
    purchaseOrderNumber,
    quotationData
}: {
    disabled: boolean;
    supplierData?: Lager[];
    purchaseOrderNumber?: string;
    quotationData?: QuotationData;
}) => {
    const { watch, setValue } = useFormContext<PurchaseOrder & {
        quotationNumber?: string;
        quotationDate?: Date;
        representativeName?: string;
    }>();
    const isFromQuotation = !!quotationData;

    // Set representative name from quotation data when available
    useEffect(() => {
        if (isFromQuotation && quotationData?.representativeName) {
            setValue('representativeName', quotationData.representativeName);
        }
    }, [isFromQuotation, quotationData, setValue]);

    return (
        <div className="">
            <div className="flex justify-between">
                <div className="flex flex-col gap-2">
                    <div className="flex-1">
                        <span className="mb-2 w-[370px] text-md flex gap-2 items-center justify-between font-medium text-gray-700 dark:text-gray-400">
                            <SupplierSelector disabled={disabled} supplierData={supplierData} />
                        </span>
                        <h5 className="mb-1 text-base font-semibold text-gray-800 dark:text-white/90">
                            {supplierData?.find((s) => s.id === watch("supplierId"))?.name}
                        </h5>
                        <p className="mb-1 text-md text-gray-500 dark:text-gray-400 max-w-[350px]">
                            {supplierData?.find((s) => s.id === watch("supplierId"))?.address}
                        </p>
                        <p className="text-md text-gray-500 dark:text-gray-400">
                            {supplierData?.find((s) => s.id === watch("supplierId"))?.pinCode}
                        </p>
                    </div>
                    <div className="flex gap-2 max-w-[370px] items-center">
                        <label className="block text-black no-wrap min-w-[160px] dark:text-white">Kind Attention</label>
                        <FormInput
                            className="w-[200px]"
                            name="representativeName"
                            disabled={isFromQuotation}
                            value={watch('representativeName')}
                        />
                    </div>
                </div>
                <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-2">
                        <label className="block text-black dark:text-white min-w-[150px]">
                            PO Number:
                        </label>
                        <span className="text-gray-700 font-medium w-[250px]">
                            {purchaseOrderNumber || 'DJ/PO/2025-26/0001'}
                        </span>
                    </div>

                    <div className="flex items-center gap-2">
                        <label className="block text-black dark:text-white min-w-[150px]">
                            PO Date<span className="text-red-500 remove-print">*</span>:
                        </label>
                        <CustomDateInput
                            date={watch("date") || new Date()}
                            setDate={(date) => setValue("date", date)}
                            disabled={disabled}
                        />
                    </div>

                    <div className="flex items-center gap-2">
                        <div className="flex items-center gap-2">
                            <label className="block text-black dark:text-white min-w-[150px]">
                                Ref No:
                            </label>
                            <FormInput
                                className="w-[250px]"
                                name="supplierPoNumber"
                                placeholder="Enter Refrance Number"
                                disabled={disabled}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}; 