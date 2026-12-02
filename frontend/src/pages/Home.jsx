import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { API_BASE_URL, getRooms } from "../service/api";

function RoomCard({ room }) {
  return (
    <div className="col-md-4">
      <div className="card h-100 border-0 shadow-sm room-card">
        <div
          className="room-thumb"
          style={room.imagePath ? {
            backgroundImage: `linear-gradient(0deg, rgba(0,0,0,.55), transparent), url("${API_BASE_URL}${room.imagePath}")`
          } : undefined}
        >
          <span className={`badge ${room.status === "Available" ? "bg-success" : "bg-secondary"}`}>
            {room.status}
          </span>
        </div>
        <div className="card-body">
          <small className="text-muted"><i className="bi bi-building me-1" />{room.hostelName}</small>
          <h5 className="mt-2">{room.roomNumber} · {room.type}</h5>
          <p className="text-muted mb-2"><i className="bi bi-geo-alt me-1" />{room.location}</p>
          <div className="d-flex justify-content-between align-items-center">
            <strong className="text-primary">Rs. {Number(room.rent).toLocaleString()}<small className="text-muted fw-normal">/month</small></strong>
            <small className="text-muted">{room.availableBeds} beds left</small>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    getRooms()
      .then((response) => {
        if (isMounted) {
          setRooms(response.data);
        }
      })
      .catch((requestError) => {
        if (isMounted) {
          setError(requestError.response?.data?.message || "Rooms could not be loaded.");
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const featuredRooms = rooms.slice(0, 3);

  return (
    <>
      <section className="hero">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <span className="badge rounded-pill bg-warning text-dark px-3 py-2 mb-3">VERIFIED HOSTELS &amp; ROOMS</span>
              <h1 className="display-3 fw-bold">Find your perfect <span className="text-warning">home away from home.</span></h1>
              <p className="lead text-white-50 my-4">Discover safe, affordable and comfortable hostel rooms, carefully verified for students and working professionals.</p>
              <Link className="btn btn-warning btn-lg px-4" to="/student/rooms">Explore Rooms <i className="bi bi-arrow-right ms-2" /></Link>
              <div className="row mt-5">
                <div className="col-4"><strong className="fs-4">250+</strong><small className="d-block text-white-50">Rooms Filled</small></div>
                <div className="col-4"><strong className="fs-4">4.9/5</strong><small className="d-block text-white-50">Happy Students</small></div>
                <div className="col-4"><strong className="fs-4">24/7</strong><small className="d-block text-white-50">Support</small></div>
              </div>
            </div>
            <div className="col-lg-6">
              <div id="roomCarousel" className="carousel slide hero-card shadow-lg" data-bs-ride="carousel">
                {featuredRooms.length > 1 && (
                  <div className="carousel-indicators">
                    {featuredRooms.map((room, index) => (
                      <button
                        key={room._id}
                        type="button"
                        data-bs-target="#roomCarousel"
                        data-bs-slide-to={index}
                        className={index === 0 ? "active" : ""}
                      />
                    ))}
                  </div>
                )}
                <div className="carousel-inner">
                  {loading ? (
                    <div
                      className="room-image d-flex align-items-end p-4"
                    >
                      <p className="text-white mb-0">Loading rooms...</p>
                    </div>
                  ) : featuredRooms.length > 0 ? (
                    featuredRooms.map((room, index) => (
                      <div className={`carousel-item ${index === 0 ? "active" : ""}`} key={room._id}>
                        <div
                          className="room-image d-flex align-items-end p-4"
                          style={room.imagePath ? {
                            backgroundImage: `linear-gradient(0deg, rgba(0,0,0,.7), transparent), url("${API_BASE_URL}${room.imagePath}")`
                          } : undefined}
                        >
                          <div>
                            <span className={`badge ${room.status === "Available" ? "bg-success" : "bg-secondary"} mb-2`}>{room.status}</span>
                            <h3 className="text-white mb-1">{room.hostelName}</h3>
                            <p className="text-white-50 mb-0">{room.roomNumber} · {room.type}</p>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="room-image d-flex align-items-end p-4">
                      <p className="text-white mb-0">{error || "No rooms have been added yet."}</p>
                    </div>
                  )}
                </div>
                {featuredRooms.length > 1 && (
                  <>
                    <button className="carousel-control-prev" data-bs-target="#roomCarousel" data-bs-slide="prev"><span className="carousel-control-prev-icon" /></button>
                    <button className="carousel-control-next" data-bs-target="#roomCarousel" data-bs-slide="next"><span className="carousel-control-next-icon" /></button>
                  </>
                )}
                <span className="best-price">BEST VALUE</span>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="container py-5">
        <div className="d-flex justify-content-between align-items-end mb-4">
          <div><span className="text-warning fw-bold">HANDPICKED FOR YOU</span><h2 className="fw-bold mb-0">Popular rooms in town</h2></div>
          <Link to="/student/rooms" className="btn btn-outline-dark">View all <i className="bi bi-arrow-up-right" /></Link>
        </div>
        {loading ? (
          <p className="text-muted">Loading rooms...</p>
        ) : error ? (
          <div className="alert alert-danger" role="alert">{error}</div>
        ) : featuredRooms.length > 0 ? (
          <div className="row g-4">{featuredRooms.map((room) => <RoomCard key={room._id} room={room} />)}</div>
        ) : (
          <div className="alert alert-info" role="status">No rooms have been added yet.</div>
        )}
      </section>
    </>
  );
}
