import React from "react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { getRooms, updateRoom } from "../service/api";

const roomSchema = z.object({
  roomNumber: z.string().min(1, "Room number is required"),
  rent: z.string().min(1, "Rent is required"),
  status: z.string().min(1, "Status is required"),
  image: z.any().optional()
});

function AdminUpdateRoom() {
  const [rooms, setRooms] = useState([]);
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(roomSchema)
  });

  useEffect(() => {
    getRooms()
      .then((response) => setRooms(response.data))
      .catch((error) => alert(error.response?.data?.message || "Rooms could not be loaded"));
  }, []);

  async function myFormSubmissionFunction(data) {
    try {
      const response = await updateRoom(data);
      alert(response.data?.message || response.data);
    } catch (error) {
      alert(error.response?.data?.message || error.response?.data || "Room update failed");
    }
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-sm-10 col-md-8 col-lg-6">
          <div className="card shadow-sm border-0 rounded-4">
            <div className="card-body p-4 p-md-5">
              <h2 className="text-center fw-bold mb-4">Update Room</h2>

              <form onSubmit={handleSubmit(myFormSubmissionFunction)}>
                <div className="mb-3">
                  <label htmlFor="roomNumber" className="form-label">Room</label>
                  <select className="form-select form-select-lg" id="roomNumber" {...register("roomNumber")}>
                    <option value="">Select a room</option>
                    {rooms.map((room) => (
                      <option key={room._id} value={room.roomNumber}>
                        {room.roomNumber} - {room.hostelName}
                      </option>
                    ))}
                  </select>
                  {errors.roomNumber && <span className="text-danger">{errors.roomNumber.message}</span>}
                </div>

                <div className="mb-3">
                  <label htmlFor="rent" className="form-label">New rent (PKR)</label>
                  <input type="number" className="form-control form-control-lg" id="rent" placeholder="18000" {...register("rent")} />
                  {errors.rent && <span className="text-danger">{errors.rent.message}</span>}
                </div>

                <div className="mb-4">
                  <label htmlFor="status" className="form-label">Status</label>
                  <select className="form-select form-select-lg" id="status" {...register("status")}>
                    <option value="">Select status</option>
                    <option>Available</option>
                    <option>Full</option>
                    <option>Maintenance</option>
                  </select>
                  {errors.status && <span className="text-danger">{errors.status.message}</span>}
                </div>

                <div className="mb-4">
                  <label htmlFor="image" className="form-label">Replace room photo (optional)</label>
                  <input type="file" className="form-control form-control-lg" id="image" accept="image/jpeg,image/png,image/webp,image/gif" {...register("image")} />
                  <div className="form-text">JPEG, PNG, WebP or GIF; maximum 5 MB.</div>
                </div>

                <button type="submit" className="btn btn-primary btn-lg w-100">Update Room</button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminUpdateRoom;
