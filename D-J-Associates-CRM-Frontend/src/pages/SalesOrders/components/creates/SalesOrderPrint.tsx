import { formatDate } from "../../../../utils/dateFormat";
import { Lager } from "../../../Ledgers/Ledgers";

// Add number formatting function
const formatIndianNumber = (num: number): string => {
    // First round to 2 decimal places to avoid floating point issues
    const roundedNum = Math.round(num * 100) / 100;
    const numStr = roundedNum.toFixed(2);
    const [wholePart, decimalPart] = numStr.split('.');
    const lastThree = wholePart.substring(wholePart.length - 3);
    const otherNumbers = wholePart.substring(0, wholePart.length - 3);
    const formatted = otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + (otherNumbers ? "," : "") + lastThree;
    return formatted + "." + decimalPart;
};

// Helper function to calculate net rate with proper rounding
const calculateNetRate = (rate: number, discount: number, showDiscount: boolean): number => {
    if (!showDiscount) {
        return rate; // Return original rate if discount column is hidden
    }
    const netRate = rate - (rate * discount) / 100;
    return Math.round(netRate * 100) / 100;
};

// Helper function to calculate amount with proper rounding
const calculateAmount = (netRate: number, quantity: number): number => {
    const amount = netRate * quantity;
    return Math.round(amount * 100) / 100;
};

interface LineItem {
    product: {
        name: string;
        unit: {
            name: string;
        };
        hsnSacDetails?: string;
        unitWeight?: number;
    };
    unit: {
        name: string;
    };
    description?: string;
    quantity?: number;
    rate?: number;
    discount?: number;
    total?: number;
    gstRate?: number;
    remarks?: string;
    deliveryDate?: Date;
    deliveryNote?: string;
}

interface Data {
    notes: string;
    customerId: number;
    salesOrderNumber: string;
    termsAndConditions: { condition: string }[];
    lineItems: LineItem[];
    date?: string;
    referenceDate?: string;
    source?: string;
    representativeName?: string;
    assignedTo?: {
        firstName: string;
        id: number;
        lastName: string;
        email: string;
        whatsappNumber?: string;
    };
    cashDiscount?: number;
    freightCharge?: number;
}

interface PrintSalesOrderProps {
    data: Data;
    customerData: Lager[];
    showLPRate?: boolean;
    showDiscount?: boolean;
    showRemarks?: boolean;
    showTotalWeight?: boolean;
}

export const PrintSalesOrder = ({ data, customerData, showLPRate = false, showDiscount = false, showRemarks = true, showTotalWeight = false }: PrintSalesOrderProps) => {
    const customer = customerData?.find((c) => c.id === data.customerId);

    // Calculate column widths based on visible columns
    const getColumnWidths = () => {
        const baseWidths = {
            srNo: "5%",
            product: "20%",
            hsn: "7%",
            qty: "6%",
            unit: "6%",
            lpRate: "7%",
            discount: "7%",
            netRate: "7%",
            amount: "7%",
            weight: "7%",
            remarks: "15%",
            deliveryDate: "8%",
            deliveryNote: "15%"
        };

        // Adjust product width when columns are hidden
        let productWidth = baseWidths.product;
        if (showLPRate && showDiscount && showRemarks && showTotalWeight) {
            productWidth = "20%"; // Adjust width when all columns are shown
        } else if (!showLPRate) {
            productWidth = "27%";
        } else if (!showDiscount) {
            productWidth = "27%";
        } else if (!showTotalWeight) {
            productWidth = "27%";
        }

        return {
            ...baseWidths,
            product: productWidth
        };
    };

    const columnWidths = getColumnWidths();

    // Calculate total number of visible columns
    const getVisibleColumnCount = () => {
        let count = 6; // SR. NO, Product, HSN, Qty, Delivery Date, Delivery Note
        if (showLPRate) count++;
        if (showDiscount) count++;
        count += 2; // Net Rate and Amount
        if (showRemarks) count++;
        return count;
    };

    const visibleColumnCount = getVisibleColumnCount();

    // Calculate column span for totals
    const getTotalColumnSpan = () => {
        // Count columns before Amount
        let span = 6; // SR. NO, Product, HSN, Qty, Delivery Date, Delivery Note
        if (showLPRate) span++;
        if (showDiscount) span++;
        span += 2; // Net Rate and Unit
        return span;
    };

    // Calculate subtotal based on visible columns
    const calculateSubtotal = () => {
        return (data.lineItems ?? []).reduce((acc, item) => {
            const rate = Number(item?.rate ?? 0);
            const qty = Number(item?.quantity ?? 0);
            const discount = Number(item?.discount ?? 0);
            const netRate = calculateNetRate(rate, discount, showDiscount);
            return acc + (netRate * qty);
        }, 0);
    };

    // Calculate tax amount based on visible columns
    const calculateTaxAmount = (gstRate: number) => {
        return (data.lineItems ?? []).reduce((acc, item) => {
            if (item?.gstRate !== gstRate) return acc;
            const rate = Number(item?.rate ?? 0);
            const qty = Number(item?.quantity ?? 0);
            const discount = Number(item?.discount ?? 0);
            const netRate = calculateNetRate(rate, discount, showDiscount);
            const amount = netRate * qty;
            return acc + (amount * gstRate) / 100;
        }, 0);
    };

    // Calculate round off based on visible columns
    const calculateRoundOff = () => {
        const subtotal = calculateSubtotal();
        const taxAmount = (data.lineItems ?? []).reduce((acc, item) => {
            const rate = Number(item?.rate ?? 0);
            const qty = Number(item?.quantity ?? 0);
            const discount = Number(item?.discount ?? 0);
            const netRate = calculateNetRate(rate, discount, showDiscount);
            const amount = netRate * qty;
            const gstRate = Number(item?.gstRate ?? 0);
            return acc + (amount * gstRate) / 100;
        }, 0);
        const total = subtotal + taxAmount;
        const roundedTotal = Math.round(total);
        return roundedTotal - total;
    };

    // Calculate cash discount amount
    const calculateCashDiscount = () => {
        const cashDiscount = Number(data.cashDiscount) || 0;
        if (!cashDiscount || cashDiscount <= 0) return 0;
        return (calculateSubtotal() * cashDiscount) / 100;
    };

    // Calculate total based on visible columns
    const calculateTotal = () => {
        const subtotal = calculateSubtotal();
        const taxAmount = (data.lineItems ?? []).reduce((acc, item) => {
            const rate = Number(item?.rate ?? 0);
            const qty = Number(item?.quantity ?? 0);
            const discount = Number(item?.discount ?? 0);
            const netRate = calculateNetRate(rate, discount, showDiscount);
            const amount = netRate * qty;
            const gstRate = Number(item?.gstRate ?? 0);
            return acc + (amount * gstRate) / 100;
        }, 0);
        const roundOff = calculateRoundOff();
        const cashDiscountAmount = calculateCashDiscount();
        const freightCharge = Number(data.freightCharge) || 0;
        const amountBeforeRoundOff = subtotal + taxAmount - cashDiscountAmount + freightCharge;
        return Math.round(amountBeforeRoundOff) + roundOff;
    };

    return (
        <div style={{
            padding: "10mm 11mm",
            fontFamily: "sans-serif",
            color: "#222",
            fontSize: 12,
            width: "210mm",
            minHeight: "297mm",
            margin: "0 auto",
            backgroundColor: "white",
            boxSizing: "border-box"
        }}>
            {/* Logo */}
            <div style={{ textAlign: "center", width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
                <img src={`/images/logo/DJ_full_Logo.png`} alt="Logo" style={{ objectFit: "contain", maxWidth: "50%" }} />
                <div style={{ textAlign: "center", fontSize: 11, marginTop: 4, fontWeight: "700", whiteSpace: "nowrap", color: "#e31f25", lineHeight: 1 }}>
                    Ground Floor 7 & 8, Wall Street-2, Opp. Orient Club, Nr. Gujarat Collage Rly. Crossing, Ellisbridge, Ahmedabad-380006
                    <br style={{ margin: 0, padding: 0 }} />
                    <div style={{ marginTop: 4, fontWeight: "700" }}>T: 079-2656 2301, 4006 9856, 97129 46766 - E: djassociates.2011@gmail.com - W: www.djassociates.net.in</div>
                </div>
            </div>

            <div style={{ textAlign: "center", fontSize: 18, margin: "12px 0" }}>
                <b>Sales Order</b>
                <br />
            </div>

            {/* Sales Order no and customer details */}
            <div style={{ marginTop: 0, display: "flex", justifyContent: "space-between" }}>
                <div style={{ width: "65%" }}>
                    <div>
                        <b>To,</b>
                    </div>
                    <div>
                        <b>{customer?.name?.toUpperCase() ?? ""}</b>
                    </div>
                    <div style={{ paddingBottom: 6, marginTop: -4 }}>
                        {customer?.city ? customer.city : ""}
                    </div>
                    {data.representativeName && (
                        <div style={{ paddingBottom: 0, marginBottom: 2 }}>
                            <b>Kind Attention</b> : {data.representativeName}
                        </div>
                    )}
                </div>
                <div style={{ width: "30%" }}>
                    <div>
                        <b>Sales Order No:</b>
                        <span style={{ paddingLeft: 1 }}>{data.salesOrderNumber}</span>
                    </div>
                    <div style={{ marginTop: -6 }}>
                        <b>Sales Order Date:</b> {data.date ? String(formatDate(data.date)) : ""}
                    </div>

                    <div>
                        <b>Reference Source:</b> {data.source ? String(data.source) : ""}
                    </div>
                    <div style={{ marginTop: -6 }}>
                        <b>Reference Date:</b> {data.referenceDate ? String(formatDate(data.referenceDate)) : ""}
                    </div>
                </div>
            </div>

            {/* Table */}
            <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: 12 }}>
                <thead>
                    <tr>
                        <th style={{ border: "1px solid #ccc", padding: 4, width: columnWidths.srNo }}>SR. NO</th>
                        <th style={{ border: "1px solid #ccc", padding: 4, width: columnWidths.product }}>Product</th>
                        <th style={{ border: "1px solid #ccc", padding: 4, width: columnWidths.hsn }}>HSN</th>
                        <th style={{ border: "1px solid #ccc", padding: 4, width: columnWidths.qty }}>Qty</th>
                        <th style={{ border: "1px solid #ccc", padding: 4, width: columnWidths.unit }}>Unit</th>
                        {showTotalWeight && (
                            <th style={{ border: "1px solid #ccc", padding: 4, width: columnWidths.weight }}>Weight (KG)</th>
                        )}
                        {showLPRate && (
                            <th style={{ border: "1px solid #ccc", padding: 4, width: columnWidths.lpRate }}>LP Rate</th>
                        )}
                        {showDiscount && (
                            <th style={{ border: "1px solid #ccc", padding: 4, width: columnWidths.discount }}>Discount</th>
                        )}
                        <th style={{ border: "1px solid #ccc", padding: 4, width: columnWidths.netRate }}>Net Rate</th>
                        <th style={{ border: "1px solid #ccc", padding: 4, width: columnWidths.amount }}>Amount</th>
                        <th style={{ border: "1px solid #ccc", padding: 4, width: columnWidths.deliveryDate }}>Delivery Date</th>
                        <th style={{ border: "1px solid #ccc", padding: 4, width: columnWidths.deliveryNote }}>Delivery Note</th>
                        {showRemarks && (
                            <th style={{ border: "1px solid #ccc", padding: 4, width: columnWidths.remarks }}>Remarks</th>
                        )}
                    </tr>
                </thead>
                <tbody>
                    {(data.lineItems ?? []).map((item: LineItem, idx: number) => (
                        <tr key={idx} style={{ textAlign: "center" }}>
                            <td style={{ border: "1px solid #ccc", padding: 4 }}>{idx + 1}</td>
                            <td style={{ border: "1px solid #ccc", padding: 4, textAlign: "left" }}>
                                <div style={{ lineHeight: "1.2" }}>
                                    <div style={{ fontWeight: 500 }}>{item?.product?.name ?? ""}</div>
                                    {item.description && (
                                        <div style={{ color: "#666", fontSize: "11px", marginTop: "4px", fontStyle: "italic", whiteSpace: "pre-line" }}>
                                            {item.description}
                                        </div>
                                    )}
                                </div>
                            </td>
                            <td style={{ border: "1px solid #ccc", padding: 4 }}>{item.product?.hsnSacDetails ?? "-"}</td>
                            <td style={{ border: "1px solid #ccc", padding: 4 }}>{item.quantity ?? 0}</td>
                            <td style={{ border: "1px solid #ccc", padding: 4 }}>{item.unit?.name ?? item.product?.unit?.name ?? ""}</td>
                            {showTotalWeight && (
                                <td style={{ border: "1px solid #ccc", padding: 4, textAlign: "right" }}>
                                    {((item?.product?.unitWeight ?? 0) * (item?.quantity ?? 1)).toFixed(2)}
                                </td>
                            )}
                            {showLPRate && (
                                <td style={{ border: "1px solid #ccc", padding: 4, textAlign: "right" }}>₹{formatIndianNumber(Number(item.rate ?? 0))}</td>
                            )}
                            {showDiscount && (
                                <td style={{ border: "1px solid #ccc", padding: 4 }}>{item.discount ?? 0}%</td>
                            )}
                            <td style={{ border: "1px solid #ccc", padding: 4, textAlign: "right" }}>
                                {formatIndianNumber(calculateNetRate(Number(item.rate ?? 0), Number(item.discount ?? 0), showDiscount))}
                            </td>
                            <td style={{ border: "1px solid #ccc", padding: 4, textAlign: "right" }}>
                                {formatIndianNumber(calculateAmount(
                                    calculateNetRate(Number(item.rate ?? 0), Number(item.discount ?? 0), showDiscount),
                                    Number(item.quantity ?? 0)
                                ))}
                            </td>
                            <td style={{ border: "1px solid #ccc", padding: 4 }}>{item.deliveryDate ? String(formatDate(item.deliveryDate)) : ""}</td>
                            <td style={{ border: "1px solid #ccc", padding: 4, textAlign: "left" }}>{item.deliveryNote ?? ""}</td>
                            {showRemarks && (
                                <td style={{ border: "1px solid #ccc", padding: 4, textAlign: "left", fontSize: "10px", lineHeight: "1.2" }}>{item.remarks ?? ""}</td>
                            )}
                        </tr>
                    ))}
                    {/* Subtotal Row */}
                    <tr style={{ textAlign: "right", fontWeight: "bold" }}>
                        <td colSpan={getTotalColumnSpan()} style={{ border: "1px solid #ccc", padding: 4 }}>Subtotal:</td>
                        <td style={{ border: "1px solid #ccc", padding: 4 }}>
                            {formatIndianNumber(calculateSubtotal())}
                        </td>
                        {showRemarks && (
                            <td style={{ border: "1px solid #ccc", padding: 4, fontSize: "10px", lineHeight: "1.2" }}></td>
                        )}
                    </tr>
                    {/* Tax Amount Rows */}
                    {Array.from(new Set(data?.lineItems?.map((item) => item?.gstRate) ?? []))?.map((gstRate) => (
                        <tr key={gstRate} style={{ textAlign: "right" }}>
                            <td colSpan={getTotalColumnSpan()} style={{ border: "1px solid #ccc", padding: 4 }}>{gstRate}% Tax Amount:</td>
                            <td style={{ border: "1px solid #ccc", padding: 4 }}>
                                {formatIndianNumber(calculateTaxAmount(Number(gstRate)))}
                            </td>
                            {showRemarks && (
                                <td style={{ border: "1px solid #ccc", padding: 4, fontSize: "10px", lineHeight: "1.2" }}></td>
                            )}
                        </tr>
                    ))}
                    {/* Freight Charge Row */}
                    {Number(data.freightCharge) > 0 && (
                        <tr style={{ textAlign: "right" }}>
                            <td colSpan={getTotalColumnSpan()} style={{ border: "1px solid #ccc", padding: 4 }}>Freight Charge:</td>
                            <td style={{ border: "1px solid #ccc", padding: 4 }}>
                                {formatIndianNumber(Number(data.freightCharge))}
                            </td>
                            {showRemarks && (
                                <td style={{ border: "1px solid #ccc", padding: 4, fontSize: "10px", lineHeight: "1.2" }}></td>
                            )}
                        </tr>
                    )}
                    {/* Round Off Row */}
                    <tr style={{ textAlign: "right" }}>
                        <td colSpan={getTotalColumnSpan()} style={{ border: "1px solid #ccc", padding: 4 }}>Round off:</td>
                        <td style={{ border: "1px solid #ccc", padding: 4 }}>
                            {formatIndianNumber(calculateRoundOff())}
                        </td>
                        {showRemarks && (
                            <td style={{ border: "1px solid #ccc", padding: 4, fontSize: "10px", lineHeight: "1.2" }}></td>
                        )}
                    </tr>
                    {/* Cash Discount Row - Only show if cash discount exists and is greater than 0 */}
                    {Number(data.cashDiscount) > 0 && (
                        <tr style={{ textAlign: "right" }}>
                            <td colSpan={getTotalColumnSpan()} style={{ border: "1px solid #ccc", padding: 4 }}>
                                {data.cashDiscount}% Cash Discount Amount:
                            </td>
                            <td style={{ border: "1px solid #ccc", padding: 4 }}>
                                - {formatIndianNumber(calculateCashDiscount())}
                            </td>
                            {showRemarks && (
                                <td style={{ border: "1px solid #ccc", padding: 4, fontSize: "10px", lineHeight: "1.2" }}></td>
                            )}
                        </tr>
                    )}
                    {/* Total Row */}
                    <tr style={{ textAlign: "right", fontWeight: "bold" }}>
                        <td colSpan={getTotalColumnSpan()} style={{ border: "1px solid #ccc", padding: 4 }}>Total:</td>
                        <td style={{ border: "1px solid #ccc", padding: 4 }}>
                            ₹{formatIndianNumber(calculateTotal())}
                        </td>
                        {showRemarks && (
                            <td style={{ border: "1px solid #ccc", padding: 4, fontSize: "10px", lineHeight: "1.2" }}></td>
                        )}
                    </tr>
                </tbody>
            </table>

            {/* Notes section */}
            <div style={{ marginTop: 5 }}>
                {data.notes && data.notes.trim() && (
                    <div style={{ marginBottom: 12 }}>
                        <div style={{ marginTop: 4, whiteSpace: "pre-line" }} dangerouslySetInnerHTML={{ __html: data.notes }} />
                    </div>
                )}
            </div>

            {/* Terms & Conditions */}
            {!!data.termsAndConditions.length && (
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                    <div style={{ marginBottom: 8 }}>
                        <b>TERMS & CONDITIONS ARE AS BELOW</b>
                        <ul style={{ marginTop: 4, listStyleType: "disc", paddingLeft: 20 }}>
                            {data.termsAndConditions?.map((term, i) => (
                                <li key={i} style={{ marginBottom: 2 }}>{term.condition}</li>
                            ))}
                        </ul>
                    </div>
                    <div style={{ fontWeight: 600, textAlign: "left" }}>
                        <div>For, D J ASSOCIATES </div>
                        <div style={{ margin: "3px 0" }}>
                            <img src="/images/logo/DJ_Stamp.png" alt="Stamp" style={{ height: "50px", objectFit: "contain" }} />
                        </div>
                        <div>{`${data.assignedTo?.firstName} ${data.assignedTo?.lastName}`}</div>
                        {data?.assignedTo?.whatsappNumber && <div>{data?.assignedTo?.whatsappNumber}</div>}
                    </div>
                </div>
            )}
        </div>
    );
}; 