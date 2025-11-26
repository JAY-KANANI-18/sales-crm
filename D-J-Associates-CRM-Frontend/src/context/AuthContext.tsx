import { createContext, JSX, ReactNode, useContext, useEffect, useMemo, useState } from "react";
import { Navigate, useNavigate } from "react-router";

import { Loader } from "../components/ui/spinner/SpinnerThree";
import { useFetchData } from "../hooks/useFetchData";

type Permission = {
  read: boolean;
  create: boolean;
  update: boolean;
  delete: boolean;
  features?: Record<string, boolean>;
};

type Permissions = Record<string, Permission>;

type AuthContextType = {
  isAuthenticated: boolean;
  logout: () => void;
  user: User | null;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export type User = {
  id: number;
  username: string;
  password: string;
  email?: string;
  createdAt: Date;
  updatedAt: Date;
  roleId: number;
  firstName: string;
  lastName: string;
  role: {
    id: number;
    name: string;
    permissions: Permissions;
    isGlobalAdmin: boolean;
  };
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);

  const isAuthenticated = useMemo(() => !!user, [user]);
  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  const { data, isLoading, error } = useFetchData<User>("/auth/me", {
    enabled: !!token,
    retry: false,
  });

  useEffect(() => {
    if (!token) {
      navigate("/signin");
    }
    if (data) {
      setUser(data);
    }
    if (error) {
      logout();
    }
  }, [data, error]);

  const logout = () => {
    setUser(null);
    localStorage.removeItem("token");
    navigate("/signin");
  };

  if (isLoading) return <Loader />;

  return <AuthContext.Provider value={{ isAuthenticated, logout, user }}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export function PrivateRoute({ children }: { children: JSX.Element }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/signin" />;
}

export function PermissionsWrapper({
  children,
  feature,
  permission,
  featurePermission,
  moreCondition,
  andCondition = true,
}: {
  children: JSX.Element;
  feature: string;
  permission?: string;
  featurePermission?: string;
  moreCondition?: boolean;
  andCondition?: boolean;
}) {
  const { user } = useAuth();

  const hasPermission = () => {
    if (user?.role.isGlobalAdmin) return true;

    const featurePermissions = user?.role.permissions[feature];
    if (!featurePermissions) return false;

    if (featurePermission) {
      return featurePermissions.features?.[featurePermission] || false;
    }

    if (permission) {
      return featurePermissions[permission as keyof Permission] || false;
    }

    return false;
  };

  if ((hasPermission() && andCondition) || moreCondition) {
    return children;
  }

  return null;
}

export const useCheckPermission = () => {
  const { user } = useAuth();
  
  return (feature: string, featurePermission?: string, permission?: string) => {
    
    if (user?.role?.isGlobalAdmin) return true;

    const featurePermissions = user?.role?.permissions[feature];
    if (!featurePermissions) return false;

    if (featurePermission) {
      return featurePermissions?.features?.[featurePermission] || false;
    }

    if (permission) {
      return featurePermissions?.[permission as keyof Permission] || false;
    }

    return false;
  };
};

export const PermissionChecker = ({ permission, children }: { permission: boolean; children: JSX.Element }) => {
  if (permission) {
    return children;
  }
  return null;
};
