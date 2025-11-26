import { DataGrid, GridColDef } from "@mui/x-data-grid";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { LuEye, LuPencil, LuTrash2 } from "react-icons/lu";
import { useSearchParams } from "react-router";
import { toast } from "react-toastify";

import Button from "../../components/ui/button/Button";
import { Modal } from "../../components/ui/modal/index";
import { DeleteConfirmation } from "../../components/UiExample/ModalExample/DefaultModal";
import { PermissionsWrapper } from "../../context/AuthContext";
import { useFetchData } from "../../hooks/useFetchData";
import { useModal } from "../../hooks/useModal";
import { useMutateData } from "../../hooks/useMutateData";
import { TailIconButton } from "../UiElements/Buttons";
import { CreateCompany, ImageUploadPopup } from "./CreateCompany";

export type Company = {
  id: number;
  name: string;
  address: string;
  pinCode: string;
  website: string;
  mobile: string;
  createdAt: Date;
  salesEmails: string[];
  marketingEmails: string[];
  image: string;
};

const ImagePreview = ({ company }: { company: Company }) => {
  const { isOpen, openModal, closeModal } = useModal();

  return (
    <div
      className="relative w-full h-40 m-auto"
      onClick={() => {
        openModal();
      }}
    >
      <Modal isOpen={isOpen} onClose={closeModal} className="max-w-[584px] max-h-[80vh] overflow-scroll m-2 p-3 sm:p-5 lg:p-10">
        <div>
          <div className="flex flex-col gap-1 md:gap-9">
            {/* <!-- Contact Form --> */}
            <div className="">
              <div className="border-stroke dark:border-strokedark mb-6">
                <h2 className="text-xl text-black dark:text-white">Image Preview</h2>
              </div>
              <div className="flex items-center justify-center">
                <img className="rounded-3xl" src={company.image.replace("/upload/", "/upload/h_500,c_fill/")} alt="image" />
              </div>
            </div>
          </div>
        </div>
        <div>
          <ImageUploadPopup company={company as Company}>
            <Button className="mt-4 text-black dark:text-white">Upload Image</Button>
          </ImageUploadPopup>
        </div>
      </Modal>
      <div className="w-full m-auto h-[50px] items-center flex justify-center">
        <img src={company.image.replace("/upload/", "/upload/ar_1.0,c_limit,h_50/")} alt="image" />
      </div>
    </div>
  );
};

const CompanyTable = () => {
  const [searchParams] = useSearchParams();
  const { data } = useFetchData<Company[]>("companies" + "?" + searchParams.toString());

  const columns: GridColDef[] = [
    { field: "id", headerName: "Id", width: 20 },
    {
      field: "image",
      headerName: "Image",
      width: 100,
      renderCell: (params) => {
        return params.row.image ? <ImagePreview company={params.row} /> : <ImageUploadPopup company={params.row} />;
      },
    },
    { field: "name", headerName: "Company Name", minWidth: 220, flex: 1 },
    { field: "address", headerName: "Address", minWidth: 150, flex: 1 },
    { field: "pinCode", headerName: "Pin Code", minWidth: 150, flex: 1 },
    {
      field: "website",
      headerName: "Website",
      minWidth: 150,
      flex: 1,
      valueGetter: (params) => params || "-",
    },
    { field: "mobile", headerName: "Mobile", minWidth: 150, flex: 1 },
    {
      field: "createdAt",
      headerName: "Created At",
      minWidth: 120,
      flex: 1,
      valueGetter: (params) => new Date(params).toDateString(),
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 120,
      renderCell: (params) => <Actions company={params.row} />,
      sortable: false,
    },
  ];

  return (
    <div style={{ height: "100%" }}>
      <div className="flex justify-between gap-2 py-4">
        <h4 className="flex items-center text-xl font-semibold text-black dark:text-white pb-5">Companies</h4>
        <PermissionsWrapper feature="company" permission="create">
          <CreateCompany>
            <Button size="sm">Add</Button>
          </CreateCompany>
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
        rows={data || []}
        columns={columns}
      />
    </div>
  );
};

export default CompanyTable;

const Actions = ({ company }: { company: Company }) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const trigger = useRef<unknown>(null);
  const dropdown = useRef<unknown>(null);

  const { mutateAsync } = useMutateData("users" + "/" + company.id, {}, "DELETE");
  const queryClient = useQueryClient();
  const deleteCompany = async (id: number) => {
    try {
      await mutateAsync(id);
      queryClient.invalidateQueries({ queryKey: ["companies"] });
      toast.success(`Company (${company?.name}) Deleted successfully`);
      setDropdownOpen(false);
    } catch (error) {
      console.log("Failed to delete company:", error);
    }
  };

  // close on click outside
  useEffect(() => {
    const clickHandler = ({ target }: MouseEvent) => {
      if (!dropdown.current || !(dropdown.current instanceof Node)) return;
      if (!dropdownOpen || dropdown.current.contains(target as Node) || (trigger.current instanceof Node && trigger.current.contains(target as Node))) return;
      setDropdownOpen(false);
    };
    document.addEventListener("click", clickHandler);
    return () => document.removeEventListener("click", clickHandler);
  });

  // close if the esc key is pressed
  useEffect(() => {
    const keyHandler = ({ keyCode }: KeyboardEvent) => {
      if (!dropdownOpen || keyCode !== 27) return;
      setDropdownOpen(false);
    };
    document.addEventListener("keydown", keyHandler);
    return () => document.removeEventListener("keydown", keyHandler);
  });

  return (
    <div className="flex h-full items-center" key={company.id}>
      <PermissionsWrapper feature="company" permission="read">
        <CreateCompany company={company} disabled>
          <TailIconButton title="View Company">
            <LuEye />
          </TailIconButton>
        </CreateCompany>
      </PermissionsWrapper>
      <PermissionsWrapper feature="company" permission="update">
        <CreateCompany company={company}>
          <TailIconButton title="Update Company">
            <LuPencil />
          </TailIconButton>
        </CreateCompany>
      </PermissionsWrapper>
      <PermissionsWrapper feature="company" permission="delete">
        <DeleteConfirmation onConfirm={() => deleteCompany(company.id)}>
          <TailIconButton title="Delete Company">
            <LuTrash2 />
          </TailIconButton>
        </DeleteConfirmation>
      </PermissionsWrapper>
    </div>
  );
};
