import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { LuPlus } from "react-icons/lu";
import { toast } from "react-toastify";

import { useFetchData } from "../../hooks/useFetchData";
import { useMutateData } from "../../hooks/useMutateData";
import { StockGroup } from "../../pages/StockGroups/StockGroups";
import Button from "../ui/button/Button";
import { Loader } from "../ui/spinner/SpinnerThree";
import Input from "./input/InputField";
import Select from "./Select";

interface CreateStockGroupProps {
  onSuccess?: (stockGroup: StockGroup) => void;
  onCancel?: () => void;
  showCreateButton?: boolean;
}

const CreateStockGroup = ({ onSuccess, onCancel, showCreateButton = true }: CreateStockGroupProps) => {
  const [isCreating, setIsCreating] = useState(false);
  const [newStockGroupName, setNewStockGroupName] = useState("");
  const [selectedParentGroupId, setSelectedParentGroupId] = useState<number | null>(null);

  const queryClient = useQueryClient();
  const { data: stockGroups } = useFetchData<StockGroup[]>("stock-groups");

  const { mutateAsync: createStockGroup, isPending } = useMutateData<
    StockGroup,
    {
      name: string;
      alias?: string;
      parentGroupId?: number;
    }
  >("stock-groups");

  const handleCreateStockGroup = async () => {
    if (!newStockGroupName.trim()) {
      toast.error("Stock group name cannot be empty");
      return;
    }

    try {
      const result = await createStockGroup({
        name: newStockGroupName,
        alias: newStockGroupName,
        parentGroupId: selectedParentGroupId || undefined,
      });

      queryClient.invalidateQueries({ queryKey: ["stock-groups"] });
      toast.success(`Stock Group (${newStockGroupName}) created successfully`);
      setNewStockGroupName("");
      setSelectedParentGroupId(null);

      if (onSuccess) {
        onSuccess(result);
      }

      if (showCreateButton) {
        setIsCreating(false);
      }
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || "Failed to create stock group";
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

  const parentGroupOptions = stockGroups
    ? stockGroups
        .filter((group) => !group.parentGroupId)
        .map((group) => ({
          value: group.id.toString(),
          label: group.name,
        }))
    : [];

  return (
    <div className="space-y-2">
      <Input
        withoutBox
        disabled={isPending}
        value={newStockGroupName}
        onChange={(e) => setNewStockGroupName(e.target.value)}
        type="text"
        placeholder="Enter new stock group name"
      />
      <Select
        disabled={isPending}
        options={parentGroupOptions}
        placeholder="Select a parent group (optional)"
        defaultValue={selectedParentGroupId?.toString() || ""}
        onChange={(value) => setSelectedParentGroupId(value ? Number(value) : null)}
      />
      <div className="flex gap-2">
        <Button type="button" size="sm" disabled={isPending} onClick={handleCreateStockGroup} startIcon={isPending ? <Loader /> : null}>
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

export default CreateStockGroup;
