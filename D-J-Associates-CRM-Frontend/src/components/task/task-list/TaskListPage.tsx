import { useEffect, useState } from "react";

import { useFetchData } from "../../../hooks/useFetchData";
import TaskHeader from "../TaskHeader";
import TaskLane from "./TaskLane";
import { StatusEnum, Task } from "./types/Task";

// const DEFAULT_ORDER_INCREMENT = 65536;

const lanes: StatusEnum[] = [StatusEnum.TODO, StatusEnum.IN_PROGRESS, StatusEnum.COMPLETED, StatusEnum.ON_HOLD, StatusEnum.CANCELED];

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

export default function TaskList() {
  const [tasks, setTasks] = useState<Task[]>([]);

  const { data: tasksData } = useFetchData<Task[]>("tasks");

  useEffect(() => {
    if (tasksData) setTasks(tasksData);
  }, [tasksData]);

  // const [dragging, setDragging] = useState<string | null>(null);

  // const updateTask = async (id: string, data: Partial<Task>) => {
  //   const token = localStorage.getItem("token");
  //   const response = await apiClient.request({
  //     url: "tasks/" + id,
  //     data,
  //     headers: {
  //       Authorization: token ? `Bearer ${token}` : "",
  //     },
  //     method: "PUT",
  //   });
  //   return response.data;
  // };

  // const handleDragStart = (
  //   _: React.DragEvent<HTMLDivElement>,
  //   taskId: string
  // ) => {
  //   setDragging(taskId);
  // };

  // const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
  //   e.preventDefault();
  // };

  // const handleDrop = (
  //   e: React.DragEvent<HTMLDivElement>,
  //   targetStatus: StatusEnum
  // ) => {
  //   e.preventDefault();
  //   if (dragging === null) return;

  //   const draggedTaskId = dragging;
  //   setDragging(null);

  //   const draggedTask = tasks.find((task) => task.id === draggedTaskId);
  //   if (!draggedTask) return;

  //   const targetLaneTasks = tasks
  //     .filter(
  //       (task) => task.status === targetStatus && task.id !== draggedTaskId
  //     )
  //     .sort((a, b) => a.order - b.order);

  //   const dropY = e.clientY;
  //   let newOrder: number;

  //   const droppedIndex = targetLaneTasks.findIndex((task) => {
  //     const taskElement = document.getElementById(`task-${task.id}`);
  //     if (!taskElement) return false;
  //     const rect = taskElement.getBoundingClientRect();
  //     const taskMiddleY = rect.top + rect.height / 2;
  //     return dropY < taskMiddleY;
  //   });

  //   if (droppedIndex === -1) {
  //     const lastTask = targetLaneTasks[targetLaneTasks.length - 1];
  //     newOrder = lastTask
  //       ? lastTask.order + DEFAULT_ORDER_INCREMENT
  //       : DEFAULT_ORDER_INCREMENT;
  //   } else if (droppedIndex === 0) {
  //     const firstTask = targetLaneTasks[0];
  //     newOrder = firstTask.order / 2;
  //   } else {
  //     const prevTask = targetLaneTasks[droppedIndex - 1];
  //     const nextTask = targetLaneTasks[droppedIndex];
  //     newOrder = (prevTask.order + nextTask.order) / 2;
  //   }

  //   newOrder = Math.floor(newOrder);
  //   if (newOrder <= 0) {
  //     if (droppedIndex === 0 && targetLaneTasks.length > 0) {
  //       newOrder = targetLaneTasks[0].order / 2;
  //     }
  //     if (newOrder <= 0) {
  //       newOrder = DEFAULT_ORDER_INCREMENT / 1024;
  //     }
  //     newOrder = Math.max(1, Math.floor(newOrder));
  //   }

  //   updateTask(draggedTaskId, { status: targetStatus, order: newOrder });

  //   setTasks((prevTasks) =>
  //     prevTasks.map((task) =>
  //       task.id === draggedTaskId
  //         ? { ...task, status: targetStatus, order: newOrder }
  //         : task
  //     )
  //   );
  // };

  const getTasksForLane = (laneStatus: StatusEnum): Task[] => {
    return tasks.filter((task) => task.status === laneStatus).sort((a, b) => a.order - b.order);
  };

  const [selectedGroup, setSelectedGroup] = useState<string>("All");

  return (
    <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
      <TaskHeader tasks={tasks} selectedGroup={selectedGroup} setSelectedGroup={setSelectedGroup} />
      <div className="p-4 space-y-8 border-t border-gray-200 mt-7 dark:border-gray-800 sm:mt-0 xl:p-6">
        {lanes
          .filter((l) => {
            if (selectedGroup === "All") return true;
            return l === selectedGroup;
          })
          .map((lane) => (
            <TaskLane
              key={lane}
              lane={lane}
              laneTitle={getStatusDisplayName(lane)}
              tasks={getTasksForLane(lane)}
              // onDragOver={handleDragOver}
              // onDrop={(e) => handleDrop(e, lane)}
              // onDragStart={handleDragStart}
            />
          ))}
      </div>
    </div>
  );
}
