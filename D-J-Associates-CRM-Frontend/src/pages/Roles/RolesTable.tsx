import { DataGrid, GridColDef } from "@mui/x-data-grid";
import { useQueryClient } from "@tanstack/react-query";
import { LuEye, LuPencil, LuTrash2 } from "react-icons/lu";
import { useSearchParams } from "react-router";
import { toast } from "react-toastify";

import Button from "../../components/ui/button/Button";
import { DeleteConfirmation } from "../../components/UiExample/ModalExample/DefaultModal";
import { PermissionsWrapper, useAuth } from "../../context/AuthContext";
import { useFetchData } from "../../hooks/useFetchData";
import { useMutateData } from "../../hooks/useMutateData";
import { TailIconButton } from "../UiElements/Buttons";
import { CreateRole } from "./CreateRole";
import { LogVisualizer } from "../../components/logVisulizer/LogVisulizer";
import { formatDate } from "../../utils/dateFormat";

type Role = {
  id: number;
  name: string;
  createdAt: Date;
  updatedAt: Date;
  roleId: number;
  permissions: Record<string, Record<string, boolean>>;
  isGlobalAdmin: boolean;
};

const RolesTable = () => {
  const [searchParams] = useSearchParams();
  const { data: roles } = useFetchData<Role[]>("roles" + "?" + searchParams.toString());

  const { user: loggedInUser } = useAuth();

  const columns: GridColDef[] = [
    { field: "id", headerName: "Id", width: 10 },
    { field: "name", headerName: "Role", width: 220, flex: 1 },
    {
      field: "createdAt",
      headerName: "Created At",
      width: 150,
      valueFormatter: (value) => formatDate(value),
    },
    {
      field: "updatedAt",
      headerName: "Updated At",
      width: 150,
      valueFormatter: (value) => formatDate(value),
    },
  ];

  if (loggedInUser?.role?.permissions?.role?.update || loggedInUser?.role?.permissions?.role?.delete) {
    columns.push({
      field: "actions",
      headerName: "Actions",
      width: 140,
      renderCell: (params) => <Actions role={params.row} />,
      sortable: false,
      disableColumnMenu: true,
    });
  }

  return (
    <div style={{ height: "100%" }}>
      <div className="flex justify-between gap-2 py-4">
        <h4 className="flex items-center text-xl font-semibold text-black dark:text-white pb-5">Roles</h4>
        <PermissionsWrapper feature="role" permission="create">
          <CreateRole>
            <Button size="sm">Add</Button>
          </CreateRole>
        </PermissionsWrapper>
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
        rows={roles || []}
        columns={columns}
      />
    </div>
  );
};

export default RolesTable;

const Actions = ({ role }: { role: Role }) => {
  console.log(" Actions | role:", role);

  const { mutateAsync } = useMutateData("roles" + "/" + role.id, {}, "DELETE");
  const queryClient = useQueryClient();
  const deleteRole = async (id: number) => {
    try {
      await mutateAsync(id);
      queryClient.invalidateQueries({ queryKey: ["roles"] });
      toast.success(`Role (${role?.name}) Deleted successfully`);
    } catch (error) {
      console.log("Failed to delete role:", error);
    }
  };

  return (
    <div className="flex h-full items-center" key={role.id}>
      <PermissionsWrapper feature="role" permission="read">
        <CreateRole role={role} disabled>
          <TailIconButton title="View Role">
            <LuEye />
          </TailIconButton>
        </CreateRole>
      </PermissionsWrapper>
      {!role.isGlobalAdmin && (
        <>
          <PermissionsWrapper feature="role" permission="update">
            <CreateRole role={role}>
              <TailIconButton title="Update Role">
                <LuPencil />
              </TailIconButton>
            </CreateRole>
          </PermissionsWrapper>
          <PermissionsWrapper feature="role" permission="delete">
            <DeleteConfirmation onConfirm={() => deleteRole(role.id)}>
              <TailIconButton title="Delete Role">
                <LuTrash2 />
              </TailIconButton>
            </DeleteConfirmation>
          </PermissionsWrapper>
        </>
      )}
      <LogVisualizer id={role.id} variant="role" />
    </div>
  );
};
