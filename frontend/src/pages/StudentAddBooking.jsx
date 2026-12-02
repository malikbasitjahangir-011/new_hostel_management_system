import React from "react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { bookRoom, getRooms } from "../service/api";

const bookingSchema = z.object({
  roomNumber: z.string().min(1, "Room is required"),
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  phoneNumber: z.string().min(10, "Phone number is required"),
  moveInDate: z.string().min(1, "Move-in date is required")
});

function StudentAddBooking() {
  const [rooms, setRooms] = useState([]);
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(bookingSchema)
  });

  useEffect(() => {
    getRooms()
      .then((response) => setRooms(response.data))
      .catch((error) => alert(error.response?.data?.message || "Rooms could not be loaded"));
  }, []);

  async function myFormSubmissionFunction(data) {
    try {
      const response = await bookRoom(data);
      alert(response.data?.message || response.data);
    } catch (error) {
      alert(error.response?.data?.message || error.response?.data || "Booking failed");
    }
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-sm-10 col-md-8 col-lg-6">
          <div className="card shadow-sm border-0 rounded-4">
            <div className="card-body p-4 p-md-5">
              <h2 className="text-center fw-bold mb-4">Book a Room</h2>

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
                  <label htmlFor="fullName" className="form-label">Full name</label>
                  <input type="text" className="form-control form-control-lg" id="fullName" placeholder="Your full name" {...register("fullName")} />
                  {errors.fullName && <span className="text-danger">{errors.fullName.message}</span>}
                </div>

                <div className="mb-3">
                  <label htmlFor="phoneNumber" className="form-label">Phone number</label>
                  <input type="tel" className="form-control form-control-lg" id="phoneNumber" placeholder="+92 3XX XXXXXXX" {...register("phoneNumber")} />
                  {errors.phoneNumber && <span className="text-danger">{errors.phoneNumber.message}</span>}
                </div>

                <div className="mb-3">
                  <label htmlFor="moveInDate" className="form-label">Move-in date</label>
                  <input type="date" className="form-control form-control-lg" id="moveInDate" {...register("moveInDate")} />
                  {errors.moveInDate && <span className="text-danger">{errors.moveInDate.message}</span>}
                </div>

                <div className="mb-4">
                  <label htmlFor="notes" className="form-label">Notes</label>
                  <textarea className="form-control form-control-lg" id="notes" rows="3" placeholder="Emergency contact or additional notes" {...register("notes")} />
                </div>

                <button type="submit" className="btn btn-primary btn-lg w-100">Book Room</button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default StudentAddBooking;
