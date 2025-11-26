import { useState, useRef } from "react";
import { FiInfo } from "react-icons/fi";

import { formatDate } from "../../utils/dateFormat";

interface MrpHistoryEntry {
  value: number;
  date: string;
}

interface MrpHistoryTooltipProps {
  mrpHistory: MrpHistoryEntry[];
  onEditClick: () => void;
}

export const MrpHistoryTooltip = ({ mrpHistory, onEditClick }: MrpHistoryTooltipProps) => {
  const [showTooltip, setShowTooltip] = useState(false);
  const tooltipRef = useRef<HTMLDivElement>(null);

  return (
    <div className="relative inline-block ml-2">
      <div
        className="text-blue-500 cursor-pointer"
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        onClick={(e) => {
          e.stopPropagation();
          onEditClick();
        }}
      >
        <FiInfo size={16} />
      </div>

      {showTooltip && (
        <div ref={tooltipRef} className="absolute z-999999 p-3 bg-white shadow-lg rounded-md border border-gray-200 w-64 right-0 mt-1">
          <h3 className="text-md font-semibold mb-2">MRP History</h3>
          <div className="max-h-48 overflow-y-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50">
                  <th className="p-1 text-left">Value</th>
                  <th className="p-1 text-right">Date</th>
                </tr>
              </thead>
              <tbody>
                {mrpHistory.map((entry, index) => (
                  <tr key={index} className={index % 2 === 0 ? "bg-gray-50" : ""}>
                    <td className="p-1 ">{entry?.value}</td>
                    <td className="p-1 text-right">{formatDate(entry?.date)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="text-xs text-gray-500 mt-2">Click to edit history</div>
        </div>
      )}
    </div>
  );
};

export default MrpHistoryTooltip;
