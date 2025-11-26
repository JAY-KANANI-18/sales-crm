import { DataGrid, GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import { useQueryClient } from "@tanstack/react-query";
import { LuChevronRight, LuEye, LuPencil, LuTrash2 } from "react-icons/lu";
import { useSearchParams } from "react-router";
import { toast } from "react-toastify";
import { useState } from "react";

import Button from "../../components/ui/button/Button";
import { DeleteConfirmation } from "../../components/UiExample/ModalExample/DefaultModal";
import { PermissionsWrapper } from "../../context/AuthContext";
import { useFetchData } from "../../hooks/useFetchData";
import { useMutateData } from "../../hooks/useMutateData";
import { TailIconButton } from "../UiElements/Buttons";
import { CreateStockGroup, StockGroup } from "./StockGroups";
import { LogVisualizer } from "../../components/logVisulizer/LogVisulizer";
import { formatDate } from "../../utils/dateFormat";

const StockGroupsTable = () => {
  const [searchParams] = useSearchParams();
  const { data } = useFetchData<StockGroup[]>("stock-groups" + "?" + searchParams.toString());
  const [expandedRows, setExpandedRows] = useState<Record<number, boolean>>({});

  const toggleRow = (id: number) => {
    setExpandedRows((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Build a tree from flat data
  const buildTree = (flat: any[]) => {
    const map: Record<number, any> = {};
    flat?.forEach((item) => {
      map[item.id] = { ...item, childGroups: [] };
    });
    const roots: any[] = [];
    flat?.forEach((item) => {
      if (item.parentGroupId && map[item.parentGroupId]) {
        map[item.parentGroupId].childGroups.push(map[item.id]);
      } else {
        roots.push(map[item.id]);
      }
    });
    return roots;
  };

  const treeRows = buildTree(data || []);

  // Recursively flatten tree for DataGrid
  const flattenRows = (nodes: any[], parentId: number | null = null, parentInfo: any = null, depth = 0): any[] => {
    if (!nodes) return [];
    return nodes.flatMap((node) => {
      const row = { ...node, parent: parentId, parentInfo, depth };
      const children = expandedRows[node.id] && node.childGroups?.length
        ? flattenRows(node.childGroups, node.id, node, depth + 1)
        : [];
      return [row, ...children];
    });
  };

  const rows = flattenRows(treeRows);

  const columns: GridColDef[] = [
    {
      field: "expandIcon",
      headerName: "",
      width: 50,
      sortable: false,
      renderCell: (params: { row: StockGroup & { depth?: number } }) => {
        if (!params.row?.childGroups?.length) return <></>;
        return (
          <button onClick={() => toggleRow(params.row.id)} className="p-3 pl-1" style={{ marginLeft: (params.row.depth || 0) * 16 }}>
            {!expandedRows[params.row.id] ? <LuChevronRight /> : <LuChevronRight className="rotate-90" />}
          </button>
        );
      },
    },
    {
      field: "name",
      headerName: "Name",
      flex: 1,
      width: 200,
      renderCell: (params: { row: StockGroup & { depth?: number } }) => (
        <div className="flex items-center" style={{ marginLeft: (params.row.depth || 0) * 16 }}>
          <div className={`w-1 h-6 rounded-full mr-3 ${params.row.depth === 0 ? 'bg-blue-500' :
            params.row.depth === 1 ? 'bg-green-500' :
              'bg-purple-500'
            }`} />
          <span className="font-medium">{params.row.name}</span>
        </div>
      ),
    },
    {
      field: "childGroups",
      headerName: "Child Groups",
      width: 150,
      renderCell: (params: GridRenderCellParams) => params.row?.childGroups?.length || "-",
    },
    { field: "alias", headerName: "Alias", width: 150 },
    {
      field: "parentGroup",
      headerName: "Parent Group",
      width: 180,
      renderCell: (params: GridRenderCellParams) => params.row?.parentGroup?.name || "-",
    },
    {
      field: "createdAt",
      headerName: "Created At",
      width: 150,
      renderCell: (params: GridRenderCellParams) => formatDate(params.row.createdAt),
    },
    {
      field: "updatedAt",
      headerName: "Updated At",
      width: 150,
      renderCell: (params: GridRenderCellParams) => formatDate(params.row.updatedAt),
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 150,
      renderCell: (params: any) => <Actions stockGroup={params.row} />,
      sortable: false,
    },
  ];

  return (
    <div style={{ height: "100%" }}>
      <div className="flex justify-between gap-2 py-4">
        <h4 className="flex items-center text-xl font-semibold text-black dark:text-white pb-5">Stock Groups</h4>
        <PermissionsWrapper feature="stockGroup" permission="create">
          <CreateStockGroup>
            <Button size="sm">Add</Button>
          </CreateStockGroup>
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
        rows={rows}
        columns={columns}
        getRowClassName={(params) => {
          const depth = params.row.depth || 0;
          return `depth-${depth} ${params.row.parent ? "sub-row !bg-gray-50" : ""}`;
        }}
        sx={{
          '& .MuiDataGrid-cell': {
            borderBottom: '1px solid #e5e7eb',
          },
          '& .MuiDataGrid-columnHeaders': {
            backgroundColor: '#f9fafb',
            borderBottom: '2px solid #e5e7eb',
          },
        }}
      />
    </div>
  );
};

export default StockGroupsTable;

const Actions = ({ stockGroup }: { stockGroup: StockGroup }) => {
  const { mutateAsync } = useMutateData("stock-groups" + "/" + stockGroup.id, {}, "DELETE");
  const queryClient = useQueryClient();

  const deleteStockGroup = async (id: number) => {
    try {
      await mutateAsync(id);
      queryClient.invalidateQueries({ queryKey: ["stock-groups"] });
      toast.success(`Stock Group (${stockGroup?.name}) Deleted successfully`);
    } catch (error) {
      // Error is already handled by useMutateData hook
      console.log("Failed to delete stock group:", error);
    }
  };

  return (
    <div className="flex h-full items-center">
      <PermissionsWrapper feature="stockGroup" permission="read">
        <CreateStockGroup stockGroup={stockGroup} disabled>
          <TailIconButton title="View Stock Group">
            <LuEye />
          </TailIconButton>
        </CreateStockGroup>
      </PermissionsWrapper>
      <PermissionsWrapper feature="stockGroup" permission="update">
        <CreateStockGroup stockGroup={stockGroup}>
          <TailIconButton title="Update Stock Group">
            <LuPencil />
          </TailIconButton>
        </CreateStockGroup>
      </PermissionsWrapper>
      <PermissionsWrapper feature="stockGroup" permission="delete">
        <DeleteConfirmation onConfirm={() => deleteStockGroup(stockGroup.id)}>
          <TailIconButton title="Delete Stock Group">
            <LuTrash2 />
          </TailIconButton>
        </DeleteConfirmation>
      </PermissionsWrapper>
      <LogVisualizer id={stockGroup.id} variant="stockGroup" />
    </div>
  );
};
