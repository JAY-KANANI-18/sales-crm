import { useQueryClient } from "@tanstack/react-query";
import { FormProvider, SubmitHandler, useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { toast } from "react-toastify";

import { FormInput } from "../../components/form/input/InputField";
import { FormSelect, Option } from "../../components/form/Select";
import Alert from "../../components/ui/alert/Alert";
import Button from "../../components/ui/button/Button";
import { Modal } from "../../components/ui/modal";
import { Loader } from "../../components/ui/spinner/SpinnerThree";
import { User } from "../../context/AuthContext";
import { useFetchData } from "../../hooks/useFetchData";
import { useModal } from "../../hooks/useModal";
import { useMutateData } from "../../hooks/useMutateData";
import UsersTable from "./UsersTable";

type Role = {
  id: number;
  name: string;
};

const Users = () => {
  return (
    <div className="relative flex flex-col ">
      <UsersTable />
    </div>
  );
};

export default Users;

export const CreateUser = ({ user = null, disabled, children }: { user?: Partial<User> | null; disabled?: boolean; children?: React.ReactNode }) => {
  const { isOpen, openModal, closeModal } = useModal();

  const { data } = useFetchData<Role[]>("/roles");

  type Inputs = {
    firstName: string;
    lastName: string;
    username: string;
    password: string;
    roleId: number;
    email?: string;
    whatsappNumber: string;
  };

  const methods = useForm<Inputs>({
    defaultValues: user || {},
  });

  const {
    handleSubmit,
    formState: { errors, dirtyFields },
    reset,
  } = methods;

  const queryClient = useQueryClient();

  const { mutateAsync: createUser, isPending } = useMutateData<
    { user: User },
    {
      username?: string;
      password?: string;
      roleId?: number;
      email?: string;
      firstName?: string;
      lastName?: string;
      whatsappNumber?: string;
    }
  >("users");
  const { mutateAsync: updateUser, isPending: isPendingUpdate } = useMutateData<
    { user: User },
    {
      username?: string;
      password?: string;
      roleId?: number;
      email?: string;
      firstName?: string;
      lastName?: string;
      whatsappNumber?: string;
    }
  >("users" + "/" + user?.id, {}, "PUT");

  const closeForm = () => {
    reset();
    closeModal();
  };

  const navigate = useNavigate();

  const onSubmit: SubmitHandler<Inputs> = async (data) => {
    try {
      if (user) {
        const payload: Record<string, string | number> = {};
        Object.keys(dirtyFields).forEach((key) => {
          const value = data[key as keyof Inputs];
          if (value !== undefined) payload[key] = value;
        });
        await updateUser({
          ...payload,
          roleId: Number(data.roleId),
        });
        toast.success(`User (${user?.username}) Updated successfully`);
      } else {
        await createUser(data);
        toast.success(`User (${data.username}) Created successfully`);
        navigate("/users");
      }
      queryClient.invalidateQueries({ queryKey: ["users"] });
      closeForm();
    } catch (error) {
      console.log("Failed to save user:", error);
    }
  };

  const loading = isPending || isPendingUpdate;

  return (
    <>
      {children ? (
        <div onClick={() => openModal()}>{children}</div>
      ) : (
        <div className="my-2 flex w-full flex-col items-end">
          <div onClick={() => openModal()}>{disabled ? "View User" : user ? "Update User" : "Add User"}</div>
        </div>
      )}

      <Modal isOpen={isOpen} onClose={closeForm} className="max-w-[584px] p-5 lg:p-10">
        <div>
          <div className="flex flex-col gap-9">
            {/* <!-- Contact Form --> */}
            <div className="">
              <div className={disabled ? "mb-3" : "mb-6"}>
                <h2 className="text-3xl text-black dark:text-white">{disabled ? "View" : user ? "Update" : "Add"} User</h2>
              </div>
              {disabled && <Alert variant="warning" message="This form is read-only!" className="mb-3" />}

              <FormProvider {...methods}>
                <form onSubmit={handleSubmit(onSubmit)}>
                  <div className="">
                    <div className="flex flex-col gap-6 xl:flex-row">
                      <div className="w-full xl:w-1/2">
                        <FormInput
                          disabled={disabled || loading}
                          label="First Name"
                          name="firstName"
                          type="text"
                          placeholder="Enter your first name"
                          required
                          error={!!errors.firstName?.message}
                          hint={errors.firstName?.message}
                        />
                      </div>
                      <div className="w-full xl:w-1/2">
                        <FormInput
                          disabled={disabled || loading}
                          label="Last Name"
                          name="lastName"
                          type="text"
                          placeholder="Enter your last name"
                          required
                          error={!!errors.lastName?.message}
                          hint={errors.lastName?.message}
                        />
                      </div>{" "}
                    </div>
                    <div className="flex flex-col gap-6 xl:flex-row">
                      <div className="w-full xl:w-1/2">
                        <FormInput
                          label="Username"
                          name="username"
                          type="text"
                          placeholder="Enter your username"
                          required
                          disabled={disabled || loading}
                          error={!!errors.username}
                          hint={errors.username?.message}
                        />
                      </div>

                      <div className="w-full xl:w-1/2">
                        <FormInput
                          disabled={disabled || loading}
                          label="Email"
                          name="email"
                          type="email"
                          placeholder="Enter your email"
                          error={!!errors.email}
                          hint={errors.email?.message}
                        />
                      </div>
                    </div>
                    <div className="mb-6">
                      <label className="mb-2 block text-black dark:text-white">
                        Role <span style={{ color: "red" }}>*</span>
                      </label>
                      <FormSelect
                        disabled={disabled || loading}
                        options={
                          data?.map((role) => ({
                            value: role.id,
                            label: role.name,
                          })) as Option[]
                        }
                        name="roleId"
                        required
                        error={!!errors.roleId}
                        hint="Select a role"
                      />
                    </div>
                    <FormInput
                      disabled={disabled || loading}
                      label="Whatsapp Number"
                      name="whatsappNumber"
                      type="tel"
                      pattern="^\d{10,11}$"
                      placeholder="5423898963"
                      maxLength={10}
                      required
                      error={!!errors.whatsappNumber?.message}
                      hint={errors.whatsappNumber?.message}
                    />
                    <FormInput
                      disabled={disabled || loading}
                      label="Password"
                      name="password"
                      type="password"
                      placeholder="Enter your password"
                      minLength={6}
                      required
                      hint="Password should be at least 6 characters long."
                      error={!!errors.password?.message}
                    />

                    <div className="flex items-center justify-end w-full gap-3 mt-6">
                      <Button size="sm" variant="outline" onClick={closeForm} disabled={loading}>
                        Close
                      </Button>
                      {!disabled ? (
                        <Button size="sm" type="submit" disabled={loading} startIcon={loading ? <Loader /> : null}>
                          {user ? "Update" : "Create"}
                        </Button>
                      ) : (
                        <></>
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
