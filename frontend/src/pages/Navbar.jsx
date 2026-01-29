import { Link } from "react-router-dom";
import "./Navbar.css";
import { AuthContext } from "../Context/AuthContext";
import {useGetMessages} from "../hooks/useGetMessages";
import { getMe } from "../services/auth.service";
import { useContext, useEffect, useState } from "react";

 function Navbar() {
  const { isLoggedIn} = useContext(AuthContext);
  const { unreadCount, fetchMessages } = useGetMessages();

  const [userRole, setUserRole] = useState(null);
  useEffect(() => {
    const fetchUserRole = async () => {
      try {
        const userRoleResponse = await getMe();
        setUserRole(userRoleResponse.data.role);
      } catch (error) {
        console.error("Erreur lors de la récupération du rôle utilisateur :", error);
      }
    }
    fetchUserRole();
  }, []);

  const handleClick = () => {
    fetchMessages();
  };
  return (
    <nav className="navbar">
      <div className="navbar-logo">
        <Link to="/">Leave Management</Link>
      </div>

      <ul className="navbar-links">
        

        {isLoggedIn && (
          <>
            <li>
              {userRole === "employee" ? (
              <Link to="/dashboardE" onClick={handleClick}>Dashboard</Link>
              )  : (
              <Link to="/dashboardA" onClick={handleClick}>Dashboard</Link>
              )}
            </li>
            <li>
              <Link to="/notifications" className="notification-link" onClick={handleClick}>
                🔔
                {unreadCount > 0 && (
                  <span className="notification-badge">
                    {unreadCount}
                  </span>
                )}
              </Link>
            </li>
            <li>
              <Link to="/logout">Logout</Link>
            </li>
          </>
        )}

        {!isLoggedIn && (
          <>
            <li>
              <Link to="/signin">Login</Link>
            </li>
            <li>
              <Link to="/signup">Sign Up</Link>
            </li>
          </>
        )}
      </ul>
    </nav>
  );
}

export default Navbar;
