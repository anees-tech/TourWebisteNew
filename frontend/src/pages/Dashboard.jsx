"use client"

import { useState, useEffect } from "react"
import { bookingsAPI } from "../utils/api"
import "./Dashboard.css"

const Dashboard = ({ user }) => {
  const [activeTab, setActiveTab] = useState("overview")
  const [activeSubTab, setActiveSubTab] = useState("upcoming")
  const [bookings, setBookings] = useState({
    upcoming: [],
    past: [],
    canceled: [],
  })
  const [filteredBookings, setFilteredBookings] = useState({
    flights: [],
    hotels: [],
    packages: [],
  })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    if (activeTab === "overview") {
      fetchAllBookings()
    } else {
      fetchBookings()
    }
  }, [activeTab, activeSubTab])

  useEffect(() => {
    // Force refresh when component mounts (when navigating from booking)
    fetchAllBookings()
  }, [])

  const fetchAllBookings = async () => {
    setIsLoading(true)
    setError("")

    try {
      // Fetch all booking types for overview
      const [upcomingRes, pastRes, canceledRes] = await Promise.all([
        bookingsAPI.getMy().catch(() => ({ success: false, data: [] })),
        bookingsAPI.getMy().catch(() => ({ success: false, data: [] })),
        bookingsAPI.getMy().catch(() => ({ success: false, data: [] }))
      ])

      // Since we might not have separate endpoints, filter by status
      const allBookingsRes = await bookingsAPI.getMy()
      
      if (allBookingsRes.success) {
        const allBookings = allBookingsRes.data || []
        
        const upcomingBookings = allBookings.filter(booking => 
          booking.status === "confirmed" || booking.status === "pending"
        )
        const pastBookings = allBookings.filter(booking => 
          booking.status === "completed"
        )
        const canceledBookings = allBookings.filter(booking => 
          booking.status === "canceled"
        )

        setBookings({
          upcoming: upcomingBookings,
          past: pastBookings,
          canceled: canceledBookings,
        })

        // Filter by type for the current tab
        filterBookingsByType(upcomingBookings)
      }
    } catch (err) {
      console.error("Failed to fetch bookings:", err)
      setError(err.message || "Failed to fetch bookings")
    } finally {
      setIsLoading(false)
    }
  }

  const filterBookingsByType = (bookingsData = null) => {
    const dataSource = bookingsData || bookings[activeSubTab] || []
    
    setFilteredBookings({
      flights: dataSource.filter(booking => booking.type === "flight"),
      hotels: dataSource.filter(booking => booking.type === "hotel"),
      packages: dataSource.filter(booking => booking.type === "tour"),
    })
  }

  const fetchBookings = async () => {
    setIsLoading(true)
    setError("")

    try {
      // For now, we'll use the same endpoint and filter by status
      const response = await bookingsAPI.getMy()
      
      if (response.success) {
        const allBookings = response.data || []
        
        let filteredData = []
        switch (activeSubTab) {
          case "upcoming":
            filteredData = allBookings.filter(booking => 
              booking.status === "confirmed" || booking.status === "pending"
            )
            break
          case "past":
            filteredData = allBookings.filter(booking => 
              booking.status === "completed"
            )
            break
          case "canceled":
            filteredData = allBookings.filter(booking => 
              booking.status === "canceled"
            )
            break
          default:
            filteredData = allBookings
        }

        setBookings((prev) => ({
          ...prev,
          [activeSubTab]: filteredData,
        }))
        
        // Filter by type for specialized tabs
        filterBookingsByType(filteredData)
      }
    } catch (err) {
      console.error("Failed to fetch bookings:", err)
      setError(err.message || "Failed to fetch bookings")
    } finally {
      setIsLoading(false)
    }
  }

  const handleCancelBooking = async (bookingId) => {
    if (window.confirm("Are you sure you want to cancel this booking?")) {
      try {
        const response = await bookingsAPI.cancel(bookingId)
        if (response.success) {
          // Refresh all bookings
          fetchAllBookings()
        }
      } catch (err) {
        alert(err.message || "Failed to cancel booking")
      }
    }
  }

  const renderBookingCard = (booking) => {
    // Use specialized renderers for specific booking types
    if (booking.type === 'flight' && booking.flightId) {
      return renderFlightCard(booking);
    } else if (booking.type === 'hotel' && booking.hotelId) {
      return renderHotelCard(booking);
    } else if (booking.type === 'tour' && booking.tourId) {
      return renderPackageCard(booking);
    }

    // Fallback for generic display
    const getBookingDetails = () => {
      if (booking.type === "tour" && booking.tourId) {
        return {
          title: booking.tourId.title,
          destination: booking.tourId.destination,
          image: booking.tourId.image,
          dates: booking.startDate && booking.endDate 
            ? `${new Date(booking.startDate).toLocaleDateString()} - ${new Date(booking.endDate).toLocaleDateString()}`
            : "Dates not available",
        }
      } else if (booking.type === "flight" && booking.flightId) {
        return {
          title: `${booking.flightId.airline} - ${booking.flightId.flightNumber}`,
          destination: `${booking.flightId.from} to ${booking.flightId.to}`,
          image: "/placeholder.svg?height=100&width=150",
          dates: booking.startDate 
            ? `${new Date(booking.startDate).toLocaleDateString()}`
            : "Date not available",
        }
      } else if (booking.type === "hotel" && booking.hotelId) {
        return {
          title: booking.hotelId.name,
          destination: booking.hotelId.location,
          image: booking.hotelId.image,
          dates: booking.startDate && booking.endDate
            ? `${new Date(booking.startDate).toLocaleDateString()} - ${new Date(booking.endDate).toLocaleDateString()}`
            : "Dates not available",
        }
      }
      return {
        title: "Unknown Booking",
        destination: "N/A",
        image: "/placeholder.svg?height=100&width=150",
        dates: "N/A",
      }
    }

    const details = getBookingDetails()

    return (
      <div className="booking-card" key={booking._id}>
        <div className="booking-image">
          <img src={details.image || "/placeholder.svg?height=100&width=150"} alt={details.title} />
        </div>
        <div className="booking-details">
          <div className="booking-type">{booking.type.charAt(0).toUpperCase() + booking.type.slice(1)}</div>
          <h3 className="booking-title">{details.title}</h3>
          <p className="booking-destination">{details.destination}</p>
          <div className="booking-dates">{details.dates}</div>
          <div className={`booking-status ${booking.status}`}>
            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
          </div>
        </div>
        <div className="booking-actions">
          <div className="booking-price">${booking.totalPrice || "N/A"}</div>
          {booking.status === "confirmed" && activeSubTab === "upcoming" && (
            <>
              <button className="btn-secondary">Modify</button>
              <button className="btn-danger" onClick={() => handleCancelBooking(booking._id)}>
                Cancel
              </button>
            </>
          )}
          {booking.status === "completed" && <button className="btn-secondary">Leave Review</button>}
          {booking.status === "canceled" && <button className="btn-primary">Book Again</button>}
        </div>
      </div>
    )
  }

  const renderFlightCard = (booking) => {
    if (booking.type !== "flight" || !booking.flightId) return null

    return (
      <div className="flight-tracking-card" key={booking._id}>
        <div className="flight-header">
          <div className="flight-info">
            <h4>{booking.flightId.airline} - {booking.flightId.flightNumber}</h4>
            <p className="route">{booking.flightId.from} → {booking.flightId.to}</p>
          </div>
          <div className={`flight-status ${booking.status}`}>
            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
          </div>
        </div>
        <div className="flight-details">
          <div className="flight-time">
            <span className="label">Date:</span>
            <span className="value">{booking.startDate ? new Date(booking.startDate).toLocaleDateString() : "N/A"}</span>
          </div>
          <div className="flight-price">
            <span className="label">Price:</span>
            <span className="value">${booking.totalPrice}</span>
          </div>
        </div>
        <div className="flight-actions">
          {booking.status === "confirmed" && (
            <>
              <button className="btn-secondary btn-sm">View Ticket</button>
              <button className="btn-danger btn-sm" onClick={() => handleCancelBooking(booking._id)}>Cancel</button>
            </>
          )}
        </div>
      </div>
    )
  }

  const renderHotelCard = (booking) => {
    if (booking.type !== "hotel" || !booking.hotelId) return null

    return (
      <div className="hotel-tracking-card" key={booking._id}>
        <div className="hotel-card-content">
          <div className="hotel-image">
            <img src={booking.hotelId.image || "/placeholder.svg?height=80&width=120"} alt={booking.hotelId.name} />
          </div>
          <div className="hotel-info">
            <h4>{booking.hotelId.name}</h4>
            <p className="hotel-location">{booking.hotelId.location}</p>
            <div className="hotel-dates">
              <span className="label">Stay:</span>
              <span className="value">
                {booking.startDate && booking.endDate 
                  ? `${new Date(booking.startDate).toLocaleDateString()} - ${new Date(booking.endDate).toLocaleDateString()}`
                  : "Dates not available"
                }
              </span>
            </div>
            <div className={`hotel-status ${booking.status}`}>
              {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
            </div>
          </div>
        </div>
        <div className="hotel-actions">
          <div className="price">${booking.totalPrice}</div>
          {booking.status === "confirmed" && (
            <>
              <button className="btn-secondary btn-sm">View Booking</button>
              <button className="btn-danger btn-sm" onClick={() => handleCancelBooking(booking._id)}>Cancel</button>
            </>
          )}
        </div>
      </div>
    )
  }

  const renderPackageCard = (booking) => {
    if (booking.type !== "tour" || !booking.tourId) return null

    return (
      <div className="package-tracking-card" key={booking._id}>
        <div className="package-card-content">
          <div className="package-image">
            <img src={booking.tourId.image || "/placeholder.svg?height=100&width=150"} alt={booking.tourId.title} />
          </div>
          <div className="package-info">
            <h4>{booking.tourId.title}</h4>
            <p className="destination">{booking.tourId.destination}</p>
            <div className="tour-dates">
              <span className="label">Tour Period:</span>
              <span className="value">
                {booking.startDate && booking.endDate 
                  ? `${new Date(booking.startDate).toLocaleDateString()} - ${new Date(booking.endDate).toLocaleDateString()}`
                  : "Dates not available"
                }
              </span>
            </div>
            <div className="guests">
              <span className="label">Guests:</span>
              <span className="value">{booking.guests.adults} Adults {booking.guests.children > 0 && `+ ${booking.guests.children} Children`}</span>
            </div>
            <div className={`package-status ${booking.status}`}>
              {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
            </div>
          </div>
        </div>
        <div className="package-actions">
          <div className="price">${booking.totalPrice}</div>
          {booking.status === "confirmed" && (
            <>
              <button className="btn-secondary btn-sm">View Itinerary</button>
              <button className="btn-danger btn-sm" onClick={() => handleCancelBooking(booking._id)}>Cancel</button>
            </>
          )}
        </div>
      </div>
    )
  }

  // Calculate total stats for overview
  const totalBookings = bookings.upcoming.length + bookings.past.length + bookings.canceled.length

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <h1>My Dashboard</h1>
        <p>Welcome back, {user?.name || "Traveler"}!</p>
      </div>

      <div className="dashboard-tabs">
        <button
          className={`dashboard-tab ${activeTab === "overview" ? "active" : ""}`}
          onClick={() => setActiveTab("overview")}
        >
          📊 Overview
        </button>
        <button
          className={`dashboard-tab ${activeTab === "flights" ? "active" : ""}`}
          onClick={() => setActiveTab("flights")}
        >
          ✈️ My Flights
        </button>
        <button
          className={`dashboard-tab ${activeTab === "hotels" ? "active" : ""}`}
          onClick={() => setActiveTab("hotels")}
        >
          🏨 My Hotels
        </button>
        <button
          className={`dashboard-tab ${activeTab === "packages" ? "active" : ""}`}
          onClick={() => setActiveTab("packages")}
        >
          🎒 My Packages
        </button>
      </div>

      {/* Sub-tabs only for specialized sections */}
      {(activeTab === "flights" || activeTab === "hotels" || activeTab === "packages") && (
        <div className="dashboard-sub-tabs">
          <button
            className={`sub-tab-btn ${activeSubTab === "upcoming" ? "active" : ""}`}
            onClick={() => setActiveSubTab("upcoming")}
          >
            Upcoming
          </button>
          <button
            className={`sub-tab-btn ${activeSubTab === "past" ? "active" : ""}`}
            onClick={() => setActiveSubTab("past")}
          >
            Past
          </button>
          <button
            className={`sub-tab-btn ${activeSubTab === "canceled" ? "active" : ""}`}
            onClick={() => setActiveSubTab("canceled")}
          >
            Canceled
          </button>
        </div>
      )}

      <div className="dashboard-content">
        {error && (
          <div className="error-message">
            <p>{error}</p>
            <button onClick={fetchAllBookings} className="btn-primary">
              Retry
            </button>
          </div>
        )}

        {isLoading ? (
          <div className="dashboard-loading">
            <div className="loading-spinner"></div>
            <p>Loading your bookings...</p>
          </div>
        ) : (
          <>
            {activeTab === "overview" && (
              <div className="overview-section">
                <div className="overview-stats">
                  <div className="stat-card">
                    <h3>Total Bookings</h3>
                    <div className="stat-number">{totalBookings}</div>
                  </div>
                  <div className="stat-card">
                    <h3>Upcoming Trips</h3>
                    <div className="stat-number">{bookings.upcoming.length}</div>
                  </div>
                  <div className="stat-card">
                    <h3>Completed</h3>
                    <div className="stat-number">{bookings.past.length}</div>
                  </div>
                  <div className="stat-card">
                    <h3>Canceled</h3>
                    <div className="stat-number">{bookings.canceled.length}</div>
                  </div>
                </div>

                <div className="recent-bookings">
                  <h3>Recent Bookings</h3>
                  {bookings.upcoming.length > 0 ? (
                    <div className="bookings-list">
                      {bookings.upcoming.slice(0, 3).map((booking) => renderBookingCard(booking))}
                    </div>
                  ) : (
                    <div className="no-bookings">
                      <h4>No recent bookings</h4>
                      <p>Start planning your next adventure!</p>
                      <button className="btn-primary" onClick={() => (window.location.href = "/packages")}>
                        Explore Packages
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === "flights" && (
              <div className="flights-section">
                <div className="section-header">
                  <h3>✈️ Flight Tracking</h3>
                  <p>Manage and track all your flight bookings</p>
                </div>
                {filteredBookings.flights.length > 0 ? (
                  <div className="flights-tracking-list">
                    {filteredBookings.flights.map((booking) => renderFlightCard(booking))}
                  </div>
                ) : (
                  <div className="no-bookings">
                    <h4>No {activeSubTab} flights</h4>
                    <p>You don't have any {activeSubTab} flight bookings.</p>
                    {activeSubTab === "upcoming" && (
                      <button className="btn-primary" onClick={() => (window.location.href = "/flights")}>
                        Book a Flight
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {activeTab === "hotels" && (
              <div className="hotels-section">
                <div className="section-header">
                  <h3>🏨 Hotel Reservations</h3>
                  <p>Manage and track all your hotel bookings</p>
                </div>
                {filteredBookings.hotels.length > 0 ? (
                  <div className="hotels-tracking-list">
                    {filteredBookings.hotels.map((booking) => renderHotelCard(booking))}
                  </div>
                ) : (
                  <div className="no-bookings">
                    <h4>No {activeSubTab} hotel reservations</h4>
                    <p>You don't have any {activeSubTab} hotel bookings.</p>
                    {activeSubTab === "upcoming" && (
                      <button className="btn-primary" onClick={() => (window.location.href = "/hotels")}>
                        Book a Hotel
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {activeTab === "packages" && (
              <div className="packages-section">
                <div className="section-header">
                  <h3>🎒 Tour Packages</h3>
                  <p>Manage and track all your tour package bookings</p>
                </div>
                {filteredBookings.packages.length > 0 ? (
                  <div className="packages-tracking-list">
                    {filteredBookings.packages.map((booking) => renderPackageCard(booking))}
                  </div>
                ) : (
                  <div className="no-bookings">
                    <h4>No {activeSubTab} tour packages</h4>
                    <p>You don't have any {activeSubTab} package bookings.</p>
                    {activeSubTab === "upcoming" && (
                      <button className="btn-primary" onClick={() => (window.location.href = "/packages")}>
                        Explore Packages
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>

      <div className="dashboard-profile">
        <h2>Account Information</h2>
        <div className="profile-card">
          <div className="profile-info">
            <div className="profile-field">
              <label>Name</label>
              <div>{user?.name || "User Name"}</div>
            </div>
            <div className="profile-field">
              <label>Email</label>
              <div>{user?.email || "user@example.com"}</div>
            </div>
            <div className="profile-field">
              <label>Member Since</label>
              <div>{user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "April 2025"}</div>
            </div>
            <div className="profile-field">
              <label>Membership Status</label>
              <div className="membership-status">Standard</div>
            </div>
          </div>
          <div className="profile-actions">
            <button className="btn-secondary">Edit Profile</button>
            <button className="btn-secondary">Change Password</button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
