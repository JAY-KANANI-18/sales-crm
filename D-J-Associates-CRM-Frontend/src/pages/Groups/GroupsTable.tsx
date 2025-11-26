import { DataGrid, GridColDef } from "@mui/x-data-grid";
import { useQueryClient } from "@tanstack/react-query";
import { LuEye, LuPencil, LuTrash2 } from "react-icons/lu";
import { useSearchParams } from "react-router";
import { toast } from "react-toastify";
import { useState } from "react";

import Button from "../../components/ui/button/Button";
import { DeleteConfirmation } from "../../components/UiExample/ModalExample/DefaultModal";
import { PermissionsWrapper } from "../../context/AuthContext";
import { useFetchData } from "../../hooks/useFetchData";
import { useMutateData } from "../../hooks/useMutateData";
import { TailIconButton } from "../UiElements/Buttons";
import { CreateGroup, GroupType } from "./CreateGroup";
import { LogVisualizer } from "../../components/logVisulizer/LogVisulizer";
import { formatDate } from "../../utils/dateFormat";

type Group = {
  id: number;
  name: string;
  alias?: string;
  type: GroupType;
  createdAt: Date;
  updatedAt: Date;
};

const formatGroupType = (type: string): string => {
  switch (type) {
    case "LEDGER_TYPE":
      return "Ledger Type";
    case "STATE":
      return "State";
    case "COUNTRY":
      return "Country";
    case "UNIT":
      return "Unit";
    case "BUSINESS_TYPE":
      return "Business Type";
    case "INDUSTRY_TYPE":
      return "Industry Type";
    default:
      return type;
  }
};

const searchQuery = (type: string) => {
  return `type=${type}`;
};

const GroupsTable = () => {
  const [searchParams] = useSearchParams();
  const [activeFilter, setActiveFilter] = useState<string>("LEDGER_TYPE");

  const { data } = useFetchData<Group[]>("groups?" + searchParams.toString() + "&" + searchQuery(activeFilter));

  const filters = [
    { key: "LEDGER_TYPE", label: "Ledger Type" },
    { key: "STATE", label: "State" },
    { key: "COUNTRY", label: "Country" },
    { key: "UNIT", label: "Unit" },
    { key: "BUSINESS_TYPE", label: "Business Type" },
    { key: "INDUSTRY_TYPE", label: "Industry Type" },
  ];

  const columns: GridColDef[] = [
    { field: "indexId", headerName: "No.", width: 70 },
    { field: "name", headerName: "Name", flex: 1, width: 200 },
    { field: "alias", headerName: "Alias", width: 150 },
    {
      field: "type",
      headerName: "Type",
      width: 150,
      valueFormatter: (params: any) => formatGroupType(params.value),
    },
    {
      field: "createdAt",
      headerName: "Created At",
      width: 150,
      valueFormatter: (params: any) => formatDate(params),
    },
    {
      field: "updatedAt",
      headerName: "Updated At",
      width: 150,
      valueFormatter: (params: any) => formatDate(params),
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 150,
      renderCell: (params) => <Actions group={params.row as Group} />,
      sortable: false,
    },
  ];

  const getFilterClasses = (key: string) =>
    `px-3 py-1.5 text-sm rounded-full cursor-pointer border w-max ${
      activeFilter === key ? "bg-brand-500 text-white shadow-theme-xs hover:bg-brand-600 disabled:bg-brand-300" : "bg-brand-50 text-brand-600 border-brand-200 hover:bg-brand-100"
    }`;

  return (
    <div style={{ height: "100%" }}>
      <div className="flex justify-between gap-2 py-4">
        <h4 className="flex items-center text-xl font-semibold text-black dark:text-white pb-1">Groups</h4>
        <PermissionsWrapper feature="group" permission="create">
          <CreateGroup>
            <Button size="sm">Add</Button>
          </CreateGroup>
        </PermissionsWrapper>
      </div>
      <div className="flex gap-3 mb-4">
        {filters.map(({ key, label }) => (
          <div
            key={key}
            className={getFilterClasses(key)}
            onClick={() => {
              const newFilter = activeFilter === key ? "All" : key;
              console.log(`Filter changed from ${activeFilter} to ${newFilter}`);
              setActiveFilter(newFilter);
            }}
          >
            {label}
          </div>
        ))}
      </div>

      <DataGrid
        initialState={{
          pagination: {
            paginationModel: {
              pageSize: 10,
            },
          },
        }}
        pageSizeOptions={[10]}
        rows={
          data?.map((group, i) => ({
            ...group,
            id: group.id || i, // Ensure `id` field exists
            indexId: i + 1,
          })) || []
        }
        columns={columns}
        autoHeight
      />
    </div>
  );
};

export default GroupsTable;

const Actions = ({ group }: { group: Group }) => {
  const { mutateAsync } = useMutateData("groups" + "/" + group.id, {}, "DELETE");
  const queryClient = useQueryClient();

  const deleteGroup = async (id: number) => {
    try {
      await mutateAsync(id);
      queryClient.invalidateQueries({ queryKey: ["groups"] });
      toast.success(`Group (${group?.name}) Deleted successfully`);
    } catch (error) {
      console.log("Failed to delete group:", error);
    }
  };

  return (
    <div className="flex h-full items-center">
      <PermissionsWrapper feature="group" permission="read">
        <CreateGroup group={group} disabled>
          <TailIconButton title="View Group">
            <LuEye />
          </TailIconButton>
        </CreateGroup>
      </PermissionsWrapper>
      <PermissionsWrapper feature="group" permission="update">
        <CreateGroup group={group}>
          <TailIconButton title="Update Group">
            <LuPencil />
          </TailIconButton>
        </CreateGroup>
      </PermissionsWrapper>
      <PermissionsWrapper feature="group" permission="delete">
        <DeleteConfirmation onConfirm={() => deleteGroup(group.id)}>
          <TailIconButton title="Delete Group">
            <LuTrash2 />
          </TailIconButton>
        </DeleteConfirmation>
      </PermissionsWrapper>
      <LogVisualizer id={group.id} variant="group" />
    </div>
  );
};
