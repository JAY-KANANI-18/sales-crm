import { LuCheck, LuMailPlus, LuPencil, LuRotateCw, LuSend, LuThumbsDown, LuThumbsUp, LuPrinter } from "react-icons/lu";
import { useFormContext } from "react-hook-form";
import { JSX, useState } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router";
import { Checkbox } from "@mui/material";

import { PermissionsWrapper } from "../../../../context/AuthContext";
import { Quotation, QuotationStatus, statusPopupConfig } from "../../types/types";
import Button from "../../../../components/ui/button/Button";
import { StatusPopup } from "./StatusPopup";
import { LineItemsTable } from "./LineItemsTable";

type ButtonVariant = "outline" | "primary" | "secondary" | "soft-primary" | "soft-secondary";

type StatusOption = {
  nextStatus?: QuotationStatus;
  label: string;
  icon: JSX.Element;
  variant?: ButtonVariant;
  action?: () => void;
};

type StatusConfig = {
  nextStatus?: QuotationStatus;
  label?: string;
  icon?: JSX.Element;
  options: StatusOption[];
  roles?: string[];
};

// status which does not require any access perimisssions to do action
const notRequiredPermissionsStatus = [QuotationStatus.DRAFT, QuotationStatus.CORRECTION_REQUIRED];

const Permissions = ({ children, currentStatus }: { children: React.ReactNode; currentStatus?: QuotationStatus }) => {
  // If status is in notRequiredPermissionsStatus, allow access
  if (currentStatus && notRequiredPermissionsStatus.includes(currentStatus)) {
    return <>{children}</>;
  }
  return (
    <PermissionsWrapper feature="product" featurePermission="canApproveQuotation">
      {children as JSX.Element}
    </PermissionsWrapper>
  );
};

export const QuotationStatusButtons = ({
  id,
  handleSubmitForm,
  onPrint,
  btnHandler,
  readOnly,
  showTotalWeight,
  onShowTotalWeightChange,
}: {
  id: string;
  handleSubmitForm: (data: Quotation) => Promise<{
    responseType: string;
    message?: string;
    error?: { details?: { currentStatus: QuotationStatus; newStatus: QuotationStatus; allowedTransitions: QuotationStatus[] }; message: string };
  } | null>;
  onPrint?: () => void;
  btnHandler?: () => void;
  readOnly?: boolean;
  showTotalWeight: boolean;
  onShowTotalWeightChange: (value: boolean) => void;
}) => {
  const navigate = useNavigate();
  const { watch, setValue } = useFormContext<Quotation>();
  const currentStatus = watch("status");
  const [loadingStatus, setLoadingStatus] = useState<QuotationStatus | null>(null);
  const [showStatusPopup, setShowStatusPopup] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<QuotationStatus | null>(null);

  const handleStatusChange = async (nextStatus: QuotationStatus) => {
    try {
      if (!nextStatus) {
        toast.error("Invalid status transition");
        return;
      }

      // Check if the status transition is allowed based on current status
      const currentConfig = statusConfig[currentStatus];
      const isValidTransition = currentConfig?.nextStatus === nextStatus || currentConfig?.options?.some((option) => option.nextStatus === nextStatus);

      if (!isValidTransition) {
        toast.error("Invalid status transition");
        return;
      }

      if (statusPopupConfig[nextStatus].isShowPopup) {
        setSelectedStatus(nextStatus);
        setShowStatusPopup(true);
      } else {
        handleStatusConfirm();
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred while updating status";
      toast.error(errorMessage);
    }
  };

  const handleStatusConfirm = async (data?: {
    note: string;
    reminderDate: string | Date;
    assignedTo: string;
    assignedToName: string;
    sentBy: string;
    sentByName: string;
    action: string;
  }) => {
    try {
      setLoadingStatus(selectedStatus);
      const formData = watch();
      if (!selectedStatus) {
        throw new Error("Selected status cannot be null");
      }

      const nextFormData = {
        ...formData,
        status: selectedStatus === QuotationStatus.REVISED ? QuotationStatus.SENT_TO_CUSTOMER : selectedStatus,
        timeLineData: data
          ? {
              ...data,
              reminderDate: data.reminderDate instanceof Date ? data.reminderDate : new Date(data.reminderDate),
            }
          : undefined,
      };

      if (data?.reminderDate) {
        nextFormData.reminderDate = data.reminderDate instanceof Date ? data.reminderDate : new Date(data.reminderDate);
      }
      const response = await handleSubmitForm(nextFormData);

      if (response) {
        setValue("status", nextFormData.status);

        if (selectedStatus === QuotationStatus.REVISED) {
          navigate(`/quotations/create`, {
            state: {
              quotation: {
                ...formData,
                status: QuotationStatus.DRAFT,
                id: undefined,
                createdAt: undefined,
                updatedAt: undefined,
                createdById: undefined,
                createdBy: undefined,
                updatedById: undefined,
                updatedBy: undefined,
              },
              originalQuotationId: formData.originalQuotationId ?? formData.id ?? 0,
            },
          });
        }
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred while updating status";
      toast.error(errorMessage);
    } finally {
      setLoadingStatus(null);
      setShowStatusPopup(false);
      setSelectedStatus(null);
    }
  };

  const statusConfig: Record<QuotationStatus, StatusConfig | null> = {
    [QuotationStatus.DRAFT]: {
      options: [
        {
          label: `${id ? "Update" : "Submit"}`,
          icon: <LuPencil className="ml-2" />,
          action: btnHandler,
        },
        ...(id ? [{ nextStatus: QuotationStatus.UNDER_REVIEW, label: "Send for Review", icon: <LuSend className="ml-2" /> }] : []),
      ],
    },
    [QuotationStatus.UNDER_REVIEW]: {
      options: [
        {
          label: `${id ? "Update" : "Submit"}`,
          icon: <LuPencil className="ml-2" />,
          action: btnHandler,
        },
        {
          nextStatus: QuotationStatus.APPROVED,
          label: "Approve",
          icon: <LuCheck className="ml-2" />,
        },
        {
          // add new status for request correction other thendraft
          nextStatus: QuotationStatus.CORRECTION_REQUIRED,
          label: "Request Corrections",
          icon: <LuPencil className="ml-2" />,
        },
      ],
    },
    [QuotationStatus.CORRECTION_REQUIRED]: {
      options: [
        {
          label: `${id ? "Update" : "Submit"}`,
          icon: <LuPencil className="ml-2" />,
          action: btnHandler,
        },
        {
          nextStatus: QuotationStatus.UNDER_REVIEW,
          label: "Send for Review",
          icon: <LuSend className="ml-2" />,
        },
      ],
    },
    [QuotationStatus.APPROVED]: {
      options: [
        {
          label: "Print",
          icon: <LuPrinter className="ml-2" />,
          action: onPrint,
        },
        {
          nextStatus: QuotationStatus.SENT_TO_CUSTOMER,
          label: "Send to Customer",
          icon: <LuMailPlus className="ml-2" />,
        },
      ],
    },
    [QuotationStatus.SENT_TO_CUSTOMER]: {
      options: [
        {
          label: "Print",
          icon: <LuPrinter className="ml-2" />,
          action: onPrint,
        },

        {
          nextStatus: QuotationStatus.LOST,
          label: "Mark as Lost",
          icon: <LuThumbsDown className="ml-2" />,
        },
        {
          nextStatus: QuotationStatus.REVISED,
          label: "Create Revision",
          icon: <LuRotateCw className="ml-2" />,
        },
        {
          nextStatus: QuotationStatus.WON,
          label: "Mark as Won",
          icon: <LuThumbsUp className="ml-2" />,
        },
      ],
    },
    [QuotationStatus.LOST]: {
      options: [
        {
          label: "Print",
          icon: <LuPrinter className="ml-2" />,
          action: onPrint,
        },
      ],
    },
    [QuotationStatus.REVISED]: {
      options: [
        // {
        //   label: `${id ? "Update" : "Submit"}`,
        //   icon: <LuPencil className="ml-2" />,
        //   action: btnHandler,
        // },
        // { nextStatus: QuotationStatus.UNDER_REVIEW, label: "Send for Review", icon: <LuSend className="ml-2" /> },
      ],
    },
    [QuotationStatus.WON]: {
      options: [
        {
          label: "Print",
          icon: <LuPrinter className="ml-2" />,
          action: onPrint,
        },
        {
          label: "SO",
          icon: <LuThumbsUp className="ml-2" />,
          action: () => {
            const formData = watch();
            // Ensure all data is properly formatted
            const quotationData = {
              ...formData,
              customerId: formData.customerId,
              assignedToId: formData.assignedToId,
              lineItems: formData.lineItems || [],
              termsAndConditions: formData.termsAndConditions || [],
              notes: formData.notes || "",
              quotationId: formData.id,
              quotationNumber: formData.quotationNumber,
              date: formData.date,
              representativeName: formData.representativeName || "",
            };

            navigate("/sales-orders/create", {
              state: {
                quotation: quotationData,
              },
            });
          },
        },
      ],
    },
  };

  return (
    <div className="flex flex-wrap gap-2">
      {Array.isArray(statusConfig[currentStatus]?.options) &&
        statusConfig[currentStatus]?.options?.map((option) => (
          <Permissions key={`${currentStatus}-${option.label}`} currentStatus={currentStatus}>
            <Button variant={option.variant ?? "outline"} onClick={option.action ?? (() => handleStatusChange(option.nextStatus!))} disabled={loadingStatus !== null}>
              {loadingStatus === option.nextStatus ? (
                "Updating..."
              ) : (
                <>
                  {option.icon}
                  {option.label}
                </>
              )}
            </Button>
          </Permissions>
        ))}

      <StatusPopup
        isOpen={showStatusPopup}
        onClose={() => {
          setShowStatusPopup(false);
          setSelectedStatus(null);
        }}
        status={selectedStatus!}
        onConfirm={handleStatusConfirm}
      />
    </div>
  );
};

export default QuotationStatusButtons;
