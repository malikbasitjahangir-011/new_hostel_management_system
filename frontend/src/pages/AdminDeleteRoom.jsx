import React from "react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { deleteRoom, getRooms } from "../service/api";

const roomSchema = z.object({
  roomNumber: z.string().min(1, "Room number is required"),
  reason: z.string()
    .min(5, "Reason must be at least 5 characters")
    .max(50, "Reason must be at most 50 characters")
});

function AdminDeleteRoom() {
  const [rooms, setRooms] = useState([]);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(roomSchema),
  });

  useEffect(() => {
    getRooms()
      .then((response) => setRooms(response.data))
      .catch((error) => alert(error.response?.data?.message || "Rooms could not be loaded"));
  }, []);

  async function myFormSubmissionFunction(data) {
    try {
      const response = await deleteRoom(data);
      alert(response.data?.message || response.data);
    } catch (error) {
      alert(error.response?.data?.message || error.response?.data || "Room delete failed");
    }
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-sm-10 col-md-8 col-lg-6">
          <div className="card shadow-sm border-0 rounded-4">
            <div className="card-body p-4 p-md-5">
              <h2 className="text-center fw-bold mb-4">Delete Room</h2>

              <form onSubmit={handleSubmit(myFormSubmissionFunction)}>
                <div className="mb-3">
                  <label htmlFor="roomNumber" className="form-label">Room number</label>
                  <select
                    className="form-select form-select-lg"
                    id="roomNumber"
                    {...register("roomNumber")}
                  >
                    <option value="">Select a room</option>
                    {rooms.map((room) => (
                      <option key={room._id} value={room.roomNumber}>
                        {room.roomNumber} - {room.hostelName}
                      </option>
                    ))}
                  </select>
                  {errors.roomNumber && (
                    <span className="text-danger">{errors.roomNumber.message}</span>
                  )}
                </div>

                <div className="mb-4">
                  <label htmlFor="reason" className="form-label">Reason</label>
                  <input
                    type="text"
                    className="form-control form-control-lg"
                    id="reason"
                    placeholder="Why should this room be removed?"
                    {...register("reason")}
                  />
                  {errors.reason && (
                    <span className="text-danger">{errors.reason.message}</span>
                  )}
                </div>

                <button type="submit" className="btn btn-danger btn-lg w-100">
                  Delete Room
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDeleteRoom;
