import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { FormProvider, SubmitHandler, useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { toast } from "react-toastify";

import { FormInput } from "../../components/form/input/InputField";
import { FormSelect, Option } from "../../components/form/Select";
import Alert from "../../components/ui/alert/Alert";
import Button from "../../components/ui/button/Button";
import { Modal } from "../../components/ui/modal";
import { Loader } from "../../components/ui/spinner/SpinnerThree";
import { useModal } from "../../hooks/useModal";
import { useMutateData } from "../../hooks/useMutateData";

export type GroupType = "LEDGER_TYPE" | "STATE" | "COUNTRY" | "UNIT" | "BUSINESS_TYPE" | "INDUSTRY_TYPE";

export type Group = {
  id: number;
  name: string;
  alias?: string;
  type: GroupType;
  createdAt: Date;
  updatedAt: Date;
};

export const CreateGroup = ({ group = null, disabled = false, children = null }: { group?: any; disabled?: boolean; children?: React.ReactNode }) => {
  const { isOpen, openModal, closeModal } = useModal();

  type Inputs = {
    name: string;
    alias?: string;
    type: GroupType;
  };
  const methods = useForm<Inputs>({
    defaultValues: group || {},
  });

  const {
    handleSubmit,
    formState: { errors },
    reset,
  } = methods;

  // Reset form when group changes
  useEffect(() => {
    if (group) {
      reset(group);
    }
  }, [group, reset]);

  const queryClient = useQueryClient();

  const { mutateAsync: createGroup, isPending } = useMutateData<
    { group: Group },
    {
      name: string;
      alias?: string;
      type: GroupType;
    }
  >("groups");

  const { mutateAsync: updateGroup, isPending: isPendingUpdate } = useMutateData<
    { group: Group },
    {
      name?: string;
      alias?: string;
      type?: GroupType;
    }
  >("groups" + "/" + group?.id, {}, "PUT");

  const closeForm = () => {
    reset();
    closeModal();
  };

  const navigate = useNavigate();

  const onSubmit: SubmitHandler<Inputs> = async (data) => {
    try {
      if (group) {
        await updateGroup(data);
        toast.success(`Group (${group?.name}) Updated successfully`);
      } else {
        await createGroup(data);
        toast.success(`Group (${data.name}) Created successfully`);
        navigate("/groups");
      }
      queryClient.invalidateQueries({ queryKey: ["groups"] });
      closeForm();
    } catch (error) {
      console.log("Failed to save group:", error);
    }
  };

  const loading = isPending || isPendingUpdate;

  const groupTypes: Option[] = [
    { value: "LEDGER_TYPE", label: "Ledger Type" },
    { value: "STATE", label: "State" },
    { value: "COUNTRY", label: "Country" },
    { value: "UNIT", label: "Unit" },
    { value: "BUSINESS_TYPE", label: "Business Type" },
    { value: "INDUSTRY_TYPE", label: "Industry Type" },
  ];

  return (
    <>
      {children ? (
        <div onClick={openModal}>{children}</div>
      ) : (
        <div className="my-2 flex w-full flex-col items-end">
          <div onClick={openModal}>{disabled ? "View Group" : group ? "Update Group" : "Add Group"}</div>
        </div>
      )}

      <Modal isOpen={isOpen} onClose={closeForm} className="max-w-[584px] p-5 lg:p-10">
        <div>
          <div className="flex flex-col gap-9">
            <div className="">
              <div className={disabled ? "mb-3" : "mb-6"}>
                <h2 className="text-3xl text-black dark:text-white">{disabled ? "View" : group ? "Update" : "Add"} Group</h2>
              </div>
              {disabled && <Alert variant="warning" message="This form is read-only!" className="mb-3" />}

              <FormProvider {...methods}>
                <form onSubmit={handleSubmit(onSubmit)}>
                  <div className="">
                    <div className="mb-6">
                      <label className="mb-2 block text-black dark:text-white">
                        Group Type <span style={{ color: "red" }}>*</span>
                      </label>

                      <FormSelect className="bg-white" name="type" options={groupTypes} placeholder="Select group type" disabled={disabled || loading} />
                    </div>
                    <div className="mb-6">
                      <FormInput
                        disabled={disabled || loading}
                        label="Name"
                        name="name"
                        type="text"
                        placeholder="Enter group name"
                        error={!!errors.name?.message}
                        hint={errors.name?.message}
                      />
                    </div>
                    <div className="mb-6">
                      <FormInput
                        disabled={disabled || loading}
                        label="Alias"
                        name="alias"
                        type="text"
                        placeholder="Enter alias (optional)"
                        error={!!errors.alias?.message}
                        hint={errors.alias?.message}
                      />
                    </div>

                    <div className="mt-6 flex items-center justify-end gap-4">
                      <Button type="button" onClick={closeForm} variant="outline" disabled={loading} size="sm">
                        Cancel
                      </Button>
                      {!disabled && (
                        <Button type="submit" disabled={loading} size="sm" startIcon={loading ? <Loader /> : null}>
                          {group ? "Update" : "Create"}
                        </Button>
                      )}
                    </div>
                  </div>
                </form>
              </FormProvider>
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
};
