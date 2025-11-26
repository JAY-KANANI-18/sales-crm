import { useQueryClient } from "@tanstack/react-query";
import "flatpickr/dist/themes/light.css";
import { useEffect } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useNavigate, useParams, useLocation } from "react-router";
import { toast } from "react-toastify";

import { useFetchData } from "../../../../hooks/useFetchData";
import { useMutateData } from "../../../../hooks/useMutateData";
import Button from "../../../../components/ui/button/Button";
import { Lager } from "../../../Ledgers/Ledgers";
import { PurchaseOrderHeader } from "./PurchaseOrderHeader";
import { PurchaseOrderBillingDetails } from "./PurchaseOrderBillingDetails";
import { PurchaseOrderLineItemsTable } from "./PurchaseOrderLineItemsTable";
import { PurchaseOrderTermsAndConditions } from "./PurchaseOrderTermsAndConditions";

interface PurchaseOrder {
    id?: number;
    purchaseOrderNumber?: string;
    supplierId: number;
    assignedToId: number;
    date: Date;
    referenceDate: Date;
    lineItems: any[];
    termsAndConditions: { id: number; condition: string; }[];
    notes: string;
    quotationId?: number;
    status: string;
    deliveryAddressId?: string;
}

interface PurchaseOrderFormProps {
    readOnly?: boolean;
    quotationData?: any;
    onClose?: () => void;
}

const PurchaseOrderForm = ({ readOnly: initialReadOnly, quotationData: externalQuotationData, onClose }: PurchaseOrderFormProps) => {
    const location = useLocation();
    const navigate = useNavigate();
    const { id } = useParams();
    const queryClient = useQueryClient();
    const quotationData = externalQuotationData || location.state?.quotation;

    const readOnly = initialReadOnly || false;

    const { mutateAsync: createPurchaseOrder } = useMutateData<unknown, PurchaseOrder>("purchase-orders");
    const { mutateAsync: updatePurchaseOrder } = useMutateData<unknown, PurchaseOrder>("purchase-orders/" + id, {}, "PUT");
    const { data: purchaseOrder } = useFetchData<PurchaseOrder>(`purchase-orders/${id}`, {
        enabled: !!id,
    });

    const methods = useForm<PurchaseOrder>({
        defaultValues: {
            status: "DRAFT",
            notes: "",
            termsAndConditions: [
                {
                    id: 1,
                    condition: "Freight: Extra",
                },
                {
                    id: 2,
                    condition: "Payment: As per company rules",
                },
                {
                    id: 3,
                    condition: "Validity: 5 DAYS",
                },
            ],
            date: new Date(),
            referenceDate: new Date(),
            ...purchaseOrder,
            ...(quotationData && {
                supplierId: quotationData.supplierId,
                assignedToId: quotationData.assignedToId,
                lineItems: quotationData.lineItems,
                termsAndConditions: quotationData.termsAndConditions,
                notes: quotationData.notes,
                quotationId: quotationData.id,
            }),
        },
    });

    const { handleSubmit, reset } = methods;

    const { data: supplierData } = useFetchData<Lager[]>("ledgers");

    useEffect(() => {
        if (purchaseOrder) {
            reset(purchaseOrder);
        }
    }, [purchaseOrder, reset]);

    const handleSubmitForm = async (data: PurchaseOrder) => {
        try {
            // Validate required fields
            if (!data.assignedToId) {
                toast.error("Please select an assigned to");
                return;
            }
            if (!data.date) {
                toast.error("Please select a date");
                return;
            }
            if (!data.supplierId) {
                toast.error("Please select a supplier");
                return;
            }
            if (!data.lineItems?.length) {
                toast.error("Please add at least one line item");
                return;
            }
            if (!data.referenceDate) {
                toast.error("Please select a reference date");
                return;
            }

            if (id) {
                await updatePurchaseOrder({ ...data, id: Number(id) });
                toast.success("Purchase Order updated successfully");
                queryClient.invalidateQueries({ queryKey: ["purchase-orders/" + id] });
            } else {
                const response = await createPurchaseOrder(data);
                toast.success("Purchase Order created successfully");
                queryClient.invalidateQueries({ queryKey: ["purchase-orders"] });
                navigate("/purchase-orders/update/" + (response as PurchaseOrder).id);
            }
        } catch (error: unknown) {
            if (error instanceof Error) {
                console.error("Error submitting purchase order:", error);
                toast.error(error.message);
            } else {
                console.error("Unexpected error:", error);
                toast.error("An unexpected error occurred.");
            }
        }
    };

    return (
        <FormProvider {...methods}>
            <div className="space-y-6 p-4 md:p-8">
                <PurchaseOrderHeader
                    purchaseOrderNumber={purchaseOrder?.purchaseOrderNumber}
                    disabled={readOnly}
                    isActivePurchaseOrder={!readOnly}
                />
                <PurchaseOrderBillingDetails
                    disabled={readOnly}
                    supplierData={supplierData}
                    purchaseOrderNumber={purchaseOrder?.purchaseOrderNumber}
                    quotationData={quotationData}
                />
                <PurchaseOrderLineItemsTable
                    readOnly={readOnly}
                    quotationData={quotationData}
                />
                <div className="flex justify-between w-full">
                    <div className="flex flex-col w-full">
                        <PurchaseOrderTermsAndConditions readOnly={readOnly} />
                    </div>
                </div>

                <div className="sticky bottom-0 left-0 w-full border-t border-gray-200 bg-[#f9fafb] py-4 flex justify-end gap-4 z-50">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="border-gray-200 hover:bg-white/50 text-gray-700"
                        onClick={() => {
                            if (onClose) {
                                onClose();
                            } else {
                                navigate(-1);
                            }
                        }}
                    >
                        Cancel
                    </Button>
                    {!readOnly && (
                        <Button
                            onClick={handleSubmit(handleSubmitForm)}
                            size="sm"
                            className="bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 text-white"
                        >
                            {id ? "Update" : "Submit"}
                        </Button>
                    )}
                </div>
            </div>
        </FormProvider>
    );
};

export default PurchaseOrderForm; 