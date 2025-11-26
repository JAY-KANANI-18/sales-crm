import { Dialog, DialogContent, DialogTitle, IconButton } from "@mui/material";
import { useState } from "react";
import { IoMdClose } from "react-icons/io";
import { LuInfo } from "react-icons/lu";
import { formatDate } from "date-fns";

import { User } from "../../context/AuthContext";
import { useFetchData } from "../../hooks/useFetchData";

// Schema field mappings based on entity type
const schemaFieldMappings: Record<string, Record<string, string>> = {
  user: {
    id: "ID",
    username: "Username",
    firstName: "First Name",
    lastName: "Last Name",
    whatsappNumber: "WhatsApp Number",
    email: "Email",
    roleId: "Role ID",
    updatedAt: "Updated At",
  },
  company: {
    id: "ID",
    name: "Company Name",
    notes: "Notes",
    address: "Address",
    mobile: "Mobile",
    GSTno: "GST Number",
    landlineNo: "Landline Number",
    salesEmails: "Sales Emails",
    marketingEmails: "Marketing Emails",
    website: "Website",
    pinCode: "Pin Code",
    image: "Image",
    updatedAt: "Updated At",
  },
  role: {
    id: "ID",
    name: "Role Name",
    permissions: "Permissions",
    isGlobalAdmin: "Is Global Admin",
    updatedAt: "Updated At",
  },
  product: {
    id: "ID",
    name: "Product Name",
    alias: "Alias",
    partNo: "Part Number",
    description: "Description",
    stockGroupId: "Stock Group ID",
    stockCategoryId: "Stock Category ID",
    unitId: "Unit ID",
    alternateUnitId: "Alternate Unit ID",
    gstApplicable: "GST Applicable",
    hsnSacDetails: "HSN/SAC Details",
    taxabilityType: "Taxability Type",
    gstRate: "GST Rate",
    supplyType: "Supply Type",
    rateOfDuty: "Rate of Duty",
    notes: "Notes",
    openingBalance: "Opening Balance",
    mrpDetail: "MRP Detail",
    dataSheetUrl: "Data Sheet URL",
    minStockLevel: "Minimum Stock Level",
    maxStockLevel: "Maximum Stock Level",
    value: "Value",
    importDutyType: "Import Duty Type",
    updatedAt: "Updated At",
  },
  customer: {
    id: "ID",
    name: "Party Name",
    alias: "Alias",
    ledgerTypeId: "Ledger Type ID",
    maintainBalance: "Maintain Balance",
    defaultCreditPeriod: "Default Credit Period",
    checkCreditDays: "Check Credit Days",
    activeInterest: "Active Interest",
    isTDSDeductable: "Is TDS Deductable",
    isTCSApplication: "Is TCS Application",
    address: "Address",
    stateId: "State ID",
    countryId: "Country ID",
    pinCode: "Pincode",
    primaryMobile: "Primary Mobile",
    provideContactDetails: "Provide Contact Details",
    gstNo: "GST Number",
    gstRegistrationType: "GST Registration Type",
    gstin: "GSTIN",
    panNo: "PAN Number",
    tinNo: "TIN Number",
    provideBank: "Provide Bank",
    accountNo: "Account Number",
    ifscCode: "IFSC Code",
    branchName: "Branch Name",
    placeOfSupply: "Place of Supply",
    isTransporter: "Is Transporter",
    creditLimit: "Credit Limit",
    openingBalance: "Opening Balance",
    updatedAt: "Updated At",
  },
  stockGroup: {
    id: "ID",
    name: "Group Name",
    alias: "Alias",
    parentGroupId: "Parent Group ID",
    updatedAt: "Updated At",
  },
  stockCategory: {
    id: "ID",
    name: "Category Name",
    alias: "Alias",
    parentCategoryId: "Parent Category ID",
    updatedAt: "Updated At",
  },
  group: {
    id: "ID",
    name: "Group Name",
    alias: "Alias",
    type: "Type",
    updatedAt: "Updated At",
  },
};

// Log type definition
type Log = {
  id: number;
  action: "CREATE" | "UPDATE" | "DELETE";
  previousValues: any;
  newValues: any;
  createdAt: Date;
  userId?: number;
  companyId?: number;
  roleId?: number;
  productId?: number;
  customerId?: number;
  stockGroupId?: number;
  stockCategoryId?: number;
  groupId?: number;
  updatedBy: User;
};

const FieldValueTable = ({ data, variant, newValues }: { data: any; variant: string; newValues?: any }) => {
  if (data) {
    const fieldMapping = schemaFieldMappings[variant] || {};
    const dataParsed = Object.entries(JSON.parse(data)).filter(([key]) => (newValues ? Object.keys(JSON.parse(newValues)).includes(key) : true));

    if (dataParsed.length === 0) {
      return <span className="text-gray-400">No changes</span>;
    }

    return (
      <div className="overflow-auto max-w-[400px] max-h-60 rounded border border-gray-200 bg-white">
        <table className="w-full text-sm">
          {/* <thead className="bg-gray-50">
            <tr>
              <th className="px-3 py-2 text-left font-medium text-gray-500">
                Field
              </th>
              <th className="px-3 py-2 text-left font-medium text-gray-500">
                Value
              </th>
            </tr>
          </thead> */}
          <tbody>
            {dataParsed.map(([key, value]) => (
              <tr key={key} className=" border-gray-200">
                <td className="px-3 py-2 font-medium text-gray-700">{fieldMapping[key] || key}</td>
                <td className="px-3 py-2 text-gray-800">{renderValue(value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
};

const renderValue = (value: any) => {
  if (value === null || value === undefined) {
    return <span className="text-gray-400">-</span>;
  }

  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }

  if (Array.isArray(value)) {
    return value.join(", ");
  }

  // Check if it's a valid date
  const isDate = typeof value === "string" && !isNaN(Date.parse(value));
  if (isDate) {
    const date = new Date(value);
    return formatDate(date, "dd MMM yyyy hh:mm a");
  }

  if (typeof value === "object") {
    return <pre className="text-xs whitespace-pre-wrap">{JSON.stringify(value, null, 2)}</pre>;
  }

  return String(value);
};

export const LogVisualizer = ({
  id,
  variant,
}: {
  id: any;
  variant: "user" | "company" | "role" | "product" | "customer" | "stockGroup" | "stockCategory" | "group" | "quotation";
}) => {
  const [open, setOpen] = useState(false);

  const handleClick = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  return (
    <>
      <button className="text-md flex px-2 py-2 hover:bg-whiter hover:text-primary dark:hover:bg-meta-4 hover:bg-white rounded-full" onClick={handleClick}>
        <LuInfo />
      </button>
      {open && <Logs open={open} handleClose={handleClose} id={id} variant={variant} />}
    </>
  );
};

export const Logs = ({
  open,
  handleClose,
  id,
  variant,
}: {
  open: boolean;
  handleClose: () => void;
  id: any;
  variant: "user" | "company" | "role" | "product" | "customer" | "stockGroup" | "stockCategory" | "group" | "quotation";
}) => {
  const { data } = useFetchData<Log[]>("logs" + "/" + variant + "/" + id);

  const getActionColor = (action: string) => {
    switch (action) {
      case "CREATE":
        return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400";
      case "UPDATE":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400";
      case "DELETE":
        return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400";
      default:
        return "";
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          maxHeight: "90vh",
        },
        className: "!shadow-theme-lg",
      }}
    >
      <DialogTitle className="flex items-center justify-between">
        <h5 className="text-lg font-semibold text-gray-800 dark:text-white/90">{variant.charAt(0).toUpperCase() + variant.slice(1)} Logs</h5>
        <IconButton onClick={handleClose} size="small">
          <IoMdClose />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        {data?.length ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider w-[20vw]">
                    User & Date
                  </th>
                  <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider w-2/5">
                    Previous Values
                  </th>
                  <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider w-2/5">
                    New Values
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-800">
                {data.map((log, index) => (
                  <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                    <td className="px-4 py-3 min-w-[200px]">
                      <div className="flex items-center gap-2 mb-2">
                        <UserIcon firstName={log?.updatedBy?.firstName} lastName={log?.updatedBy?.lastName} />
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white">
                            {log?.updatedBy?.firstName} {log?.updatedBy?.lastName}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">{formatDate(log.createdAt, "dd MMM yyyy hh:mm a")}</div>
                        </div>
                      </div>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getActionColor(log.action)}`}>{log.action}</span>
                    </td>
                    <td className="px-4 py-3">
                      <FieldValueTable data={log.previousValues} newValues={log.newValues} variant={variant} />
                    </td>
                    <td className="px-4 py-3">
                      <FieldValueTable data={log.newValues} variant={variant} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-sm font-light text-gray-500 dark:text-gray-400 p-4">No {variant} logs found</div>
        )}
      </DialogContent>
    </Dialog>
  );
};

interface UserIconProps {
  firstName: string;
  lastName: string;
}
const UserIcon: React.FC<UserIconProps> = ({ firstName, lastName }) => {
  const initials = `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase();

  return <div className="w-8 h-8 flex items-center justify-center rounded-full bg-blue-500 text-white text-xs font-bold">{initials}</div>;
};
