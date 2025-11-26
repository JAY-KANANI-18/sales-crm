import { useQueryClient } from "@tanstack/react-query";
import { Controller, FormProvider, SubmitHandler, useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { toast } from "react-toastify";
import { useEffect } from "react";

import { FormInput, SearchableSelect } from "../../components/form/input/InputField";
import Alert from "../../components/ui/alert/Alert";
import Button from "../../components/ui/button/Button";
import { Modal } from "../../components/ui/modal";
import { Loader } from "../../components/ui/spinner/SpinnerThree";
import { useFetchData } from "../../hooks/useFetchData";
import { useModal } from "../../hooks/useModal";
import { useMutateData } from "../../hooks/useMutateData";
import StockGroupsTable from "./StockGroupsTable";

const StockGroups = () => {
  return (
    <div className="relative flex flex-col">
      <StockGroupsTable />
    </div>
  );
};

export default StockGroups;

export type StockGroup = {
  id: number;
  name: string;
  alias?: string;
  parentGroupId?: number;
  parentGroup?: {
    id: number;
    name: string;
  };
  childGroups?: StockGroup[];
  createdAt: Date;
  updatedAt: Date;
};

export const CreateStockGroup = ({ stockGroup = null, disabled = false, children = null }: { stockGroup?: any; disabled?: boolean; children?: React.ReactNode }) => {
  const { isOpen, openModal, closeModal } = useModal();

  const { data: stockGroups } = useFetchData<StockGroup[]>("/stock-groups");

  type Inputs = {
    name: string;
    alias?: string;
    parentGroupId?: number;
  };

  const methods = useForm<Inputs>({
    defaultValues: stockGroup || {},
  });

  const {
    handleSubmit,
    formState: { errors },
    reset,
    control,
  } = methods;

  // Reset form when stockGroup changes
  useEffect(() => {
    if (stockGroup) {
      reset(stockGroup);
    }
  }, [stockGroup, reset]);

  const queryClient = useQueryClient();

  const { mutateAsync: createStockGroup, isPending } = useMutateData<
    { stockGroup: StockGroup },
    {
      name: string;
      alias?: string;
      parentGroupId?: number;
    }
  >("stock-groups");

  const { mutateAsync: updateStockGroup, isPending: isPendingUpdate } = useMutateData<
    { stockGroup: StockGroup },
    {
      name?: string;
      alias?: string;
      parentGroupId?: number;
    }
  >("stock-groups" + "/" + stockGroup?.id, {}, "PUT");

  const closeForm = () => {
    reset();
    closeModal();
  };

  const navigate = useNavigate();

  const onSubmit: SubmitHandler<Inputs> = async (data) => {
    try {
      const formData = {
        ...data,
        parentGroupId: data.parentGroupId ? Number(data.parentGroupId) : undefined,
      };

      if (stockGroup) {
        await updateStockGroup(formData);
        toast.success(`Stock Group (${stockGroup?.name}) Updated successfully`);
      } else {
        await createStockGroup(formData);
        toast.success(`Stock Group (${data.name}) Created successfully`);
        navigate("/stock-groups");
      }
      queryClient.invalidateQueries({ queryKey: ["stock-groups"] });
      closeForm();
    } catch (error) {
      console.log("Failed to save stock group:", error);
    }
  };

  const loading = isPending || isPendingUpdate;

  // Transform stock groups to select options
  const groupOptions =
    stockGroups?.map((group) => ({
      value: group.id,
      label: group.name,
    })) || [];

  return (
    <>
      {children ? (
        <div onClick={openModal}>{children}</div>
      ) : (
        <div className="my-2 flex w-full flex-col items-end">
          <div onClick={openModal}>{disabled ? "View Stock Group" : stockGroup ? "Update Stock Group" : "Add Stock Group"}</div>
        </div>
      )}

      <Modal isOpen={isOpen} onClose={closeForm} className="max-w-[584px] p-5 lg:p-10">
        <div>
          <div className="flex flex-col gap-9">
            <div className="">
              <div className={disabled ? "mb-3" : "mb-6"}>
                <h2 className="text-3xl text-black dark:text-white">{disabled ? "View" : stockGroup ? "Update" : "Add"} Stock Group</h2>
              </div>
              {disabled && <Alert variant="warning" message="This form is read-only!" className="mb-3" />}

              <FormProvider {...methods}>
                <form onSubmit={handleSubmit(onSubmit)}>
                  <div className="">
                    <div className="mb-6">
                      <FormInput
                        disabled={disabled || loading}
                        label="Name"
                        name="name"
                        type="text"
                        placeholder="Enter stock group name"
                        required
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
                    <div className="mb-6">
                      <label className="mb-2 block text-black dark:text-white">Parent Group</label>
                      <Controller
                        name="parentGroupId"
                        control={control}
                        render={({ field }) => (
                          <SearchableSelect
                            onlyValue={false}
                            value={field.value}
                            disabled={disabled || loading}
                            options={groupOptions}
                            onSelect={(value) => field.onChange(value)}
                            width="100%"
                            placeholder="Select a parent group (optional)"
                          />
                        )}
                      />
                    </div>

                    <div className="mt-6 flex items-center justify-end gap-4">
                      <Button type="button" onClick={closeForm} variant="outline" disabled={loading} size="sm">
                        Cancel
                      </Button>
                      {!disabled && (
                        <Button type="submit" disabled={loading} size="sm" startIcon={loading ? <Loader /> : null}>
                          {stockGroup ? "Update" : "Create"}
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
