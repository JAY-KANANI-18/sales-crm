import { useFetchData } from "../../../hooks/useFetchData";
import { Group } from "../../Groups/CreateGroup";

export const useGetAddressOptions = () => {
  const { data: groups } = useFetchData<Group[]>("groups");
  const stateGroups = groups?.filter((group) => group.type === "STATE") || [];
  const countryGroups = groups?.filter((group) => group.type === "COUNTRY") || [];
  const ledgerTypeGroups = groups?.filter((group) => group.type === "LEDGER_TYPE") || [];
  const businessTypeGroups = groups?.filter((group) => group.type === "BUSINESS_TYPE") || [];
  const industryTypeGroups = groups?.filter((group) => group.type === "INDUSTRY_TYPE") || [];

  const stateOptions = stateGroups.map((state) => ({
    value: state.id.toString(),
    label: state.name,
  }));

  const countryOptions = countryGroups.map((country) => ({
    value: country.id.toString(),
    label: country.name,
  }));

  const ledgerTypeOptions = ledgerTypeGroups.map((ledgerType) => ({
    value: ledgerType.id.toString(),
    label: ledgerType.name,
  }));

  const businessTypeOptions = businessTypeGroups.map((businessType) => ({
    value: businessType.id.toString(),
    label: businessType.name,
  }));

  const industryTypeOptions = industryTypeGroups.map((industryType) => ({
    value: industryType.id.toString(),
    label: industryType.name,
  }));

  return {
    stateOptions,
    countryOptions,
    ledgerTypeOptions,
    businessTypeOptions,
    industryTypeOptions,
  };
};
