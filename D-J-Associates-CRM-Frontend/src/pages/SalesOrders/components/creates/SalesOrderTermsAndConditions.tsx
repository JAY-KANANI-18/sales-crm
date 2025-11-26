import { IconButton, Tooltip } from "@mui/material";
import { LuPlus, LuTrash } from "react-icons/lu";
import { useFormContext } from "react-hook-form";
import { SalesOrder } from "../../types/types";
import { useState, KeyboardEvent, useRef } from "react";

export type TermsAndConditionsType = {
    id: number;
    condition: string;
};

export const SalesOrderTermsAndConditions = ({
    readOnly,
}: {
    readOnly: boolean;
}) => {
    const { setValue, watch } = useFormContext<SalesOrder>();
    const termsAndConditions: TermsAndConditionsType[] = watch("termsAndConditions") as TermsAndConditionsType[];

    const [condition, setCondition] = useState<string>("");
    const inputRef = useRef<HTMLInputElement>(null);

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter" && inputRef.current) {
            e.preventDefault();
            addTermsAndConditions(
                termsAndConditions?.length
                    ? termsAndConditions?.length > 0 ? Math.max(...termsAndConditions?.map((t) => t.id)) + 1 : 1
                    : 1,
            );
        }
    };

    const addTermsAndConditions = (id: number) => {
        setCondition("");
        setValue("termsAndConditions", [...termsAndConditions, { id, condition }]);
    };

    const removeTermsAndConditions = (t_and_c: TermsAndConditionsType) => {
        setValue("termsAndConditions", termsAndConditions.filter((t) => t.id !== t_and_c.id));
    };

    return (
        <div className="w-1/2">
            <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-lg font-semibold text-gray-800 mb-3">
                    Terms & Conditions
                </p>

                <div className="space-y-2">
                    {termsAndConditions?.map((termsAndCondition, index) => (
                        <div
                            key={termsAndCondition.id}
                            className="flex items-start gap-2 text-gray-700"
                        >
                            {!readOnly && (
                                <Tooltip title="Delete">
                                    <IconButton
                                        size="small"
                                        onClick={() => removeTermsAndConditions(termsAndCondition)}
                                    >
                                        <LuTrash className="w-3.5 h-3.5 text-gray-500 hover:text-red-500" />
                                    </IconButton>
                                </Tooltip>
                            )}
                            <span className="mt-1 text-sm">{index + 1}.</span>
                            <span className="flex-1 text-sm">{termsAndCondition.condition}</span>
                        </div>
                    ))}
                </div>

                {!readOnly && (
                    <div className="mt-3 flex items-center gap-2">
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
                                <LuPlus className="w-3.5 h-3.5 text-gray-500 hover:text-blue-500" />
                            </IconButton>
                        </Tooltip>

                        <input
                            type="text"
                            onChange={(e) => setCondition(e.target.value)}
                            value={condition}
                            className="w-full border rounded-md px-2 py-1.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Add Terms & Condition"
                            ref={inputRef}
                            onKeyDown={handleKeyDown}
                        />
                    </div>
                )}
            </div>
        </div>
    );
}; 