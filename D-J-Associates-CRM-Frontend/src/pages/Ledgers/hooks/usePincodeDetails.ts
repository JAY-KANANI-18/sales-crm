import { useState } from "react";

import { Option } from "../../../components/form/Select";

interface PincodeResponseOffice {
  Name: string;
  District: string;
  State: string;
}

interface PincodeLocation {
  areas: Option[];
  cities: Option[];
  state?: string;
}

export const usePincodeDetails = () => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [areaOptions, setAreaOptions] = useState<Option[]>([]);
  const [cityOptions, setCityOptions] = useState<Option[]>([]);
  const [useManualEntry, setUseManualEntry] = useState<boolean>(false);

  const toggleManualEntry = (clearCallback?: () => void) => {
    setUseManualEntry((prev) => {
      const newValue = !prev;
      if (!prev && clearCallback) {
        clearCallback();
      }
      return newValue;
    });
  };

  const fetchPincodeDetails = async (pinCode: string): Promise<PincodeLocation | null> => {
    // Skip if manual entry is enabled or pincode is invalid
    if (useManualEntry || !pinCode || pinCode.length !== 6) {
      setAreaOptions([]);
      setCityOptions([]);
      return null;
    }

    setIsLoading(true);

    try {
      const response = await fetch(`https://api.postalpincode.in/pincode/${pinCode}`);
      const data = await response.json();

      if (data[0]?.Status === "Success" && data[0]?.PostOffice?.length > 0) {
        const postOffices = data[0].PostOffice as PincodeResponseOffice[];

        // Extract areas (post office names)
        const areas = postOffices.map((office) => ({
          value: office.Name,
          label: office.Name,
        }));

        // Extract unique cities (districts)
        const cities = [...new Set(postOffices.map((office) => office.District))].map((city) => ({
          value: city,
          label: city,
        }));

        // Store state from first result
        const state = postOffices[0]?.State;

        // Update state
        setAreaOptions(areas);
        setCityOptions(cities);

        return { areas, cities, state };
      } else {
        setAreaOptions([]);
        setCityOptions([]);
        return null;
      }
    } catch (error) {
      console.error("Error fetching pincode details:", error);
      setAreaOptions([]);
      setCityOptions([]);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    fetchPincodeDetails,
    toggleManualEntry,
    isLoading,
    areaOptions,
    cityOptions,
    useManualEntry,
    setUseManualEntry,
  };
};
