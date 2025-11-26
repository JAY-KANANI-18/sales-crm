import { Product } from "../../Products/CreateProduct";

export enum QuotationStatus {
  DRAFT = "DRAFT",
  UNDER_REVIEW = "UNDER_REVIEW",
  APPROVED = "APPROVED",
  CORRECTION_REQUIRED = "CORRECTION_REQUIRED",
  SENT_TO_CUSTOMER = "SENT_TO_CUSTOMER",
  WON = "WON",
  LOST = "LOST",
  REVISED = "REVISED",
}

export const statusPopupConfig: Record<
  QuotationStatus,
  { note: boolean; assignedTo: boolean; sentBy: boolean; reminderDate: boolean; confirmButtonLabel: string; isShowPopup: boolean }
> = {
  [QuotationStatus.UNDER_REVIEW]: { isShowPopup: true, note: true, assignedTo: false, sentBy: false, reminderDate: false, confirmButtonLabel: "Send for Review" },
  [QuotationStatus.CORRECTION_REQUIRED]: { isShowPopup: true, note: true, assignedTo: true, sentBy: false, reminderDate: false, confirmButtonLabel: "Request Correction" },
  [QuotationStatus.APPROVED]: { isShowPopup: true, note: true, assignedTo: true, sentBy: false, reminderDate: false, confirmButtonLabel: "Approve" },
  [QuotationStatus.SENT_TO_CUSTOMER]: { isShowPopup: true, note: true, assignedTo: false, sentBy: true, reminderDate: true, confirmButtonLabel: "Send to Customer" },
  [QuotationStatus.LOST]: { isShowPopup: true, note: true, assignedTo: false, sentBy: false, reminderDate: false, confirmButtonLabel: "Mark as Lost" },
  [QuotationStatus.REVISED]: { isShowPopup: true, note: true, assignedTo: true, sentBy: false, reminderDate: false, confirmButtonLabel: "Create Revision" },
  [QuotationStatus.WON]: { isShowPopup: true, note: true, assignedTo: false, sentBy: false, reminderDate: false, confirmButtonLabel: "Mark as Won" },
  [QuotationStatus.DRAFT]: { isShowPopup: true, note: false, assignedTo: false, sentBy: false, reminderDate: false, confirmButtonLabel: "Submit" },
};

export interface Quotation {
  id: number;
  customerId: number;
  status: QuotationStatus;
  createdAt: Date;
  updatedAt: Date;
  assignedToId?: number | null;
  approvedById?: number | null;
  date: Date;
  referenceDate: Date;
  source?: string | null;
  contactNumber?: string | null;
  termsAndConditions: unknown; // You can type this more strictly if needed
  timeLineData?: unknown;
  notes?: string | null;
  createdById?: number | null;
  updatedById?: number | null;
  originalQuotationId?: number | null;
  countOfRevisedQuote: number;
  isObsolete: boolean;
  obsoleteAt?: Date | null;
  obsoleteById?: number | null;
  lineItems: Partial<LineItem>[];
  quotationNumber: string;
  userId?: number | null;
  representativeName?: string | null;
  cashDiscount?: number | null;
  reminderDate?: Date | null;
}

export interface LineItem {
  id: number;
  index: number;
  quotationId: number;
  productId: number;
  quantity: number;
  rate: number;
  discount?: number | null;
  description?: string | null;
  remarks?: string | null;
  calculation?: string | null;
  unitId: number;
  unit: {
    id: number;
    name: string;
  };
  quotation: Quotation;
  product: Product;
  gstRate?: number;
  isChecked?: boolean;
  hsnSacDetails?: string;
}
