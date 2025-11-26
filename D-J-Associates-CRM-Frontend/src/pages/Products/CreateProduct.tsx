import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Controller, FormProvider, SubmitHandler, useForm } from "react-hook-form";
import { FiChevronDown, FiChevronUp } from "react-icons/fi";
import { LuPlus } from "react-icons/lu";
import { useNavigate, useParams } from "react-router";
import { toast } from "react-toastify";

import CreateStockGroup from "../../components/form/CreateStockGroup";
import { FormInput, SearchableSelect } from "../../components/form/input/InputField";
import MrpHistoryModal from "../../components/form/MrpHistoryModal";
import MrpHistoryTooltip from "../../components/form/MrpHistoryTooltip";
import ProductAttachments from "./Forms/ProductAttachments";
import { FormSelect, Option as SelectOption } from "../../components/form/Select";
import Button from "../../components/ui/button/Button";
import { Loader } from "../../components/ui/spinner/SpinnerThree";
import { useFetchData } from "../../hooks/useFetchData";
import { useMutateData } from "../../hooks/useMutateData";
import { Group } from "../Groups/CreateGroup";
import { StockGroup } from "../StockGroups/StockGroups";
import Checkbox from "../../components/form/Checkbox";
import { PermissionsWrapper } from "../../context/AuthContext";

export const jsonParser = (value: any) => {
  if (typeof value === "string") {
    return JSON.parse(value);
  }
  return value;
};

export const Accordion = ({
  title,
  children,
  disabled = false,
  isDefaultOpen = false,
}: {
  title: string;
  children: React.ReactNode;
  disabled?: boolean;
  isDefaultOpen?: boolean;
}) => {
  const [isOpen, setIsOpen] = useState(isDefaultOpen || false);

  return (
    <div className="border border-gray-300 rounded-lg  mb-4 bg-white">
      <button
        type="button"
        className={`w-full flex justify-between items-center p-4 text-left font-medium ${disabled ? "cursor-not-allowed opacity-70" : "cursor-pointer"}`}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
      >
        <span>{title}</span>
        {isOpen ? <FiChevronUp /> : <FiChevronDown />}
      </button>
      {isOpen && <div className="p-4 border-t">{children}</div>}
    </div>
  );
};

export type Product = {
  id: number;
  name: string;
  alias?: string;
  partNo?: string;
  description?: string;
  stockGroupId?: number;
  stockCategoryId?: number;
  unitId?: number;
  alternateUnitId?: number;
  productGroupId?: number;
  userId?: number | null;
  updatedById?: number;
  stockGroup?: {
    id: number;
    name: string;
    alias?: string;
    parentGroupId?: number;
    createdAt?: string | Date;
    updatedAt?: string | Date;
    updatedById?: number;
  };
  stockCategory?: {
    id: number;
    name: string;
  };
  unit?: {
    id: number;
    name: string;
    alias?: string;
    type?: string;
    createdAt?: string | Date;
    updatedAt?: string | Date;
    updatedById?: number;
  };
  alternateUnit?: {
    id: number;
    name: string;
    alias?: string;
    type?: string;
    createdAt?: string | Date;
    updatedAt?: string | Date;
    updatedById?: number;
  };
  productGroup?: {
    id: number;
    name: string;
  };
  updatedBy?: {
    id: number;
    username: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    roleId?: number;
    [key: string]: any;
  };
  gstApplicable: boolean;
  hsnSacDetails?: string;
  taxabilityType: "EXEMPT" | "NIL_RATED" | "NON_GST" | "TAXABLE";
  gstRate?: number;
  supplyType?: "GOODS" | "SERVICES";
  rateOfDuty?: number;
  notes?: string;
  openingBalance?: number;
  mrpDetail?: number;
  mrpHistory?: { value: number; date: string }[];
  dataSheetUrl?: string;
  minStockLevel?: number;
  maxStockLevel?: number;
  value?: number;
  stock?: number;
  importDutyType?: "IMPORT" | "SWATCH_BHARAT_TAX" | "NOTES";
  attachments?: string;
  createdAt: Date | string;
  updatedAt: Date | string;
  catNo?: string;
  customDutyPercentage?: number;
  swattchBharatTaxPercentage?: number;
  isCustomDuty?: boolean;
  boxPackingQty?: number;
  unitWeight?: number;
  unitSize?: string;
  rackLocation?: string;
};

export const CreateProduct = ({ disabled = false, view = false }: { disabled?: boolean; view?: boolean }) => {
  const forceDisabled = view;
  const lightDisabled = disabled;

  const { id } = useParams();

  const { data: product } = useFetchData<Product>("products/" + id, {
    enabled: !!id,
  });

  const [isCreatingStockGroup, setIsCreatingStockGroup] = useState(false);
  const [isMrpHistoryModalOpen, setIsMrpHistoryModalOpen] = useState(false);

  const { data: units } = useFetchData<Group[]>("groups?type=UNIT");
  const { data: stockGroups } = useFetchData<StockGroup[]>("stock-groups?all=true");

  type Inputs = {
    name: string;
    alias?: string | null;
    partNo?: string | null;
    description?: string | null;
    stockGroupId?: number | null;
    stockCategoryId?: number | null;
    unitId?: number | null;
    alternateUnitId?: number | null;
    gstApplicable: boolean;
    hsnSacDetails?: string | null;
    taxabilityType: "EXEMPT" | "NIL_RATED" | "NON_GST" | "TAXABLE";
    gstRate?: number | null;
    supplyType?: "GOODS" | "SERVICES" | null;
    rateOfDuty?: number | null;
    notes?: string | null;
    openingBalance?: number | null;
    mrpDetail?: number | null;
    mrpHistory?: { value: number; date: string }[];
    dataSheetUrl?: string | null;
    minStockLevel?: number | null;
    maxStockLevel?: number | null;
    value?: number | null;
    stock?: number | null;
    importDutyType?: "IMPORT" | "SWATCH_BHARAT_TAX" | "NOTES" | null;
    attachments?: string | null;
    catNo?: string | null;
    customDutyPercentage?: number | null;
    swattchBharatTaxPercentage?: number | null;
    isCustomDuty?: boolean;
    boxPackingQty?: number | null;
    unitWeight?: number | null;
    unitSize?: string | null;
    rackLocation?: string | null;
  };

  const methods = useForm<Inputs>({
    defaultValues: product || {
      gstApplicable: true,
      taxabilityType: "TAXABLE",
      supplyType: "GOODS",
      importDutyType: "IMPORT",
      mrpHistory: [],
      alternateUnitId: null,
      unitId: null,
    },
  });
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
    control,
    setValue,
    getValues,
  } = methods;

  const mrpHistory = typeof getValues("mrpHistory") === "string" ? JSON.parse((getValues("mrpHistory") as unknown as string) || ("[]" as string)) : getValues("mrpHistory") || [];

  // const [mrpHistoryState, setMrpHistoryState] = useState<
  //   {
  //     value: number;
  //     date: string;
  //   }[]
  // >();

  // Reset form when product changes
  useEffect(() => {
    if (product) {
      console.log("dfsdf");
      // setMrpHistoryState(
      //   product.mrpHistory
      //     ? jsonParser(product.mrpHistory)
      //     : product.mrpHistory || []
      // );
      reset({
        ...product,
        name: product.name || "",
        alias: product.alias || "",
        partNo: product.partNo || "",
        description: product.description || "",
        gstApplicable: product.gstApplicable ?? true,
        hsnSacDetails: product.hsnSacDetails || "",
        taxabilityType: product.taxabilityType || "TAXABLE",
        gstRate: product.gstRate || 0,
        supplyType: product.supplyType || "GOODS",
        rateOfDuty: product.rateOfDuty || 0,
        notes: product.notes || "",
        openingBalance: product.openingBalance || 0,
        mrpDetail: product.mrpDetail || 0,
        mrpHistory: product.mrpHistory ? jsonParser(product.mrpHistory) : [],
        dataSheetUrl: product.dataSheetUrl || "",
        minStockLevel: product.minStockLevel || 0,
        value: product.value || 0,
      });
    }
  }, [product, reset]);

  const taxabilityType = watch("taxabilityType");

  const queryClient = useQueryClient();

  const { mutateAsync: createProduct, isPending } = useMutateData<Product, Inputs>("products");

  const { mutateAsync: updateProduct, isPending: isPendingUpdate } = useMutateData<{ product: Product }, Partial<Inputs>>("products" + "/" + product?.id, {}, "PUT");

  const closeForm = () => {
    navigate("/products");
  };

  const navigate = useNavigate();

  const handleUpdateMrp = () => {
    const currentMrp = getValues("mrpDetail");
    if (!currentMrp) return;

    const updatedHistory = [
      ...(mrpHistory || []),
      {
        value: currentMrp,
        date: new Date().toISOString().split("T")[0],
      },
    ];

    updatedHistory.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    handleSaveMrpHistory(updatedHistory);
    return updatedHistory;
  };

  const handleSaveMrpHistory = (history: { value: number; date: string }[]) => {
    setValue("mrpHistory", JSON.stringify(history) as unknown as { value: number; date: string }[]);
  };

  const onSubmit: SubmitHandler<Inputs> = async (data) => {
    try {
      if (data.mrpDetail !== product?.mrpDetail) {
        const updatedHistory = handleUpdateMrp();
        data.mrpHistory = JSON.stringify(updatedHistory) as unknown as {
          value: number;
          date: string;
        }[];
      } else {
        data.mrpHistory = JSON.stringify(data.mrpHistory) as unknown as {
          value: number;
          date: string;
        }[];
      }

      if (product) {
        delete data.attachments;
        await updateProduct(data as any);
        toast.success(`Product (${product?.name}) Updated successfully`);
        queryClient.invalidateQueries({
          queryKey: ["products/" + product?.id],
        });
      } else {
        const res = await createProduct(data as any);
        queryClient.invalidateQueries({ queryKey: ["products/" + res.id] });
        toast.success(`Product (${data.name}) Created successfully`);
        navigate("/products/update/" + res.id);
      }
    } catch (error) {
      // Error is already handled by useMutateData hook
      console.log("Failed to save product:", error);
    }
  };

  const loading = isPending || isPendingUpdate;

  // Prevent form submission on Enter key
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && e.target instanceof HTMLInputElement) {
      e.preventDefault();
    }
  };

  const taxabilityTypes: SelectOption[] = [
    { value: "EXEMPT", label: "Exempt" },
    { value: "NIL_RATED", label: "Nil Rated" },
    { value: "NON_GST", label: "Non GST" },
    { value: "TAXABLE", label: "Taxable" },
  ];

  // const importDutyTypes: SelectOption[] = [
  //   { value: "IMPORT", label: "Import" },
  //   { value: "SWATCH_BHARAT_TAX", label: "Swattch bharat tax Percentage" },
  //   { value: "NOTES", label: "Notes" },
  // ];

  const supplyTypes: SelectOption[] = [
    { value: "GOODS", label: "Goods" },
    { value: "SERVICES", label: "Services" },
    { value: "CAPITAL_GOODS", label: "Capital Goods" },
  ];

  // Transform units/stockGroups/stockCategories to select options
  const unitOptions: SelectOption[] =
    units?.map((unit) => ({
      value: unit.id,
      label: unit.name,
    })) || [];

  const buildStockGroupOptions = (groups: any[]): any[] => {
    // Map by id for quick lookup
    const groupMap = Object.fromEntries(groups.map((g: any) => [g.id, g]));
    // Find all parents
    const parents = groups.filter((g: any) => g.parentGroupId === null);

    return parents.map((parent: any) => ({
      value: parent.id,
      label: parent.name,
      children: groups
        .filter((child: any) => child.parentGroupId === parent.id)
        .map((child: any) => ({
          value: child.id,
          label: child.name,
          isChild: true,
          children: groups
            .filter((grandchild: any) => grandchild.parentGroupId === child.id)
            .map((grandchild: any) => ({
              value: grandchild.id,
              label: grandchild.name,
              isGrandchild: true,
            })),
        })),
    }));
  };

  const searchableStockGroupOptions = buildStockGroupOptions(stockGroups || []);

  // Create options for the SearchableSelect
  // const searchableStockCategoryOptions =
  //   stockCategories?.map((category) => ({
  //     value: category.id,
  //     label: category.name,
  //   })) || [];

  const handleStockGroupCreated = (stockGroup: StockGroup) => {
    setValue("stockGroupId", stockGroup.id);
    setIsCreatingStockGroup(false);
  };

  // const handleStockCategoryCreated = (stockCategory: StockCategory) => {
  //   setValue("stockCategoryId", stockCategory.id);
  //   setIsCreatingStockCategory(false);
  // };

  // Set initial values for relationships when component mounts
  useEffect(() => {
    if (product) {
      // Check if we need to set any values from nested objects
      if (product.stockGroup && !product.stockGroupId) {
        setValue("stockGroupId", product.stockGroup.id);
      }
      if (product.stockCategory && !product.stockCategoryId) {
        setValue("stockCategoryId", product.stockCategory.id);
      }
      if (product.unit && !product.unitId) {
        setValue("unitId", product.unit.id);
      }
      if (product.alternateUnit && !product.alternateUnitId) {
        setValue("alternateUnitId", product.alternateUnit.id);
      }
      if (product.attachments && !product.attachments) {
        setValue("attachments", parseAttachments(product));
      }
    }
  }, [product, setValue]);

  // Parse attachments data
  const parseAttachments = (product: Product | undefined) => {
    if (!product || !product.attachments) return [];
    try {
      return JSON.parse(product.attachments);
    } catch (e) {
      console.error("Error parsing attachments:", e);
      return [];
    }
  };

  if (id && !product) {
    return (
      <div className="flex justify-center items-center h-full">
        <Loader />
      </div>
    );
  }

  return (
    <>
      <FormProvider {...methods}>
        <form onSubmit={handleSubmit(onSubmit)} onKeyDown={handleKeyDown}>
          <div className="w-full px-4 md:p-2 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* First Column */}
              <div className="space-y-6">
                {/* Product Details Card */}
                <div className="bg-gradient-to-br from-white to-gray-50 rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200">
                  <h3 className="text-lg font-semibold mb-4 text-gray-800 border-b border-gray-200 pb-3">Product Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                    <div className="md:col-span-2">
                      <FormInput
                        withoutBox
                        disabled={disabled || loading}
                        label="Product Name"
                        name="name"
                        type="text"
                        placeholder="Enter product name"
                        required
                        error={!!errors.name?.message}
                        hint={errors.name?.message}
                      />
                    </div>
                    <div>
                      <FormInput
                        withoutBox
                        disabled={forceDisabled || lightDisabled || loading}
                        label="Alias / Part Number"
                        name="alias"
                        type="text"
                        placeholder="Enter alias (optional)"
                        error={!!errors.alias?.message}
                        hint={errors.alias?.message}
                      />
                    </div>
                    <div>
                      <div className="flex justify-between mb-2">
                        <label className="block text-black dark:text-white">
                          Stock Group <span className="text-red-500">*</span>
                        </label>
                        {!forceDisabled && !lightDisabled && !isCreatingStockGroup && (
                          <button type="button" className="text-brand-500 text-sm flex items-center" onClick={() => setIsCreatingStockGroup(true)}>
                            <LuPlus className="mr-1" /> Create New
                          </button>
                        )}
                      </div>
                      {isCreatingStockGroup ? (
                        <CreateStockGroup showCreateButton={false} onSuccess={handleStockGroupCreated} onCancel={() => setIsCreatingStockGroup(false)} />
                      ) : (
                        <Controller
                          name="stockGroupId"
                          rules={{ required: "Stock group is required" }}
                          control={control}
                          render={({ field }) => (
                            <SearchableSelect
                              onlyValue={false}
                              required
                              value={field.value ?? undefined}
                              disabled={forceDisabled || lightDisabled || loading}
                              options={searchableStockGroupOptions}
                              onSelect={(value) => field.onChange(value)}
                              width="100%"
                              placeholder="Select a stock group"
                            />
                          )}
                        />
                      )}
                    </div>
                    <div>
                      <FormInput
                        withoutBox
                        disabled={forceDisabled || lightDisabled || loading}
                        label="Description"
                        name="description"
                        type="textarea"
                        placeholder="Enter description"
                        error={!!errors.description?.message}
                        hint={errors.description?.message}
                      />
                    </div>
                    <div>
                      <FormInput
                        withoutBox
                        disabled={forceDisabled || lightDisabled || loading}
                        label="Cat. Number"
                        name="catNo"
                        type="text"
                        placeholder="Enter category number"
                        error={!!errors.catNo?.message}
                        hint={errors.catNo?.message}
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-black dark:text-white">
                        {" "}
                        Unit <span className="text-red-500">*</span>
                      </label>
                      <FormSelect
                        required
                        className="bg-white"
                        name="unitId"
                        options={unitOptions}
                        placeholder="Select unit"
                        disabled={forceDisabled || lightDisabled || loading}
                        error={!!errors.unitId?.message}
                        hint={errors.unitId?.message}
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-black dark:text-white"> Alternate Unit</label>
                      <FormSelect
                        className="bg-white"
                        name="alternateUnitId"
                        options={unitOptions}
                        error={!!errors.alternateUnitId}
                        placeholder="Select alternate unit"
                        disabled={forceDisabled || lightDisabled || loading}
                      />
                    </div>
                  </div>
                </div>

                {/* Pricing & Tax Card */}
                <div className="bg-gradient-to-br from-white to-gray-50 rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200">
                  <h3 className="text-lg font-semibold mb-4 text-gray-800 border-b border-gray-200 pb-3">Pricing & Tax</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                    <div className="flex items-start">
                      <div className="flex-grow">
                        <FormInput
                          withoutBox
                          disabled={forceDisabled || lightDisabled || loading}
                          label="MRP Detail"
                          name="mrpDetail"
                          type="number"
                          step={0.01}
                          placeholder="Enter MRP details"
                          error={!!errors.mrpDetail?.message}
                          hint={errors.mrpDetail?.message}
                        />
                      </div>
                      <PermissionsWrapper feature="product" featurePermission="canUpdateHistory">
                        <MrpHistoryTooltip mrpHistory={jsonParser(getValues("mrpHistory")) || []} onEditClick={() => setIsMrpHistoryModalOpen(true)} />
                      </PermissionsWrapper>
                    </div>
                    {/* <div>
                      <div className="flex items-end gap-2">
                      
                        <div className="flex-grow">
                          <Input
                            withoutBox
                            label="Effective Date"
                            type="date"
                            value={new Date().toISOString().split("T")[0]}
                            className="w-full p-2 border rounded"
                            disabled={forceDisabled || lightDisabled || loading}
                          />
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={handleUpdateMrp}
                          disabled={forceDisabled || lightDisabled || loading}
                        >
                          Add to History
                        </Button>
                      </div>
                    </div> */}
                    <div>
                      <label className="mb-2 block text-black dark:text-white"> Taxability Type</label>
                      <FormSelect
                        className="bg-white"
                        name="taxabilityType"
                        required
                        options={taxabilityTypes}
                        error={!!errors.taxabilityType}
                        placeholder="Select taxability type"
                        disabled={forceDisabled || lightDisabled || loading}
                      />
                    </div>
                    <div>
                      <FormInput
                        withoutBox
                        required
                        disabled={forceDisabled || lightDisabled || loading}
                        label="HSN/SAC Details"
                        name="hsnSacDetails"
                        type="text"
                        placeholder="Enter HSN/SAC details"
                        error={!!errors.hsnSacDetails?.message}
                        hint={errors.hsnSacDetails?.message}
                      />
                    </div>
                    {taxabilityType === "TAXABLE" && (
                      <div>
                        <FormInput
                          withoutBox
                          disabled={disabled || loading}
                          label="GST Rate (%)"
                          name="gstRate"
                          type="number"
                          step={0.01}
                          required
                          placeholder="Enter GST rate"
                          error={!!errors.gstRate?.message}
                          hint={errors.gstRate?.message}
                        />
                      </div>
                    )}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Type of Supply</label>
                      <FormSelect
                        className="bg-white"
                        name="supplyType"
                        required
                        options={supplyTypes}
                        error={!!errors.supplyType}
                        placeholder="Select supply type"
                        disabled={forceDisabled || lightDisabled || loading}
                      />
                    </div>
                    <div className="md:col-span-2">
                      <Checkbox
                        label="Custom Duty"
                        name="isCustomDuty"
                        defaultChecked={!!product?.isCustomDuty}
                        register={register}
                        disabled={forceDisabled || lightDisabled || loading}
                      />
                    </div>
                    {watch("isCustomDuty") && (
                      <div className="md:col-span-2">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                          <FormInput
                            withoutBox
                            disabled={forceDisabled || lightDisabled || loading}
                            label="Custom Duty (%)"
                            name="customDutyPercentage"
                            type="number"
                            step={0.01}
                            placeholder="Enter custom duty"
                          />

                          <FormInput
                            withoutBox
                            disabled={forceDisabled || lightDisabled || loading}
                            label="Swatch Bharat Tax (%)"
                            name="swattchBharatTaxPercentage"
                            type="number"
                            step={0.01}
                            placeholder="Enter swatch bharat tax"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Second Column */}
              <div className="space-y-6">
                {/* Inventory Card */}
                <div className="bg-gradient-to-br from-white to-gray-50 rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200">
                  <h3 className="text-lg font-semibold mb-4 text-gray-800 border-b border-gray-200 pb-3">Inventory</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-4">
                    {/* <FormInput
                      withoutBox
                      disabled={forceDisabled || lightDisabled || loading}
                      label="Opening Balance"
                      name="openingBalance"
                      type="number"
                      step={0.01}
                      placeholder="Enter opening balance"
                      error={!!errors.openingBalance?.message}
                      hint={errors.openingBalance?.message}
                    /> */}
                    <FormInput
                      withoutBox
                      disabled={forceDisabled || lightDisabled || loading}
                      label="Min. Stock Level"
                      name="minStockLevel"
                      type="number"
                      step={1}
                      placeholder="Enter minimum stock level"
                      error={!!errors.minStockLevel?.message}
                      hint={errors.minStockLevel?.message}
                    />
                    <FormInput
                      withoutBox
                      disabled={forceDisabled || lightDisabled || loading}
                      label="Max. Stock Level"
                      name="maxStockLevel"
                      type="number"
                      step={1}
                      error={!!errors.maxStockLevel?.message}
                      hint={errors.maxStockLevel?.message}
                    />
                    <FormInput
                      withoutBox
                      disabled={forceDisabled || lightDisabled || loading}
                      label="Rack Location"
                      name="rackLocation"
                      type="text"
                      placeholder="Enter rack location"
                      error={!!errors.rackLocation?.message}
                      hint={errors.rackLocation?.message}
                    />
                    <FormInput
                      withoutBox
                      disabled={forceDisabled || lightDisabled || loading}
                      label="Box Packing Qty"
                      name="boxPackingQty"
                      type="number"
                      step={1}
                      placeholder="Enter box packing quantity"
                      error={!!errors.boxPackingQty?.message}
                      hint={errors.boxPackingQty?.message}
                    />
                    <FormInput
                      withoutBox
                      disabled={forceDisabled || lightDisabled || loading}
                      label="Unit Weight (KG)"
                      name="unitWeight"
                      type="number"
                      step={0.01}
                      placeholder="Enter unit weight"
                      error={!!errors.unitWeight?.message}
                      hint={errors.unitWeight?.message}
                    />
                    <FormInput
                      withoutBox
                      disabled={forceDisabled || lightDisabled || loading}
                      label="Unit Size (LXBXH) in Inch"
                      name="unitSize"
                      type="text"
                      placeholder="Enter unit size (e.g. 10x20x30)"
                      error={!!errors.unitSize?.message}
                      hint={errors.unitSize?.message}
                    />
                    <div>
                      <FormInput
                        withoutBox
                        disabled={forceDisabled || lightDisabled || loading}
                        label="Stock"
                        name="stock"
                        type="number"
                        step="1"
                        placeholder="Enter current stock"
                        error={!!errors.stock?.message}
                        hint={errors.stock?.message}
                      />
                    </div>
                  </div>
                </div>

                {/* Other Details Card */}
                <div className="bg-gradient-to-br from-white to-gray-50 rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200">
                  <h3 className="text-lg font-semibold mb-4 text-gray-800 border-b border-gray-200 pb-3">Other Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                    <div className="md:col-span-2">
                      <FormInput
                        withoutBox
                        disabled={forceDisabled || lightDisabled || loading}
                        label="Notes"
                        name="notes"
                        type="textarea"
                        placeholder="Enter notes"
                        error={!!errors.notes?.message}
                        hint={errors.notes?.message}
                        className="bg-white border-gray-200 focus:border-brand-500 focus:ring-brand-500"
                      />
                    </div>
                  </div>
                </div>
                {id && (
                  <ProductAttachments
                    productId={parseInt(id)}
                    attachments={parseAttachments(product)}
                    disabled={forceDisabled}
                    renderButton={(openModal) => {
                      return (
                        <div className="flex gap-2">
                          <Button
                            type="button"
                            variant="primary"
                            size="sm"
                            id="add-attachment-button"
                            onClick={() => openModal(true)}
                            className="bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 text-white shadow-sm"
                          >
                            Add Data Sheet
                          </Button>
                          <Button
                            type="button"
                            variant="primary"
                            size="sm"
                            id="add-attachment-button"
                            onClick={() => openModal(false)}
                            className="bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 text-white shadow-sm"
                          >
                            Add Attachment
                          </Button>
                        </div>
                      );
                    }}
                  />
                )}
              </div>
            </div>

            {/* Sticky Action Bar */}
            <div className="sticky bottom-0 left-0 w-full bg-gradient-to-br from-gray-50 to-gray-100 border-t border-gray-200/50 py-4 flex justify-end gap-4 z-50 mt-8 px-4 md:px-8">
              <Button type="button" onClick={closeForm} variant="outline" disabled={loading} size="sm" className="border-gray-200 hover:bg-white/50 text-gray-700">
                Cancel
              </Button>
              {!forceDisabled && (
                <Button
                  type="submit"
                  disabled={loading || isCreatingStockGroup}
                  size="sm"
                  startIcon={loading ? <Loader /> : null}
                  className="bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 text-white"
                >
                  {product ? "Update" : "Create"}
                </Button>
              )}
            </div>
          </div>
        </form>
      </FormProvider>
      {/* MRP History Modal */}
      <MrpHistoryModal
        isOpen={isMrpHistoryModalOpen}
        onClose={() => setIsMrpHistoryModalOpen(false)}
        mrpHistory={jsonParser(getValues("mrpHistory")) || []}
        onSave={handleSaveMrpHistory}
      />
    </>
  );
};
