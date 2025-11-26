import { Lager } from "../../Ledgers/Ledgers";

export enum SalesOrderStatus {
  PENDING = "PENDING",
  REJECT = "REJECT",
  DISPATCH = "DISPATCH",
}

export interface SalesOrder {
  id?: number;
  salesOrderNumber?: string;
  customerId: number;
  customer: Lager;
  assignedToId: number;
  date: Date;
  referenceDate: Date;
  lineItems: SalesOrderLineItem[];
  termsAndConditions: TermAndCondition[];
  notes: string;
  quotationId?: number;
  status: SalesOrderStatus;
  source?: string;
  representativeName?: string;
  remarks?: string;
  createdAt?: string;
  updatedAt?: string;
  soNumber?: string;
  customerName?: string;
}

export interface SalesOrderLineItem {
  id: number;
  productId?: number;
  description: string;
  quantity: number;
  rate: number;
  discount: number;
  amount: number;
  remarks?: string;
  calculation?: string;
  isChecked?: boolean;
  gstRate?: number;
  product?: {
    unit?: { name: string };
    hsnSacDetails?: string;
    gstRate?: number;
  };
  unit?: { name: string };
}

export interface TermAndCondition {
  id: number;
  condition: string;
}
