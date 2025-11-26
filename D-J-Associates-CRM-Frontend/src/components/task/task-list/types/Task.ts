import { User } from "../../../../context/AuthContext";

export enum Status {
  TODO = "todo",
  IN_PROGRESS = "in-progress",
  COMPLETED = "completed",
  CANCELED = "canceled",
  ON_HOLD = "on-hold",
}
export enum StatusEnum {
  TODO = "TODO",
  IN_PROGRESS = "IN_PROGRESS",
  COMPLETED = "COMPLETED",
  CANCELED = "CANCELED",
  ON_HOLD = "ON_HOLD",
}

export interface Note {
  status?: StatusEnum;
  oldStatus?: StatusEnum;
  statusChanged?: boolean;
  assigneeChanged?: boolean;
  oldAssigneeId?: number | null;
  newAssigneeId?: number | null;
  userId: number;
  user?: User;
  note: string;
  date: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  assignedToId?: number | null;
  status: StatusEnum;
  order: number;
  regarding?: string;
  assignedTo?: User;
  notes?: Note[];
}

export const initialTasksData: Task[] = [
  {
    id: "1",
    title: "Finish user onboarding flow",
    status: StatusEnum.TODO, // Use enum
    assignedToId: 1,
    order: 1,
    description: "",
    notes: [],
  },
];
