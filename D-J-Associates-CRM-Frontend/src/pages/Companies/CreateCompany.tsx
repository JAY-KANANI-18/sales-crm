import { useQueryClient } from "@tanstack/react-query";
import React, { ChangeEventHandler, useEffect, useState } from "react";
import { FormProvider, SubmitHandler, useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { toast } from "react-toastify";

import { FormInput } from "../../components/form/input/InputField";
import Alert from "../../components/ui/alert/Alert";
import Button from "../../components/ui/button/Button";
import { Modal } from "../../components/ui/modal";
import { Loader } from "../../components/ui/spinner/SpinnerThree";
import { useModal } from "../../hooks/useModal";
import { useMutateData } from "../../hooks/useMutateData";
import { Company } from "./CompanyTable";

type Payload = {
  salesEmails: string[];
  marketingEmails: string[];
  name: string;
  address: string;
  pinCode: string;
  website: string;
  mobile: string;
  GSTno: string;
  landlineNo: string;
};

export const CreateCompany = ({ company = null, children, disabled }: { company?: Company | null; children?: React.ReactNode; disabled?: boolean }) => {
  const { isOpen, openModal, closeModal } = useModal();
  type Inputs = {
    name: string;
    address: string;
    pinCode: string;
    website: string;
    mobile: string;
    salesEmails: string;
    marketingEmails: string;
    GSTno: string;
    landlineNo: string;
  };

  const methods = useForm<Inputs>({
    defaultValues: company as unknown as Inputs,
  });

  const { handleSubmit, reset } = methods;

  useEffect(() => {
    if (company) {
      reset(company as unknown as Inputs);
    }
  }, [company]);

  const closeForm = () => {
    reset();
    closeModal();
  };

  const queryClient = useQueryClient();

  const { mutateAsync: createCompany, isPending } = useMutateData<any, Payload>("companies");

  const { mutateAsync: updateCompany, isPending: isPendingUpdate } = useMutateData<any, Partial<Payload>>("companies" + "/" + company?.id, {}, "PUT");

  const navigate = useNavigate();

  const onSubmit: SubmitHandler<Inputs> = async (data) => {
    const payload = {
      name: data.name,
      address: data.address,
      pinCode: data.pinCode,
      website: data.website,
      mobile: data.mobile,
      salesEmails: typeof data.salesEmails === "string" ? data.salesEmails?.split(",")?.map((email) => email?.trim()) : data.salesEmails,
      marketingEmails: typeof data.salesEmails === "string" ? data.marketingEmails?.split(",")?.map((email) => email.trim()) : data.marketingEmails,
      GSTno: data.GSTno,
      landlineNo: data.landlineNo,
    };

    try {
      if (company) {
        await updateCompany(payload as Partial<Payload>);
        toast.success(`Company (${company?.name}) Updated successfully`);
      } else {
        await createCompany(payload as Payload);
        toast.success(`Company (${payload.name}) Created successfully`);
        navigate("/companies");
      }
      queryClient.invalidateQueries({ queryKey: ["companies"] });
      closeForm();
    } catch (error) {
      console.log("Failed to save company:", error);
    }
  };

  const loading = isPending || isPendingUpdate;

  return (
    <>
      {children ? (
        <div onClick={openModal}>{children}</div>
      ) : (
        <div className="my-2 flex w-full flex-col items-end">
          <div onClick={openModal}>{company ? "Update Company" : "Add Company"}</div>
        </div>
      )}

      <Modal isOpen={isOpen} onClose={closeForm} className="max-w-[584px] max-h-[80vh] overflow-scroll m-2 p-3 sm:p-5 lg:p-10">
        <div>
          <div className="flex flex-col gap-1 md:gap-9">
            {/* <!-- Contact Form --> */}
            <div className="">
              <div className={`border-stroke  dark:border-strokedark ${disabled ? "mb-3" : "mb-6"}`}>
                <h2 className="text-3xl text-black dark:text-white">{disabled ? "View" : company ? "Update" : "Add"} Company</h2>
              </div>
              {disabled && <Alert variant="warning" message="This form is read-only!" className="mb-3" />}

              <FormProvider {...methods}>
                <form onSubmit={handleSubmit(onSubmit)}>
                  <FormInput label="Company Name" type="text" name="name" placeholder="Enter company name" required disabled={disabled} />
                  <FormInput label="Address" disabled={disabled} placeholder="Address" name="address" type="text" required={true} />
                  <div className="flex flex-col gap-6 xl:flex-row">
                    <div className="w-full md:w-1/2">
                      <FormInput label="Pin Code" disabled={disabled} placeholder="360084" name="pinCode" type="text" />
                    </div>
                    <div className="w-full md:w-1/2">
                      <FormInput label="Mobile" disabled={disabled} name="mobile" type="text" placeholder="+911234567890" required={true} />
                    </div>
                  </div>
                  <div className="flex flex-col gap-6 xl:flex-row">
                    <div className="w-full">
                      <FormInput label="Website" disabled={disabled} placeholder="company.com" name="website" type="text" />
                    </div>
                  </div>
                  <div className="mb-4.5 flex flex-col gap-6 xl:flex-row">
                    <div className="w-full md:w-1/2">
                      <FormInput
                        label="GST No"
                        disabled={disabled}
                        placeholder="27AAAPA1234A1Z5"
                        name="GSTno"
                        type="text"
                        pattern="[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}[Z]{1}[0-9A-Z]{1}"
                      />
                    </div>
                    <div className="w-full md:w-1/2">
                      <FormInput label="Landline Number" disabled={disabled} placeholder="9123456789" name="landlineNo" type="text" pattern="^\d{10,11}$" />
                    </div>
                  </div>

                  <FormInput label="Sales Emails" disabled={disabled} placeholder="someone@example.com, someone@example.com" name="salesEmails" type="email" multiple required />
                  <FormInput
                    label="Marketing Emails"
                    disabled={disabled}
                    placeholder="someone@example.com, someone@example.com"
                    name="marketingEmails"
                    type="email"
                    multiple
                    required
                  />

                  <div className="flex items-center justify-end w-full gap-3 mt-6">
                    <Button size="sm" variant="outline" onClick={closeForm}>
                      Close
                    </Button>
                    {!disabled && (
                      <Button startIcon={loading ? <Loader /> : null} size="sm" type="submit">
                        {company ? "Update" : "Create"}
                      </Button>
                    )}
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

export const ImageUploadPopup = ({ company, children }: { company?: Company; children?: React.ReactNode }) => {
  const { isOpen, openModal, closeModal } = useModal();

  const { mutateAsync: updateCompany, isPending: isPendingUpdate } = useMutateData<any, Partial<Payload>>("companies" + "/" + company?.id, {}, "PUT");

  const [image, setImage] = useState<string | null>(null);
  const [base64, setBase64] = useState("");

  const queryClient = useQueryClient();

  const handleImageChange: ChangeEventHandler<HTMLInputElement> = (event) => {
    const file = event?.target?.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setBase64(reader.result);
        }
      };
      setImage(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async () => {
    if (base64) {
      const payload = {
        image: base64,
      };

      try {
        await updateCompany(payload as Partial<Payload>);
        queryClient.invalidateQueries({ queryKey: ["companies"] });
        toast.success(`Company (${company?.name}) Updated successfully`);
        closeModal();
      } catch (error) {
        console.log("Failed to save company:", error);
      }
    }
  };

  return (
    <div>
      <button onClick={openModal}>{children || "Upload"}</button>
      <Modal
        isOpen={isOpen}
        onClose={() => {
          closeModal();
        }}
        className="max-w-[584px] max-h-[80vh] overflow-scroll m-2 p-3 sm:p-5 lg:p-10"
      >
        <h2 className="mb-4 text-xl font-bold">{"Upload Image"}</h2>
        <input type="file" disabled={isPendingUpdate} accept="image/*" onChange={handleImageChange} className="mb-4" />
        {image && <img src={image} alt="Preview" className="mb-4 h-40 w-auto m-auto border rounded object-cover" />}
        <div className="flex justify-end gap-2">
          <Button onClick={closeModal} variant="outline" disabled={isPendingUpdate}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isPendingUpdate}>
            {isPendingUpdate && <Loader />}
            Upload
          </Button>
        </div>
      </Modal>
    </div>
  );
};
