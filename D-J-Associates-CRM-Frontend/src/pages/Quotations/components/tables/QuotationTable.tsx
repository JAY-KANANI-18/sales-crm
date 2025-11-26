import { Virtuoso } from "react-virtuoso";
import { useNavigate, useSearchParams } from "react-router";
import { LuCopy, LuEye, LuPencil, LuTrash2 } from "react-icons/lu";
import { toast } from "react-toastify";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import Button from "../../../../components/ui/button/Button";
import { DeleteConfirmation } from "../../../../components/UiExample/ModalExample/DefaultModal";
import { PermissionsWrapper, User } from "../../../../context/AuthContext";
import { TailIconButton } from "../../../UiElements/Buttons";
import { formatDate } from "../../../../utils/dateFormat";
import { useFetchData } from "../../../../hooks/useFetchData";
import { Product } from "../../../Products/CreateProduct";
import { Lager } from "../../../Ledgers/Ledgers";
import { useMutateData } from "../../../../hooks/useMutateData";

export enum QuotationStatus {
  DRAFT = "DRAFT",
  UNDER_REVIEW = "UNDER_REVIEW",
  APPROVED = "APPROVED",
  CORRECTION_REQUIRED = "CORRECTION_REQUIRED",
  SENT_TO_CUSTOMER = "SENT_TO_CUSTOMER",
  WON = "WON",
  LOST = "LOST",
  REVISED = "REVISED",
}

export type LineItem = {
  id: number;
  quotationId: number;
  quotation: Quotation;

  productId: number;
  product: Product;

  quantity: number;
  rate: number;
  discount?: number | null;
  description?: string | null;
};

export type Quotation = {
  id: number;
  customerId: number;
  customer: Lager;
  status: QuotationStatus;

  createdAt: Date;
  updatedAt: Date;

  assignedToId?: number | null;
  assignedTo?: User | null;

  approvedById?: number | null;
  approvedBy?: User | null;

  date: Date;
  referenceDate: Date;
  source?: string | null;
  termsAndConditions: any; // `Json` maps to `any` by default
  notes?: string | null;

  createdById?: number | null;
  createdBy?: User | null;

  updatedById?: number | null;
  updatedBy?: User | null;

  originalQuotationId?: number | null;
  originalQuotation?: Quotation | null;
  revisedQuotations: Quotation[];

  countOfRevisedQuote: number;
  isObsolete: boolean;
  obsoleteAt?: Date | null;
  obsoleteById?: number | null;
  obsoleteBy?: User | null;

  lineItems: LineItem[];

  quotationNumber: string;

  userId?: number | null;
  User?: User | null;
  customerName?: string;
};

interface QuotationsResponse {
  items: Quotation[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

const QuotationTable = () => {
  const navigate = useNavigate();
  const pageSize = 20;
  const [searchParams] = useSearchParams();

  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<Quotation[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isFetching, setIsFetching] = useState(false);

  const { data } = useFetchData<QuotationsResponse>(`quotations?page=${page}&pageSize=${pageSize}&${searchParams.toString()}`);

  useEffect(() => {
    // Reset page and rows when searchParams change
    setPage(1); // Reset page to 1 (assuming pagination starts at 1)
    setRows([]); // Clear existing rows
  }, [searchParams]);

  useEffect(() => {
    if (data) {
      const mappedData = data?.items?.map((q, i) => {
        return {
          ...q,
          customerName: q?.customer?.name,
          date: q?.date,
          status: q?.status,
          indexId: i + 1,
          quotationNumber: q?.quotationNumber,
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
        <h4 className="text-xl font-semibold">Quotations</h4>
        <PermissionsWrapper feature="product" permission="create">
          <Button size="sm" onClick={() => navigate("/quotations/create")}>
            Add
          </Button>
        </PermissionsWrapper>
      </div>

      <div className="border rounded-md">
        <div className="grid grid-cols-7 gap-2 font-semibold bg-gray-200 p-2">
          <div>id</div>
          <div className="col-span-2">Quotation No</div>
          <div>Customer</div>
          <div>Date</div>
          <div>Status</div>
          <div className="text-center">Actions</div>
        </div>

        <Virtuoso
          style={{ height: "calc(100vh - 250px)" }}
          data={rows}
          endReached={loadMore}
          overscan={200}
          itemContent={(index, quotation) => (
            <div className="grid grid-cols-7 gap-2 border-b px-2 py-3 items-center text-sm">
              <div>{quotation.id}</div>
              <div className="col-span-2">{quotation.quotationNumber}</div>
              <div>{quotation.customerName ?? "-"}</div>
              <div>{quotation?.date ? formatDate(quotation?.date).toString() : "-"}</div>
              <div>{quotation.status ?? "-"}</div>
              <div className="flex justify-center">
                <Actions quotation={quotation} />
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

const Actions = ({ quotation }: { quotation: Quotation }) => {
  const navigate = useNavigate();
  const { mutateAsync } = useMutateData("quotations" + "/" + quotation.id, {}, "DELETE");
  const queryClient = useQueryClient();
  const deleteQuotation = async (id: number) => {
    try {
      await mutateAsync(id);
      queryClient.invalidateQueries({ queryKey: ["quotations"] });
      toast.success(`Quotation (${quotation?.quotationNumber}) Deleted successfully`);
    } catch (error) {
      console.log("Failed to delete quotation:", error);
    }
  };

  return (
    <div className="flex h-full items-center">
      <PermissionsWrapper feature="quotation" permission="create">
        <TailIconButton
          title="Duplicate Quotation"
          onClick={() => {
            navigate(`/quotations/create`, {
              state: {
                quotation: {
                  ...quotation,
                  customerId: undefined,
                  customer: undefined,
                  id: undefined,
                  createdAt: undefined,
                  updatedAt: undefined,
                  createdById: undefined,
                  createdBy: undefined,
                  updatedById: undefined,
                  updatedBy: undefined,
                },
              },
            });
          }}
        >
          <LuCopy />
        </TailIconButton>
      </PermissionsWrapper>
      <PermissionsWrapper feature="quotation" permission="read">
        <TailIconButton title="View Quotation" onClick={() => navigate(`/quotations/view/${quotation.id}`)}>
          <LuEye />
        </TailIconButton>
      </PermissionsWrapper>
      <PermissionsWrapper feature="quotation" permission="update">
        <TailIconButton title="Update Quotation" onClick={() => navigate(`/quotations/update/${quotation.id}`)}>
          <LuPencil />
        </TailIconButton>
      </PermissionsWrapper>
      <PermissionsWrapper feature="quotation" permission="delete">
        <DeleteConfirmation onConfirm={() => deleteQuotation(quotation.id)}>
          <TailIconButton title="Delete Quotation">
            <LuTrash2 />
          </TailIconButton>
        </DeleteConfirmation>
      </PermissionsWrapper>
      {/* <LogVisualizer id={quotation.id} variant="quotation" /> */}
    </div>
  );
};

export default QuotationTable;
