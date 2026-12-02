import React from "react";
import { useEffect, useState } from "react";
import { API_BASE_URL, getRooms } from "../service/api";

function WardenViewRooms() {
  const [rooms, setRooms] = useState([]);

  useEffect(() => {
    getRooms()
      .then((response) => setRooms(response.data))
      .catch((error) => alert(error.response?.data?.message || "Rooms could not be loaded"));
  }, []);

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-sm-10 col-md-8 col-lg-10">
          <div className="card shadow-sm border-0 rounded-4">
            <div className="card-body p-4 p-md-5">
              <h2 className="text-center fw-bold mb-4">View Warden Rooms</h2>

              <div className="table-responsive mt-4">
                <table className="table table-bordered">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Photo</th>
                      <th>Room</th>
                      <th>Hostel</th>
                      <th>Rent</th>
                      <th>Location</th>
                      <th>Beds</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rooms.map((room) => (
                      <tr key={room._id}>
                        <td>{room._id}</td>
                        <td>{room.imagePath ? <img src={`${API_BASE_URL}${room.imagePath}`} alt={`${room.roomNumber} room`} className="img-thumbnail" style={{ width: 90, height: 65, objectFit: "cover" }} /> : "No image"}</td>
                        <td>{room.roomNumber}</td>
                        <td>{room.hostelName}</td>
                        <td>{room.rent} PKR</td>
                        <td>{room.location}</td>
                        <td>{room.availableBeds}</td>
                        <td>{room.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default WardenViewRooms;
