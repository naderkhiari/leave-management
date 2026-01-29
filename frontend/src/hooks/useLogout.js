import {Logout} from "../services/auth.service";
export function useLogout() {
  const logout = async () => {
    try {
        await Logout();
    } catch (error) {
        console.error("Logout failed", error);
    }
  };
  return { logout };
}
