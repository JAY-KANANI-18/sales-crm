import { useState } from "react";
import React from "react";

import Checkbox from "../../components/form/input/Checkbox";

type PermissionType = {
  create: boolean;
  read: boolean;
  update: boolean;
  delete: boolean;
  features?: Record<string, boolean>;
};

type PermissionsType = Record<string, PermissionType>;

export const PermissionMatrix = ({ value, onChange, disabled = false }: { value: PermissionsType; onChange: (value: PermissionsType) => void; disabled?: boolean }) => {
  const [roles, setRoles] = useState(value);

  const permissions = ["create", "read", "update", "delete"];
  const resources = Object.keys(roles);

  const selectedAll = permissions?.reduce(
    (acc, permission) => {
      acc[permission] = true;
      return acc;
    },
    {} as Record<string, boolean>,
  );

  const selectedNone = permissions?.reduce(
    (acc, permission) => {
      acc[permission] = false;
      return acc;
    },
    {} as Record<string, boolean>,
  );

  return (
    <div className="">
      <div className="mx-auto">
        <div className="overflow-x-auto flex justify-between gap-2">
          <div className="overflow-auto flex-1 rounded-lg border border-slate-300 bg-white">
            <table className="divide-gray-200 divide-y">
              <thead>
                <tr className="">
                  <th className="text-gray-500 px-3 w-full py-3 text-left text-xs font-medium uppercase tracking-wider">Resource</th>
                  {permissions.map((permission) => (
                    <th key={permission} className="text-gray-500 px-3 py-3 text-left text-xs font-medium uppercase tracking-wider">
                      {permission}
                    </th>
                  ))}
                  <th className="text-gray-500 px-3 py-3 text-left text-xs font-medium uppercase tracking-wider">All</th>
                </tr>
              </thead>
              <tbody className="divide-gray-200 divide-y bg-white">
                {resources.slice(0, Math.ceil(resources.length / 2)).map((resource) => (
                  <ResourceRow
                    key={resource}
                    resource={resource}
                    permissions={permissions}
                    roles={roles}
                    disabled={disabled}
                    onChange={onChange}
                    selectedAll={selectedAll}
                    selectedNone={selectedNone}
                    setRoles={setRoles}
                  />
                ))}
              </tbody>
            </table>
          </div>
          <div className="overflow-auto  flex-1 rounded-lg border border-slate-300 bg-white">
            <table className="divide-gray-200 divide-y">
              <thead>
                <tr className="">
                  <th className="text-gray-500 px-3 py-3 text-left text-xs font-medium uppercase tracking-wider w-full">Resource</th>
                  {permissions.map((permission) => (
                    <th key={permission} className="text-gray-500 px-3 py-3 text-left text-xs font-medium uppercase tracking-wider">
                      {permission}
                    </th>
                  ))}
                  <th className="text-gray-500 px-3 py-3 text-left text-xs font-medium uppercase tracking-wider">All</th>
                </tr>
              </thead>
              <tbody className="divide-gray-200 divide-y bg-white">
                {resources.slice(Math.ceil(resources.length / 2)).map((resource) => (
                  <ResourceRow
                    key={resource}
                    resource={resource}
                    permissions={permissions}
                    roles={roles}
                    disabled={disabled}
                    onChange={onChange}
                    selectedAll={selectedAll}
                    selectedNone={selectedNone}
                    setRoles={setRoles}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

const ResourceRow = ({
  resource,
  permissions,
  roles,
  disabled,
  onChange,
  selectedAll,
  selectedNone,
  setRoles,
}: {
  resource: string;
  permissions: string[];
  roles: PermissionsType;
  disabled: boolean;
  onChange: (value: PermissionsType) => void;
  selectedAll: Record<string, boolean>;
  selectedNone: Record<string, boolean>;
  setRoles: (value: PermissionsType) => void;
}) => {
  const [features, setFeatures] = useState((roles[resource]?.features as Record<string, boolean>) || {});

  return (
    <React.Fragment key={resource}>
      <tr className=" transition-colors">
        <td className="text-gray-900 whitespace-nowrap px-3 py-4 text-sm font-medium capitalize">{resource}</td>
        {permissions.map((permission) => (
          <td key={`${resource}-${permission}`} className="text-gray-500 whitespace-nowrap px-3 py-4 text-sm">
            <Checkbox
              id={`${resource}-${permission}`}
              checked={roles[resource][permission as keyof PermissionType] as boolean}
              disabled={disabled}
              onChange={() => {
                const newRoles = {
                  ...roles,
                  [resource]: {
                    ...roles[resource],
                    [permission]: !roles[resource][permission as keyof PermissionType],
                  },
                };
                onChange(newRoles);
                setRoles(newRoles);
              }}
              className="bg-gray-100 dark:bg-gray-700 h-4 w-4 rounded-sm text-blue-600"
            />
          </td>
        ))}
        <td className="text-gray-900 whitespace-nowrap px-3 py-4 text-sm">
          <Checkbox
            id="default-checkbox"
            checked={permissions.every((permission) => roles[resource][permission as keyof PermissionType])}
            disabled={disabled}
            onChange={() => {
              const allChecked = permissions.every((permission) => roles[resource][permission as keyof PermissionType]);
              const newRoles = {
                ...roles,
                [resource]: {
                  ...roles[resource],
                  ...(allChecked ? selectedNone : selectedAll),
                },
              };
              onChange(newRoles);
              setRoles(newRoles);
            }}
            className="bg-gray-100 dark:bg-gray-700 h-4 w-4 rounded-sm text-blue-600"
          />
        </td>
      </tr>

      {Object.keys(features).length > 0 && (
        <tr>
          <td></td>
          <td className="text-gray-900 whitespace-nowrap py-1 text-sm font-medium capitalize" colSpan={permissions.length + 1}>
            <table className="w-full">
              <tbody>
                {Object.keys(features).map((feature) => (
                  <tr key={feature}>
                    <td className="text-gray-500 px-3 w-full py-1 text-left text-xs font-medium uppercase tracking-wider">{feature}</td>
                    <td className="text-gray-500 px-3 w-full py-1 text-left text-xs font-medium uppercase tracking-wider flex justify-center">
                      <Checkbox
                        className="bg-gray-100 dark:bg-gray-700 h-4 w-4 mr-1.5 rounded-sm text-blue-600"
                        id={`${resource}-${feature}`}
                        checked={features[feature]}
                        disabled={disabled}
                        onChange={() => {
                          const newFeatures = {
                            ...features,
                            [feature]: !features[feature],
                          };
                          setFeatures(newFeatures);
                          const newRoles = {
                            ...roles,
                            [resource]: {
                              ...roles[resource],
                              features: newFeatures,
                            },
                          };
                          onChange(newRoles);
                        }}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </td>
        </tr>
      )}
    </React.Fragment>
  );
};
