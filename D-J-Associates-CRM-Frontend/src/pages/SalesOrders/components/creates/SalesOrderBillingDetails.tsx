import { IconButton, Tooltip } from "@mui/material";
import { useFormContext, Controller } from "react-hook-form";
import { FormInput, SearchableSelect } from "../../../../components/form/input/InputField";
import { Lager } from "../../../Ledgers/Ledgers";
import { SalesOrder } from "../../types/types";
import { useEffect } from "react";
import { CalenderIcon } from "../../../../icons";
import Flatpickr from "react-flatpickr";
import { useFetchData } from "../../../../hooks/useFetchData";

interface QuotationData {
  quotationNumber?: string;
  date?: string | Date;
  source?: string;
  referenceDate?: string | Date;
  representativeName?: string;
}

interface AlternateAddress {
  addressType: string;
  address: string;
  state: string;
  country: string;
  pinCode: string;
  area: string;
  city: string;
  landmark: string;
  companyName: string;
}

interface CustomerData {
  id: number;
  address: string;
  state?: { name: string };
  country?: { name: string };
  pinCode: string;
  area: string;
  city: string;
  landmark: string;
  alterAddresses: string;
  name: string;
}

const CustomDateInput = ({ date, setDate, disabled }: { date?: Date | null; setDate: (date: Date) => void; disabled: boolean }) => {
  return (
    <div className="relative">
      <Flatpickr
        value={date || undefined}
        disabled={disabled}
        onChange={(dates) => dates[0] && setDate(dates[0])}
        options={{
          dateFormat: "d-m-Y",
          allowInput: true,
        }}
        className="h-9 w-[250px] rounded-lg border appearance-none px-3 py-2 text-sm shadow-theme-xs placeholder:text-gray-400 focus:outline-none focus:ring dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 bg-white text-gray-800 border-gray-300 focus:border-brand-300 focus:ring-brand-500/20 dark:border-gray-700 dark:focus:border-brand-800 disabled:text-gray-500 disabled:border-gray-300"
        placeholder="Select date"
      />
      <span className="absolute text-gray-500 -translate-y-1/2 pointer-events-none right-2 top-1/2 dark:text-gray-400">
        <CalenderIcon className="size-5" />
      </span>
    </div>
  );
};

export const SalesOrderBillingDetails = ({
  disabled,
  customerData,
  salesOrderNumber,
  salesOrderData,
}: {
  disabled: boolean;
  customerData?: Lager[];
  salesOrderNumber?: string;
  salesOrderData?: QuotationData;
}) => {
  const { watch, setValue, control } = useFormContext<
    SalesOrder & {
      quotationNumber?: string;
      quotationDate?: Date;
      representativeName?: string;
      customerPODate?: Date | null;
      referenceDate?: Date | null;
      deliveryAddressId?: string;
      customerPONumber?: string;
    }
  >();
  const isFromQuotation = !!salesOrderData;
  const customerId = watch("customerId");
  const selectedDeliveryAddressId = watch("deliveryAddressId");

  const { data: selectedCustomer } = useFetchData<CustomerData>(`ledgers/${customerId}`, {
    enabled: !!customerId,
  });

  // Combine main address and alternate addresses
  const mainAddress = selectedCustomer
    ? {
        addressType: "Primary Address",
        address: selectedCustomer.address || "",
        state: selectedCustomer.state?.name || "",
        country: selectedCustomer.country?.name || "",
        pinCode: selectedCustomer.pinCode || "",
        area: selectedCustomer.area || "",
        city: selectedCustomer.city || "",
        landmark: selectedCustomer.landmark || "",
        companyName: selectedCustomer.name || "",
      }
    : null;

  const alternateAddresses: AlternateAddress[] = selectedCustomer?.alterAddresses
    ? (() => {
        try {
          const parsed = JSON.parse(selectedCustomer.alterAddresses);
          return Array.isArray(parsed)
            ? parsed.map((addr: AlternateAddress) => ({
                ...addr,
                companyName: selectedCustomer.name || "",
              }))
            : [];
        } catch (error) {
          console.error("Error parsing alternate addresses:", error);
          return [];
        }
      })()
    : [];

  // Combine main and alternate addresses for the dropdown
  const allAddresses = mainAddress ? [mainAddress, ...alternateAddresses] : alternateAddresses;

  // // Set representative name from quotation data when available
  // useEffect(() => {
  //   if (isFromQuotation && salesOrderData?.representativeName) {
  //     setValue("representativeName", salesOrderData.representativeName);
  //   }
  // }, [isFromQuotation, salesOrderData, setValue]);

  return (
    <div className="grid grid-cols-3 gap-15">
      {/* Left Column - Customer Details */}
      <div className="col-span-1">
        <div className="flex flex-col gap-4">
          <div>
            <div className="flex items-center gap-2">
              <CustomerSelector disabled={disabled} customerData={customerData} />
            </div>
            <div className="pl-[150px] mt-2">
              <h5 className="text-base font-semibold text-gray-800 dark:text-white/90">{customerData?.find((c) => c.id === watch("customerId"))?.name}</h5>
              <p className="text-md text-gray-500 dark:text-gray-400">{customerData?.find((c) => c.id === watch("customerId"))?.address}</p>
              <p className="text-md text-gray-500 dark:text-gray-400">{customerData?.find((c) => c.id === watch("customerId"))?.pinCode}</p>
            </div>
          </div>

          <div className="mt-15">
            <div className="flex items-center gap-2">
              <label className="block text-black dark:text-white min-w-[150px]">Kind Attention</label>
              <FormInput className="w-[250px]" name="representativeName" disabled={isFromQuotation} value={watch("representativeName")} />
            </div>
          </div>
        </div>
      </div>

      {/* Middle Column - Delivery Address */}
      <div className="col-span-1">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <label className="block text-black dark:text-white min-w-[150px]">
              Delivery Address<span className="text-red-500 remove-print">*</span>:
            </label>
            <Controller
              name="deliveryAddressId"
              control={control}
              defaultValue="0"
              rules={{ required: "Delivery address is required" }}
              render={({ field, fieldState: { error } }) => (
                <div className="w-[250px]">
                  <SearchableSelect
                    width="full"
                    disabled={disabled}
                    options={allAddresses.map((addr, index) => ({
                      value: index.toString(),
                      label: addr.addressType,
                    }))}
                    value={field.value}
                    onSelect={(value: string | number) => field.onChange(value.toString())}
                    placeholder="Select Delivery Address"
                  />
                  {error && <p className="mt-1 text-sm text-red-500">{error.message}</p>}
                </div>
              )}
            />
          </div>

          {selectedDeliveryAddressId && allAddresses[parseInt(selectedDeliveryAddressId)]?.addressType !== "Primary Address" && (
            <div className="pl-[150px]">
              {(() => {
                const addr = allAddresses[parseInt(selectedDeliveryAddressId)];
                return addr ? (
                  <>
                    <h5 className="text-base font-semibold text-gray-800 dark:text-white/90">{addr.companyName}</h5>
                    <p className="text-md text-gray-500 dark:text-gray-400">
                      {addr.address}
                      {addr.area && `, ${addr.area}`}
                    </p>
                    <p className="text-md text-gray-500 dark:text-gray-400">
                      {addr.city}
                      {addr.state && `, ${addr.state}`}
                    </p>
                    <p className="text-md text-gray-500 dark:text-gray-400">{addr.pinCode}</p>
                    {addr.landmark && <p className="text-md text-gray-500 dark:text-gray-400">Landmark: {addr.landmark}</p>}
                  </>
                ) : null;
              })()}
            </div>
          )}
        </div>
      </div>

      {/* Right Column - Order Details */}
      <div className="col-span-1">
        <div className="flex flex-col gap-4">
          {/* <div className="flex items-center gap-2">
            <label className="block text-black dark:text-white min-w-[150px]">
              SO Date<span className="text-red-500 remove-print">*</span>:
            </label>
            <span className="text-gray-700 font-medium w-[250px]">{watch("date") ? new Date(watch("date")).toLocaleDateString() : new Date().toLocaleDateString()}</span>
          </div>

          <div className="flex items-center gap-2">
            <label className="block text-black dark:text-white min-w-[150px]">
              SO Number<span className="text-red-500 remove-print">*</span>:
            </label>
            <span className="text-gray-700 font-medium w-[250px]">{salesOrderNumber || "DJ/SO/2025-26/0001"}</span>
          </div> */}

          {isFromQuotation ? (
            <>
              <div className="flex items-center gap-2">
                <label className="block text-black dark:text-white min-w-[150px]">Quotation No:</label>
                <span className="text-gray-700 font-medium w-[250px]">{salesOrderData?.quotationNumber}</span>
              </div>

              <div className="flex items-center gap-2">
                <label className="block text-black dark:text-white min-w-[150px]">Quotation Date:</label>
                <span className="text-gray-700 font-medium w-[250px]">{salesOrderData?.date ? new Date(salesOrderData.date).toLocaleDateString() : ""}</span>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2">
                <label className="block text-black dark:text-white min-w-[150px]">
                  Ref. Source<span className="text-red-500 remove-print">*</span>:
                </label>
                <SearchableSelect
                  width="250px"
                  options={[
                    { value: "whatsapp", label: "By WhatsApp" },
                    { value: "phone", label: "By Phone" },
                    { value: "email", label: "By Email" },
                    { value: "sms", label: "By SMS" },
                    { value: "other", label: "Other" },
                  ]}
                  value={watch("source") ?? ""}
                  onSelect={(value) => setValue("source", value as string)}
                  disabled={disabled}
                  required
                />
              </div>

              <div className="flex items-center gap-2">
                <label className="block text-black dark:text-white min-w-[150px]">
                  Ref. Date<span className="text-red-500 remove-print">*</span>:
                </label>
                <CustomDateInput
                  date={watch("referenceDate") || null}
                  setDate={(date) => {
                    setValue("referenceDate", date);
                  }}
                  disabled={disabled}
                />
              </div>
            </>
          )}

          <div className="flex items-center gap-2">
            <label className="block text-black dark:text-white min-w-[150px]">
              Customer PO No<span className="text-red-500 remove-print">*</span>:
            </label>
            <FormInput
              className="w-[248px]"
              name="customerPONumber"
              placeholder="Enter Customer PO Number"
              disabled={disabled}
              required
              onChange={(e) => {
                console.log("Setting customerPONumber:", e.target.value); // Debugging
                setValue("customerPONumber", e.target.value);
              }}
            />
          </div>

          <div className="flex items-center gap-2">
            <label className="block text-black dark:text-white min-w-[150px]">
              Customer PO Date<span className="text-red-500 remove-print">*</span>:
            </label>
            <CustomDateInput
              date={watch("customerPODate") || null}
              setDate={(date) => {
                console.log("Setting customerPODate:", date); // Debugging
                setValue("customerPODate", date);
              }}
              disabled={disabled}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export const CustomerSelector = ({ disabled, customerData }: { disabled?: boolean; customerData?: Lager[] }) => {
  const { setValue, watch } = useFormContext<SalesOrder>();

  return (
    <>
      <label htmlFor="customer" className="block text-black dark:text-white min-w-[150px]">
        Customer<span className="text-red-500 remove-print">*</span>:
      </label>
      <SearchableSelect
        disableClearable
        width="250px"
        disabled={disabled}
        options={
          customerData?.map((c: Lager) => ({
            value: c.id,
            label: c.name,
          })) ?? []
        }
        onSelect={(value) => {
          setValue("customerId", Number(value));
        }}
        value={watch("customerId")}
      />
    </>
  );
};
