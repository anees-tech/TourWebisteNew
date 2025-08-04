"use client"

import { useState, useEffect } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { flightsAPI, fetchAllFlights, bookingsAPI } from "../utils/api"
import "./Flights.css"

const Flights = () => {
  const [searchParams] = useSearchParams()
  const [searchTerm, setSearchTerm] = useState("")
  const [allFlights, setAllFlights] = useState([])
  const [filteredFlights, setFilteredFlights] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [bookingFlightId, setBookingFlightId] = useState(null)
  const [selectedFlight, setSelectedFlight] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const loadAllFlights = async () => {
      try {
        const allFlights = await fetchAllFlights()
        setAllFlights(allFlights)
        setFilteredFlights(allFlights)
        setError("")
      } catch (err) {
        setError("Failed to load available flights. Please try again later.")
        setAllFlights([])
        setFilteredFlights([])
      } finally {
        setIsLoading(false)
      }
    }

    loadAllFlights()
    
    // Handle search parameters from Home page
    const destination = searchParams.get('destination')
    if (destination) {
      setSearchTerm(destination)
    }
  }, [searchParams])

  useEffect(() => {
    if (searchTerm.trim() === "") {
      setFilteredFlights(allFlights)
    } else {
      const filtered = allFlights.filter(flight =>
        flight.from.toLowerCase().includes(searchTerm.toLowerCase()) ||
        flight.to.toLowerCase().includes(searchTerm.toLowerCase()) ||
        flight.airline.toLowerCase().includes(searchTerm.toLowerCase()) ||
        flight.flightNumber.toLowerCase().includes(searchTerm.toLowerCase())
      )
      setFilteredFlights(filtered)
    }
  }, [searchTerm, allFlights])

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value)
  }

  const handleViewDetails = (flight) => {
    setSelectedFlight(flight)
    setShowModal(true)
  }

  const closeModal = () => {
    setShowModal(false)
    setSelectedFlight(null)
  }

  const handleSelectFlight = async (flight) => {
    const token = JSON.parse(localStorage.getItem("user") || "{}").token
    if (!token) {
      navigate("/login")
      return
    }

    // Redirect to checkout instead of direct booking
    const bookingData = {
      type: "flight",
      flightId: flight._id,
      guests: {
        adults: 1,
      },
      startDate: new Date().toISOString().split('T')[0],
    }

    navigate("/checkout", { 
      state: { 
        bookingData, 
        itemType: "flight", 
        itemData: flight 
      } 
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    // Simple search functionality is now handled by useEffect
  }

  return (
    <div className="flights-page">
      <div className="flights-header">
        <h1>Find Your Flight</h1>
        <p>Search for the best deals on flights to your destination</p>
      </div>

      <div className="flights-search-container">
        {searchParams.get('destination') && (
          <div className="search-notification">
            <p>
              <strong>Showing flight results for:</strong> {searchParams.get('destination')}
              {searchParams.get('checkIn') && (
                <span> | Departure: {new Date(searchParams.get('checkIn')).toLocaleDateString()}</span>
              )}
              {searchParams.get('checkOut') && (
                <span> | Return: {new Date(searchParams.get('checkOut')).toLocaleDateString()}</span>
              )}
              {searchParams.get('travelers') && (
                <span> | {searchParams.get('travelers')} passenger{searchParams.get('travelers') !== '1' ? 's' : ''}</span>
              )}
            </p>
            <button 
              onClick={() => {
                setSearchTerm("")
                navigate('/flights')
              }}
              className="clear-search-btn"
            >
              Clear Search
            </button>
          </div>
        )}
        <div className="simple-search">
          <input
            type="text"
            placeholder="Search flights by destination, airline, or flight number..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="search-input"
          />
        </div>
      </div>

      <div className="flights-results-container">
        {error && (
          <div className="error-message">
            <p>{error}</p>
            <button onClick={() => window.location.reload()} className="btn-primary">
              Reload Flights
            </button>
          </div>
        )}

        {isLoading ? (
          <div className="flights-loading">
            <div className="loading-spinner"></div>
            <p>Loading available flights...</p>
          </div>
        ) : (
          <>
            <div className="flights-results-header">
              <h2>Available Flights</h2>
              <p>
                {filteredFlights.length} flights {searchTerm ? `found for "${searchTerm}"` : "available"}
              </p>
            </div>

            {filteredFlights.length > 0 ? (
              <div className="flights-list">
                {filteredFlights.map((flight) => (
                  <div className="flight-card" key={flight._id}>
                    <div className="flight-card-header">
                      <div className="airline-info">
                        <div className="airline-logo">{flight.airline.charAt(0)}</div>
                        <div>
                          <div className="airline-name">{flight.airline}</div>
                          <div className="flight-number">{flight.flightNumber}</div>
                        </div>
                      </div>
                      <div className="flight-price">
                        <span className="price-amount">${flight.price}</span>
                        <span className="price-text">per person</span>
                      </div>
                    </div>

                    <div className="flight-card-body">
                      <div className="flight-times">
                        <div className="depart-time">
                          <div className="time">{flight.departTime}</div>
                          <div className="city">{flight.from}</div>
                        </div>

                        <div className="flight-duration">
                          <div className="duration-line">{flight.stops > 0 && <div className="stop-dot"></div>}</div>
                          <div className="duration-text">
                            {flight.duration}
                            {flight.stops > 0 && ` · ${flight.stops} stop`}
                          </div>
                          {flight.stops > 0 && <div className="stop-city">{flight.stopCity}</div>}
                        </div>

                        <div className="arrive-time">
                          <div className="time">{flight.arriveTime}</div>
                          <div className="city">{flight.to}</div>
                        </div>
                      </div>
                    </div>

                    <div className="flight-card-footer">
                      <button
                        className="select-flight-btn"
                        onClick={() => handleSelectFlight(flight)}
                        disabled={bookingFlightId === flight._id}
                      >
                        {bookingFlightId === flight._id ? "Booking..." : "Book Now"}
                      </button>
                      <button 
                        className="flight-details-btn"
                        onClick={() => handleViewDetails(flight)}
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="no-flights">
                <p>{searchTerm 
                  ? `No flights found for "${searchTerm}". Please try a different search.` 
                  : "No flights are currently available. Please check back later."}</p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Flight Details Modal */}
      {showModal && selectedFlight && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Flight Details</h3>
              <button className="close-btn" onClick={closeModal}>&times;</button>
            </div>
            
            <div className="modal-body">
              <div className="flight-info-section">
                <h4>Flight Information</h4>
                <div className="info-grid">
                  <div className="info-item">
                    <span className="label">Airline:</span>
                    <span className="value">{selectedFlight.airline}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Flight Number:</span>
                    <span className="value">{selectedFlight.flightNumber}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">From:</span>
                    <span className="value">{selectedFlight.from}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">To:</span>
                    <span className="value">{selectedFlight.to}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Departure:</span>
                    <span className="value">{selectedFlight.departTime}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Arrival:</span>
                    <span className="value">{selectedFlight.arriveTime}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Duration:</span>
                    <span className="value">{selectedFlight.duration}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Stops:</span>
                    <span className="value">
                      {selectedFlight.stops === 0 ? "Non-stop" : `${selectedFlight.stops} stop(s)`}
                      {selectedFlight.stops > 0 && selectedFlight.stopCity && ` via ${selectedFlight.stopCity}`}
                    </span>
                  </div>
                  <div className="info-item">
                    <span className="label">Price:</span>
                    <span className="value price-highlight">${selectedFlight.price}</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="modal-footer">
              <button className="btn-secondary" onClick={closeModal}>
                Close
              </button>
              <button 
                className="btn-primary"
                onClick={() => handleSelectFlight(selectedFlight)}
                disabled={bookingFlightId === selectedFlight._id}
              >
                {bookingFlightId === selectedFlight._id ? "Booking..." : "Book This Flight"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Flights
