import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router";
import { toast } from "react-toastify";

import { useFetchData } from "../../../hooks/useFetchData";
import { useMutateData } from "../../../hooks/useMutateData";
import { jsonParser } from "../../Products/CreateProduct";
import { Lager } from "../Ledgers";
import { useGetAddressOptions } from "./useGetAddressOptions";

export type Inputs = Partial<Lager>;

function getChangedValues(obj1: Record<string, any>, obj2: Record<string, any>) {
  const changed = {};

  for (const key in obj2) {
    if (Object.prototype.hasOwnProperty.call(obj2, key)) {
      if (!Object.is(obj1[key], obj2[key])) {
        (changed as Record<string, any>)[key] = obj2[key];
      }
    }
  }

  return changed;
}

export const useCreateLedger = (view = false, disabled = false) => {
  const forceDisabled = view;
  const lightDisabled = disabled;
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();

  const { data: ledger } = useFetchData<Lager>(`ledgers/${id}`, {
    enabled: !!id,
  });

  const { stateOptions, countryOptions, ledgerTypeOptions } = useGetAddressOptions();

  const { mutateAsync: createLedger, isPending } = useMutateData<Lager, Inputs>("ledgers");

  const { mutateAsync: updateLedger, isPending: isPendingUpdate } = useMutateData<unknown, Partial<Inputs>>("ledgers" + "/" + ledger?.id, {}, "PUT");

  const loading = isPending || isPendingUpdate;

  const isDisabled = forceDisabled || lightDisabled || loading;

  const defaultValues: Inputs = {
    name: "",
    address: "",
    email: "",
    mobile: "",
    website: "",
    pinCode: "",
    area: "",
    note: "",
    countryId: +countryOptions?.[0]?.value,
    stateId: +stateOptions?.[0]?.value,
    ledgerTypeId: +ledgerTypeOptions?.[0]?.value,
    creditLimit: undefined,
    openingBalance: undefined,
    positionIndex: undefined,
    faxNo: "",
    whatsappNo: "",
    gstin: "",
    gstRegistrationType: "",
    panNo: "",
    maintainBalance: false,
    defaultCreditPeriod: 30,
    checkCreditDays: false,
    activeInterest: false,
    isTDSDeductable: false,
    isTCSApplication: false,
    alias: "",
    placeOfSupply: "",
    accountNo: "",
    ifscCode: "",
    branchName: "",
    provideBank: false,
    isTransporter: false,
    provideContactDetails: false,
    setAdditionalGSTDetails: false,
    description: "",
    isAlterMaingDetails: false,
    alterAddresses: [],
    landmark: "",
  };

  const methods = useForm<Inputs>({
    defaultValues,
  });

  const {
    reset,
    watch,
    setValue,
    handleSubmit,
    control,
    formState: { errors },
  } = methods;

  useEffect(() => {
    if (ledger) {
      reset({
        ...defaultValues,
        ...ledger,
        alterAddresses: jsonParser(ledger.alterAddresses as unknown as string) || [],
        contactDetails: jsonParser(ledger.contactDetails as unknown as string) || [],
        otherBankDetails: jsonParser(ledger.otherBankDetails as unknown as string) || [],
      } as Inputs);
    }
  }, [ledger, reset]);

  const closeForm = () => {
    navigate("/ledgers");
  };

  const onSubmit = async (data: Inputs) => {
    try {
      const payload = {
        ...data,
        pinCode: data.pinCode,
        primaryMobile: data.mobile,
        note: data.note,
        isAlterMaingDetails: data.isAlterMaingDetails,
        alterAddresses: data.alterAddresses,
        area: data.area,
      };

      if (ledger) {
        const changedValues = getChangedValues(ledger, payload);
        await updateLedger(changedValues);
        toast.success(`Ledger (${ledger?.name}) Updated successfully`);
        queryClient.invalidateQueries({ queryKey: ["ledgers/" + ledger?.id] });
      } else {
        const res = await createLedger(payload);
        toast.success(`Ledger (${data.name}) Created successfully`);
        queryClient.invalidateQueries({ queryKey: ["ledgers/" + res.id] });
        navigate("/ledgers/update/" + res.id);
      }
    } catch (error) {
      console.log("Failed to save ledger:", error);
    }
  };

  const addAlterAddress = () => {
    const currentAddresses = watch("alterAddresses") || [];
    setValue("alterAddresses", [
      ...currentAddresses,
      {
        addressType: "",
        address: "",
        state: "",
        country: "",
        pinCode: "",
        panNo: "",
        tinNo: "",
        cstNo: "",
        gstRegistrationType: "",
        gstin: "",
        iecCode: "",
        msmeNumber: "",
      },
    ]);
  };

  const addContactDetail = () => {
    const currentContactDetails = jsonParser(watch("contactDetails")) || [];
    setValue("contactDetails", [...currentContactDetails, { name: "", email: "", phoneNo: "", designation: "", whatsappNo: "" }]);
  };

  const removeContactDetail = (index: number) => {
    const currentContactDetails = jsonParser(watch("contactDetails")) || [];
    setValue(
      "contactDetails",
      currentContactDetails.filter((_: any, i: number) => i !== index),
    );
  };

  const removeAlterAddress = (index: number) => {
    const currentAddresses = watch("alterAddresses") || [];
    setValue(
      "alterAddresses",
      currentAddresses.filter((_, i) => i !== index),
    );
  };

  const addBankDetail = () => {
    const currentBankDetails = jsonParser(watch("otherBankDetails")) || [];
    setValue("otherBankDetails", [...currentBankDetails, { bankName: "", accountNo: "", ifscCode: "", branchName: "" }]);
  };

  const removeBankDetail = (index: number) => {
    const currentBankDetails = jsonParser(watch("otherBankDetails")) || [];
    setValue(
      "otherBankDetails",
      currentBankDetails.filter((_: any, i: number) => i !== index),
    );
  };

  return {
    methods,
    control,
    errors,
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
  };
};
