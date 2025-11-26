import { useQueryClient } from "@tanstack/react-query";
import { Controller, SubmitHandler, useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { toast } from "react-toastify";
import { useEffect } from "react";

import Input, { SearchableSelect } from "../../components/form/input/InputField";
import Alert from "../../components/ui/alert/Alert";
import Button from "../../components/ui/button/Button";
import { Modal } from "../../components/ui/modal";
import { Loader } from "../../components/ui/spinner/SpinnerThree";
import { useFetchData } from "../../hooks/useFetchData";
import { useModal } from "../../hooks/useModal";
import { useMutateData } from "../../hooks/useMutateData";
import StockCategoriesTable from "./StockCategoriesTable";

export type StockCategory = {
  id: number;
  name: string;
  alias?: string;
  parentCategoryId?: number;
  parentCategory?: {
    id: number;
    name: string;
  };
  createdAt: Date;
  updatedAt: Date;
};

const StockCategories = () => {
  return (
    <div className="relative flex flex-col">
      <StockCategoriesTable />
    </div>
  );
};

export default StockCategories;

export const CreateStockCategory = ({
  stockCategory = null,
  disabled,
  children,
}: {
  stockCategory?: Partial<StockCategory> | null;
  disabled?: boolean;
  children?: React.ReactNode;
}) => {
  const { isOpen, openModal, closeModal } = useModal();

  const { data: stockCategories } = useFetchData<StockCategory[]>("/stock-categories");

  type Inputs = {
    name: string;
    alias?: string;
    parentCategoryId?: number;
  };

  const {
    handleSubmit,
    formState: { errors },
    reset,
    control,
  } = useForm<Inputs>({
    defaultValues: stockCategory || {},
  });

  // Reset form when stockCategory changes
  useEffect(() => {
    if (stockCategory) {
      reset(stockCategory);
    }
  }, [stockCategory, reset]);

  const queryClient = useQueryClient();

  const { mutateAsync: createStockCategory, isPending } = useMutateData<
    { stockCategory: StockCategory },
    {
      name: string;
      alias?: string;
      parentCategoryId?: number;
    }
  >("stock-categories");

  const { mutateAsync: updateStockCategory, isPending: isPendingUpdate } = useMutateData<
    { stockCategory: StockCategory },
    {
      name?: string;
      alias?: string;
      parentCategoryId?: number;
    }
  >("stock-categories" + "/" + stockCategory?.id, {}, "PUT");

  const closeForm = () => {
    reset();
    closeModal();
  };

  const navigate = useNavigate();

  const onSubmit: SubmitHandler<Inputs> = async (data) => {
    try {
      // Convert IDs to numbers if they exist
      const formData = {
        ...data,
        parentCategoryId: data.parentCategoryId ? Number(data.parentCategoryId) : undefined,
      };

      if (stockCategory) {
        await updateStockCategory(formData);
        toast.success(`Stock Category (${stockCategory?.name}) Updated successfully`);
      } else {
        await createStockCategory(formData);
        toast.success(`Stock Category (${data.name}) Created successfully`);
        navigate("/stock-categories");
      }
      queryClient.invalidateQueries({ queryKey: ["stock-categories"] });
      closeForm();
    } catch (error) {
      console.log("Failed to save stock category:", error);
    }
  };

  const loading = isPending || isPendingUpdate;

  // Transform stock categories to select options
  const categoryOptions =
    stockCategories?.map((category) => ({
      value: category.id,
      label: category.name,
    })) || [];

  return (
    <>
      {children ? (
        <div onClick={openModal}>{children}</div>
      ) : (
        <div className="my-2 flex w-full flex-col items-end">
          <div onClick={openModal}>{disabled ? "View Stock Category" : stockCategory ? "Update Stock Category" : "Add Stock Category"}</div>
        </div>
      )}

      <Modal isOpen={isOpen} onClose={closeForm} className="max-w-[584px] p-5 lg:p-10">
        <div>
          <div className="flex flex-col gap-9">
            <div className="">
              <div className={disabled ? "mb-3" : "mb-6"}>
                <h2 className="text-3xl text-black dark:text-white">{disabled ? "View" : stockCategory ? "Update" : "Add"} Stock Category</h2>
              </div>
              {disabled && <Alert variant="warning" message="This form is read-only!" className="mb-3" />}

              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="">
                  <div className="mb-6">
                    <Input
                      disabled={disabled || loading}
                      label="Name"
                      name="name"
                      type="text"
                      placeholder="Enter stock category name"
                      required
                      error={!!errors.name?.message}
                      hint={errors.name?.message}
                    />
                  </div>
                  <div className="mb-6">
                    <Input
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
                    <label className="mb-2 block text-black dark:text-white">Parent Category</label>
                    <Controller
                      name="parentCategoryId"
                      control={control}
                      render={({ field }) => (
                        <SearchableSelect
                          onlyValue={false}
                          value={field.value}
                          disabled={disabled || loading}
                          options={categoryOptions}
                          onSelect={(value) => field.onChange(value)}
                          width="100%"
                          placeholder="Select a parent category (optional)"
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
                        {stockCategory ? "Update" : "Create"}
                      </Button>
                    )}
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
};
