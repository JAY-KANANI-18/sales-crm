import { CalenderIcon } from "../../../../icons";
import Flatpickr from "react-flatpickr";
import "flatpickr/dist/themes/light.css";

export const DateSelector = ({
    date,
    setDate,
    disabled,
    label,
    isActiveQuotation,
}: {
    date: Date;
    setDate: (date: Date) => void;
    disabled: boolean;
    isActiveQuotation: boolean;
    label?: string;
}) => {
    const width = "!w-[250px]";
    return (
        <div className={`flex items-center w-[370px] justify-between gap-2 mb-4`}>
            <span className="block text-md font-medium text-gray-700 dark:text-gray-400">
                {label || "Date"}
                <span className="text-red-500 remove-print">*</span>:
            </span>
            <div className={`relative ${width}  flatpickr-wrapper`}>
                <Flatpickr
                    required
                    value={date}
                    disabled={disabled || !isActiveQuotation}
                    onChange={(date) => setDate(date[0])}
                    options={{
                        dateFormat: "d-m-Y",
                    }}
                    placeholder="Select an option"
                    className="h-11 w-full rounded-lg border appearance-none px-4 py-2.5 text-md shadow-theme-xs placeholder:text-gray-400 focus:outline-none focus:ring  dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30  bg-white text-gray-800 border-gray-300 focus:border-brand-300 focus:ring-brand-500/20 dark:border-gray-700  dark:focus:border-brand-800  disabled:text-gray-500 disabled:border-gray-300"
                />
                <span className="absolute text-gray-500 -translate-y-1/2 pointer-events-none right-3 top-1/2 dark:text-gray-400">
                    <CalenderIcon className="size-6   " />
                </span>
            </div>
        </div>
    );
}; 