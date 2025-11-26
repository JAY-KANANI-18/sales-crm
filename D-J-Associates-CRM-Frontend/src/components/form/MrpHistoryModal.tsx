import { useEffect, useState } from "react";
import { FiEdit2, FiTrash2 } from "react-icons/fi";

import Button from "../ui/button/Button";
import { Modal } from "../ui/modal";
import { formatDate } from "../../utils/dateFormat";

interface MrpHistoryEntry {
  value: number;
  date: string;
}

interface MrpHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  mrpHistory: MrpHistoryEntry[];
  onSave: (history: MrpHistoryEntry[]) => void;
}

export const MrpHistoryModal = ({ isOpen, onClose, mrpHistory, onSave }: MrpHistoryModalProps) => {
  const [history, setHistory] = useState<MrpHistoryEntry[]>(mrpHistory);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [newValue, setNewValue] = useState<number>(0);
  const [newDate, setNewDate] = useState<string>("");

  useEffect(() => {
    setHistory(mrpHistory);
  }, [mrpHistory]);

  if (!isOpen) return null;

  const handleEdit = (index: number) => {
    setEditingIndex(index);
    setNewValue(history[index].value);
    setNewDate(history[index].date);
  };

  const handleSaveEdit = () => {
    if (editingIndex !== null) {
      const updatedHistory = [...history];
      updatedHistory[editingIndex] = { value: newValue, date: newDate };
      setHistory(updatedHistory);
      setEditingIndex(null);
    }
  };

  const handleDelete = (index: number) => {
    const updatedHistory = history.filter((_, i) => i !== index);
    setHistory(updatedHistory);
  };

  const handleSave = () => {
    onSave(history);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-2xl">
      <div className="bg-white rounded-lg shadow-lg p-6 ">
        <h2 className="text-xl font-semibold mb-4">MRP History</h2>

        <div className="mb-4 max-h-80 overflow-y-auto pt-5">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-100">
                <th className="border p-2 text-left">Date</th>
                <th className="border p-2 text-left">MRP Value</th>
                <th className="border p-2 text-center w-20">Actions</th>
              </tr>
            </thead>
            <tbody>
              {history.length === 0 ? (
                <tr>
                  <td colSpan={3} className="border p-2 text-center">
                    No MRP history available
                  </td>
                </tr>
              ) : (
                history.map((entry, index) => (
                  <tr key={index}>
                    <td className="border p-2">
                      {editingIndex === index ? (
                        <input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} className="w-full p-1 border rounded" />
                      ) : (
                        formatDate(entry.date)
                      )}
                    </td>
                    <td className="border p-2">
                      {editingIndex === index ? (
                        <input type="number" step="0.01" value={newValue} onChange={(e) => setNewValue(parseFloat(e.target.value))} className="w-full p-1 border rounded" />
                      ) : (
                        entry.value
                      )}
                    </td>
                    <td className="border p-2 text-center">
                      {editingIndex === index ? (
                        <button onClick={handleSaveEdit} className="px-2 py-1 bg-brand-500 text-white rounded">
                          Save
                        </button>
                      ) : (
                        <div className="flex justify-center space-x-2">
                          <button onClick={() => handleEdit(index)} className="text-blue-500">
                            <FiEdit2 />
                          </button>
                          <button onClick={() => handleDelete(index)} className="text-red-500">
                            <FiTrash2 />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end space-x-3">
          <Button variant="outline" onClick={onClose} size="sm">
            Cancel
          </Button>
          <Button onClick={handleSave} size="sm">
            Save Changes
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default MrpHistoryModal;
