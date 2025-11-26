import { Controller, FormProvider } from "react-hook-form";
import ReactQuill from "react-quill";

import "react-quill/dist/quill.snow.css";
import Alert from "../../components/ui/alert/Alert";
import Button from "../../components/ui/button/Button";
import { Loader } from "../../components/ui/spinner/SpinnerThree";
import { BankDetails } from "./Forms/BankDetails";
import BasicDetails from "./Forms/BasicDetails";
import BusinessDetails from "./Forms/BusinessDetails";
import { ContactDetails } from "./Forms/ContactDetails";
import ContactInfo from "./Forms/ContactInfo";
import GstDetails from "./Forms/GstDetails";
import { LedgetSettings } from "./Forms/LedgetSettings";
import { MailingDetails } from "./Forms/MailingDetails";
import { OtherDetails } from "./Forms/OtherDetails";
import { useCreateLedger } from "./hooks/useCreateLedger";
import { Lager } from "./Ledgers";

export type Inputs = Partial<Lager>;

export const CreateLedger = ({ disabled = false, view = false }: { disabled?: boolean | undefined; view?: boolean }) => {
  const {
    methods,
    control,
    isDisabled,
    loading,
    ledger,
    forceDisabled,
    lightDisabled,
    handleSubmit,
    onSubmit,
    closeForm,
    addAlterAddress,
    removeAlterAddress,
    addContactDetail,
    removeContactDetail,
    addBankDetail,
    removeBankDetail,
  } = useCreateLedger(view, disabled);

  return (
    <div className="w-full px-4 md:p-2  min-h-screen">
      <div className="flex flex-col gap-1 md:gap-9">
        <div className="">
          <div className="border-stroke dark:border-strokedark mb-6">
            <h2 className="text-3xl text-black dark:text-white">{forceDisabled ? "View" : ledger ? "Update" : "Add"} Ledger</h2>
          </div>
          {lightDisabled && <Alert variant="warning" message="This form is read-only!" className="mb-3" />}

          <FormProvider {...methods}>
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="columns-1 md:columns-2 gap-6 space-y-6">
                {/* Basic Details Card */}
                <BasicDetails isDisabled={isDisabled} />

                {/* Contact Information Card */}
                <ContactInfo isDisabled={isDisabled} />
                <GstDetails isDisabled={isDisabled} />
                <BusinessDetails isDisabled={isDisabled} />

                {/* Notes Card */}
                <div className="break-inside-avoid bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200">
                  <h3 className="text-lg font-semibold mb-4 text-gray-800 border-b border-gray-200 pb-3">Notes</h3>
                  <div className="p-1">
                    <Controller
                      name="note"
                      control={control}
                      render={({ field: { onChange, value } }) => (
                        <div className="mb-4">
                          <ReactQuill theme="snow" value={value || ""} onChange={onChange} readOnly={isDisabled} />
                        </div>
                      )}
                    />
                  </div>
                </div>

                <ContactDetails
                  forceDisabled={forceDisabled}
                  lightDisabled={lightDisabled}
                  loading={loading}
                  addContactDetail={addContactDetail}
                  removeContactDetail={removeContactDetail}
                />

                <BankDetails forceDisabled={forceDisabled} lightDisabled={lightDisabled} loading={loading} addBankDetail={addBankDetail} removeBankDetail={removeBankDetail} />

                <MailingDetails
                  forceDisabled={forceDisabled}
                  lightDisabled={lightDisabled}
                  loading={loading}
                  addAlterAddress={addAlterAddress}
                  removeAlterAddress={removeAlterAddress}
                />

                <LedgetSettings forceDisabled={forceDisabled} lightDisabled={lightDisabled} loading={loading} />

                <OtherDetails forceDisabled={forceDisabled} lightDisabled={lightDisabled} loading={loading} />
              </div>

              {/* Sticky Action Bar */}
              <div className="sticky bottom-0 left-0 w-full border-t border-gray-200 bg-[#f9fafb] py-4 flex justify-end gap-4 z-50 mt-8 px-4 md:px-8">
                <Button type="button" onClick={closeForm} variant="outline" disabled={isDisabled} size="sm" className="border-gray-200 hover:bg-white/50 text-gray-700">
                  Cancel
                </Button>
                {!forceDisabled && (
                  <Button
                    type="submit"
                    disabled={isDisabled}
                    size="sm"
                    startIcon={loading ? <Loader /> : null}
                    className="bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 text-white"
                  >
                    {ledger ? "Update" : "Create"}
                  </Button>
                )}
              </div>
            </form>
          </FormProvider>
        </div>
      </div>
    </div>
  );
};
