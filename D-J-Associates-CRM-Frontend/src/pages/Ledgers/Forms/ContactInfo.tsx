import { useFormContext } from "react-hook-form";

import { Inputs } from "../CreateLedger";
import { FormInput } from "../../../components/form/input/InputField";

const ContactInfo = ({ isDisabled }: { isDisabled: boolean }) => {
  const {
    formState: { errors },
  } = useFormContext<Inputs>();
  return (
    <div className="break-inside-avoid bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200">
      <h3 className="text-lg font-semibold mb-4 text-gray-800 border-b border-gray-200 pb-3">Primary Contact Information</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
        <div>
          <FormInput
            withoutBox
            label="Contact Name"
            disabled={isDisabled}
            placeholder="Contact Person Name"
            name="contactName"
            type="text"
            error={!!errors.contactName?.message}
            hint={errors.contactName?.message}
          />
        </div>
        <div>
          <FormInput
            withoutBox
            label="Email"
            disabled={isDisabled}
            placeholder="Email Address"
            name="email"
            type="email"
            error={!!errors.email?.message}
            hint={errors.email?.message}
          />
        </div>
        <div>
          <FormInput
            withoutBox
            label="Phone No"
            disabled={isDisabled}
            placeholder="Phone Number"
            name="phoneNo"
            type="text"
            error={!!errors.phoneNo?.message}
            hint={errors.phoneNo?.message}
          />
        </div>
        <div>
          <FormInput
            withoutBox
            label="Designation"
            disabled={isDisabled}
            placeholder="Contact Person Designation"
            name="designation"
            type="text"
            error={!!errors.designation?.message}
            hint={errors.designation?.message}
          />
        </div>
        <div>
          <FormInput
            withoutBox
            label="WhatsApp Number"
            disabled={isDisabled}
            placeholder="WhatsApp Number"
            name="whatsappNo"
            type="text"
            error={!!errors.whatsappNo?.message}
            hint={errors.whatsappNo?.message}
          />
        </div>
        <div>
          <FormInput
            withoutBox
            label="Website"
            disabled={isDisabled}
            placeholder="Website URL"
            name="website"
            type="text"
            error={!!errors.website?.message}
            hint={errors.website?.message}
          />
        </div>
      </div>
    </div>
  );
};

export default ContactInfo;
