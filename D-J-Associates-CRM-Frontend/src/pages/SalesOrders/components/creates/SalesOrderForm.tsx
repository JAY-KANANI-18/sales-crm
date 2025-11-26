import { useQueryClient } from "@tanstack/react-query";
import "flatpickr/dist/themes/light.css";
import { useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useNavigate, useParams, useLocation } from "react-router";
import { toast } from "react-toastify";
import { useFetchData } from "../../../../hooks/useFetchData";
import { useMutateData } from "../../../../hooks/useMutateData";
import Button from "../../../../components/ui/button/Button";
import { Lager } from "../../../Ledgers/Ledgers";
import { SalesOrderHeader } from "./SalesOrderHeader";
import { SalesOrderBillingDetails } from "./SalesOrderBillingDetails";
import { SalesOrderLineItemsTable } from "./SalesOrderLineItemsTable";
import { SalesOrderTermsAndConditions } from "./SalesOrderTermsAndConditions";
import { SalesOrder } from "../../types/types";

interface SalesOrderFormProps {
  readOnly?: boolean;
  salesOrderData?: any;
  onClose?: () => void;
}

const SalesOrderForm = ({ readOnly: initialReadOnly, salesOrderData: externalQuotationData, onClose }: SalesOrderFormProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();
  const salesOrderData = externalQuotationData ?? location.state?.quotation;
  const readOnly = initialReadOnly ?? false;
  const [showCalculation, setShowCalculation] = useState(false);

  const { mutateAsync: createSalesOrder } = useMutateData<unknown, SalesOrder>("sales-orders");
  const { mutateAsync: updateSalesOrder } = useMutateData<unknown, SalesOrder>("sales-orders/" + id, {}, "PUT");
  const { data: salesOrder } = useFetchData<SalesOrder>(`sales-orders/${id}`, {
    enabled: !!id,
  });

  const methods = useForm<SalesOrder>({
    defaultValues: {
      status: "PENDING",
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
      ...salesOrder,
      ...(salesOrderData && {
        customerId: salesOrderData.customerId,
        assignedToId: salesOrderData.assignedToId,
        lineItems: salesOrderData.lineItems,
        termsAndConditions: salesOrderData.termsAndConditions,
        notes: salesOrderData.notes,
        customerPONumber: salesOrderData.customerPONumber ?? "", // Fallback to empty string if null
        customerPODate: salesOrderData.customerPODate ?? new Date(), // Fallback to current date if null

        // quotationId: salesOrderData.id,
      }),
    },
  });

  const { handleSubmit, reset } = methods;

  const { data: customerData } = useFetchData<Lager[]>("ledgers");

  useEffect(() => {
    if (salesOrder) {
      reset(salesOrder);
    }
  }, [salesOrder, reset]);

  const handleSubmitForm = async (data: SalesOrder) => {
    try {
      // Validate required fields
      if (!data.assignedToId) {
        toast.error("Please select an assigned to");
        return;
      }

      if (!data.customerId) {
        toast.error("Please select a customer");
        return;
      }

      if (!data.lineItems?.length) {
        toast.error("Please add at least one line item");
        return;
      }

      if (data.lineItems) {
        const invalidItems = data.lineItems.filter((item) => !item.productId);
        if (invalidItems.length > 0) {
          toast.error("Please select a product for each line item");
          return null;
        }
      }
      if (salesOrderData.referenceDate) data.referenceDate = salesOrderData.referenceDate;
      if (salesOrderData.source) data.source = salesOrderData.source;
      if (salesOrderData.quotationId) data.quotationId = salesOrderData.quotationId;

      if (id) {
        await updateSalesOrder({ ...data, id: Number(id) });
        toast.success("Sales Order updated successfully");
        queryClient.invalidateQueries({ queryKey: ["sales-orders/" + id] });
      } else {
        const response = await createSalesOrder(data);
        toast.success("Sales Order created successfully");
        queryClient.invalidateQueries({ queryKey: ["sales-orders"] });
        navigate("/sales-orders/update/" + (response as SalesOrder).id);
      }
    } catch (error: unknown) {
      if (error instanceof Error) {
        console.error("Error submitting sales order:", error);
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
        <SalesOrderHeader salesOrderNumber={salesOrder?.soNumber} disabled={readOnly} isActiveSalesOrder={!readOnly} />
        <SalesOrderBillingDetails disabled={readOnly} customerData={customerData} salesOrderNumber={salesOrder?.salesOrderNumber} salesOrderData={salesOrderData} />
        <SalesOrderLineItemsTable readOnly={readOnly} showCalculation={showCalculation} salesOrderData={salesOrderData} />
        <div className="flex justify-between w-full">
          <div className="flex flex-col w-full">
            <SalesOrderTermsAndConditions readOnly={readOnly} />
          </div>
        </div>

        <div className="sticky bottom-0 left-0 w-full border-t border-gray-200 bg-[#f9fafb] py-4 flex justify-between gap-4 z-50">
          <div className="flex items-center gap-4"></div>

          <div className="flex items-center gap-4">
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
      </div>
    </FormProvider>
  );
};

export default SalesOrderForm;
