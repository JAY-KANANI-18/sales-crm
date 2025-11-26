import { forwardRef, ReactNode, CSSProperties, useState, useEffect, useRef } from "react";
import { Controller, useFormContext, useFieldArray } from "react-hook-form";
import { IconButton, Tooltip, Dialog, DialogTitle, DialogContent, DialogActions } from "@mui/material";
import { LuPlus, LuChevronDown, LuChevronRight, LuHistory } from "react-icons/lu";
import { IoMdClose } from "react-icons/io";
import ReactQuill from "react-quill";
import Flatpickr from "react-flatpickr";
import "flatpickr/dist/themes/light.css";
import { CalenderIcon } from "../../../../icons";

import { Table, TableBody, TableHeader, TableRow } from "../../../../components/ui/table";
import { FormInput, SearchableSelect } from "../../../../components/form/input/InputField";
import { TailIconButton } from "../../../UiElements/Buttons";
import { TrashBinIcon } from "../../../../icons";
import { useFetchData } from "../../../../hooks/useFetchData";
import { Product, PurchaseOrder } from "../../types/types";

interface StyledTableCellProps {
    children?: ReactNode;
    width?: string;
    textCenter?: boolean;
    style?: CSSProperties;
    colSpan?: number;
    extraClassNames?: string;
}

const StyledTableCell = forwardRef<HTMLTableCellElement, StyledTableCellProps>(({ children, width, textCenter, style, colSpan, extraClassNames = "" }, ref) => {
    const widthClass = width ? " !w-" + width : "";
    const textCenterClass = textCenter ? " text-center" : "";

    return (
        <td
            className={
                "px-1.5 py-3.5 text-left dark:border-white/[0.05] text-gray-500 text-theme-sm dark:text-gray-400" + " " + widthClass + " " + textCenterClass + " " + extraClassNames
            }
            style={style}
            ref={ref}
            colSpan={colSpan}
        >
            {children ?? null}
        </td>
    );
});

const StyledTableHeader = forwardRef<HTMLTableCellElement, StyledTableCellProps>(({ children, width, textCenter, style, colSpan, extraClassNames = "" }, ref) => {
    const widthClass = width ? " !w-" + width : "";
    const textCenterClass = textCenter ? " text-center" : "";
    return (
        <th
            className={
                "px-1.5 py-3.5 text-left dark:border-white/[0.05] text-gray-500 text-theme-sm dark:text-gray-400" + " " + widthClass + " " + textCenterClass + " " + extraClassNames
            }
            style={style}
            ref={ref}
            colSpan={colSpan}
        >
            {children ?? null}
        </th>
    );
});

interface ProductSelectorProps {
    index: number;
    readOnly?: boolean;
}

const ProductSelector = ({ index, readOnly }: ProductSelectorProps) => {
    const { data: products } = useFetchData<Product[]>("products");
    const { setValue, watch } = useFormContext<PurchaseOrder>();
    const lineItem = watch(`lineItems.${index}`);
    const [openDescription, setOpenDescription] = useState(!!lineItem?.description);

    useEffect(() => {
        setOpenDescription(!!lineItem?.description);
    }, [lineItem?.description]);

    return (
        <div className="space-y-2">
            <div className="flex items-center gap-2">
                <button type="button" onClick={() => setOpenDescription(!openDescription)} className="p-1 hover:bg-gray-100 rounded dark:hover:bg-gray-800" disabled={readOnly}>
                    {openDescription ? <LuChevronDown className="w-4 h-4" /> : <LuChevronRight className="w-4 h-4" />}
                </button>
                <div className="flex-1 group">
                    <SearchableSelect
                        autoFocus={true}
                        disabled={readOnly}
                        width="full"
                        options={
                            products?.map((v) => ({
                                value: v.id,
                                label: v.name,
                            })) ?? []
                        }
                        value={lineItem?.productId}
                        onSelect={(value) => {
                            const product = products?.find((v) => v.id === Number(value));
                            setValue(`lineItems.${index}`, {
                                ...lineItem,
                                ...product,
                                rate: product?.mrpDetail ?? 0,
                                quantity: 1,
                                productId: +value,
                                description: lineItem?.description ?? undefined,
                            });
                        }}
                        sx={{
                            "& .MuiOutlinedInput-root": {
                                border: "none",
                                backgroundColor: "white",
                                "& fieldset": {
                                    border: "none",
                                },
                                "&:hover fieldset": {
                                    border: "none",
                                },
                                "&.Mui-focused": {
                                    backgroundColor: !readOnly ? "rgb(255 251 235)" : "white",
                                },
                                "&.Mui-focused fieldset": {
                                    border: "1px solid rgb(156 185 255 / 1)",
                                    boxShadow: "rgb(255, 255, 255) 0px 0px 0px 0px, rgba(70, 95, 255, 0.2) 0px 0px 0px 3px, rgba(16, 24, 40, 0.05) 0px 1px 2px 0px",
                                },
                            },
                            "& .MuiInputBase-root": {
                                backgroundColor: "white",
                                "&.Mui-focused": {
                                    backgroundColor: !readOnly ? "rgb(255 251 235)" : "white",
                                },
                            },
                        }}
                    />
                    {openDescription && (
                        <div className="relative -mt-[4px]">
                            <textarea
                                className="w-full rounded-b border appearance-none px-5 py-0 text-sm focus:outline-none focus:ring-2 focus:ring-offset-0 bg-amber-50 dark:bg-gray-900 dark:text-white/90 text-gray-500 border-gray-300 resize-none border-t-0 hover:border-gray-400 dark:hover:border-gray-600 transition-colors duration-200"
                                value={lineItem?.description ?? ""}
                                onChange={(e) => {
                                    const newValue = e.target.value;
                                    setValue(`lineItems.${index}.description`, newValue.trim() ? newValue : "");
                                    if (!newValue.trim()) {
                                        setOpenDescription(false);
                                    }
                                    const text = newValue;
                                    const lines = text.split("\n").length;
                                    const lineHeight = 20;
                                    const padding = 4;
                                    e.target.style.height = "auto";
                                    e.target.style.height = lines * lineHeight + padding + "px";
                                }}
                                onInput={(e) => {
                                    const target = e.target as HTMLTextAreaElement;
                                    const text = target.value;
                                    const lines = text.split("\n").length;
                                    const lineHeight = 20;
                                    const padding = 4;
                                    target.style.height = "auto";
                                    target.style.height = lines * lineHeight + padding + "px";
                                }}
                                placeholder="Optional description"
                                rows={1}
                                style={{
                                    minHeight: "24px",
                                    lineHeight: "20px",
                                    height: "auto",
                                }}
                            />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

interface CustomDateInputProps {
    date: Date;
    setDate: (date: Date) => void;
    disabled: boolean;
}

const CustomDateInput = ({
    date,
    setDate,
    disabled
}: CustomDateInputProps) => {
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
                className="h-9 w-full rounded-lg border appearance-none px-3 py-2 text-sm shadow-theme-xs placeholder:text-gray-400 focus:outline-none focus:ring dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 bg-white text-gray-800 border-gray-300 focus:border-brand-300 focus:ring-brand-500/20 dark:border-gray-700 dark:focus:border-brand-800 disabled:text-gray-500 disabled:border-gray-300"
            />
            <span className="absolute text-gray-500 -translate-y-1/2 pointer-events-none right-2 top-1/2 dark:text-gray-400">
                <CalenderIcon className="size-5" />
            </span>
        </div>
    );
};

interface LineItemsTableProps {
    readOnly?: boolean;
    showLPRate?: boolean;
    quotationData?: any;
}

const formatIndianNumber = (num: number): string => {
    return num.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

export const PurchaseOrderLineItemsTable = ({
    readOnly,
    quotationData
}: LineItemsTableProps) => {
    const { watch, control, setValue } = useFormContext<PurchaseOrder>();
    const { fields, append, remove } = useFieldArray({ control, name: "lineItems" });
    const lineItems = watch("lineItems") ?? [];
    const [historyPopupOpen, setHistoryPopupOpen] = useState(false);
    const [selectedProductId, setSelectedProductId] = useState<number | undefined>();
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const [itemToDelete, setItemToDelete] = useState<number | null>(null);
    const quillRef = useRef<ReactQuill>(null);

    const supplierId = watch("supplierId");
    const historyUrl = selectedProductId && supplierId ? `/purchase-orders/products/${selectedProductId}/supplier/${supplierId}/history` : null;

    const { data: historyData } = useFetchData<any[]>(historyUrl ?? "", {
        enabled: !!historyUrl,
    });

    const handleHistoryClick = (productId: number | undefined, _: number) => {
        if (productId) {
            setSelectedProductId(productId);
            setHistoryPopupOpen(true);
        }
    };

    const handleDeleteConfirm = () => {
        if (itemToDelete !== null) {
            remove(itemToDelete);
            setDeleteConfirmOpen(false);
            setItemToDelete(null);
        }
    };

    const handleDeleteCancel = () => {
        setDeleteConfirmOpen(false);
        setItemToDelete(null);
    };

    const calculateSubtotal = () => {
        return (lineItems ?? []).reduce((acc, item) => {
            const rate = item?.rate ?? 0;
            const qty = item?.quantity ?? 0;
            const discount = item?.discount ?? 0;
            const netRate = rate - (rate * discount) / 100;
            return acc + netRate * qty;
        }, 0);
    };

    const calculateTaxAmount = (gstRate: number | undefined) => {
        if (!gstRate) return 0;
        return (lineItems ?? []).reduce((acc, item) => {
            if (item?.gstRate !== gstRate) return acc;
            const rate = item?.rate ?? 0;
            const qty = item?.quantity ?? 0;
            const discount = item?.discount ?? 0;
            const netRate = rate - (rate * discount) / 100;
            const amount = netRate * qty;
            return acc + (amount * gstRate) / 100;
        }, 0);
    };

    const calculateRoundOff = () => {
        const subtotal = calculateSubtotal();
        const taxAmount = (lineItems ?? []).reduce((acc, item) => {
            const rate = item?.rate ?? 0;
            const qty = item?.quantity ?? 0;
            const discount = item?.discount ?? 0;
            const netRate = rate - (rate * discount) / 100;
            const amount = netRate * qty;
            const gstRate = item?.gstRate ?? 0;
            return acc + (amount * gstRate) / 100;
        }, 0);
        const total = subtotal + taxAmount;
        const roundedTotal = Math.round(total);
        return roundedTotal - total;
    };

    const calculateTotal = () => {
        const subtotal = calculateSubtotal();
        const taxAmount = (lineItems ?? []).reduce((acc, item) => {
            const rate = item?.rate ?? 0;
            const qty = item?.quantity ?? 0;
            const discount = item?.discount ?? 0;
            const netRate = rate - (rate * discount) / 100;
            const amount = netRate * qty;
            const gstRate = item?.gstRate ?? 0;
            return acc + (amount * gstRate) / 100;
        }, 0);
        const roundOff = calculateRoundOff();
        return Math.round(subtotal + taxAmount) + roundOff;
    };

    useEffect(() => {
        if (!lineItems || lineItems.length === 0) {
            setValue("lineItems", [{
                id: 0,
                quantity: 0,
                rate: 0,
                discount: 0,
                amount: 0,
                description: "",
                calculation: "",
                remarks: quotationData?.lineItems?.[0]?.remarks || ""
            }]);
        } else {
            lineItems.forEach((item, index) => {
                const updates: Record<string, string> = {};
                if (!item.calculation) updates.calculation = "";
                if (!item.remarks) updates.remarks = quotationData?.lineItems?.[index]?.remarks || "";
                if (!item.description) updates.description = "";

                if (Object.keys(updates).length > 0) {
                    setValue(`lineItems.${index}`, { ...item, ...updates });
                }
            });
        }
    }, [lineItems, setValue, quotationData]);

    return (
        <div className="pb-2">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-800">Line Items</h3>
            </div>

            <div className="overflow-x-auto border bg-gray-100 rounded-xl p-2">
                <Table className="w-[1200px]">
                    <TableHeader className="border-b border-gray-200 dark:border-white/[0.05] bg-gray-150 dark:bg-gray-800">
                        <TableRow className="align-center">
                            <StyledTableHeader textCenter style={{ width: "2%" }}>Sr. No.</StyledTableHeader>
                            <StyledTableHeader style={{ width: "22%" }}>Product</StyledTableHeader>
                            <StyledTableHeader textCenter style={{ width: "4%" }}>Qty</StyledTableHeader>
                            <StyledTableHeader textCenter style={{ width: "3%" }}>Unit</StyledTableHeader>
                            <StyledTableHeader textCenter style={{ width: "7%" }}>Rate</StyledTableHeader>
                            <StyledTableHeader textCenter style={{ width: "3%" }}>Discount</StyledTableHeader>
                            <StyledTableHeader textCenter style={{ width: "4%" }}>Net Rate</StyledTableHeader>
                            <StyledTableHeader textCenter style={{ width: "6%" }}>Amount</StyledTableHeader>
                            <StyledTableHeader textCenter style={{ width: "2%" }}>Tax</StyledTableHeader>
                            <StyledTableHeader style={{ width: "8%" }}>Received Date</StyledTableHeader>
                            <StyledTableHeader style={{ width: "8%" }}> Note</StyledTableHeader>
                            {!readOnly && (
                                <StyledTableHeader textCenter style={{ width: "2%" }}>Actions</StyledTableHeader>
                            )}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {fields?.map((item, idx) => (
                            <TableRow key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                                <StyledTableCell textCenter>{idx + 1}</StyledTableCell>
                                <StyledTableCell>
                                    <ProductSelector index={idx} readOnly={readOnly} />
                                </StyledTableCell>
                                <StyledTableCell>
                                    <FormInput
                                        withoutBox
                                        name={`lineItems.${idx}.quantity`}
                                        type="number"
                                        min={1}
                                        disabled={readOnly}
                                        className={`text-center border-0 focus:border focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${!readOnly ? "bg-white-50 hover:bg-amber-50 focus:bg-gray-50" : ""}`}
                                    />
                                </StyledTableCell>
                                <StyledTableCell textCenter>
                                    <span className="font-medium">{lineItems[idx]?.unit?.name ?? lineItems[idx]?.product?.unit?.name}</span>
                                </StyledTableCell>
                                <StyledTableCell>
                                    <div className="flex items-center gap-2">
                                        <FormInput
                                            withoutBox
                                            name={`lineItems.${idx}.rate`}
                                            type="number"
                                            disabled={readOnly}
                                            className={`text-right border-0 focus:border focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${!readOnly ? "bg-gray-50 hover:bg-amber-50 focus:bg-amber-50" : ""}`}
                                        />
                                        {!readOnly && lineItems[idx]?.productId && (
                                            <Tooltip title="View History">
                                                <IconButton size="small" onClick={() => handleHistoryClick(lineItems[idx]?.productId, idx)} className="p-1">
                                                    <LuHistory className="w-4 h-4" />
                                                </IconButton>
                                            </Tooltip>
                                        )}
                                    </div>
                                </StyledTableCell>
                                <StyledTableCell>
                                    <div className="relative">
                                        <FormInput
                                            withoutBox
                                            name={`lineItems.${idx}.discount`}
                                            type="number"
                                            disabled={readOnly}
                                            className={`text-right pr-6 border-0 focus:border focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${!readOnly ? "bg-gray-50 hover:bg-amber-50 focus:bg-amber-50" : ""}`}
                                            value={lineItems[idx]?.discount ?? 0}
                                        />
                                        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500">%</span>
                                    </div>
                                </StyledTableCell>
                                <StyledTableCell textCenter>
                                    <span className="font-medium">{formatIndianNumber((lineItems[idx]?.rate ?? 0) - ((lineItems[idx]?.rate ?? 0) * (lineItems[idx]?.discount ?? 0)) / 100)}</span>
                                </StyledTableCell>
                                <StyledTableCell textCenter>
                                    <span className="font-medium">
                                        {formatIndianNumber(((lineItems[idx]?.rate ?? 0) - ((lineItems[idx]?.rate ?? 0) * (lineItems[idx]?.discount ?? 0)) / 100) * (lineItems[idx]?.quantity ?? 0))}
                                    </span>
                                </StyledTableCell>
                                <StyledTableCell textCenter>
                                    <span className="font-medium">{formatIndianNumber(lineItems[idx]?.gstRate ?? lineItems[idx]?.product?.gstRate ?? 0)}%</span>
                                </StyledTableCell>
                                <StyledTableCell>
                                    <CustomDateInput
                                        date={lineItems[idx]?.receivedDate || new Date()}
                                        setDate={(date) => {
                                            setValue(`lineItems.${idx}.receivedDate`, date);
                                        }}
                                        disabled={!!readOnly}
                                    />
                                </StyledTableCell>
                                <StyledTableCell>
                                    <FormInput
                                        withoutBox
                                        name={`lineItems.${idx}.receivedNote`}
                                        type="text"
                                        disabled={readOnly}
                                        placeholder="Enter  note"
                                        className={`text-sm border-0 focus:border focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded ${!readOnly ? "bg-gray-50 hover:bg-amber-50 focus:bg-amber-50" : ""}`}
                                    />
                                </StyledTableCell>
                                {!readOnly && (
                                    <StyledTableCell textCenter>
                                        <TailIconButton onClick={() => remove(idx)}>
                                            <TrashBinIcon />
                                        </TailIconButton>
                                    </StyledTableCell>
                                )}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
                {!readOnly && (
                    <div className="pr-8 py-2 min-w-[100px] mr-auto flex items-center !text-right dark:border-white/[0.05] text-gray-500 text-theme-sm dark:text-gray-400">
                        <Tooltip title="Add Line Item">
                            <IconButton
                                size="small"
                                sx={{
                                    ml: "auto",
                                    mr: 0.5,
                                }}
                                onClick={() => {
                                    append({
                                        id: 0,
                                        quantity: 0,
                                        rate: 0,
                                        discount: 0,
                                        amount: 0,
                                        description: "",
                                        calculation: "",
                                        remarks: "",
                                        receivedDate: new Date(),
                                        note: "",
                                    });
                                }}
                            >
                                <LuPlus />
                            </IconButton>
                        </Tooltip>
                    </div>
                )}
            </div>

            {/* Totals Section with Notes */}
            <div className="mt-4 flex justify-between items-start gap-8">
                <div className="w-1/2">
                    <label htmlFor="notes" className="mb-1 block text-black dark:text-white">
                        Notes
                    </label>
                    <Controller
                        name="notes"
                        control={control}
                        render={({ field: { ref, ...field } }) => (
                            <ReactQuill
                                ref={quillRef}
                                id="notes"
                                style={{
                                    height: "120px",
                                    display: "flex",
                                    flexDirection: "column",
                                }}
                                className="mb-0"
                                {...field}
                                value={field.value ?? ""}
                                modules={{
                                    toolbar: [
                                        [{ header: [1, 2, false] }],
                                        ["bold", "italic", "underline", "strike"],
                                        [{ list: "ordered" }, { list: "bullet" }],
                                        ["clean"]
                                    ]
                                }}
                            />
                        )}
                    />
                </div>
                <div className="border bg-white rounded-xl p-3 dark:bg-gray-900 dark:border-white/[0.05] w-[300px]">
                    <div className="space-y-2">
                        <div className="flex justify-between items-center">
                            <span className="text-gray-600 dark:text-gray-400 text-theme-sm">Subtotal:</span>
                            <span className="font-medium text-gray-800 dark:text-white/90">₹{formatIndianNumber(calculateSubtotal())}</span>
                        </div>
                        {Array.from(new Set(lineItems?.map((item) => item?.gstRate).filter((rate): rate is number => rate !== undefined)))?.map((gstRate) => (
                            <div key={gstRate} className="flex justify-between items-center">
                                <span className="text-gray-600 dark:text-gray-400 text-theme-sm">{gstRate}% Tax:</span>
                                <span className="font-medium text-gray-800 dark:text-white/90">₹{formatIndianNumber(calculateTaxAmount(gstRate))}</span>
                            </div>
                        ))}
                        <div className="flex justify-between items-center">
                            <span className="text-gray-600 dark:text-gray-400 text-theme-sm">Round off:</span>
                            <span className="font-medium text-gray-800 dark:text-white/90">₹{formatIndianNumber(calculateRoundOff())}</span>
                        </div>
                        <div className="flex justify-between items-center pt-1 border-t border-gray-200 dark:border-white/[0.05]">
                            <span className="font-semibold text-gray-800 dark:text-white/90 text-theme-sm">Total:</span>
                            <span className="font-semibold text-gray-800 dark:text-white/90 text-theme-sm">₹{formatIndianNumber(calculateTotal())}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* History Popup */}
            <Dialog
                open={historyPopupOpen}
                onClose={() => setHistoryPopupOpen(false)}
                maxWidth="md"
                fullWidth
                PaperProps={{
                    className: "bg-white dark:bg-gray-900 !shadow-theme-lg rounded-3xl",
                }}
            >
                <DialogTitle className="flex items-center justify-between p-5 border-b border-gray-200 dark:border-white/[0.05]">
                    <h6 className="font-semibold text-gray-800 dark:text-white/90 text-title-sm">Purchase Order History</h6>
                    <IconButton onClick={() => setHistoryPopupOpen(false)} size="small" className="text-gray-400 hover:text-gray-800 dark:hover:text-white/90">
                        <IoMdClose className="w-5 h-5" />
                    </IconButton>
                </DialogTitle>
                <DialogContent className="p-5">
                    <Table className="w-full">
                        <TableHeader>
                            <TableRow className="border-b border-gray-200 dark:border-white/[0.05]">
                                <StyledTableHeader>Date</StyledTableHeader>
                                <StyledTableHeader>Purchase Order No</StyledTableHeader>
                                <StyledTableHeader>Rate</StyledTableHeader>
                                <StyledTableHeader>Discount</StyledTableHeader>
                                <StyledTableHeader>Net Rate</StyledTableHeader>
                                <StyledTableHeader>Quantity</StyledTableHeader>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {historyData?.map((item, idx) => (
                                <TableRow key={idx} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                                    <StyledTableCell>{String(item.date)}</StyledTableCell>
                                    <StyledTableCell>{item.purchaseOrderNumber}</StyledTableCell>
                                    <StyledTableCell>{item.rate}</StyledTableCell>
                                    <StyledTableCell>{item.discount}%</StyledTableCell>
                                    <StyledTableCell>{((item.rate ?? 0) - ((item.rate ?? 0) * (item.discount ?? 0)) / 100).toFixed(2)}</StyledTableCell>
                                    <StyledTableCell>{item.quantity}</StyledTableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </DialogContent>
                <DialogActions className="border-t border-gray-200 dark:border-white/[0.05] p-5">
                    <button
                        onClick={() => setHistoryPopupOpen(false)}
                        className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-3 text-theme-sm font-medium text-gray-700 shadow-theme-xs hover:bg-gray-50 hover:text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-gray-200"
                    >
                        Close
                    </button>
                </DialogActions>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog
                open={deleteConfirmOpen}
                onClose={handleDeleteCancel}
                maxWidth="sm"
                fullWidth
                PaperProps={{
                    className: "bg-white dark:bg-gray-900 !shadow-theme-lg rounded-3xl",
                }}
            >
                <DialogTitle className="flex items-center justify-between p-5">
                    <h6 className="font-semibold text-gray-800 dark:text-white/90 text-title-sm">Confirm Delete</h6>
                    <IconButton onClick={handleDeleteCancel} size="small" className="text-gray-400 hover:text-gray-800 dark:hover:text-white/90">
                        <IoMdClose className="w-5 h-5" />
                    </IconButton>
                </DialogTitle>
                <DialogContent className="p-5">
                    <p className="text-gray-600 dark:text-gray-400">Are you sure you want to delete this item?</p>
                </DialogContent>
                <DialogActions className="p-5">
                    <button
                        onClick={handleDeleteCancel}
                        className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-3 text-theme-sm font-medium text-gray-700 shadow-theme-xs hover:bg-gray-50 hover:text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-gray-200"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleDeleteConfirm}
                        className="inline-flex items-center gap-2 rounded-lg bg-red-500 px-4 py-3 text-theme-sm font-medium text-white shadow-theme-xs hover:bg-red-600"
                    >
                        Delete
                    </button>
                </DialogActions>
            </Dialog>
        </div>
    );
}; 