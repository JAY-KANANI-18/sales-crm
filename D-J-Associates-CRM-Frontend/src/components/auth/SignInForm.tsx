import { useEffect, useState } from "react";
import { FormProvider, SubmitHandler, useForm } from "react-hook-form";
import { useNavigate } from "react-router";

import { User } from "../../context/AuthContext";
import { useFetchData } from "../../hooks/useFetchData";
import { useMutateData } from "../../hooks/useMutateData";
import { EyeCloseIcon, EyeIcon } from "../../icons";
import { Company } from "../../pages/Companies/CompanyTable";
import Label from "../form/Label";
import { FormInput } from "../form/input/InputField";
import Button from "../ui/button/Button";

export default function SignInForm() {
  const navigate = useNavigate();
  const { data: companies } = useFetchData<Company[]>("companies");
  const [company, setCompany] = useState<Company | null>(null);

  useEffect(() => {
    if (companies && companies.length > 0) {
      setCompany(companies[0]);
    }
  }, [companies]);

  const { mutateAsync } = useMutateData<
    { token: string; user: User },
    {
      username: string;
      password: string;
    }
  >("/auth/login");

  const login = async (username: string, password: string) => {
    try {
      const response = await mutateAsync({
        username,
        password,
      });

      localStorage.setItem("token", response.token);
      navigate("/");
    } catch (error) {
      // Error is already handled by useMutateData hook
      console.log("Login failed:", error);
    }
  };

  type Inputs = {
    username: string;
    password: string;
  };

  const methods = useForm<Inputs>();
  const { handleSubmit } = methods;

  const onSubmit: SubmitHandler<Inputs> = (data) => {
    login(data.username, data.password);
  };

  const [showPassword, setShowPassword] = useState<boolean>(false);

  return (
    <div className="flex flex-col flex-1 h-full items-center justify-between border">
      <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
        <div>
          <div className="mb-6 flex flex-col justify-center items-center">
            {company?.image ? (
              <img className="mb-2" width={300} src={company.image.replace("/upload/", "/upload/c_limit,h_100,w_200/")} alt={company.name} />
            ) : (
              <img width={380} src="/images/logo/logo.png" alt="Logo" />
            )}
            <p className="text-xl ">{company?.name || "Since 1981"}</p>
          </div>
          <div className="mb-5 sm:mb-8">
            <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">Sign In</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">Enter your username and password to sign in!</p>
          </div>
          <div>
            <FormProvider {...methods}>
              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="space-y-6">
                  <div>
                    <Label>
                      Username <span className="text-error-500">*</span>{" "}
                    </Label>
                    <FormInput name={"username"} placeholder="Username" required />
                  </div>
                  <div>
                    <Label>
                      Password <span className="text-error-500">*</span>{" "}
                    </Label>
                    <div className="relative">
                      <FormInput name={"password"} type={showPassword ? "text" : "password"} placeholder="Enter your password" minLength={6} required />
                      <span onClick={() => setShowPassword(!showPassword)} className="absolute z-30 -translate-y-1/2 cursor-pointer right-4 top-1/2">
                        {showPassword ? <EyeIcon className="fill-gray-500 dark:fill-gray-400 size-5" /> : <EyeCloseIcon className="fill-gray-500 dark:fill-gray-400 size-5" />}
                      </span>
                    </div>
                  </div>
                  <div>
                    <Button className="w-full" size="sm" type="submit">
                      Sign in
                    </Button>
                  </div>
                </div>
              </form>
            </FormProvider>
          </div>
        </div>
      </div>
      <div className="flex flex-col justify-center items-center w-screen h-auto mx-auto p-4">
        <div className="text-center">
          {company ? (
            <p className="text-xl italic">{(company as any).tagline || ""}</p>
          ) : (
            <p className="text-xl italic">{/* "Providing pumping solutions to all industrial needs" */}</p>
          )}
        </div>
        {/* {company && (
          <div className="mt-2 text-sm text-gray-500 text-center">
            {company.address} • {company.mobile}
          </div>
        )} */}
      </div>
    </div>
  );
}
