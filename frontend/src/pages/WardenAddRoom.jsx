import React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { addRoom } from "../service/api";

const roomSchema = z.object({
  roomNumber: z.string().min(2, "Room number must be at least 2 characters"),
  hostelName: z.string().min(2, "Hostel name must be at least 2 characters"),
  rent: z.string().min(1, "Rent is required"),
  availableBeds: z.string().min(1, "Available beds are required"),
  type: z.string().min(1, "Room type is required"),
  image: z.any().optional()
});

function WardenAddRoom() {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(roomSchema)
  });

  async function myFormSubmissionFunction(data) {
    try {
      const response = await addRoom(data);
      alert(response.data?.message || response.data);
    } catch (error) {
      alert(error.response?.data?.message || error.response?.data || "Room add failed");
    }
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-sm-10 col-md-8 col-lg-6">
          <div className="card shadow-sm border-0 rounded-4">
            <div className="card-body p-4 p-md-5">
              <h2 className="text-center fw-bold mb-4">Add Warden Room</h2>

              <form onSubmit={handleSubmit(myFormSubmissionFunction)}>
                <div className="mb-3">
                  <label htmlFor="roomNumber" className="form-label">Room number</label>
                  <input type="text" className="form-control form-control-lg" id="roomNumber" placeholder="e.g. A-101" {...register("roomNumber")} />
                  {errors.roomNumber && <span className="text-danger">{errors.roomNumber.message}</span>}
                </div>

                <div className="mb-3">
                  <label htmlFor="hostelName" className="form-label">Hostel name</label>
                  <input type="text" className="form-control form-control-lg" id="hostelName" placeholder="e.g. Green View Hostel" {...register("hostelName")} />
                  {errors.hostelName && <span className="text-danger">{errors.hostelName.message}</span>}
                </div>

                <div className="mb-3">
                  <label htmlFor="rent" className="form-label">Rent (PKR)</label>
                  <input type="number" className="form-control form-control-lg" id="rent" placeholder="15000" {...register("rent")} />
                  {errors.rent && <span className="text-danger">{errors.rent.message}</span>}
                </div>

                <div className="mb-3">
                  <label htmlFor="availableBeds" className="form-label">Available beds</label>
                  <input type="number" className="form-control form-control-lg" id="availableBeds" placeholder="2" {...register("availableBeds")} />
                  {errors.availableBeds && <span className="text-danger">{errors.availableBeds.message}</span>}
                </div>

                <div className="mb-4">
                  <label htmlFor="type" className="form-label">Room type</label>
                  <select className="form-select form-select-lg" id="type" {...register("type")}>
                    <option value="">Select room type</option>
                    <option>Shared (4 beds)</option>
                    <option>Shared (2 beds)</option>
                    <option>Single room</option>
                  </select>
                  {errors.type && <span className="text-danger">{errors.type.message}</span>}
                </div>

                <div className="mb-4">
                  <label htmlFor="image" className="form-label">Room photo</label>
                  <input type="file" className="form-control form-control-lg" id="image" accept="image/jpeg,image/png,image/webp,image/gif" {...register("image")} />
                  <div className="form-text">JPEG, PNG, WebP or GIF; maximum 5 MB.</div>
                </div>

                <button type="submit" className="btn btn-primary btn-lg w-100">Publish Room</button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default WardenAddRoom;
