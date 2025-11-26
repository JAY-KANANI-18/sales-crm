import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { FormProvider, SubmitHandler, useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { toast } from "react-toastify";

import { FormInput } from "../../components/form/input/InputField";
import Alert from "../../components/ui/alert/Alert";
import Button from "../../components/ui/button/Button";
import { Modal } from "../../components/ui/modal";
import { useModal } from "../../hooks/useModal";
import { useMutateData } from "../../hooks/useMutateData";
import { PermissionMatrix } from "./PermissionMatrix";

type PermissionType = {
  create: boolean;
  read: boolean;
  update: boolean;
  delete: boolean;
  features?: Record<string, boolean>;
};

type PermissionsType = Record<string, PermissionType>;

export type Role = {
  id: number;
  name: string;
  permissions: PermissionsType;
};

const defaultPermissions: PermissionsType = {
  role: {
    create: false,
    read: true,
    update: false,
    delete: false,
  },
  user: {
    create: false,
    read: true,
    update: false,
    delete: false,
  },
  company: {
    create: false,
    read: true,
    update: false,
    delete: false,
  },
  task: {
    create: false,
    read: true,
    update: false,
    delete: false,
  },
  group: {
    create: false,
    read: true,
    update: false,
    delete: false,
  },
  ledger: {
    create: false,
    read: true,
    update: false,
    delete: false,
  },
  product: {
    create: false,
    read: true,
    update: false,
    delete: false,
    features: {
      canUpdateHistory: false,
      canApproveQuotation: true,
    },
  },
  stockGroup: {
    create: false,
    read: true,
    update: false,
    delete: false,
  },
  quotation: {
    create: false,
    read: true,
    update: false,
    delete: false,
  },
};

// Merge default permissions with role permissions, ensuring all default permissions exist
const mergePermissions = (rolePermissions: PermissionsType): PermissionsType => {
  const merged = { ...defaultPermissions };
  Object.keys(merged).forEach((resource) => {
    if (rolePermissions[resource]) {
      merged[resource] = {
        ...merged[resource],
        ...rolePermissions[resource],
      };
      // Handle features separately to ensure they're properly merged
      if (merged[resource].features && rolePermissions[resource].features) {
        merged[resource].features = {
          ...merged[resource].features,
          ...rolePermissions[resource].features,
        };
      }
    }
  });
  return merged;
};

export const CreateRole = ({ role = null, disabled, children }: { role?: Partial<Role> | null; disabled?: boolean; children?: React.ReactNode }) => {
  const { isOpen, openModal, closeModal } = useModal();

  const [permissions, setPermissions] = useState<PermissionsType>(() => mergePermissions(role?.permissions || defaultPermissions));

  console.log({ permissions });
  type Inputs = {
    name: string;
  };

  const methods = useForm<Inputs>({
    defaultValues: role || {},
  });

  const { handleSubmit, reset } = methods;

  const queryClient = useQueryClient();
  const { mutateAsync: createRole, isPending } = useMutateData<
    { role: Role },
    {
      name?: string;
      permissions?: Record<string, Record<string, boolean | Record<string, boolean>>>;
    }
  >("roles");

  const { mutateAsync: updateRole, isPending: isPendingUpdate } = useMutateData<
    { role: Role },
    {
      name?: string;
      permissions?: Record<string, Record<string, boolean | Record<string, boolean>>>;
    }
  >("roles" + "/" + role?.id, {}, "PUT");

  useEffect(() => {
    if (role) {
      reset(role);
    }
  }, [role]);

  const closeForm = () => {
    reset();
    closeModal();
  };

  const navigate = useNavigate();

  const onSubmit: SubmitHandler<Inputs> = async (data) => {
    if (role) {
      await updateRole({ name: data.name, permissions: permissions });
      toast.success(`Role (${role?.name}) Updated successfully`);
    } else {
      try {
        await createRole({
          name: data.name,
          permissions: permissions,
        });
        toast.success(`Role (${data.name}) Created successfully`);
        navigate("/roles");
      } catch (error) {
        console.log("Failed to create role:", error);
      }
    }
    queryClient.invalidateQueries({ queryKey: ["roles"] });
    closeForm();
  };

  const loading = isPending || isPendingUpdate;

  return (
    <>
      {children ? <div onClick={() => openModal()}>{children}</div> : <Button>{role ? "Update Role" : "Add Role"}</Button>}

      <Modal isOpen={isOpen} onClose={closeForm} className="max-w-[60vw] p-5  lg:p-10">
        <FormProvider {...methods}>
          <form className="" onSubmit={handleSubmit(onSubmit)}>
            <div className={disabled ? "mb-3" : "mb-6"}>
              <h2 className="text-3xl text-black dark:text-white">{disabled ? "View" : role ? "Update" : "Add"} Role</h2>
            </div>
            {disabled && <Alert variant="warning" message="This form is read-only!" className="mb-3" />}

            <div className="grid grid-cols-1 sm:grid-cols-2">
              <div className="col-span-2">
                <FormInput disabled={disabled || loading} label="Role" type="text" placeholder="Enter role name" name="name" required />
              </div>
              <div className="col-span-2">
                <label className="my-2 block text-black dark:text-white">Permissions</label>
                <PermissionMatrix value={permissions} onChange={(value: PermissionsType) => setPermissions(value)} disabled={disabled || loading} />
              </div>
            </div>

            <div className="flex items-center justify-end w-full gap-3 mt-6">
              <Button size="sm" variant="outline" onClick={closeForm} disabled={loading}>
                Close
              </Button>
              {!disabled ? (
                <Button size="sm" type="submit" disabled={loading}>
                  {role ? "Update" : "Create"}
                </Button>
              ) : (
                <></>
              )}
            </div>
          </form>
        </FormProvider>
      </Modal>
    </>
  );
};
