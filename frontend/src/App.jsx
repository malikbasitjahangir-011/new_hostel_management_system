import React from "react";
import { Route, Routes } from "react-router-dom";
import Layout from "./Layout";
import Home from "./pages/Home";

// Authentication forms
import Registration from "./pages/Registration";
import Login from "./pages/Login";

// Admin forms
import AdminAddRoom from "./pages/AdminAddRoom";
import AdminUpdateRoom from "./pages/AdminUpdateRoom";
import AdminDeleteRoom from "./pages/AdminDeleteRoom";
import AdminViewRooms from "./pages/AdminViewRooms";

// Warden forms (hostel equivalent of Shop Owner)
import WardenAddRoom from "./pages/WardenAddRoom";
import WardenUpdateRoom from "./pages/WardenUpdateRoom";
import WardenDeleteRoom from "./pages/WardenDeleteRoom";
import WardenViewRooms from "./pages/WardenViewRooms";

// Student forms (hostel equivalent of Customer)
import StudentViewRooms from "./pages/StudentViewRooms";
import StudentAddBooking from "./pages/StudentAddBooking";
import StudentCancelBooking from "./pages/StudentCancelBooking";
import StudentUpdateProfile from "./pages/StudentUpdateProfile";
import ProtectedRoute from "./components/ProtectedRoute";

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Registration />} />
        <Route path="/login" element={<Login />} />

        <Route path="/admin/rooms" element={<ProtectedRoute allowedRoles={["Admin"]}><AdminViewRooms /></ProtectedRoute>} />
        <Route path="/admin/add-room" element={<ProtectedRoute allowedRoles={["Admin"]}><AdminAddRoom /></ProtectedRoute>} />
        <Route path="/admin/update-room" element={<ProtectedRoute allowedRoles={["Admin"]}><AdminUpdateRoom /></ProtectedRoute>} />
        <Route path="/admin/delete-room" element={<ProtectedRoute allowedRoles={["Admin"]}><AdminDeleteRoom /></ProtectedRoute>} />

        <Route path="/warden/rooms" element={<ProtectedRoute allowedRoles={["Warden"]}><WardenViewRooms /></ProtectedRoute>} />
        <Route path="/warden/add-room" element={<ProtectedRoute allowedRoles={["Warden"]}><WardenAddRoom /></ProtectedRoute>} />
        <Route path="/warden/update-room" element={<ProtectedRoute allowedRoles={["Warden"]}><WardenUpdateRoom /></ProtectedRoute>} />
        <Route path="/warden/delete-room" element={<ProtectedRoute allowedRoles={["Warden"]}><WardenDeleteRoom /></ProtectedRoute>} />

        <Route path="/student/rooms" element={<StudentViewRooms />} />
        <Route path="/student/book-room" element={<ProtectedRoute allowedRoles={["Student"]}><StudentAddBooking /></ProtectedRoute>} />
        <Route path="/student/cancel-booking" element={<ProtectedRoute allowedRoles={["Student"]}><StudentCancelBooking /></ProtectedRoute>} />
        <Route path="/student/profile" element={<ProtectedRoute allowedRoles={["Student"]}><StudentUpdateProfile /></ProtectedRoute>} />

        <Route path="*" element={<Home />} />
      </Routes>
    </Layout>
  );
}
