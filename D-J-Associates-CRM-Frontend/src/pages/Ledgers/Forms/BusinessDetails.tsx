import { FormSelect } from "../../../components/form/Select";
import { natureOfBusiness } from "../constants/constants";
import { useGetAddressOptions } from "../hooks/useGetAddressOptions";

const BusinessDetails = ({ isDisabled }: { isDisabled: boolean }) => {
  const { businessTypeOptions, industryTypeOptions } = useGetAddressOptions();
  return (
    <div className="break-inside-avoid bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200">
      <h3 className="text-lg font-semibold mb-4 text-gray-800 border-b border-gray-200 pb-3">Business Details</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-4">
        <div>
          <div className="flex justify-between mb-2">
            <label className="block text-black dark:text-white">Type of Business</label>
          </div>
          <FormSelect
            className="bg-white"
            name="customerType"
            options={businessTypeOptions.map((state) => ({
              value: state.label,
              label: state.label,
            }))}
            placeholder="Type of Business"
            disabled={isDisabled}
          />
        </div>
        <div>
          <div className="flex justify-between mb-2">
            <label className="block text-black dark:text-white">Company Status</label>
          </div>
          <FormSelect
            className="bg-white"
            name="natureOfBusiness"
            options={natureOfBusiness.map((state) => ({
              value: state.label,
              label: state.label,
            }))}
            placeholder="Nature of Business"
            disabled={isDisabled}
          />
        </div>
        <div>
          <div className="flex justify-between mb-2">
            <label className="block text-black dark:text-white">Type of Industry</label>
          </div>
          <FormSelect
            className="bg-white"
            name="industryType"
            options={industryTypeOptions.map((state) => ({
              value: state.label,
              label: state.label,
            }))}
            placeholder="Type of Industry"
            disabled={isDisabled}
          />
        </div>
      </div>
    </div>
  );
};

export default BusinessDetails;
