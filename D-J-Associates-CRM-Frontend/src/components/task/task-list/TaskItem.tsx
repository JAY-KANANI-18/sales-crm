import React from "react";
import { LuPencil, LuTrash2 } from "react-icons/lu";
import { Tooltip } from "@mui/material";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";

import { Task } from "./types/Task";
import { NewTaskModal } from "../TaskHeader";
import { PermissionsWrapper } from "../../../context/AuthContext";
import { DeleteConfirmation } from "../../UiExample/ModalExample/DefaultModal";
import { useMutateData } from "../../../hooks/useMutateData";

interface TaskItemProps extends Task {
  // onDragStart: (e: React.DragEvent<HTMLDivElement>) => void;
  task: Task;
}

const TaskItem: React.FC<TaskItemProps> = ({
  id,
  title,
  // onDragStart,
  task,
}) => {
  const { mutateAsync } = useMutateData("tasks" + "/" + task.id, {}, "DELETE");
  const queryClient = useQueryClient();

  const deleteUser = async (id: number) => {
    try {
      await mutateAsync(id);
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast.success(`Task (${task?.title}) Deleted successfully`);
    } catch (error) {
      console.log("Failed to delete task:", error);
    }
  };

  return (
    <div
      id={`task-${id}`}
      // draggable="true"
      // onDragStart={onDragStart}
      className="p-5 mb-4 bg-white border border-gray-200 task rounded-xl shadow-theme-sm dark:border-gray-800 dark:bg-white/5 "
    >
      <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-start w-full gap-4">
          <label htmlFor={`taskCheckbox${id}`} className="w-full cursor-pointer">
            <div className="relative flex items-start">
              <p className="-mt-0.5 text-base text-gray-800 dark:text-white/90">{title}</p>
            </div>
            {task?.description && (
              <p
                className="-mt-0.5  text-gray-800 dark:text-white/90 text-xs pt-2"
                dangerouslySetInnerHTML={{
                  __html: task?.description,
                }}
              />
            )}
          </label>
        </div>

        <div className="flex flex-col-reverse items-start justify-end w-full gap-3 xl:flex-row xl:items-center xl:gap-5">
          <div className="flex items-center justify-center h-[40px] w-[40px] p-4 text-sm bg-brand-600 text-white rounded-full">
            {(task?.assignedTo?.username?.charAt(0)?.toUpperCase() || "") + (task?.assignedTo?.username?.charAt(0)?.toUpperCase() || "")}
          </div>
          <div className="flex items-center justify-between w-full gap-2 xl:w-auto xl:justify-normal">
            <PermissionsWrapper feature="task" permission="update">
              <div className="h-6 w-full max-w-6 overflow-hidden rounded-full ">
                <NewTaskModal task={task}>
                  <Tooltip title={"Edit Task"}>
                    <button className="text-md flex  px-1 py-1 hover:bg-whiter hover:text-primary dark:hover:bg-meta-4 hover:bg-white rounded-full">
                      <LuPencil />
                    </button>
                  </Tooltip>
                </NewTaskModal>
              </div>
            </PermissionsWrapper>
            <PermissionsWrapper feature="task" permission="delete">
              <div className="h-6 w-full max-w-6 overflow-hidden rounded-full ">
                <DeleteConfirmation onConfirm={() => deleteUser(+task?.id)}>
                  <Tooltip title={"Delete Task"}>
                    <button className="text-md flex  px-1 py-1 hover:bg-whiter hover:text-primary dark:hover:bg-meta-4 hover:bg-white rounded-full">
                      <LuTrash2 />
                    </button>
                  </Tooltip>
                </DeleteConfirmation>
              </div>
            </PermissionsWrapper>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskItem;
