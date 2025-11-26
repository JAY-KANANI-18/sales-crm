import { DataGrid, GridColDef } from "@mui/x-data-grid";
import { useQueryClient } from "@tanstack/react-query";
import { LuEye, LuPencil, LuTrash2 } from "react-icons/lu";
import { useSearchParams } from "react-router";
import { toast } from "react-toastify";

import Button from "../../components/ui/button/Button";
import { DeleteConfirmation } from "../../components/UiExample/ModalExample/DefaultModal";
import { PermissionsWrapper } from "../../context/AuthContext";
import { useFetchData } from "../../hooks/useFetchData";
import { useMutateData } from "../../hooks/useMutateData";
import { TailIconButton } from "../UiElements/Buttons";
import { CreateStockCategory } from "./StockCategories";
import { formatDate } from "../../utils/dateFormat";

type StockCategory = {
  id: number;
  name: string;
  alias?: string;
  parentCategoryId?: number;
  parentCategory?: {
    id: number;
    name: string;
  };
  createdAt: Date;
  updatedAt: Date;
};

const StockCategoriesTable = () => {
  const [searchParams] = useSearchParams();
  const { data } = useFetchData<StockCategory[]>("stock-categories" + "?" + searchParams.toString());

  const columns: GridColDef[] = [
    { field: "indexId", headerName: "No.", width: 70 },
    { field: "name", headerName: "Name", flex: 1, width: 200 },
    { field: "alias", headerName: "Alias", width: 150 },
    {
      field: "parentCategory",
      headerName: "Parent Category",
      width: 180,
      renderCell: (params: any) => params?.row?.parentCategory?.name || "-",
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
      valueFormatter: (params: any) => new Date(params).toDateString(),
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 120,
      renderCell: (params: any) => <Actions stockCategory={params.row} />,
      sortable: false,
    },
  ];

  return (
    <div style={{ height: "100%" }}>
      <div className="flex justify-between gap-2 py-4">
        <h4 className="flex items-center text-xl font-semibold text-black dark:text-white pb-5">Stock Categories</h4>
        <PermissionsWrapper feature="stockCategory" permission="create">
          <CreateStockCategory>
            <Button size="sm">Add</Button>
          </CreateStockCategory>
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
        rows={
          data?.map((stockCategory, i) => ({
            ...stockCategory,
            id: stockCategory.id || `temp-id-${i}`,
            indexId: i + 1,
          })) || []
        }
        columns={columns}
        getRowId={(row) => row.id}
      />
    </div>
  );
};

export default StockCategoriesTable;

const Actions = ({ stockCategory }: { stockCategory: StockCategory }) => {
  const { mutateAsync } = useMutateData("stock-categories" + "/" + stockCategory.id, {}, "DELETE");
  const queryClient = useQueryClient();

  const deleteStockCategory = async (id: number) => {
    await mutateAsync(id);
    queryClient.invalidateQueries({ queryKey: ["stock-categories"] });
    toast.success(`Stock Category (${stockCategory?.name}) Deleted successfully`);
  };

  return (
    <div className="flex h-full items-center">
      <PermissionsWrapper feature="stockCategory" permission="read">
        <CreateStockCategory stockCategory={stockCategory} disabled>
          <TailIconButton title="View Stock Category">
            <LuEye />
          </TailIconButton>
        </CreateStockCategory>
      </PermissionsWrapper>
      <PermissionsWrapper feature="stockCategory" permission="update">
        <CreateStockCategory stockCategory={stockCategory}>
          <TailIconButton title="Update Stock Category">
            <LuPencil />
          </TailIconButton>
        </CreateStockCategory>
      </PermissionsWrapper>
      <PermissionsWrapper feature="stockCategory" permission="delete">
        <DeleteConfirmation onConfirm={() => deleteStockCategory(stockCategory.id)}>
          <TailIconButton title="Delete Stock Category">
            <LuTrash2 />
          </TailIconButton>
        </DeleteConfirmation>
      </PermissionsWrapper>
    </div>
  );
};
