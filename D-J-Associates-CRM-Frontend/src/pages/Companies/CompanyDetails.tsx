import { useEffect, useState } from "react";
import { LuPencil, LuImage } from "react-icons/lu";
import { motion } from "framer-motion";

import ComponentCard from "../../components/common/ComponentCard";
import { PermissionsWrapper } from "../../context/AuthContext";
import { useFetchData } from "../../hooks/useFetchData";
import Button from "../../components/ui/button/Button";
import { CreateCompany, ImageUploadPopup } from "./CreateCompany";
import { Company } from "./CompanyTable";

const CompanyDetails = () => {
  // Fetch the first company from the list - we're assuming there's only one
  const { data: companies, isLoading } = useFetchData<Company[]>("companies");
  const [company, setCompany] = useState<Company | null>(null);

  useEffect(() => {
    if (companies && companies.length > 0) {
      setCompany(companies[0]);
    }
  }, [companies]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-pulse text-primary font-medium">Loading company details...</div>
      </div>
    );
  }

  if (!company) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-2 text-gray-500">
        <LuImage size={48} className="opacity-30" />
        <p>No company found.</p>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} className="grid grid-cols-1 gap-4">
      <div className="col-span-1">
        <ComponentCard title="Company Information" className="p-6 shadow-md rounded-xl">
          <div className="flex justify-end mb-6">
            <PermissionsWrapper feature="company" permission="update">
              <CreateCompany company={company}>
                <Button size="sm" className="flex items-center gap-2 hover:scale-105 transition-transform">
                  <LuPencil size={16} /> Edit Company
                </Button>
              </CreateCompany>
            </PermissionsWrapper>
          </div>

          <div className="flex flex-col gap-8 md:flex-row">
            <div className="w-full md:w-1/3 flex justify-center items-start">
              {company.image ? (
                <div className="text-center">
                  <div className="overflow-hidden rounded-xl shadow-md hover:shadow-lg transition-shadow duration-300 mb-3">
                    <img src={company.image.replace("/upload/", "/upload/c_limit,h_250,w_250/")} alt={company.name} className="object-cover w-full h-full" />
                  </div>
                  <PermissionsWrapper feature="company" permission="update">
                    <ImageUploadPopup company={company}>
                      <Button size="sm" variant="outline" className="mt-2 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                        Change Image
                      </Button>
                    </ImageUploadPopup>
                  </PermissionsWrapper>
                </div>
              ) : (
                <div className="text-center">
                  <div className="w-48 h-48 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 rounded-xl flex items-center justify-center mb-3 mx-auto shadow-inner">
                    <LuImage size={48} className="text-gray-400 dark:text-gray-600" />
                  </div>
                  <PermissionsWrapper feature="company" permission="update">
                    <ImageUploadPopup company={company}>
                      <Button size="sm" variant="outline" className="mt-2 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                        Upload Image
                      </Button>
                    </ImageUploadPopup>
                  </PermissionsWrapper>
                </div>
              )}
            </div>

            <div className="w-full md:w-2/3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <InfoItem label="Company Name" value={company.name} />
                <InfoItem label="Address" value={company.address} />
                <InfoItem label="Pin Code" value={company.pinCode} />
                <InfoItem label="Mobile" value={company.mobile} />
                <InfoItem label="Website" value={company.website || "-"} />
                <InfoItem label="Sales Emails" value={Array.isArray(company.salesEmails) ? company.salesEmails.join(", ") : "-"} />
                <InfoItem label="Marketing Emails" value={Array.isArray(company.marketingEmails) ? company.marketingEmails.join(", ") : "-"} />
                <InfoItem label="Created At" value={new Date(company.createdAt).toLocaleDateString()} />
                <InfoItem label="GST No" value={(company as any).GSTno || "-"} />
                <InfoItem label="Landline No" value={(company as any).landlineNo || "-"} />
              </div>
            </div>
          </div>
        </ComponentCard>
      </div>
    </motion.div>
  );
};

const InfoItem = ({ label, value }: { label: string; value: string }) => {
  return (
    <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-900/50 hover:bg-gray-100 dark:hover:bg-gray-900 transition-colors">
      <div className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">{label}</div>
      <div className="font-semibold text-black dark:text-white break-words">{value}</div>
    </div>
  );
};

export default CompanyDetails;
