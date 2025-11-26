import { useQueryClient } from "@tanstack/react-query";
import React from "react";
import { toast } from "react-toastify";

import { DeleteConfirmation } from "../../components/UiExample/ModalExample/DefaultModal";
import { useMutateData } from "../../hooks/useMutateData";
import { Lager } from "./Ledgers";

function DeleteLedger({ children, ledger }: { children: React.ReactNode; ledger: Lager }) {
  const { mutateAsync } = useMutateData<any, unknown>("ledgers" + "/" + ledger?.id, {}, "DELETE");

  const queryClient = useQueryClient();

  const onDelete = async () => {
    try {
      await mutateAsync({});
      queryClient.invalidateQueries({ queryKey: ["ledgers"] });
      toast.success(`Ledger (${ledger?.name}) Deleted successfully`);
    } catch (error) {
      console.log("Failed to delete ledger:", error);
    }
  };

  return (
    <div>
      <DeleteConfirmation onConfirm={onDelete}>{children}</DeleteConfirmation>
    </div>
  );
}

export default DeleteLedger;
