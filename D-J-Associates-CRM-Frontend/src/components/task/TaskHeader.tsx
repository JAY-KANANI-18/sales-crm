import { useQueryClient } from "@tanstack/react-query";
import { Controller, FieldValues, useForm, UseFormRegister } from "react-hook-form";
import { LuChevronDown, LuChevronUp, LuPlus } from "react-icons/lu";
import ReactQuill from "react-quill";
import { useState, useEffect } from "react";
import { format } from "date-fns";

import { User, useAuth } from "../../context/AuthContext";
import { useFetchData } from "../../hooks/useFetchData";
import { useModal } from "../../hooks/useModal";
import { useMutateData } from "../../hooks/useMutateData";
import Label from "../form/Label";
import Select from "../form/Select";
import Input from "../form/input/InputField";
import Button from "../ui/button/Button";
import { Modal } from "../ui/modal";
import { Note, StatusEnum, Task } from "./task-list/types/Task";

export default function TaskHeader({ tasks, selectedGroup, setSelectedGroup }: { tasks?: Task[]; selectedGroup: string; setSelectedGroup: (group: string) => void }) {
  const getTasksForLane = (laneStatus: StatusEnum): Task[] | undefined => {
    return tasks?.filter((task) => task.status === laneStatus)?.sort((a, b) => a.order - b.order);
  };

  const taskGroups = [
    { name: "All", key: "All", count: tasks?.length || 0 },
    {
      name: "To do",
      key: StatusEnum.TODO,
      count: getTasksForLane(StatusEnum.TODO)?.length || 0,
    },
    {
      name: "In Progress",
      key: StatusEnum.IN_PROGRESS,
      count: getTasksForLane(StatusEnum.IN_PROGRESS)?.length || 0,
    },
    {
      name: "Completed",
      key: StatusEnum.COMPLETED,
      count: getTasksForLane(StatusEnum.COMPLETED)?.length || 0,
    },
    {
      name: "Canceled",
      key: StatusEnum.CANCELED,
      count: getTasksForLane(StatusEnum.CANCELED)?.length || 0,
    },
    {
      name: "On Hold",
      key: StatusEnum.ON_HOLD,
      count: getTasksForLane(StatusEnum.ON_HOLD)?.length || 0,
    },
  ] as const;

  return (
    <>
      <div className="flex flex-col items-center px-4 py-5 xl:px-6 xl:py-6">
        <div className="flex flex-col w-full gap-5 sm:justify-between xl:flex-row xl:items-center">
          <div className="grid grid-cols-2 sm:grid-cols-6 items-center gap-x-1 gap-y-2 rounded-lg bg-gray-100 p-0.5 dark:bg-gray-900">
            {taskGroups.map((group) => (
              <button
                key={group.key}
                onClick={() => setSelectedGroup(group.key)}
                className={`inline-flex items-center xl:justify-start justify-center gap-2 px-4 py-2 text-sm font-medium rounded-md group hover:text-gray-900 dark:hover:text-white ${
                  selectedGroup === group.key ? "text-white dark:text-white bg-brand-500 dark:bg-gray-800 hover:bg-brand-600 hover:text-white" : "text-gray-500 dark:text-gray-400"
                }`}
              >
                {group.name}
                <span
                  className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium leading-normal group-hover:bg-brand-50 group-hover:text-brand-500 dark:group-hover:bg-brand-500/15 dark:group-hover:text-brand-400 ${
                    selectedGroup === group.key ? "text-brand-500 dark:text-brand-400 bg-brand-50 dark:bg-brand-500/15" : "bg-white dark:bg-white/[0.03]"
                  }`}
                >
                  {group.count}
                </span>
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3 xl:justify-end">
            {/* <Button variant="outline" size="sm">
              <LuFilter />
              Filter & Short
            </Button> */}
            <NewTaskModal />
          </div>
        </div>
      </div>
    </>
  );
}

export const NewTaskModal = ({ task, children }: { task?: Task; children?: any }) => {
  const { isOpen, openModal, closeModal } = useModal();
  const { user: currentUser } = useAuth();

  const { mutateAsync: createTask } = useMutateData<Task, Task>("/tasks");
  const { mutateAsync: updateTask } = useMutateData<Task, Task>("/tasks/" + task?.id, undefined, "PUT");

  const queryClient = useQueryClient();

  const [showNoteField, setShowNoteField] = useState(false);
  const [initialStatus, setInitialStatus] = useState<StatusEnum | null>(null);
  const [initialAssignedTo, setInitialAssignedTo] = useState<number | null>(null);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  // Track what changed
  const [wasStatusChanged, setWasStatusChanged] = useState(false);
  const [wasAssigneeChanged, setWasAssigneeChanged] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<Task & { noteText: string }>({
    defaultValues: {
      ...(task || {
        title: "",
        status: StatusEnum.TODO,
        assignedToId: null,
        order: 1,
        description: "",
        notes: [],
      }),
      noteText: "",
    },
  });

  useEffect(() => {
    if (task && isOpen) {
      setInitialStatus(task.status);
      setInitialAssignedTo(task.assignedToId || null);
      setWasStatusChanged(false);
      setWasAssigneeChanged(false);
    } else if (!isOpen) {
      // Reset initialStatus and initialAssignedTo when modal closes
      setInitialStatus(null);
      setInitialAssignedTo(null);
      setWasStatusChanged(false);
      setWasAssigneeChanged(false);
    }
  }, [task, isOpen]);

  const { data: users } = useFetchData<User[]>("users");

  // Find username by ID
  const getUsernameById = (userId: number | null | undefined): string => {
    if (!userId) return "Unassigned";
    const user = users?.find((u) => u.id === userId);
    return user ? user.username : `User ${userId}`;
  };

  const onSave = async (data: any) => {
    try {
      const updatedTask = { ...data };
      delete updatedTask.noteText;

      // Add note if editing task and either status or assignedToId changed
      if (task && (wasStatusChanged || wasAssigneeChanged) && data.noteText) {
        const newNote: Note = {
          userId: currentUser?.id || 0,
          note: data.noteText,
          date: new Date().toISOString(),
          user: currentUser || undefined,
          statusChanged: wasStatusChanged,
          assigneeChanged: wasAssigneeChanged,
          status: wasStatusChanged ? data.status : undefined,
          oldStatus: wasStatusChanged ? initialStatus || undefined : undefined,
          oldAssigneeId: wasAssigneeChanged ? initialAssignedTo : undefined,
          newAssigneeId: wasAssigneeChanged ? data.assignedToId : undefined,
        };

        updatedTask.notes = [...(task.notes || []), newNote];
      }

      if (task) {
        await updateTask(updatedTask);
      } else {
        await createTask(updatedTask);
      }
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      reset();
      closeModal();
    } catch (error) {
      console.log("Failed to save task:", error);
    }
  };

  // Toggle the accordion
  const toggleHistory = () => {
    setIsHistoryOpen(!isHistoryOpen);
  };

  // Get status display name
  const getStatusDisplayName = (status: StatusEnum): string => {
    switch (status) {
      case StatusEnum.TODO:
        return "To Do";
      case StatusEnum.IN_PROGRESS:
        return "In Progress";
      case StatusEnum.COMPLETED:
        return "Completed";
      case StatusEnum.CANCELED:
        return "Canceled";
      case StatusEnum.ON_HOLD:
        return "On Hold";
      default:
        return "";
    }
  };

  return (
    <>
      {children ? (
        <div onClick={openModal}>{children}</div>
      ) : (
        <Button size="sm" onClick={openModal}>
          Add New Task
          <LuPlus />
        </Button>
      )}
      <Modal isOpen={isOpen} onClose={closeModal} className="max-w-[700px] h-max p-5 lg:p-10 m-4">
        <div className="px-2">
          <h4 className="mb-2 text-2xl font-semibold text-gray-800 dark:text-white/90">{task ? "Update task" : "Add a new task"}</h4>
          <p className="mb-6 text-sm text-gray-500 dark:text-gray-400 lg:mb-7">Effortlessly manage your to-do list: {task ? "update" : "add a new"} task</p>
        </div>

        <form className="flex flex-col" onSubmit={handleSubmit(onSave)}>
          <div className="custom-scrollbar h-[450px] overflow-y-auto px-2">
            <div className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label>Task Title</Label>
                <Input withoutBox type="text" register={register as unknown as UseFormRegister<FieldValues>} name="title" />
              </div>

              {/* <div>
                <Label>Due Date</Label>
                <div className="relative">
                  <div
                    className={`relative 
                       flatpickr-wrapper`}
                  >
                    <Flatpickr
                      required
                      value={new Date()}
                      onChange={() => {}} // Handle the date change
                      options={{
                        dateFormat: "Y-m-d", // Set the date format
                      }}
                      placeholder="Select an option"
                      className="h-11 w-full rounded-lg border appearance-none px-4 py-2.5 text-md shadow-theme-xs placeholder:text-gray-400 focus:outline-none focus:ring  dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30  bg-white text-gray-800 border-gray-300 focus:border-brand-300 focus:ring-brand-500/20 dark:border-gray-700  dark:focus:border-brand-800  disabled:text-gray-500 disabled:border-gray-300"
                    />
                    <span className="absolute text-gray-500 -translate-y-1/2 pointer-events-none right-3 top-1/2 dark:text-gray-400">
                      <CalenderIcon className="size-6   " />
                    </span>
                  </div>
                </div>
              </div> */}

              <div>
                <Label>Status</Label>
                <Select
                  options={[
                    {
                      value: StatusEnum.TODO,
                      label: "To Do",
                    },
                    {
                      value: StatusEnum.IN_PROGRESS,
                      label: "In Progress",
                    },
                    {
                      value: StatusEnum.COMPLETED,
                      label: "Completed",
                    },
                    {
                      value: StatusEnum.CANCELED,
                      label: "Canceled",
                    },
                    {
                      value: StatusEnum.ON_HOLD,
                      label: "On Hold",
                    },
                  ]}
                  register={register}
                  required
                  error={!!errors.status}
                  placeholder="Select a status"
                  name="status"
                  onChange={(value) => {
                    if (value !== initialStatus) {
                      setShowNoteField(true);
                      setWasStatusChanged(true);
                    } else {
                      setWasStatusChanged(false);
                      if (!wasAssigneeChanged) {
                        setShowNoteField(false);
                      }
                    }
                  }}
                />
              </div>

              <div>
                <Label>Assignees</Label>
                <Select
                  options={
                    users?.map((user) => ({
                      value: user.id,
                      label: user.username,
                    })) || []
                  }
                  onChange={(value) => {
                    if (+value !== initialAssignedTo) {
                      setShowNoteField(true);
                      setWasAssigneeChanged(true);
                    } else {
                      setWasAssigneeChanged(false);
                      if (!wasStatusChanged) {
                        setShowNoteField(false);
                      }
                    }
                  }}
                  register={register}
                  name="assignedToId"
                  required
                  error={!!errors.assignedToId}
                />
              </div>
              <div className="sm:col-span-2">
                <Label>Regarding</Label>
                <Input withoutBox type="text" name="regarding" register={register as unknown as UseFormRegister<FieldValues>} />
              </div>

              {showNoteField && (
                <div className="sm:col-span-2">
                  <Label>Note for this change</Label>
                  <Input
                    withoutBox
                    type="text"
                    name="noteText"
                    register={register as unknown as UseFormRegister<FieldValues>}
                    placeholder="Add a note about this status/assignment change"
                  />
                </div>
              )}
              <div className="sm:col-span-2">
                <Label>Description</Label>
                <Controller
                  name="description"
                  control={control}
                  // disabled={disabled || loading}
                  render={({ field }) => (
                    <ReactQuill
                      style={{
                        minHeight: "150px",
                        display: "flex",
                        width: "100%",
                        flexDirection: "column",
                      }}
                      // className={disabled || loading ? "ql-disabled-all" : ""}
                      {...field}
                      // readOnly={disabled || loading}
                    />
                  )}
                />
              </div>

              {/* Change History Accordion */}
              {task?.notes && task.notes.length > 0 && (
                <div className="sm:col-span-2 mt-4">
                  <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                    <button type="button" onClick={toggleHistory} className="flex items-center justify-between w-full px-4 py-3 bg-gray-50 dark:bg-gray-800/50 text-left">
                      <h4 className="text-sm font-medium text-gray-700 dark:text-white/80 flex items-center">
                        Change History
                        <span className="ml-2 text-xs text-gray-500 dark:text-gray-400">
                          ({task.notes.length} {task.notes.length === 1 ? "entry" : "entries"})
                        </span>
                      </h4>
                      <span className="text-gray-500">{isHistoryOpen ? <LuChevronUp /> : <LuChevronDown />}</span>
                    </button>

                    {isHistoryOpen && (
                      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                        <div className="space-y-3 max-h-[200px] overflow-y-auto custom-scrollbar">
                          {task.notes.map((note, index) => (
                            <div key={index} className="bg-gray-50 dark:bg-gray-800/50 p-3 rounded-md text-xs">
                              <div className="flex justify-between mb-1">
                                <span className="font-medium text-gray-700 dark:text-white/70">{note.user?.username || `User ${note.userId}`}</span>
                                <span className="text-gray-500 dark:text-gray-400">{format(new Date(note.date), "MMM d, yyyy h:mm a")}</span>
                              </div>
                              <p className="text-gray-600 dark:text-gray-300">{note.note}</p>
                              {/* Conditionally show what changed */}
                              {note.statusChanged && note.status && (
                                <p className="text-gray-500 dark:text-gray-400 mt-1">
                                  Status changed from <span className="font-medium">{note.oldStatus ? getStatusDisplayName(note.oldStatus) : "Unknown"}</span> to{" "}
                                  <span className="font-medium">{getStatusDisplayName(note.status)}</span>
                                </p>
                              )}

                              {note.assigneeChanged && (
                                <p className="text-gray-500 dark:text-gray-400 mt-1">
                                  Assignee changed from <span className="font-medium">{getUsernameById(note.oldAssigneeId)}</span> to{" "}
                                  <span className="font-medium">{getUsernameById(note.newAssigneeId)}</span>
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
          <div className="flex flex-col items-center gap-6 px-2 mt-6 sm:flex-row sm:justify-between">
            <div className="flex items-center w-full gap-3 sm:w-auto">
              <button
                onClick={closeModal}
                type="button"
                className="flex w-full justify-center rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03] sm:w-auto"
              >
                Cancel
              </button>
              <button type="submit" className="flex w-full justify-center rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600 sm:w-auto">
                {task ? "Update" : "Create"} Task
              </button>
            </div>
          </div>
        </form>
      </Modal>
    </>
  );
};
