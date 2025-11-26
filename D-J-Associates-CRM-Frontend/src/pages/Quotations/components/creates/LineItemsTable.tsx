import { forwardRef, ReactNode, CSSProperties, useState, useEffect, useRef, useMemo } from "react";
import { Controller, useFormContext, useFieldArray } from "react-hook-form";
import { IconButton, Tooltip, Dialog, DialogTitle, DialogContent, DialogActions } from "@mui/material";
import { LuPlus, LuChevronDown, LuChevronRight, LuHistory } from "react-icons/lu";
import { IoMdClose } from "react-icons/io";
import ReactQuill from "react-quill";

import { Table, TableBody, TableHeader, TableRow } from "../../../../components/ui/table";
import { FormInput } from "../../../../components/form/input/InputField";
import { TailIconButton } from "../../../UiElements/Buttons";
import { TrashBinIcon } from "../../../../icons";
import { useFetchData } from "../../../../hooks/useFetchData";
import { Quotation } from "../../types/types";
import { formatDate } from "../../../../utils/dateFormat";
import Checkbox from "../../../../components/form/input/Checkbox";
import { Autocomplete } from "../../../../components/ui/auto-complete/AutoComplete";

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
  const { setValue, watch } = useFormContext<Quotation>();
  const lineItem = watch(`lineItems.${index}`);
  const [openDescription, setOpenDescription] = useState(!!lineItem?.description);

  // Add this new data fetch for quotation quantities
  const { data: quotationQuantities } = useFetchData<{ totalQuantity: number }>(lineItem?.productId ? `quotations/products/${lineItem.productId}/total-quantity?status=WON` : "", {
    enabled: !!lineItem?.productId,
  });

  // Update openDescription when description changes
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
          <div className="flex items-center gap-2">
            <div className="flex-1">
              {lineItem.productId ? (
                <div className="flex items-center gap-2">
                  <span className="text-gray-800 dark:text-white/90">{lineItem.product?.name}</span>
                  {!readOnly && (
                    <IconButton
                      size="small"
                      onClick={() => {
                        setValue(`lineItems.${index}`, {
                          ...lineItem,
                          productId: undefined,
                          product: undefined,
                          rate: 0,
                          quantity: 0,
                          unit: undefined,
                          gstRate: undefined,
                          hsnSacDetails: undefined,
                        });
                      }}
                      className="text-red-500 hover:text-red-600"
                    >
                      <IoMdClose className="w-4 h-4" />
                    </IconButton>
                  )}
                </div>
              ) : (
                <Autocomplete
                  placeholder="Start typing to search products..."
                  onSelect={(value) => {
                    const product = value;
                    if (!product) return;

                    setValue(`lineItems.${index}`, {
                      ...lineItem,
                      productId: product.id,
                      product: product,
                      rate: product.mrpDetail,
                      quantity: 1,
                      index: index,
                      description: lineItem?.description ?? undefined,
                      unit: product.unit,
                      gstRate: product.gstRate,
                      hsnSacDetails: product.hsnSacDetails,
                    });
                  }}
                  searchEndpoint="products"
                  displayKey="name"
                  searchKey="name"
                />
              )}
            </div>
            <div className="flex flex-col items-end gap-1">
              {lineItem?.product?.stock !== undefined && (
                <div
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium ${
                    lineItem.product.stock <= 0
                      ? "bg-red-50 text-red-700"
                      : lineItem.product.stock >= (lineItem.product.minStockLevel || 0)
                        ? "bg-green-50 text-green-700"
                        : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {lineItem.product.stock}
                </div>
              )}
              {quotationQuantities && quotationQuantities.totalQuantity > 0 && (
                <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium bg-purple-50 text-purple-700">{quotationQuantities.totalQuantity}</div>
              )}
            </div>
          </div>
          {openDescription && (
            <div className="relative -mt-[4px]">
              <textarea
                className="w-full rounded-b border appearance-none px-5 py-0 text-sm focus:outline-none focus:ring-2 focus:ring-offset-0 bg-amber-50 dark:bg-gray-900 dark:text-white/90 text-gray-500 border-gray-300 resize-none border-t-0 hover:border-gray-400 dark:hover:border-gray-600 transition-colors duration-200"
                value={lineItem?.description ?? ""}
                onChange={(e) => {
                  const newValue = e.target.value;
                  setValue(`lineItems.${index}.description`, newValue.trim() ? newValue : undefined);
                  // Auto-close if empty
                  if (!newValue.trim()) {
                    setOpenDescription(false);
                  }
                  // Calculate height based on content
                  const text = newValue;
                  const lines = text.split("\n").length;
                  const lineHeight = 20; // Adjust based on your font size
                  const padding = 4; // Top and bottom padding
                  e.target.style.height = "auto";
                  e.target.style.height = lines * lineHeight + padding + "px";
                }}
                onInput={(e) => {
                  const target = e.target as HTMLTextAreaElement;
                  const text = target.value;
                  const lines = text.split("\n").length;
                  const lineHeight = 20; // Adjust based on your font size
                  const padding = 4; // Top and bottom padding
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

interface HistoryPopupProps {
  open: boolean;
  onClose: () => void;
  history: Array<{
    date: string | Date;
    quotationNumber: string;
    rate: number;
    quantity: number;
    status: string;
    discount?: number;
  }>;
}

const HistoryPopup = ({ open, onClose, history }: HistoryPopupProps) => {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        className: "bg-white dark:bg-gray-900 !shadow-theme-lg rounded-3xl",
      }}
    >
      <DialogTitle className="flex items-center justify-between p-5 border-b border-gray-200 dark:border-white/[0.05]">
        <h6 className="font-semibold text-gray-800 dark:text-white/90 text-title-sm">Quotation History</h6>
        <IconButton onClick={onClose} size="small" className="text-gray-400 hover:text-gray-800 dark:hover:text-white/90">
          <IoMdClose className="w-5 h-5" />
        </IconButton>
      </DialogTitle>
      <DialogContent className="p-5">
        <Table className="w-full">
          <TableHeader>
            <TableRow className="border-b border-gray-200 dark:border-white/[0.05]">
              <StyledTableHeader>Date</StyledTableHeader>
              <StyledTableHeader>Quotation No</StyledTableHeader>
              <StyledTableHeader>Rate</StyledTableHeader>
              <StyledTableHeader>Discount</StyledTableHeader>
              <StyledTableHeader>Net Rate</StyledTableHeader>
              <StyledTableHeader>Quantity</StyledTableHeader>
            </TableRow>
          </TableHeader>
          <TableBody>
            {history.map((item, idx) => (
              <TableRow key={idx} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                <StyledTableCell>{String(formatDate(item.date))}</StyledTableCell>
                <StyledTableCell>{item.quotationNumber}</StyledTableCell>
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
          onClick={onClose}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-3 text-theme-sm font-medium text-gray-700 shadow-theme-xs hover:bg-gray-50 hover:text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-gray-200"
        >
          Close
        </button>
      </DialogActions>
    </Dialog>
  );
};

interface LineItemsTableProps {
  readOnly?: boolean;
  handleSubmitForm?: (data: any) => void;
  showTotalWeight?: boolean;
}

const formatIndianNumber = (num: number): string => {
  return num.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};
export const LineItemsTable = ({ readOnly, showTotalWeight = false }: LineItemsTableProps) => {
  const { watch, control, setValue } = useFormContext<Quotation>();
  const { fields, append, remove } = useFieldArray({ control, name: "lineItems" });
  const lineItems = useMemo(() => watch("lineItems") || [], [watch("lineItems")]);
  const [historyPopupOpen, setHistoryPopupOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState<number | undefined>();
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<number | null>(null);
  const quillRef = useRef<ReactQuill>(null);

  const customerId = watch("customerId");
  const historyUrl = selectedProductId && customerId ? `/quotations/products/${selectedProductId}/customer/${customerId}/quotation-history` : null;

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

  const calculateCashDiscount = (_: number) => {
    const cashDiscount = watch("cashDiscount") ?? 0;
    if (!cashDiscount) return 0;
    return (calculateSubtotal() * cashDiscount) / 100;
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

    const cashDiscountAmount = calculateCashDiscount(0);
    const amountBeforeRoundOff = subtotal + taxAmount - cashDiscountAmount;
    return Math.round(amountBeforeRoundOff);
  };

  useEffect(() => {
    if (!lineItems || lineItems.length === 0) {
      setValue("lineItems", [{ calculation: "", remarks: "", description: "" }]);
    } else {
      lineItems.forEach((item, index) => {
        const updates: Record<string, string> = {};
        if (!item.calculation) updates.calculation = "";
        if (!item.remarks) updates.remarks = "";
        if (!item.description) updates.description = "";

        if (Object.keys(updates).length > 0) {
          setValue(`lineItems.${index}`, { ...item, ...updates });
        }
      });

      // Update total weight in notes whenever lineItems or quantities change
      if (showTotalWeight) {
        const totalWeight = lineItems.reduce((acc, item) => {
          const unitWeight = item?.product?.unitWeight ?? 0;
          const quantity = item?.quantity ?? 0;
          return acc + unitWeight * quantity;
        }, 0);

        const currentNotes = watch("notes") || "";
        const weightLineRegex = /Total shipment approx weight is -\s*[\d.]+\s*KG/i;
        const weightLine = `Total shipment approx weight is - ${totalWeight.toFixed(2)} KG`;

        let newNotes = currentNotes;
        if (weightLineRegex.test(currentNotes)) {
          // Replace existing weight line
          newNotes = currentNotes.replace(weightLineRegex, weightLine);
        } else {
          // Add new weight line at the end
          newNotes = currentNotes ? `${currentNotes}\n${weightLine}` : weightLine;
        }

        if (newNotes !== currentNotes) {
          setValue("notes", newNotes);
        }
      } else {
        // Remove weight line from notes if showTotalWeight is false
        const currentNotes = watch("notes") || "";
        const weightLineRegex = /Total shipment approx weight is -\s*[\d.]+\s*KG\n?/i;
        const newNotes = currentNotes.replace(weightLineRegex, "");
        if (newNotes !== currentNotes) {
          setValue("notes", newNotes);
        }
      }
    }
  }, [lineItems, setValue, watch, showTotalWeight]);

  // Add a new effect specifically for quantity changes
  useEffect(() => {
    if (showTotalWeight && lineItems?.length > 0) {
      const totalWeight = lineItems.reduce((acc, item) => {
        const unitWeight = item?.product?.unitWeight ?? 0;
        const quantity = item?.quantity ?? 0;
        return acc + unitWeight * quantity;
      }, 0);

      const currentNotes = watch("notes") || "";
      const weightLineRegex = /Total shipment approx weight is -\s*[\d.]+\s*KG/i;
      const weightLine = `Total shipment approx weight is - ${totalWeight.toFixed(2)} KG`;

      let newNotes = currentNotes;
      if (weightLineRegex.test(currentNotes)) {
        newNotes = currentNotes.replace(weightLineRegex, weightLine);
      } else {
        newNotes = currentNotes ? `${currentNotes}\n${weightLine}` : weightLine;
      }

      if (newNotes !== currentNotes) {
        setValue("notes", newNotes);
      }
    }
  }, [lineItems?.map((item) => item?.quantity), showTotalWeight]);

  // Update the quantity input to trigger immediate recalculation
  const handleQuantityChange = (index: number, value: number) => {
    setValue(`lineItems.${index}.quantity`, value);
  };

  return (
    <div className="pb-5">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-800">Line Items</h3>
      </div>
      <div className="border bg-gray-100 rounded-xl p-2">
        <Table className="w-[1200px]">
          <TableHeader className="border-b border-gray-200 dark:border-white/[0.05] bg-gray-150 dark:bg-gray-800">
            <TableRow className="align-center">
              <StyledTableHeader textCenter style={{ width: "2%" }}>
                <Tooltip title="Select All">
                  <Checkbox
                    id="select-all-checkbox"
                    checked={(lineItems ?? []).every((lineItem) => lineItem.isChecked) && (lineItems ?? []).length > 0}
                    onChange={() => {
                      const allChecked = (lineItems ?? []).every((lineItem) => lineItem.isChecked);
                      (lineItems ?? []).forEach((_, index) => {
                        setValue(`lineItems.${index}.isChecked`, !allChecked);
                      });
                    }}
                    className="bg-gray-100 dark:bg-gray-700 h-4 w-4 flex rounded-sm text-blue-600 m-auto"
                  />
                </Tooltip>
              </StyledTableHeader>
              <StyledTableHeader textCenter style={{ width: "2%" }}>
                Sr. No.
              </StyledTableHeader>
              <StyledTableHeader style={{ width: "22%" }}>Product</StyledTableHeader>
              <StyledTableHeader textCenter style={{ width: "4%" }}>
                Qty
              </StyledTableHeader>
              <StyledTableHeader textCenter style={{ width: "3%" }}>
                Unit
              </StyledTableHeader>
              <StyledTableHeader textCenter style={{ width: "7%" }}>
                LP Rate
              </StyledTableHeader>
              <StyledTableHeader textCenter style={{ width: "3%" }}>
                Discount
              </StyledTableHeader>
              <StyledTableHeader textCenter style={{ width: "4%" }}>
                Net Rate
              </StyledTableHeader>
              <StyledTableHeader textCenter style={{ width: "3%" }}>
                HSN
              </StyledTableHeader>
              <StyledTableHeader textCenter style={{ width: "6%" }}>
                Amount
              </StyledTableHeader>
              <StyledTableHeader textCenter style={{ width: "2%" }}>
                Tax
              </StyledTableHeader>
              {showTotalWeight && (
                <StyledTableHeader textCenter style={{ width: "4%" }}>
                  Weight (KG)
                </StyledTableHeader>
              )}
              <StyledTableHeader style={{ width: "10%" }}>Remarks</StyledTableHeader>
              <StyledTableHeader style={{ width: "10%" }}>Internal Notes</StyledTableHeader>
              {!readOnly && (
                <StyledTableHeader textCenter style={{ width: "2%" }}>
                  Actions
                </StyledTableHeader>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {fields?.map((item, idx) => (
              <TableRow key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                <StyledTableCell textCenter>
                  <Checkbox
                    id={`row-checkbox-${idx}`}
                    checked={lineItems[idx]?.isChecked || false}
                    onChange={() => {
                      setValue(`lineItems.${idx}.isChecked`, !lineItems[idx]?.isChecked);
                    }}
                    className="bg-gray-100 dark:bg-gray-700 h-4 w-4 flex rounded-sm text-blue-600 m-auto"
                  />
                </StyledTableCell>
                <StyledTableCell textCenter>{idx + 1}</StyledTableCell>
                <StyledTableCell>
                  <ProductSelector index={idx} readOnly={readOnly} />
                </StyledTableCell>
                <StyledTableCell>
                  <FormInput
                    withoutBox
                    name={`lineItems.${idx}.quantity`}
                    type="number"
                    disabled={readOnly}
                    className={`text-right border-0 focus:border focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${!readOnly ? "bg-gray-50 hover:bg-amber-50 focus:bg-amber-50" : ""}`}
                    value={lineItems[idx]?.quantity ?? 0}
                    onChange={(e) => handleQuantityChange(idx, Number(e.target.value))}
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
                  <span className="font-medium">{lineItems[idx]?.product?.hsnSacDetails || "-"}</span>
                </StyledTableCell>
                <StyledTableCell textCenter>
                  <span className="font-medium">
                    {formatIndianNumber(((lineItems[idx]?.rate ?? 0) - ((lineItems[idx]?.rate ?? 0) * (lineItems[idx]?.discount ?? 0)) / 100) * (lineItems[idx]?.quantity ?? 0))}
                  </span>
                </StyledTableCell>
                <StyledTableCell textCenter>
                  <span className="font-medium">{formatIndianNumber(lineItems[idx]?.gstRate ?? lineItems[idx]?.product?.gstRate ?? 0)}%</span>
                </StyledTableCell>
                {showTotalWeight && (
                  <StyledTableCell textCenter>
                    <span className="font-medium">{((lineItems[idx]?.product?.unitWeight ?? 0) * (lineItems[idx]?.quantity ?? 0)).toFixed(2)}</span>
                  </StyledTableCell>
                )}
                <StyledTableCell>
                  <FormInput
                    withoutBox
                    name={`lineItems.${idx}.remarks`}
                    type="text"
                    disabled={readOnly}
                    placeholder="Enter remarks"
                    className={`text-sm border-0 focus:border focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded ${!readOnly ? "bg-gray-50 hover:bg-amber-50 focus:bg-amber-50" : ""}`}
                  />
                </StyledTableCell>
                <StyledTableCell>
                  <FormInput
                    withoutBox
                    name={`lineItems.${idx}.calculation`}
                    type="text"
                    disabled={readOnly}
                    placeholder="Enter calculation"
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
          <div className={`pr-8 py-3.5 min-w-[100px] mr-auto flex items-center !text-right dark:border-white/[0.05] text-gray-500 text-theme-sm dark:text-gray-400`}>
            <Tooltip title="Add Line Item">
              <IconButton
                size="small"
                sx={{
                  ml: "auto",
                  mr: 0.5,
                }}
                onClick={() => {
                  append({ index: lineItems?.length ?? 1, discount: 0 });
                }}
              >
                <LuPlus />
              </IconButton>
            </Tooltip>
          </div>
        )}
      </div>
      {/* Totals Section with Notes */}
      <div className="mt-4 flex justify-between items-start">
        <div className="w-1/2">
          <label htmlFor="notes" className="mb-2 block text-black dark:text-white">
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
                  minHeight: "150px",
                  display: "flex",
                  flexDirection: "column",
                }}
                readOnly={readOnly}
                className="mb-3 flex-1"
                {...field}
                value={field.value ?? ""}
                modules={{
                  toolbar: [[{ header: [1, 2, false] }], ["bold", "italic", "underline", "strike"], [{ list: "ordered" }, { list: "bullet" }], ["clean"]],
                }}
              />
            )}
          />
        </div>
        <div className="border bg-white rounded-xl p-4 dark:bg-gray-900 dark:border-white/[0.05] w-[300px]">
          <div className="space-y-2.5">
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
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400 text-theme-sm">CD:</span>
              <div className="flex items-center ">
                <FormInput
                  withoutBox
                  name="cashDiscount"
                  type="number"
                  disabled={readOnly}
                  className={`text-right w-16 border-0 focus:border focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${!readOnly ? "bg-gray-50 hover:bg-amber-50 focus:bg-amber-50" : ""}`}
                  value={watch("cashDiscount") ?? 0}
                />
                <span className="text-gray-600 dark:text-gray-400">%</span>
              </div>
            </div>
            {(watch("cashDiscount") ?? 0) > 0 && (
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400 text-theme-sm">CD Amount:</span>
                <span className="font-medium text-gray-800 dark:text-white/90">- ₹{formatIndianNumber(calculateCashDiscount(0))}</span>
              </div>
            )}
            <div className="flex justify-between items-center pt-2 border-t border-gray-200 dark:border-white/[0.05]">
              <span className="font-semibold text-gray-800 dark:text-white/90 text-theme-sm">Total:</span>
              <span className="font-semibold text-gray-800 dark:text-white/90 text-theme-sm">₹{formatIndianNumber(calculateTotal())}</span>
            </div>
          </div>
        </div>
      </div>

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
      <HistoryPopup open={historyPopupOpen} onClose={() => setHistoryPopupOpen(false)} history={historyData || []} />

      {/* Sticky Action Bar */}
      <div className="sticky bottom-0 left-0 w-full border-t border-gray-200 bg-[#f9fafb] py-4 flex justify-end gap-4 z-50 mt-8 px-4 md:px-8">
        {/* ... rest of the action bar ... */}
      </div>
    </div>
  );
};
