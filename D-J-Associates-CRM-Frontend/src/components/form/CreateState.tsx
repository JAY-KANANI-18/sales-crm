import { useState } from "react";
import { toast } from "react-toastify";
import { useQueryClient } from "@tanstack/react-query";
import { LuPlus } from "react-icons/lu";

import Input from "./input/InputField";
import Button from "../ui/button/Button";
import { Loader } from "../ui/spinner/SpinnerThree";
import { useMutateData } from "../../hooks/useMutateData";
import { Group } from "../../pages/Groups/CreateGroup";

interface CreateStateProps {
  onSuccess?: (state: Group) => void;
  onCancel?: () => void;
  showCreateButton?: boolean;
}

const CreateState = ({ onSuccess, onCancel, showCreateButton = true }: CreateStateProps) => {
  const [isCreating, setIsCreating] = useState(false);
  const [newStateName, setNewStateName] = useState("");

  const queryClient = useQueryClient();

  const { mutateAsync: createGroup, isPending } = useMutateData<
    Group,
    {
      name: string;
      type: string;
      alias?: string;
    }
  >("groups");

  const handleCreateState = async () => {
    if (!newStateName.trim()) {
      toast.error("State name cannot be empty");
      return;
    }

    try {
      const result = await createGroup({
        name: newStateName,
        type: "STATE",
        alias: newStateName,
      });

      queryClient.invalidateQueries({ queryKey: ["groups"] });
      toast.success(`State (${newStateName}) created successfully`);
      setNewStateName("");

      if (onSuccess) {
        onSuccess(result);
      }

      if (showCreateButton) {
        setIsCreating(false);
      }
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || "Failed to create state";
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
      <Input disabled={isPending} value={newStateName} onChange={(e) => setNewStateName(e.target.value)} type="text" placeholder="Enter new state name" />
      <div className="flex gap-2">
        <Button type="button" size="sm" disabled={isPending} onClick={handleCreateState} startIcon={isPending ? <Loader /> : null}>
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

export default CreateState;
