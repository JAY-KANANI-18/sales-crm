import { useFormContext } from "react-hook-form";
import { LuPlus, LuTrash } from "react-icons/lu";

import "react-quill/dist/quill.snow.css";
import { FormInput } from "../../../components/form/input/InputField";
import Button from "../../../components/ui/button/Button";
import { jsonParser } from "../../Products/CreateProduct";
import { Inputs } from "../CreateLedger";

export const ContactDetails = ({
  forceDisabled,
  lightDisabled,
  loading,
  addContactDetail,
  removeContactDetail,
}: {
  forceDisabled: boolean;
  lightDisabled: boolean;
  loading: boolean;
  addContactDetail: () => void;
  removeContactDetail: (index: number) => void;
}) => {
  const {
    watch,
    formState: { errors },
  } = useFormContext<Inputs>();

  return (
    <div className="break-inside-avoid bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-800">Contact Details</h3>
        <Button type="button" variant="primary" size="sm" onClick={addContactDetail} disabled={forceDisabled || lightDisabled || loading}>
          <LuPlus /> Add Contact
        </Button>
      </div>

      {(jsonParser(watch("contactDetails")) || []).map((_: any, index: number) => (
        <div key={index} className="mb-6 p-4 border rounded shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h4 className="font-medium">Contact {index + 1}</h4>
            <Button type="button" variant="outline" size="sm" onClick={() => removeContactDetail(Number(index))} disabled={forceDisabled || lightDisabled || loading}>
              <LuTrash /> Remove
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-[24px] gap-y-[20px]">
            <div>
              <FormInput
                withoutBox
                label="Name"
                disabled={forceDisabled || lightDisabled || loading}
                placeholder="Name"
                name={`contactDetails.${index}.name`}
                type="text"
                error={!!errors.contactDetails?.[index]?.name?.message}
                hint={errors.contactDetails?.[index]?.name?.message}
              />
            </div>
            <div>
              <FormInput
                withoutBox
                label="Email"
                disabled={forceDisabled || lightDisabled || loading}
                placeholder="Email"
                name={`contactDetails.${index}.email`}
                type="email"
                error={!!errors.contactDetails?.[index]?.email?.message}
                hint={errors.contactDetails?.[index]?.email?.message}
              />
            </div>
            <div>
              <FormInput
                withoutBox
                label="Phone No"
                disabled={forceDisabled || lightDisabled || loading}
                placeholder="Phone No"
                name={`contactDetails.${index}.phoneNo`}
                type="text"
                error={!!errors.contactDetails?.[index]?.phoneNo?.message}
                hint={errors.contactDetails?.[index]?.phoneNo?.message}
              />
            </div>
            <div>
              <FormInput
                withoutBox
                label="Designation"
                disabled={forceDisabled || lightDisabled || loading}
                placeholder="Designation"
                name={`contactDetails.${index}.designation`}
                type="text"
                error={!!errors.contactDetails?.[index]?.designation?.message}
                hint={errors.contactDetails?.[index]?.designation?.message}
              />
            </div>
            <div>
              <FormInput
                withoutBox
                label="Whatsapp No"
                disabled={forceDisabled || lightDisabled || loading}
                placeholder="Whatsapp No"
                name={`contactDetails.${index}.whatsappNo`}
                type="text"
                error={!!errors.contactDetails?.[index]?.whatsappNo?.message}
                hint={errors.contactDetails?.[index]?.whatsappNo?.message}
              />
            </div>
          </div>
        </div>
      ))}

      {(jsonParser(watch("contactDetails"))?.length || 0) === 0 && (
        <div className="text-center py-4">
          <p className="text-gray-500">No contacts added yet.</p>
        </div>
      )}
    </div>
  );
};
