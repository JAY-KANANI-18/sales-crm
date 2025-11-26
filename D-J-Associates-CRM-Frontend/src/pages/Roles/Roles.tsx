import RolesTable from "./RolesTable";

export type Role = {
  id: number;
  name: string;
  permissions: Record<string, Record<string, boolean>>;
};

const Roles = () => {
  return (
    <div className="relative flex flex-col ">
      <RolesTable />
    </div>
  );
};

export default Roles;
