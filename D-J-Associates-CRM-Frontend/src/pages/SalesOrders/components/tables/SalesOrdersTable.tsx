import { Virtuoso } from "react-virtuoso";
import { useNavigate, useSearchParams } from "react-router";
import { LuEye, LuPencil, LuTrash2 } from "react-icons/lu";
import { toast } from "react-toastify";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import Button from "../../../../components/ui/button/Button";
import { DeleteConfirmation } from "../../../../components/UiExample/ModalExample/DefaultModal";
import { PermissionsWrapper } from "../../../../context/AuthContext";
import { TailIconButton } from "../../../UiElements/Buttons";
import { formatDate } from "../../../../utils/dateFormat";
import { useFetchData } from "../../../../hooks/useFetchData";
import { SalesOrder } from "../../types/types";
import { useMutateData } from "../../../../hooks/useMutateData";

interface SalesOrderResponse {
  items: SalesOrder[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

const SalesOrdersTable = () => {
  const navigate = useNavigate();
  const pageSize = 20;
  const [searchParams] = useSearchParams();

  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<SalesOrder[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isFetching, setIsFetching] = useState(false);

  const { data } = useFetchData<SalesOrderResponse>(`sales-orders?page=${page}&pageSize=${pageSize}&${searchParams.toString()}`);

  useEffect(() => {
    // Reset page and rows when searchParams change
    setPage(1); // Reset page to 1 (assuming pagination starts at 1)
    setRows([]); // Clear existing rows
  }, [searchParams]);

  useEffect(() => {
    if (data) {
      const items = data?.items ?? [];
      const mappedData = items?.map((order, i) => {
        return {
          ...order,
          customerName: order?.customer?.name,
          status: order?.status,
          indexId: i + 1,
          salesOrderNumber: order?.soNumber,
        };
      });
      setRows((prev) => [...prev, ...mappedData]);
      setTotalCount(data.total);
      setIsFetching(false);
    }
  }, [data]);

  const loadMore = () => {
    if (!isFetching && rows.length < totalCount) {
      setIsFetching(true);
      setPage((prev) => prev + 1);
    }
  };

  return (
    <div className="p-4">
      <div className="flex justify-between gap-2 py-4">
        <h4 className="text-xl font-semibold">Sales Order</h4>
        <PermissionsWrapper feature="product" permission="create">
          <Button size="sm" onClick={() => navigate("/sales-orders/create")}>
            Add
          </Button>
        </PermissionsWrapper>
      </div>

      <div className="border rounded-md">
        <div className="grid grid-cols-7 gap-2 font-semibold bg-gray-200 p-2">
          <div>id</div>
          <div className="col-span-2">Sales Order No</div>
          <div>Customer</div>
          <div>SO Date</div>
          <div>Status</div>
          <div className="text-center">Actions</div>
        </div>

        <Virtuoso
          style={{ height: "calc(100vh - 250px)" }}
          data={rows}
          endReached={loadMore}
          overscan={200}
          itemContent={(index, so) => (
            <div className="grid grid-cols-7 gap-2 border-b px-2 py-3 items-center text-sm">
              <div>{so.id}</div>
              <div className="col-span-2">{so.soNumber}</div>
              <div>{so.customerName ?? "-"}</div>
              <div>{so?.date ? formatDate(so?.date).toString() : "-"}</div>
              <div>{so.status ?? "-"}</div>
              <div className="flex justify-center">
                <Actions salesOrder={so} />
              </div>
            </div>
          )}
          components={{
            Footer: () => (
              <div style={{ padding: "10px", textAlign: "center" }}>
                {(() => {
                  if (isFetching) return "Loading more products...";
                  if (rows.length >= totalCount) return "No more products";
                  return "";
                })()}
              </div>
            ),
          }}
        />
      </div>
    </div>
  );
};

const Actions = ({ salesOrder }: { salesOrder: SalesOrder }) => {
  const navigate = useNavigate();
  const { mutateAsync } = useMutateData("sales-orders" + "/" + salesOrder.id, {}, "DELETE");
  const queryClient = useQueryClient();
  const deleteSalesOrder = async (id: number) => {
    try {
      await mutateAsync(id);
      queryClient.invalidateQueries({ queryKey: ["sales-orders"] });
      toast.success(`Sales Order (${salesOrder?.salesOrderNumber}) Deleted successfully`);
    } catch (error) {
      console.log("Failed to delete sales order:", error);
    }
  };

  return (
    <div className="flex h-full items-center">
      <PermissionsWrapper feature="sales-order" permission="read">
        <TailIconButton title="View Sales Order" onClick={() => navigate(`/sales-orders/view/${salesOrder.id}`)}>
          <LuEye />
        </TailIconButton>
      </PermissionsWrapper>
      <PermissionsWrapper feature="sales-order" permission="update">
        <TailIconButton title="Update Sales Order" onClick={() => navigate(`/sales-orders/update/${salesOrder.id}`)}>
          <LuPencil />
        </TailIconButton>
      </PermissionsWrapper>
      <PermissionsWrapper feature="sales-order" permission="delete">
        <DeleteConfirmation onConfirm={() => salesOrder?.id && deleteSalesOrder(salesOrder.id)}>
          <TailIconButton title="Delete Sales Order">
            <LuTrash2 />
          </TailIconButton>
        </DeleteConfirmation>
      </PermissionsWrapper>
    </div>
  );
};

export default SalesOrdersTable;
