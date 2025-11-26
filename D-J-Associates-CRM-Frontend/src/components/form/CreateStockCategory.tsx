import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { LuPlus } from "react-icons/lu";
import { toast } from "react-toastify";

import { useFetchData } from "../../hooks/useFetchData";
import { useMutateData } from "../../hooks/useMutateData";
import { StockCategory } from "../../pages/StockCategories/StockCategories";
import Button from "../ui/button/Button";
import { Loader } from "../ui/spinner/SpinnerThree";
import Input from "./input/InputField";
import Select from "./Select";

interface CreateStockCategoryProps {
  onSuccess?: (stockCategory: StockCategory) => void;
  onCancel?: () => void;
  showCreateButton?: boolean;
}

const CreateStockCategory = ({ onSuccess, onCancel, showCreateButton = true }: CreateStockCategoryProps) => {
  const [isCreating, setIsCreating] = useState(false);
  const [newStockCategoryName, setNewStockCategoryName] = useState("");
  const [selectedParentCategoryId, setSelectedParentCategoryId] = useState<number | null>(null);

  const queryClient = useQueryClient();
  const { data: stockCategories } = useFetchData<StockCategory[]>("stock-categories");

  const { mutateAsync: createStockCategory, isPending } = useMutateData<
    StockCategory,
    {
      name: string;
      alias?: string;
      parentCategoryId?: number;
    }
  >("stock-categories");

  const handleCreateStockCategory = async () => {
    if (!newStockCategoryName.trim()) {
      toast.error("Stock category name cannot be empty");
      return;
    }

    try {
      const result = await createStockCategory({
        name: newStockCategoryName,
        alias: newStockCategoryName,
        parentCategoryId: selectedParentCategoryId || undefined,
      });

      queryClient.invalidateQueries({ queryKey: ["stock-categories"] });
      toast.success(`Stock Category (${newStockCategoryName}) created successfully`);
      setNewStockCategoryName("");
      setSelectedParentCategoryId(null);

      if (onSuccess) {
        onSuccess(result);
      }

      if (showCreateButton) {
        setIsCreating(false);
      }
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || "Failed to create stock category";
      console.log(errorMessage);
    }
  };

  if (showCreateButton && !isCreating) {
    return (
      <button type="button" className="text-brand-500 text-sm flex items-center" onClick={() => setIsCreating(true)}>
        <LuPlus className="mr-1" /> Create New
      </button>
    );
  }

  const parentCategoryOptions = stockCategories
    ? stockCategories
        .filter((category) => !category.parentCategoryId)
        .map((category) => ({
          value: category.id.toString(),
          label: category.name,
        }))
    : [];

  return (
    <div className="space-y-2">
      <Input
        withoutBox
        disabled={isPending}
        value={newStockCategoryName}
        onChange={(e) => setNewStockCategoryName(e.target.value)}
        type="text"
        placeholder="Enter new stock category name"
      />
      <Select
        disabled={isPending}
        options={parentCategoryOptions}
        placeholder="Select a parent category (optional)"
        defaultValue={selectedParentCategoryId?.toString() || ""}
        onChange={(value) => setSelectedParentCategoryId(value ? Number(value) : null)}
      />
      <div className="flex gap-2">
        <Button type="button" size="sm" disabled={isPending} onClick={handleCreateStockCategory} startIcon={isPending ? <Loader /> : null}>
          Create
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => {
            if (onCancel) {
              onCancel();
            } else {
              setIsCreating(false);
            }
          }}
          disabled={isPending}
        >
          Cancel
        </Button>
      </div>
    </div>
  );
};

export default CreateStockCategory;
