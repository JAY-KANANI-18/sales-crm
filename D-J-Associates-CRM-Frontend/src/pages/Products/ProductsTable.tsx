import { Virtuoso } from "react-virtuoso";
import { useNavigate, useSearchParams } from "react-router";
import { useEffect, useState } from "react";
import { LuEye, LuPencil, LuTrash2 } from "react-icons/lu";
import { toast } from "react-toastify";
import { useQueryClient } from "@tanstack/react-query";

import Button from "../../components/ui/button/Button";
import { DeleteConfirmation } from "../../components/UiExample/ModalExample/DefaultModal";
import { PermissionsWrapper } from "../../context/AuthContext";
import { useFetchData } from "../../hooks/useFetchData";
import { useMutateData } from "../../hooks/useMutateData";
import { TailIconButton } from "../UiElements/Buttons";
import { LogVisualizer } from "../../components/logVisulizer/LogVisulizer";

type Product = {
  id: number;
  name: string;
  alias?: string;
  partNo?: string;
  description?: string;
  stockGroup?: { id: number; name: string };
  stockCategory?: { id: number; name: string };
  unit?: { id: number; name: string };
  gstApplicable: boolean;
  taxabilityType: "EXEMPT" | "NIL_RATED" | "NON_GST" | "TAXABLE";
  gstRate?: number;
  stock?: number;
  createdAt: Date;
};

interface ProductsResponse {
  items: Product[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

const formatTaxabilityType = (type: string): string => {
  switch (type) {
    case "EXEMPT":
      return "Exempt";
    case "NIL_RATED":
      return "Nil Rated";
    case "NON_GST":
      return "Non GST";
    case "TAXABLE":
      return "Taxable";
    default:
      return type;
  }
};

const ProductsTable = () => {
  const navigate = useNavigate();
  const pageSize = 20;
  const [searchParams] = useSearchParams();

  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<Product[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isFetching, setIsFetching] = useState(false);

  const { data } = useFetchData<ProductsResponse>(`products?page=${page}&pageSize=${pageSize}&${searchParams.toString()}`);

  useEffect(() => {
    // Reset page and rows when searchParams change
    setPage(1); // Reset page to 1 (assuming pagination starts at 1)
    setRows([]); // Clear existing rows
  }, [searchParams]);

  useEffect(() => {
    if (data) {
      setRows((prev) => [...prev, ...data.items]);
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
        <h4 className="text-xl font-semibold">Products</h4>
        <PermissionsWrapper feature="product" permission="create">
          <Button size="sm" onClick={() => navigate("/products/create")}>
            Add
          </Button>
        </PermissionsWrapper>
      </div>

      <div className="border rounded-md">
        <div className="grid grid-cols-11 gap-2 font-semibold bg-gray-200 p-2">
          <div>id</div>
          <div className="col-span-2">Name</div>
          <div>Alias</div>
          <div>Stock Group</div>
          <div>Stock Category</div>
          <div>Unit</div>
          <div>GST</div>
          <div>Tax Type</div>
          <div>GST Rate</div>
          <div className="text-center">Actions</div>
        </div>

        <Virtuoso
          style={{ height: "calc(100vh - 250px)" }}
          data={rows}
          endReached={loadMore}
          overscan={200}
          itemContent={(index, product) => (
            <div className="grid grid-cols-11 gap-2 border-b px-2 py-3 items-center text-sm">
              <div>{product.id}</div>
              <div className="col-span-2">{product.name}</div>
              <div>{product.alias ?? "-"}</div>
              <div>{product.stockGroup?.name ?? "-"}</div>
              <div>{product.stockCategory?.name ?? "-"}</div>
              <div>{product.unit?.name ?? "-"}</div>
              <div>{product.gstApplicable ? "Yes" : "No"}</div>
              <div>{formatTaxabilityType(product.taxabilityType)}</div>
              <div>{product.gstRate ? `${product.gstRate}%` : "-"}</div>
              <div className="flex justify-center">
                <Actions product={product} />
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

export default ProductsTable;

const Actions = ({ product }: { product: Product }) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { mutateAsync } = useMutateData("products/" + product.id, {}, "DELETE");

  const deleteProduct = async () => {
    try {
      await mutateAsync(product.id);
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success(`Deleted product: ${product.name}`);
    } catch (err) {
      console.log(err);
      toast.error("Failed to delete product");
    }
  };

  return (
    <div className="flex gap-2">
      <PermissionsWrapper feature="product" permission="read">
        <TailIconButton title="View Product" onClick={() => navigate(`/products/view/${product.id}`)}>
          <LuEye />
        </TailIconButton>
      </PermissionsWrapper>
      <PermissionsWrapper feature="product" permission="update">
        <TailIconButton title="Update Product" onClick={() => navigate(`/products/update/${product.id}`)}>
          <LuPencil />
        </TailIconButton>
      </PermissionsWrapper>
      <PermissionsWrapper feature="product" permission="delete">
        <DeleteConfirmation onConfirm={deleteProduct}>
          <TailIconButton title="Delete Product">
            <LuTrash2 />
          </TailIconButton>
        </DeleteConfirmation>
      </PermissionsWrapper>
      <LogVisualizer id={product.id} variant="product" />
    </div>
  );
};
