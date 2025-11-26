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
import { CreateUser } from "./Users";
import { formatDate } from "../../utils/dateFormat";

type User = {
  id: number;
  username: string;
  email: string;
  createdAt: Date;
  roleId: number;
  firstName: string;
  lastName: string;
  role?: {
    id: number;
    name: string;
    permissions: Record<string, Record<string, boolean>>;
    isGlobalAdmin: boolean;
  };
};

const UsersTable = () => {
  const [searchParams] = useSearchParams();
  const { data } = useFetchData<User[]>("users" + "?" + searchParams.toString());
  const { user: loggedInUser } = useAuth();

  const columns: GridColDef[] = [
    { field: "indexId", headerName: "No.", width: 70 },
    { field: "firstName", headerName: "First Name", flex: 1, width: 220 },
    { field: "username", headerName: "Username", flex: 1, width: 220 },
    {
      field: "whatsappNumber",
      headerName: "Whatsapp Number",
      width: 220,
    },
    {
      field: "role",
      headerName: "Role",
      width: 120,
      valueGetter: (params: { name: string }) => params.name,
    },
    {
      field: "createdAt",
      headerName: "Created At",
      width: 150,
      valueFormatter: (params) => formatDate(params),
    },
  ];

  if (loggedInUser?.role?.permissions?.user?.update || loggedInUser?.role?.permissions?.user?.delete) {
    columns.push({
      field: "actions",
      headerName: "Actions",
      width: 120,
      renderCell: (params) => <Actions user={params.row} />,
      sortable: false,
    });
  }

  return (
    <div style={{ height: "100%" }}>
      <div className="flex justify-between gap-2 py-4">
        <h4 className="flex items-center text-xl font-semibold text-black dark:text-white pb-5">Users</h4>
        <PermissionsWrapper feature="user" permission="create">
          <CreateUser>
            <Button size="sm">Add</Button>
          </CreateUser>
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
        rows={data?.map((user, i) => ({ ...user, indexId: i + 1 }))}
        columns={columns}
      />
    </div>
  );
};

export default UsersTable;

const Actions = ({ user }: { user: User }) => {
  const { mutateAsync } = useMutateData("users" + "/" + user.id, {}, "DELETE");
  const queryClient = useQueryClient();
  const deleteUser = async (id: number) => {
    try {
      await mutateAsync(id);
      queryClient.invalidateQueries({ queryKey: ["users"] });
      toast.success(`User (${user?.username}) Deleted successfully`);
    } catch (error) {
      console.log("Failed to delete user:", error);
    }
  };

  return (
    <div className="flex h-full items-center">
      <PermissionsWrapper feature="user" permission="read">
        <CreateUser user={user} disabled>
          <TailIconButton title="View User">
            <LuEye />
          </TailIconButton>
        </CreateUser>
      </PermissionsWrapper>
      <PermissionsWrapper feature="user" permission="update">
        <CreateUser user={user}>
          <TailIconButton title="Update User">
            <LuPencil />
          </TailIconButton>
        </CreateUser>
      </PermissionsWrapper>
      <PermissionsWrapper feature="user" permission="delete">
        <DeleteConfirmation onConfirm={() => deleteUser(user.id)}>
          <TailIconButton title="Delete User">
            <LuTrash2 />
          </TailIconButton>
        </DeleteConfirmation>
      </PermissionsWrapper>
    </div>
  );
};
