const ChipRow = ({ items, onChange, value }: { items: { id: number | string; name: string }[]; onChange?: (id: number | string) => void; value?: number | string }) => {
  return (
    <div className="flex gap-2">
      {items.map((chip, index) => (
        <div
          key={index}
          className={`px-3 py-1.5 text-sm rounded-full cursor-pointer border ${
            value === chip.id ? "bg-brand-500 text-white shadow-theme-xs hover:bg-brand-600 disabled:bg-brand-300" : "bg-transparent text-gray-700 border-gray-300"
          }`}
          onClick={() => {
            if (onChange) onChange(chip.id);
          }}
        >
          {chip.name}
        </div>
      ))}
    </div>
  );
};

export default ChipRow;
