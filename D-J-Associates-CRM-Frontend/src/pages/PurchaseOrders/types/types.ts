export interface PurchaseOrder {
    id?: number;
    purchaseOrderNumber?: string;
    supplierId: number;
    createdById: number;
    date: Date;
    referenceDate: Date;
    lineItems: PurchaseOrderLineItem[];
    termsAndConditions: TermsAndConditions[];
    notes: string;
    quotationId?: number;
    status: string;
    deliveryAddressId?: string;
}

export interface PurchaseOrderLineItem {
    id: number;
    quantity: number;
    rate: number;
    discount: number;
    amount: number;
    description: string;
    calculation: string;
    remarks: string;
    receivedDate?: Date;
    note?: string;
    isChecked?: boolean;
    productId?: number;
    product?: Product;
    gstRate?: number;
    unit?: {
        name: string;
    };
}

export interface Product {
    id: number;
    name: string;
    mrpDetail?: number;
    gstRate?: number;
    unit?: {
        name: string;
    };
}

export interface TermsAndConditions {
    id: number;
    condition: string;
} 