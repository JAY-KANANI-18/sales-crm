import { Virtuoso } from "react-virtuoso";
import { useEffect, useMemo, useState } from "react";
import { LuEye, LuPencil, LuTrash2 } from "react-icons/lu";
import { useNavigate, useSearchParams } from "react-router";

import { LogVisualizer } from "../../components/logVisulizer/LogVisulizer";
import Button from "../../components/ui/button/Button";
import { PermissionsWrapper } from "../../context/AuthContext";
import { useFetchData } from "../../hooks/useFetchData";
import { TailIconButton } from "../UiElements/Buttons";
import DeleteLedger from "./DeleteLedger";
import { formatDate } from "../../utils/dateFormat";

type AlterAddress = {
  addressType: string;
  address: string;
  state: string;
  country: string;
  pinCode: string;
  panNo: string;
  tinNo: string;
  cstNo: string;
  gstRegistrationType: string;
  gstin: string;
  iecCode: string;
  msmeNumber: string;
  area?: string;
  city?: string;
  landmark?: string;
};

type ContactDetail = {
  name: string;
  email: string;
  phoneNo: string;
  designation: string;
  whatsappNo: string;
};

type BankDetail = {
  bankName: string;
  accountNo: string;
  ifscCode: string;
  branchName: string;
};

export type Lager = {
  id: number;
  name: string;
  address?: string | null;
  email?: string | null;
  primaryMobile?: string | null;
  pinCode?: string | null;
  ledgerTypeId?: number | null;
  stateId?: number | null;
  countryId?: number | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  gstNo?: string | null;
  phoneNo?: string[] | null;
  website?: string | null;
  isAlterMaingDetails?: boolean | null;
  alterAddresses?: Array<Partial<AlterAddress>> | null;
  contactDetails?: Array<Partial<ContactDetail>> | null;
  otherBankDetails?: Array<Partial<BankDetail>> | null;
  setAdditionalGSTDetails?: boolean | null;
  note?: string | null;
  creditLimit?: number | null;
  openingBalance?: number | null;
  positionIndex?: number | null;
  gstRegistrationType?: string | null;
  gstin?: string | null;
  panNo?: string | null;
  alias?: string | null;
  placeOfSupply?: string | null;
  branchName?: string | null;
  accountNo?: string | null;
  ifscCode?: string | null;
  description?: string | null;
  whatsappNo?: string | null;
  maintainBalance: boolean;
  defaultCreditPeriod?: number;
  checkCreditDays: boolean;
  activeInterest: boolean;
  isTDSDeductable: boolean;
  isTCSApplication: boolean;
  provideContactDetails: boolean;
  provideBank: boolean;
  isTransporter: boolean;
  customerType?: string;
  msmeNumber?: string;
  iecCode?: string;
  bankName?: string;
  natureOfBusiness?: string;
  mobile?: string;
  area?: string;
  city?: string;
  landmark?: string;
  tinNo?: string;
  contactName?: string | null;
  designation?: string | null;
};

function Ledgers() {
  const [searchParams] = useSearchParams();
  const pageSize = 20;
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<Lager[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isFetching, setIsFetching] = useState(false);
  const { data } = useFetchData<{ items: Lager[]; total: number }>(`ledgers?page=${page}&pageSize=${pageSize}&${searchParams.toString()}`);

  useEffect(() => {
    if (data) {
      setRows((prev) => [...prev, ...data.items]);
      setTotalCount(data.total);
      setIsFetching(false);
    }
  }, [data]);

  useEffect(() => {
    // Reset page and rows when searchParams change
    setPage(1); // Reset page to 1 (assuming pagination starts at 1)
    setRows([]); // Clear existing rows
  }, [searchParams]);

  const loadMore = () => {
    if (!isFetching && rows.length < totalCount) {
      setIsFetching(true);
      setPage((prev) => prev + 1);
    }
  };

  const navigate = useNavigate();

  //     {
  //       field: "createdAt",
  //       headerName: "Created At",
  //       width: 150,
  //       valueGetter: (params) => formatDate(params),
  //     },

  return (
    <div style={{ height: "100%" }}>
      <div className="flex justify-between gap-2 py-4">
        <h4 className="flex items-center text-xl font-semibold text-black dark:text-white pb-5">Ledger</h4>
        <PermissionsWrapper feature="ledger" permission="create">
          <Button size="sm" onClick={() => navigate("/ledgers/create")}>
            Add
          </Button>
        </PermissionsWrapper>
      </div>
      <div className="border rounded-md overflow-hidden">
        <div className="grid grid-cols-10 gap-2 font-semibold bg-gray-200 p-2">
          <div className="col">ID</div>
          <div className="col-span-2">Ledger Name</div>
          <div className="col-span-2">Address</div>
          <div>Pin Code</div>
          <div>Email</div>
          <div>Phone</div>
          <div>Created At</div>
          <div>Actions</div>
        </div>

        <Virtuoso
          style={{ height: "calc(100vh - 250px)" }}
          data={rows}
          endReached={loadMore}
          overscan={200}
          itemContent={(index, ledger) => (
            <div className="grid grid-cols-10 gap-2 border-b px-2 py-3 items-center text-sm">
              <div className="col">{ledger.id}</div>
              <div className="col-span-2">{ledger.name}</div>
              <div className="col-span-2">{ledger.address ?? "-"}</div>
              <div>{ledger.pinCode ?? "-"}</div>
              <div>{ledger.email ?? "-"}</div>
              <div>{ledger.primaryMobile ?? "-"}</div>
              <div className="col">{ledger?.createdAt ? formatDate(ledger?.createdAt).toString() : "-"}</div>
              <div className="flex items-center gap-1">
                <TailIconButton title="View Ledger" onClick={() => navigate(`/ledgers/view/${ledger.id}`)}>
                  <LuEye />
                </TailIconButton>
                <PermissionsWrapper feature="ledger" permission="update">
                  <TailIconButton title="Update Ledger" onClick={() => navigate(`/ledgers/update/${ledger.id}`)}>
                    <LuPencil />
                  </TailIconButton>
                </PermissionsWrapper>
                <PermissionsWrapper feature="ledger" permission="delete">
                  <DeleteLedger ledger={ledger}>
                    <TailIconButton title="Delete Ledger">
                      <LuTrash2 />
                    </TailIconButton>
                  </DeleteLedger>
                </PermissionsWrapper>
                <LogVisualizer id={ledger.id} variant="customer" />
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
}

export default Ledgers;
