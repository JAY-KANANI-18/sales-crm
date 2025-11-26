import { useState } from "react";
import { toast } from "react-toastify";
import { useQueryClient } from "@tanstack/react-query";
import { LuPlus } from "react-icons/lu";

import Input from "./input/InputField";
import Button from "../ui/button/Button";
import { Loader } from "../ui/spinner/SpinnerThree";
import { useMutateData } from "../../hooks/useMutateData";
import { Group } from "../../pages/Groups/CreateGroup";

interface CreateUnitProps {
  onSuccess?: (unit: Group) => void;
  onCancel?: () => void;
  showCreateButton?: boolean;
}

const CreateUnit = ({ onSuccess, onCancel, showCreateButton = true }: CreateUnitProps) => {
  const [isCreating, setIsCreating] = useState(false);
  const [newUnitName, setNewUnitName] = useState("");

  const queryClient = useQueryClient();

  const { mutateAsync: createGroup, isPending } = useMutateData<
    Group,
    {
      name: string;
      type: string;
      alias?: string;
    }
  >("groups");

  const handleCreateUnit = async () => {
    if (!newUnitName.trim()) {
      toast.error("Unit name cannot be empty");
      return;
    }

    try {
      const result = await createGroup({
        name: newUnitName,
        type: "UNIT",
        alias: newUnitName,
      });

      queryClient.invalidateQueries({ queryKey: ["groups"] });
      toast.success(`Unit (${newUnitName}) created successfully`);
      setNewUnitName("");

      if (onSuccess) {
        onSuccess(result);
      }

      if (showCreateButton) {
        setIsCreating(false);
      }
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || "Failed to create unit";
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

  return (
    <div className="space-y-2">
      <Input disabled={isPending} value={newUnitName} onChange={(e) => setNewUnitName(e.target.value)} type="text" placeholder="Enter new unit name" />
      <div className="flex gap-2">
        <Button type="button" size="sm" disabled={isPending} onClick={handleCreateUnit} startIcon={isPending ? <Loader /> : null}>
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

export default CreateUnit;
