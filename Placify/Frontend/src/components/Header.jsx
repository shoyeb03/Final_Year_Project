import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

const Header = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [dashboardPath, setDashboardPath] = useState("/auth");
  const navigate = useNavigate();

  // Function to check auth status
  const checkAuthStatus = () => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    if (token && role) {
      setIsLoggedIn(true);
      if (role === "student") setDashboardPath("/student-dashboard");
      else if (role === "tpo") setDashboardPath("/tpo-dashboard");
      else if (role === "company") setDashboardPath("/company-dashboard");
    } else {
      setIsLoggedIn(false);
      setDashboardPath("/auth");
    }
  };

  // Check auth status on mount and add storage event listener
  useEffect(() => {
    checkAuthStatus();
    
    // Listen for storage changes (like when another tab logs in/out)
    const handleStorageChange = () => {
      checkAuthStatus();
    };

    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  // Toggle mobile nav
  const toggleNavbar = () => {
    setIsOpen(!isOpen);
  };

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    setIsLoggedIn(false);
    setIsOpen(false);
    navigate("/auth");
    // Force a state update by calling checkAuthStatus again
    checkAuthStatus();
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-light shadow" style={{ backgroundColor: "white", padding: "10px 20px" }}>
      <div className="container">
        <Link className="navbar-brand fw-bold" to="/" onClick={() => setIsOpen(false)}>
            Placify
        </Link>

        <button className="navbar-toggler" type="button" onClick={toggleNavbar}>
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className={`collapse navbar-collapse ${isOpen ? "show" : ""}`} id="navbarNav">
          <ul className="navbar-nav ms-auto">
            <li className="nav-item">
              <Link className="nav-link" to="/" onClick={() => setIsOpen(false)}>Home</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/academics" onClick={() => setIsOpen(false)}>Academics</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/student-corner" onClick={() => setIsOpen(false)}>Student Corner</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/facilities" onClick={() => setIsOpen(false)}>Facilities</Link>
            </li>

            {isLoggedIn ? (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to={dashboardPath} onClick={() => setIsOpen(false)}>
                    Dashboard
                  </Link>
                </li>
                <li className="nav-item">
                  <button 
                    className="btn btn-outline-danger ms-2" 
                    onClick={handleLogout}
                    style={{ padding: "5px 15px" }}
                  >
                    Logout
                  </button>
                </li>
              </>
            ) : (
              <li className="nav-item">
                <Link 
                  className="btn btn-primary ms-2" 
                  to="/auth" 
                  onClick={() => setIsOpen(false)}
                  style={{ padding: "5px 15px", color: "white" }}
                >
                  Register / Login
                </Link>
              </li>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Header;