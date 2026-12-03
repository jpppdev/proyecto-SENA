import { createContext, useContext } from "react";

export const EMPTY_PERMISSIONS = {
  users: [],
  inventory: [],
  orders: [],
  menu: [],
  providers: [],
};

export const PermissionsContext = createContext({
  loading: true,
  user: null,
  permissions: EMPTY_PERMISSIONS,
  isAdmin: false,
  can: () => false,
  refreshPermissions: async () => {},
});

export function usePermissions() {
  return useContext(PermissionsContext);
}
