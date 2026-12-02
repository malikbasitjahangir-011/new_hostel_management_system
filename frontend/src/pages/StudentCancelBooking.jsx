import React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { cancelBooking } from "../service/api";

const bookingSchema = z.object({
  bookingNumber: z.string().regex(/^BK-\d{4}$/, "Enter a valid booking number like BK-8492"),
  reason: z.string()
    .min(5, "Reason must be at least 5 characters")
    .max(50, "Reason must be at most 50 characters")
});

function StudentCancelBooking() {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(bookingSchema)
  });

  async function myFormSubmissionFunction(data) {
    try {
      const response = await cancelBooking(data);
      alert(response.data?.message || response.data);
    } catch (error) {
      alert(error.response?.data?.message || error.response?.data || "Booking cancellation failed");
    }
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-sm-10 col-md-8 col-lg-6">
          <div className="card shadow-sm border-0 rounded-4">
            <div className="card-body p-4 p-md-5">
              <h2 className="text-center fw-bold mb-4">Cancel Booking</h2>

              <form onSubmit={handleSubmit(myFormSubmissionFunction)}>
                <div className="mb-3">
                  <label htmlFor="bookingNumber" className="form-label">Booking number</label>
                  <input
                    type="text"
                    className="form-control form-control-lg"
                    id="bookingNumber"
                    placeholder="e.g. BK-8492"
                    {...register("bookingNumber")}
                  />
                  {errors.bookingNumber && (
                    <span className="text-danger">{errors.bookingNumber.message}</span>
                  )}
                </div>

                <div className="mb-4">
                  <label htmlFor="reason" className="form-label">Reason</label>
                  <input
                    type="text"
                    className="form-control form-control-lg"
                    id="reason"
                    placeholder="Why are you cancelling?"
                    {...register("reason")}
                  />
                  {errors.reason && (
                    <span className="text-danger">{errors.reason.message}</span>
                  )}
                </div>

                <button type="submit" className="btn btn-danger btn-lg w-100">
                  Cancel Booking
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default StudentCancelBooking;
