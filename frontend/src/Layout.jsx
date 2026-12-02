import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

export default function Layout({ children }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <>
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark sticky-top">
        <div className="container">
          <Link className="navbar-brand fw-bold" to="/">
            <i className="bi bi-building me-2 text-warning" />
            Hostel<span className="text-warning">Hub</span>
          </Link>
          <button className="navbar-toggler" data-bs-toggle="collapse" data-bs-target="#nav">
            <span className="navbar-toggler-icon" />
          </button>
          <div className="collapse navbar-collapse" id="nav">
            <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-2">
              <li><Link className="nav-link" to="/">Home</Link></li>
              <li><Link className="nav-link" to="/student/rooms">Browse Rooms</Link></li>
              {!user ? (
                <li className="nav-item dropdown">
                  <a className="nav-link dropdown-toggle" href="#auth" data-bs-toggle="dropdown">Authentication</a>
                  <ul className="dropdown-menu">
                    <li><Link className="dropdown-item" to="/register">Register</Link></li>
                    <li><Link className="dropdown-item" to="/login">Login</Link></li>
                  </ul>
                </li>
              ) : null}
              {user?.accountType === "Admin" ? (
                <li className="nav-item dropdown">
                  <a className="nav-link dropdown-toggle" href="#admin" data-bs-toggle="dropdown">Admin</a>
                  <ul className="dropdown-menu">
                    <li><Link className="dropdown-item" to="/admin/rooms">View Rooms</Link></li>
                    <li><Link className="dropdown-item" to="/admin/add-room">Add Room</Link></li>
                    <li><Link className="dropdown-item" to="/admin/update-room">Update Room</Link></li>
                    <li><Link className="dropdown-item" to="/admin/delete-room">Delete Room</Link></li>
                  </ul>
                </li>
              ) : null}
              {user?.accountType === "Warden" ? (
                <li className="nav-item dropdown">
                  <a className="nav-link dropdown-toggle" href="#warden" data-bs-toggle="dropdown">Warden</a>
                  <ul className="dropdown-menu">
                    <li><Link className="dropdown-item" to="/warden/rooms">My Rooms</Link></li>
                    <li><Link className="dropdown-item" to="/warden/add-room">Add Room</Link></li>
                    <li><Link className="dropdown-item" to="/warden/update-room">Update Room</Link></li>
                    <li><Link className="dropdown-item" to="/warden/delete-room">Delete Room</Link></li>
                  </ul>
                </li>
              ) : null}
              {user?.accountType === "Student" ? (
                <li className="nav-item dropdown">
                  <a className="nav-link dropdown-toggle" href="#student" data-bs-toggle="dropdown">Student</a>
                  <ul className="dropdown-menu">
                    <li><Link className="dropdown-item" to="/student/book-room">Book Room</Link></li>
                    <li><Link className="dropdown-item" to="/student/cancel-booking">Cancel Booking</Link></li>
                    <li><Link className="dropdown-item" to="/student/profile">Update Profile</Link></li>
                  </ul>
                </li>
              ) : null}
              {user ? (
                <li>
                  <button className="btn btn-outline-warning btn-sm ms-lg-2" onClick={handleLogout}>Logout</button>
                </li>
              ) : null}
            </ul>
          </div>
        </div>
      </nav>
      {children}
      <footer className="bg-dark text-white py-5 mt-5">
        <div className="container row mx-auto">
          <div className="col-md-6">
            <h5><i className="bi bi-building text-warning me-2" />HostelHub</h5>
            <p className="text-white-50">Safe, comfortable and affordable accommodation for students in Abbottabad.</p>
          </div>
          <div className="col-md-3">
            <h6>Quick links</h6>
            <Link className="footer-link" to="/student/rooms">Browse Rooms</Link><br />
            {!user ? <Link className="footer-link" to="/register">Create Account</Link> : null}
          </div>
          <div className="col-md-3">
            <h6>Contact</h6>
            <p className="text-white-50 mb-0">Abbottabad, Pakistan<br />+92 300 1234567</p>
          </div>
        </div>
        <div className="container border-top border-secondary mt-4 pt-3 text-white-50 small">
          © 2026 HostelHub. All rights reserved.
        </div>
      </footer>
    </>
  );
}
