import { useState } from "react";
import Flatpickr from "react-flatpickr";

import "flatpickr/dist/themes/light.css";
import { QuotationStatus, statusPopupConfig } from "../../types/types";
import { Modal } from "../../../../components/ui/modal";
import { SearchableSelect } from "../../../../components/form/input/InputField";
import Label from "../../../../components/form/Label";
import Button from "../../../../components/ui/button/Button";
import { CalenderIcon } from "../../../../icons";
import { useFetchData } from "../../../../hooks/useFetchData";
import { User } from "../../../../context/AuthContext";

type StatusPopupProps = {
  isOpen: boolean;
  onClose: () => void;
  status: QuotationStatus;
  onConfirm: (data: { note: string; reminderDate: Date | string; assignedTo: string; assignedToName: string; sentBy: string; sentByName: string; action: string }) => void;
};

export const StatusPopup = ({ isOpen, onClose, status, onConfirm }: StatusPopupProps) => {
  const [note, setNote] = useState("");
  const [reminderDate, setReminderDate] = useState<Date | string>(() => {
    const date = new Date();
    date.setDate(date.getDate() + 7);
    return date;
  });
  const [assignedTo, setAssignedTo] = useState<{ id: string; name: string }>({ id: "", name: "" });
  const [sentBy, setSentBy] = useState<{ id: string; name: string }>({ id: "", name: "" });

  const { data: users } = useFetchData<User[]>("users");

  const fieldConfig = statusPopupConfig[status] || { note: true, assignedTo: false, sentBy: false, reminderDate: false };

  const resetState = () => {
    setNote("");
    setReminderDate(() => {
      const date = new Date();
      date.setDate(date.getDate() + 7);
      return date;
    });
    setAssignedTo({ id: "", name: "" });
    setSentBy({ id: "", name: "" });
  };

  const handleSubmit = () => {
    const data = {
      note: fieldConfig.note ? note : "",
      reminderDate: fieldConfig.reminderDate ? reminderDate : "",
      assignedTo: fieldConfig.assignedTo ? assignedTo.id : "",
      assignedToName: fieldConfig.assignedTo ? assignedTo.name : "",
      sentBy: fieldConfig.sentBy ? sentBy.id : "",
      sentByName: fieldConfig.sentBy ? sentBy.name : "",
      action: status,
    };
    onConfirm(data);
    resetState();
    onClose();
  };

  const userOptions =
    users?.map((user) => ({
      value: user.id.toString(),
      label: `${user.firstName} ${user.lastName}`,
    })) || [];

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-[584px] p-5 lg:p-10">
      <div className="space-y-6">
        <h4 className="font-semibold text-gray-800 mb-7 text-title-sm dark:text-white/90">Status Change: {status}</h4>

        {fieldConfig.note && (
          <div>
            <Label>Note</Label>
            <input
              name="note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Enter note"
              className="h-11 w-full rounded-lg border appearance-none px-4 py-2.5 text-sm shadow-theme-xs placeholder:text-gray-400 focus:outline-none focus:ring dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 bg-transparent text-gray-800 border-gray-300 focus:border-brand-300 focus:ring-brand-500/20 dark:border-gray-700 dark:focus:border-brand-800"
            />
          </div>
        )}
        {fieldConfig.reminderDate && (
          <div>
            <Label>Reminder Date</Label>
            <div className="relative flatpickr-wrapper">
              <Flatpickr
                value={reminderDate}
                onChange={(date) => setReminderDate(date[0])}
                options={{
                  dateFormat: "Y-m-d",
                  minDate: "today",
                }}
                className="h-11 w-full rounded-lg border appearance-none px-4 py-2.5 text-sm shadow-theme-xs placeholder:text-gray-400 focus:outline-none focus:ring dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 bg-transparent text-gray-800 border-gray-300 focus:border-brand-300 focus:ring-brand-500/20 dark:border-gray-700 dark:focus:border-brand-800"
              />
              <span className="absolute text-gray-500 -translate-y-1/2 pointer-events-none right-3 top-1/2 dark:text-gray-400">
                <CalenderIcon className="size-6" />
              </span>
            </div>
          </div>
        )}
        {fieldConfig.assignedTo && (
          <div>
            <Label>Assigned To</Label>
            <SearchableSelect
              options={userOptions}
              value={assignedTo.id}
              onSelect={(value) => {
                const selectedUser = users?.find((user) => user.id.toString() === value.toString());
                setAssignedTo({ id: value.toString(), name: selectedUser ? `${selectedUser.firstName} ${selectedUser.lastName}` : "" });
              }}
              placeholder="Select user"
            />
          </div>
        )}
        {fieldConfig.sentBy && (
          <div>
            <Label>Sent By</Label>
            <SearchableSelect
              options={userOptions}
              value={sentBy.id}
              onSelect={(value) => {
                const selectedUser = users?.find((user) => user.id.toString() === value.toString());
                setSentBy({ id: value.toString(), name: selectedUser ? `${selectedUser.firstName} ${selectedUser.lastName}` : "" });
              }}
              placeholder="Select user"
            />
          </div>
        )}

        <div className="flex items-center justify-end w-full gap-3 mt-8">
          <Button size="sm" variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button size="sm" onClick={handleSubmit}>
            {fieldConfig.confirmButtonLabel ?? "Confirm"}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
