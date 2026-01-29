import { useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { useLogout } from "../hooks/useLogout";
import { AuthContext } from "../Context/AuthContext";

function Logout() {
  const { setIsLoggedIn } = useContext(AuthContext);
  const { logout } = useLogout(); 
  const navigate = useNavigate();

  useEffect(() => {
    logout();
    navigate("/Signin", { replace: true });
    setIsLoggedIn(false);
  }, []);

  return null;
}

export default Logout;
