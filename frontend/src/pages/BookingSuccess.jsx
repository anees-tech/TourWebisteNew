"use client"

import { useLocation, useNavigate } from "react-router-dom"
import { useEffect } from "react"
import "./BookingSuccess.css"

const BookingSuccess = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const { booking, itemData, itemType } = location.state || {}

  useEffect(() => {
    if (!booking) {
      navigate("/")
    }
  }, [booking, navigate])

  if (!booking) {
    return <div>Loading...</div>
  }

  return (
    <div className="booking-success-page">
      <div className="success-container">
        <div className="success-header">
          <div className="success-icon">✅</div>
          <h1>Booking Confirmed!</h1>
          <p>Thank you for your booking. Your reservation has been confirmed.</p>
        </div>

        <div className="booking-details-card">
          <h2>Booking Details</h2>
          
          <div className="booking-info">
            <div className="info-section">
              <h3>Booking Information</h3>
              <div className="info-grid">
                <div className="info-item">
                  <span className="label">Booking ID:</span>
                  <span className="value">{booking._id}</span>
                </div>
                <div className="info-item">
                  <span className="label">Type:</span>
                  <span className="value">{booking.type.charAt(0).toUpperCase() + booking.type.slice(1)}</span>
                </div>
                <div className="info-item">
                  <span className="label">Status:</span>
                  <span className="value status-confirmed">Confirmed</span>
                </div>
                <div className="info-item">
                  <span className="label">Total Amount:</span>
                  <span className="value price">${booking.totalPrice}</span>
                </div>
              </div>
            </div>

            <div className="info-section">
              <h3>{itemType === 'flight' ? 'Flight' : itemType === 'hotel' ? 'Hotel' : 'Package'} Details</h3>
              <div className="item-details">
                <img 
                  src={itemData.image || "/placeholder.svg?height=100&width=150"} 
                  alt={itemData.title || itemData.name || itemData.airline}
                  className="item-image"
                />
                <div className="item-info">
                  <h4>{itemData.title || itemData.name || `${itemData.airline} ${itemData.flightNumber}`}</h4>
                  <p>{itemData.destination || itemData.location || `${itemData.from} → ${itemData.to}`}</p>
                  {itemData.duration && <p>Duration: {itemData.duration} {itemType === 'tour' ? 'days' : ''}</p>}
                </div>
              </div>
            </div>

            <div className="info-section">
              <h3>Travel Dates</h3>
              <div className="info-grid">
                <div className="info-item">
                  <span className="label">Start Date:</span>
                  <span className="value">{new Date(booking.startDate).toLocaleDateString()}</span>
                </div>
                {booking.endDate && (
                  <div className="info-item">
                    <span className="label">End Date:</span>
                    <span className="value">{new Date(booking.endDate).toLocaleDateString()}</span>
                  </div>
                )}
                <div className="info-item">
                  <span className="label">Travelers:</span>
                  <span className="value">
                    {booking.guests.adults} Adult{booking.guests.adults > 1 ? 's' : ''}
                    {booking.guests.children > 0 && `, ${booking.guests.children} Child${booking.guests.children > 1 ? 'ren' : ''}`}
                  </span>
                </div>
              </div>
            </div>

            {booking.customerDetails && (
              <div className="info-section">
                <h3>Customer Details</h3>
                <div className="info-grid">
                  <div className="info-item">
                    <span className="label">Name:</span>
                    <span className="value">{booking.customerDetails.firstName} {booking.customerDetails.lastName}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Email:</span>
                    <span className="value">{booking.customerDetails.email}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Phone:</span>
                    <span className="value">{booking.customerDetails.phone}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="next-steps">
          <h3>What's Next?</h3>
          <div className="steps-list">
            <div className="step-item">
              <span className="step-icon">📧</span>
              <div>
                <h4>Confirmation Email</h4>
                <p>You'll receive a confirmation email with all booking details shortly.</p>
              </div>
            </div>
            <div className="step-item">
              <span className="step-icon">📱</span>
              <div>
                <h4>Download Mobile App</h4>
                <p>Download our mobile app to manage your bookings on the go.</p>
              </div>
            </div>
            <div className="step-item">
              <span className="step-icon">📋</span>
              <div>
                <h4>Prepare for Travel</h4>
                <p>Check your dashboard for travel documents and requirements.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="action-buttons">
          <button 
            className="btn-primary"
            onClick={() => navigate("/dashboard")}
          >
            View My Bookings
          </button>
          <button 
            className="btn-secondary"
            onClick={() => navigate("/")}
          >
            Continue Exploring
          </button>
        </div>
      </div>
    </div>
  )
}

export default BookingSuccess