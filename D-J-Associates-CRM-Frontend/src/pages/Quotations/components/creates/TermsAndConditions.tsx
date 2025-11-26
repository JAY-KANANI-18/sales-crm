import { IconButton, Tooltip } from "@mui/material";
import { LuPlus, LuTrash } from "react-icons/lu";
import Input, { FormInput } from "../../../../components/form/input/InputField";
import { useFormContext } from "react-hook-form";
import { Quotation } from "../../types/types";
import { useState } from "react";

export type TermsAndConditionsType = {
  id: number;
  condition: string;
};

export const TermsAndConditions = ({
  readOnly,
}: {
  readOnly: boolean;
}) => {
  const { setValue, watch } = useFormContext<Quotation>();
  const termsAndConditions: TermsAndConditionsType[] = watch("termsAndConditions") as TermsAndConditionsType[];

  const addTermsAndConditions = (id: number) => {
    setCondition("");
    setValue("termsAndConditions", [...termsAndConditions, { id, condition }]);
  };

  const removeTermsAndConditions = (t_and_c: TermsAndConditionsType) => {
    setValue("termsAndConditions", termsAndConditions.filter((t) => t.id !== t_and_c.id));
  };
  const [condition, setCondition] = useState<string>("");


  return (
    <div className="w-full flex flex-col items-startjustify-between gap-3 border-gray-300 dark:border-gray-800 pb-4 mb-4">
      <p className="text-md font-semibold text-black dark:text-gray-400">
        Terms & Conditions
      </p>

      {termsAndConditions?.map((termsAndCondition, index) => (
        <p
          key={termsAndCondition.id}
          className="text-md text-wrap max-w-full flex gap-2 items-center text-black dark:text-gray-400"
        >
          {!readOnly && <Tooltip title="Delete">
            <IconButton
              size="small"
              onClick={() => removeTermsAndConditions(termsAndCondition)}
            >
              <LuTrash className="remove-print" />
            </IconButton>
          </Tooltip>}
          {index + 1} : {termsAndCondition.condition}
        </p>
      ))}
      {!readOnly && <div className="w-full remove-print flex items-center gap-2 ">
        <Tooltip title="Add Terms & Condition">
          <IconButton
            size="small"
            onClick={() => {
              addTermsAndConditions(
                termsAndConditions?.length
                  ? termsAndConditions?.length > 0 ? Math.max(...termsAndConditions?.map((t) => t.id)) + 1 : 1
                  : 1,
              );
            }}
          >
            <LuPlus />
          </IconButton>
        </Tooltip>

        <Input
          withoutBox
          type="text"
          // eslint-disable-next-line @typescript-eslint/ban-ts-comment
          // @ts-expect-error
          onKeyDown={(e) => {

            if (e.key === "Enter") {
              addTermsAndConditions(
                termsAndConditions?.length
                  ? termsAndConditions?.length > 0 ? Math.max(...termsAndConditions?.map((t) => t.id)) + 1 : 1
                  : 1,
              );
            }
          }}
          className="w-full"
          placeholder="Add Terms & Condition"
          onChange={(e) => setCondition(e.target.value)}
          value={condition}
        />
      </div>}
    </div>
  );
};
