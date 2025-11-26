const gstRegistrationTypeOptions = [
  { value: "Unknown", label: "Unknown" },
  { value: "Componsition", label: "Componsition" },
  { value: "Regular", label: "Regular" },
  { value: "UnRegistered/cusomer", label: "UnRegistered/cusomer" },
];

const typeOfCustomer = [
  { value: "END_USER", label: "End User" },
  { value: "MACHINE_MANUFACTURER", label: "Machine Manufacturer" },
  { value: "PANEL_BUILDER", label: "Panel Builder" },
  { value: "TRADER", label: "Trader" },
  { value: "DEALER", label: "Dealer" },
  { value: "CONTRACTOR", label: "Contractor" },
  { value: "RETAILER", label: "Retailer" },
  { value: "SERVICE_PROVIDER", label: "Service Provider" },
  { value: "OTHER", label: "Other" },
];

const natureOfBusiness = [
  { value: "PROPRIETORSHIP", label: "Proprietorship" },
  { value: "PARTNERSHIP", label: "Partnership" },
  { value: "PRIVATE_LIMITED", label: "Private Ltd" },
  { value: "PUBLIC_LIMITED", label: "Public Ltd" },
  { value: "GOVERNMENT", label: "Government" },
  { value: "LLP", label: "LLP" },
];

const industryType = [
  { value: "MANUFACTURING", label: "Manufacturing" },
  { value: "SERVICE", label: "Service" },
];

export { gstRegistrationTypeOptions, typeOfCustomer, natureOfBusiness, industryType };
