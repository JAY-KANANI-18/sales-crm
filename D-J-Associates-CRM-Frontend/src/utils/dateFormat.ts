import { format } from "date-fns";

export const formatDate = (date: Date | string | number) => {
  try {
    return format(new Date(date), "dd/MM/yyyy");
  } catch (err) {
    console.error(`Error formatting date: ${date}`, err);
    return date;
  }
};
