import { useFetchData } from "../../../../hooks/useFetchData";
import { SearchableSelect } from "../../../../components/form/input/InputField";
import { useFormContext } from "react-hook-form";
import { Lager } from "../../../Ledgers/Ledgers";
import { Quotation } from "../../types/types";
import { useLocation } from "react-router";

export const CustomerSelector = ({
    disabled,
    isActiveQuotation,
}: {
    disabled?: boolean;
    isActiveQuotation?: boolean;
}) => {
    const { data: customerData } = useFetchData<Lager[]>("ledgers");
    const { setValue, watch } = useFormContext<Quotation>();
    const location = useLocation();
    const originalQuotationId = location.state?.originalQuotationId

    return (
        <>
            <label className="block text-black dark:text-white">
                Customer<span className="text-red-500 remove-print">*</span>:
            </label>
            <SearchableSelect
                disableClearable
                width="250px"
                disabled={disabled || !isActiveQuotation || !!originalQuotationId}
                options={
                    customerData?.map((c) => ({
                        value: c.id,
                        label: c.name,
                    })) || []
                }
                onSelect={(value) => {
                    setValue("customerId", Number(value));
                }}
                value={watch("customerId")}
            />
        </>
    );
}; 