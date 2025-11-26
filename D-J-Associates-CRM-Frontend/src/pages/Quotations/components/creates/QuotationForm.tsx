import { useQueryClient } from "@tanstack/react-query";
import "flatpickr/dist/themes/light.css";
import { useEffect, useRef, useState } from "react";
import { FormProvider, useForm, useFormContext } from "react-hook-form";
import { useNavigate, useParams, useLocation } from "react-router";
import { useReactToPrint } from "react-to-print";
import { toast } from "react-toastify";
import { Checkbox, IconButton } from "@mui/material";
import { Dialog, DialogTitle, DialogContent } from "@mui/material";
import { IoMdClose } from "react-icons/io";

import { SearchableSelect } from "../../../../components/form/input/InputField";
import Button from "../../../../components/ui/button/Button";
import { useFetchData } from "../../../../hooks/useFetchData";
import { useMutateData } from "../../../../hooks/useMutateData";
import { Lager } from "../../../Ledgers/Ledgers";
import { Quotation } from "../../types/types";
import { BillingDetails } from "./BillingDetails";
import { LineItemsTable } from "./LineItemsTable";
import { TermsAndConditions } from "./TermsAndConditions";
import { PrintQuotation } from "./QuotationPrint";
import { QuotationStatus } from "../tables/QuotationTable";
import { QuotationStatusButtons } from "./QuotationStatusButtons";
import { useCheckPermission } from "../../../../context/AuthContext";

type QuotationUpdateApiResponse = {
  responseType: string;
  message?: string;
  error?: { details?: { currentStatus: QuotationStatus; newStatus: QuotationStatus; allowedTransitions: QuotationStatus[] }; message: string };
} | null;

// Add status order check function
const isStatusGreaterOrEqual = (currentStatus: QuotationStatus, compareStatus: QuotationStatus): boolean => {
  const statusOrder = [
    QuotationStatus.DRAFT,
    QuotationStatus.UNDER_REVIEW,
    QuotationStatus.CORRECTION_REQUIRED,
    QuotationStatus.APPROVED,
    QuotationStatus.SENT_TO_CUSTOMER,
    QuotationStatus.WON,
    QuotationStatus.LOST,
    QuotationStatus.REVISED,
  ];
  return statusOrder.indexOf(currentStatus) >= statusOrder.indexOf(compareStatus);
};

const QuotationForm = (props: { readOnly?: boolean; onPrint?: () => void }) => {
  const { readOnly: readOnlyProp = false } = props;
  const location = useLocation();
  const quotationData = location.state?.quotation;
  const originalQuotationId = location.state?.originalQuotationId ?? 0;
  const navigate = useNavigate();
  const { id } = useParams();
  const { mutateAsync: createQuotation } = useMutateData<unknown, Quotation>("quotations");
  const { mutateAsync: updateQuotation } = useMutateData<unknown, Quotation>("quotations/" + id, {}, "PUT");
  const { data: quotation } = useFetchData<Quotation>(`quotations/${id}`, {
    enabled: !!id,
  });

  // Initialize state from localStorage or default to false
  const [readOnly, setReadOnly] = useState(readOnlyProp ?? false);
  const [showLPRate, setShowLPRate] = useState(false);
  const [showDiscount, setShowDiscount] = useState(false);
  const [showRemarks, setShowRemarks] = useState(true);
  const [showTotalWeight, setShowTotalWeight] = useState(() => {
    const savedState = localStorage.getItem(`quotation-${id}-showTotalWeight`);
    return savedState ? JSON.parse(savedState) : false;
  });
  const checkPermission = useCheckPermission();
  const queryClient = useQueryClient();

  // Save showTotalWeight to localStorage whenever it changes
  useEffect(() => {
    if (id) {
      localStorage.setItem(`quotation-${id}-showTotalWeight`, JSON.stringify(showTotalWeight));
    }
  }, [showTotalWeight, id]);

  // Load saved state when quotation ID changes
  useEffect(() => {
    if (id) {
      const savedState = localStorage.getItem(`quotation-${id}-showTotalWeight`);
      if (savedState !== null) {
        setShowTotalWeight(JSON.parse(savedState));
      }
    }
  }, [id]);

  const handleSubmitForm = async (data: Partial<Quotation>): Promise<QuotationUpdateApiResponse> => {
    try {
      const payload = {
        ...data,
      };

      // Validate required fields
      if (!payload.assignedToId) {
        toast.error("Please select an assigned to");
        return null;
      }
      if (!payload.date) {
        toast.error("Please select a date");
        return null;
      }
      if (!payload.customerId) {
        toast.error("Please select a customer");
        return null;
      }
      if (!payload.lineItems?.length) {
        toast.error("Please add at least one line item");
        return null;
      }
      if (!payload.referenceDate) {
        toast.error("Please select a reference date");
        return null;
      }
      if (!payload.source) {
        toast.error("Please select a reference source");
        return null;
      }

      if (payload.lineItems) {
        const invalidItems = payload.lineItems.filter((item) => !item.productId);
        if (invalidItems.length > 0) {
          toast.error("Please select a product for each line item");
          return null;
        }
      }

      if (id) {
        const response = (await updateQuotation({ ...data, id: Number(id) } as Quotation)) as QuotationUpdateApiResponse;
        toast.success("Quotation updated successfully");
        queryClient.invalidateQueries({ queryKey: ["quotations/" + id] });
        return response;
      } else {
        if (originalQuotationId) {
          data.originalQuotationId = originalQuotationId;
        }
        const response = await createQuotation(data as Quotation);
        toast.success("Quotation created successfully");
        queryClient.invalidateQueries({ queryKey: ["quotations"] });
        navigate("/quotations/update/" + (response as Quotation).id);
        return null;
      }
    } catch (error: unknown) {
      if (error instanceof Error) {
        console.error("Error submitting quotation:", error);
        toast.error(error.message);
      } else {
        console.error("Unexpected error:", error);
        toast.error("An unexpected error occurred.");
      }
      return null;
    }
  };

  const { data: customerData } = useFetchData<Lager[]>("ledgers");
  const methods = useForm<Quotation>({
    defaultValues: {
      status: QuotationStatus.DRAFT,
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
      referenceDate: undefined,
      ...quotation,
    },
  });

  const { handleSubmit, reset, getValues, watch } = methods;

  useEffect(() => {
    reset(quotation);
    if (quotation?.status) {
      if (isStatusGreaterOrEqual(quotation.status, QuotationStatus.APPROVED)) {
        setReadOnly(true);
      } else if (quotation.status === QuotationStatus.UNDER_REVIEW) {
        const canApprove = checkPermission("product", "canApproveQuotation");
        setReadOnly(!canApprove);
      } else {
        setReadOnly(false);
      }
    }
  }, [quotation, reset]);

  useEffect(() => {
    if (quotationData) {
      reset({
        ...methods.getValues(),
        ...quotationData,
      });
      setReadOnly(false);
    }
  }, [quotationData, reset, methods]);

  const [printData, setPrintData] = useState<any>(null);
  const printRef = useRef<HTMLDivElement>(null);
  const [shouldPrint, setShouldPrint] = useState(false);
  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: "Quotation",
  });

  useEffect(() => {
    if (shouldPrint && printData && printRef.current) {
      handlePrint?.();
      setShouldPrint(false);
    }
  }, [shouldPrint, printData, handlePrint]);

  const [printPreviewOpen, setPrintPreviewOpen] = useState(false);

  // Update the handleShowTotalWeight function
  const handleShowTotalWeight = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.checked;
    setShowTotalWeight(newValue);
    if (id) {
      localStorage.setItem(`quotation-${id}-showTotalWeight`, JSON.stringify(newValue));
    }
  };

  return (
    <FormProvider {...methods}>
      <BillingDetails disabled={readOnly} customerData={customerData} quotation={quotation} />
      <LineItemsTable readOnly={readOnly} />
      <div className="flex justify-between mt-0 w-full">
        <div className="flex flex-col gap-4 w-1/2">
          <TermsAndConditions readOnly={readOnly} />
        </div>
      </div>
      <div style={{ position: "absolute", top: 0, left: 0, width: 0, height: 0, overflow: "hidden" }}>
        <div ref={printRef}>
          <PrintQuotation
            data={
              {
                ...watch(),
                notes: watch("notes") ?? "",
                termsAndConditions: (watch("termsAndConditions") ?? []) as { condition: string }[],
                lineItems: (watch("lineItems") ?? []) as any[],
                date: String(watch("date") || ""),
                referenceDate: String(watch("referenceDate") || ""),
                source: watch("source") ?? undefined,
                representativeName: watch("representativeName") ?? undefined,
              } as any
            }
            customerData={customerData ?? []}
            showLPRate={showLPRate}
            showDiscount={showDiscount}
            showRemarks={showRemarks}
            showTotalWeight={showTotalWeight}
          />
        </div>
      </div>
      <div className="sticky bottom-0 left-0 w-full border-t border-gray-200 bg-[#f9fafb] py-4 flex justify-end gap-4 z-50 mt-8 px-4 md:px-8">
        {[QuotationStatus.APPROVED, QuotationStatus.SENT_TO_CUSTOMER, QuotationStatus.WON, QuotationStatus.LOST].includes(watch("status")) && (
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Checkbox
                id="show-lp-rate"
                checked={showLPRate}
                onChange={(e) => setShowLPRate(e.target.checked)}
                className="bg-gray-100 dark:bg-gray-700 h-4 w-4 flex rounded-sm text-blue-600"
              />
              <label htmlFor="show-lp-rate" className="text-sm text-gray-600 dark:text-gray-400">
                Show LP Rate
              </label>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="show-discount"
                checked={showDiscount}
                onChange={(e) => setShowDiscount(e.target.checked)}
                className="bg-gray-100 dark:bg-gray-700 h-4 w-4 flex rounded-sm text-blue-600"
              />
              <label htmlFor="show-discount" className="text-sm text-gray-600 dark:text-gray-400">
                Show Discount
              </label>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="show-remarks"
                checked={showRemarks}
                onChange={(e) => setShowRemarks(e.target.checked)}
                className="bg-gray-100 dark:bg-gray-700 h-4 w-4 flex rounded-sm text-blue-600"
              />
              <label htmlFor="show-remarks" className="text-sm text-gray-600 dark:text-gray-400">
                Show Remarks
              </label>
            </div>
          </div>
        )}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Checkbox
              id="show-total-weight"
              checked={showTotalWeight}
              onChange={handleShowTotalWeight}
              className="bg-gray-100 dark:bg-gray-700 h-4 w-4 flex rounded-sm text-blue-600"
            />
            <label htmlFor="show-total-weight" className="text-sm text-gray-600 dark:text-gray-400">
              Show Total Weight
            </label>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="border-gray-200 hover:bg-white/50 text-gray-700"
            onClick={() => {
              navigate(-1);
            }}
          >
            Close
          </Button>

          <QuotationStatusButtons
            id={id ?? ""}
            handleSubmitForm={async (data) => await handleSubmitForm(data)}
            onPrint={() => {
              setPrintData(getValues());
              setShouldPrint(true);
            }}
            btnHandler={() => {
              handleSubmit(handleSubmitForm)();
            }}
            readOnly={readOnly}
            showTotalWeight={showTotalWeight}
            onShowTotalWeightChange={setShowTotalWeight}
          />
        </div>
      </div>

      {/* Print Preview Dialog */}
      <Dialog
        open={printPreviewOpen}
        onClose={() => setPrintPreviewOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          className: "bg-white dark:bg-gray-900 !shadow-theme-lg rounded-3xl",
        }}
      >
        <DialogTitle className="flex items-center justify-between p-5 border-b border-gray-200 dark:border-white/[0.05]">
          <h6 className="font-semibold text-gray-800 dark:text-white/90 text-title-sm">Print Preview</h6>
          <IconButton onClick={() => setPrintPreviewOpen(false)} size="small" className="text-gray-400 hover:text-gray-800 dark:hover:text-white/90">
            <IoMdClose className="w-5 h-5" />
          </IconButton>
        </DialogTitle>
        <DialogContent className="p-5">
          <PrintQuotation
            data={
              {
                ...watch(),
                notes: watch("notes") ?? "",
                termsAndConditions: (watch("termsAndConditions") ?? []) as { condition: string }[],
                lineItems: (watch("lineItems") ?? []) as any[],
                date: String(watch("date") || ""),
                referenceDate: String(watch("referenceDate") || ""),
                source: watch("source") ?? undefined,
                representativeName: watch("representativeName") ?? undefined,
              } as any
            }
            customerData={customerData ?? []}
            showLPRate={showLPRate}
            showDiscount={showDiscount}
            showRemarks={showRemarks}
            showTotalWeight={showTotalWeight}
          />
        </DialogContent>
      </Dialog>
    </FormProvider>
  );
};

export default QuotationForm;
