import { IconButton, Tooltip } from "@mui/material";
import { LuPlus, LuTrash } from "react-icons/lu";
import { useFormContext, Controller } from "react-hook-form";
import { PurchaseOrder } from "../../types/types";
import { useState, KeyboardEvent, useRef } from "react";
import { SearchableSelect } from "../../../../components/form/input/InputField";
import { useFetchData } from "../../../../hooks/useFetchData";

export type TermsAndConditionsType = {
  id: number;
  condition: string;
};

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

interface SupplierData {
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

export const PurchaseOrderTermsAndConditions = ({ readOnly }: { readOnly: boolean }) => {
  const { setValue, watch, control } = useFormContext<PurchaseOrder & { deliveryAddressId?: string }>();
  const termsAndConditions: TermsAndConditionsType[] = watch("termsAndConditions") as TermsAndConditionsType[];
  const supplierId = watch("supplierId");
  const selectedDeliveryAddressId = watch("deliveryAddressId");

  const { data: selectedSupplier } = useFetchData<SupplierData>(`ledgers/${supplierId}`, {
    enabled: !!supplierId,
  });

  // Combine main address and alternate addresses
  const mainAddress = selectedSupplier
    ? {
        addressType: "Main Address",
        address: selectedSupplier.address ?? "",
        state: selectedSupplier.state?.name ?? "",
        country: selectedSupplier.country?.name ?? "",
        pinCode: selectedSupplier.pinCode ?? "",
        area: selectedSupplier.area ?? "",
        city: selectedSupplier.city ?? "",
        landmark: selectedSupplier.landmark ?? "",
        companyName: selectedSupplier.name ?? "",
      }
    : null;

  const alternateAddresses: AlternateAddress[] = selectedSupplier?.alterAddresses
    ? JSON.parse(selectedSupplier.alterAddresses).map((addr: AlternateAddress) => ({
        ...addr,
        companyName: selectedSupplier.name || "",
      }))
    : [];

  console.log({ mainAddress, alternateAddresses });

  // Combine main and alternate addresses for the dropdown
  const allAddresses = mainAddress ? [mainAddress, ...alternateAddresses] : alternateAddresses;

  console.log({ allAddresses });

  const [condition, setCondition] = useState<string>("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && inputRef.current) {
      e.preventDefault();
      addTermsAndConditions(termsAndConditions?.length ? (termsAndConditions?.length > 0 ? Math.max(...termsAndConditions?.map((t) => t.id)) + 1 : 1) : 1);
    }
  };

  const addTermsAndConditions = (id: number) => {
    setCondition("");
    setValue("termsAndConditions", [...termsAndConditions, { id, condition }]);
  };

  const removeTermsAndConditions = (t_and_c: TermsAndConditionsType) => {
    setValue(
      "termsAndConditions",
      termsAndConditions.filter((t) => t.id !== t_and_c.id),
    );
  };

  return (
    <div className="flex - gap-80">
      <div className="w-1/2">
        <div className="bg-gray-50 rounded-lg p-6 ">
          <p className="text-lg font-semibold text-gray-800 mb-4">Terms & Conditions</p>

          <div className="space-y-3">
            {termsAndConditions?.map((termsAndCondition, index) => (
              <div key={termsAndCondition.id} className="flex items-start gap-2 text-gray-700">
                {!readOnly && (
                  <Tooltip title="Delete">
                    <IconButton size="small" onClick={() => removeTermsAndConditions(termsAndCondition)}>
                      <LuTrash className="w-4 h-4 text-gray-500 hover:text-red-500" />
                    </IconButton>
                  </Tooltip>
                )}
                <span className="mt-1">{index + 1}.</span>
                <span className="flex-1">{termsAndCondition.condition}</span>
              </div>
            ))}
          </div>

          {!readOnly && (
            <div className="mt-4 flex items-center gap-2">
              <Tooltip title="Add Terms & Condition">
                <IconButton
                  size="small"
                  onClick={() => {
                    addTermsAndConditions(termsAndConditions?.length ? (termsAndConditions?.length > 0 ? Math.max(...termsAndConditions?.map((t) => t.id)) + 1 : 1) : 1);
                  }}
                >
                  <LuPlus className="w-4 h-4 text-gray-500 hover:text-blue-500" />
                </IconButton>
              </Tooltip>

              <input
                type="text"
                onChange={(e) => setCondition(e.target.value)}
                value={condition}
                className="w-full border rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Add Terms & Condition"
                ref={inputRef}
                onKeyDown={handleKeyDown}
              />
            </div>
          )}
        </div>
      </div>

      <div className="w-1/4">
        <div className="bg-gray-50 rounded-lg p-6 ">
          <p className="text-lg font-semibold text-gray-800 mb-4">
            Delivery Address<span className="text-red-500 remove-print">*</span>
          </p>
          <div className="space-y-4">
            <Controller
              name="deliveryAddressId"
              control={control}
              defaultValue="0"
              rules={{ required: "Delivery address is required" }}
              render={({ field, fieldState: { error } }) => (
                <div>
                  <SearchableSelect
                    width="full"
                    disabled={readOnly}
                    options={allAddresses.map((addr, index) => ({
                      value: index.toString(),
                      label: `${addr.addressType} - ${addr.address}`,
                    }))}
                    value={field.value}
                    onSelect={(value: string | number) => field.onChange(value.toString())}
                    placeholder="Select Delivery Address"
                  />
                  {error && <p className="mt-1 text-sm text-red-500">{error.message}</p>}
                </div>
              )}
            />
            {selectedDeliveryAddressId && (
              <div className="bg-gray-50 p-2 ">
                {(() => {
                  const addr = allAddresses[parseInt(selectedDeliveryAddressId)];
                  return addr ? (
                    <div className="text-sm text-gray-600 space-y-2">
                      <p>
                        <span className="font-medium text-black">Address Type:</span> {addr.addressType}
                      </p>
                      <p>{addr.companyName}</p>
                      <p>{addr.address}</p>
                      <p>{addr.area}</p>
                      <p>{addr.city}</p>
                      <p>{addr.state}</p>
                      <p>{addr.pinCode}</p>
                      {addr.landmark && (
                        <p>
                          <span className="font-medium text-black">Landmark:</span> {addr.landmark}
                        </p>
                      )}
                    </div>
                  ) : null;
                })()}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
