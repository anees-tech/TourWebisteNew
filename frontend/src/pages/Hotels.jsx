"use client"

import { useState, useEffect } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { hotelsAPI, fetchAllHotels, bookingsAPI } from "../utils/api"
import "./Hotels.css"

const Hotels = () => {
  const [searchParams] = useSearchParams()
  const [searchTerm, setSearchTerm] = useState("")
  const [allHotels, setAllHotels] = useState([])
  const [filteredHotels, setFilteredHotels] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [selectedHotel, setSelectedHotel] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [bookingHotelId, setBookingHotelId] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    const loadAllHotels = async () => {
      try {
        const allHotels = await fetchAllHotels()
        setAllHotels(allHotels)
        setFilteredHotels(allHotels)
        setError("")
      } catch (err) {
        setError("Failed to load available hotels. Please try again later.")
        setAllHotels([])
        setFilteredHotels([])
      } finally {
        setIsLoading(false)
      }
    }

    loadAllHotels()
    
    // Handle search parameters from Home page
    const destination = searchParams.get('destination')
    if (destination) {
      setSearchTerm(destination)
    }
  }, [searchParams])

  useEffect(() => {
    if (searchTerm.trim() === "") {
      setFilteredHotels(allHotels)
    } else {
      const filtered = allHotels.filter(hotel =>
        hotel.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        hotel.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (hotel.amenities && hotel.amenities.some(amenity => 
          amenity.toLowerCase().includes(searchTerm.toLowerCase())
        ))
      )
      setFilteredHotels(filtered)
    }
  }, [searchTerm, allHotels])

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value)
  }

  const handleViewDetails = (hotel) => {
    setSelectedHotel(hotel)
    setShowModal(true)
  }

  const closeModal = () => {
    setShowModal(false)
    setSelectedHotel(null)
  }

  const handleBookHotel = async (hotel) => {
    const token = JSON.parse(localStorage.getItem("user") || "{}").token
    if (!token) {
      navigate("/login")
      return
    }

    // Redirect to checkout instead of direct booking
    const bookingData = {
      type: "hotel",
      hotelId: hotel._id,
      guests: {
        adults: 2,
      },
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], // next day
    }

    navigate("/checkout", { 
      state: { 
        bookingData, 
        itemType: "hotel", 
        itemData: hotel 
      } 
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    // Simple search functionality is now handled by useEffect
  }

  return (
    <div className="hotels-page">
      <div className="hotels-header">
        <h1>Find Your Perfect Stay</h1>
        <p>Discover hotels, apartments, and unique homes</p>
      </div>

      <div className="hotels-search-container">
        {searchParams.get('destination') && (
          <div className="search-notification">
            <p>
              <strong>Showing hotel results for:</strong> {searchParams.get('destination')}
              {searchParams.get('checkIn') && searchParams.get('checkOut') && (
                <span> | {new Date(searchParams.get('checkIn')).toLocaleDateString()} - {new Date(searchParams.get('checkOut')).toLocaleDateString()}</span>
              )}
              {searchParams.get('travelers') && (
                <span> | {searchParams.get('travelers')} guest{searchParams.get('travelers') !== '1' ? 's' : ''}</span>
              )}
            </p>
            <button 
              onClick={() => {
                setSearchTerm("")
                navigate('/hotels')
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
            placeholder="Search hotels by name, location, or amenities..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="search-input"
          />
        </div>
      </div>

      <div className="hotels-results-container">
        {error && (
          <div className="error-message">
            <p>{error}</p>
            <button onClick={() => window.location.reload()} className="btn-primary">
              Reload Hotels
            </button>
          </div>
        )}

        {isLoading ? (
          <div className="hotels-loading">
            <div className="loading-spinner"></div>
            <p>Loading available hotels...</p>
          </div>
        ) : (
          <>
            <div className="hotels-results-header">
              <h2>Available Hotels</h2>
              <p>
                {filteredHotels.length} hotels {searchTerm ? `found for "${searchTerm}"` : "available"}
              </p>
            </div>

            {filteredHotels.length > 0 ? (
              <div className="hotels-list">
                {filteredHotels.map((hotel) => (
                  <div className="hotel-card" key={hotel._id}>
                    <div className="hotel-image">
                      <img src={hotel.image || "/placeholder.svg?height=200&width=300"} alt={hotel.name} />
                    </div>
                    <div className="hotel-details">
                      <div className="hotel-info">
                        <h3 className="hotel-name">{hotel.name}</h3>
                        <p className="hotel-location">{hotel.location}</p>
                        <div className="hotel-rating">
                          <span className="rating-score">{hotel.rating || "4.5"}</span>
                          <span className="rating-text">Excellent · {hotel.reviews || "0"} reviews</span>
                        </div>
                        <div className="hotel-amenities">
                          {hotel.amenities &&
                            hotel.amenities.map((amenity, index) => (
                              <span key={index} className="amenity-tag">
                                {amenity}
                              </span>
                            ))}
                        </div>
                      </div>
                      <div className="hotel-booking">
                        <div className="hotel-price">
                          <span className="price-amount">${hotel.price}</span>
                          <span className="price-text">per night</span>
                        </div>
                        <button 
                          className="book-hotel-btn"
                          onClick={() => handleBookHotel(hotel)}
                          disabled={bookingHotelId === hotel._id}
                        >
                          {bookingHotelId === hotel._id ? "Booking..." : "Book Now"}
                        </button>
                        <button 
                          className="hotel-details-btn"
                          onClick={() => handleViewDetails(hotel)}
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="no-hotels">
                <p>{searchTerm 
                  ? `No hotels found for "${searchTerm}". Please try a different search.` 
                  : "No hotels are currently available. Please check back later."}</p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Hotel Details Modal */}
      {showModal && selectedHotel && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Hotel Details</h3>
              <button className="close-btn" onClick={closeModal}>&times;</button>
            </div>
            
            <div className="modal-body">
              <div className="hotel-info-section">
                <h4>Hotel Information</h4>
                <div className="info-grid">
                  <div className="info-item">
                    <span className="label">Hotel Name:</span>
                    <span className="value">{selectedHotel.name}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Location:</span>
                    <span className="value">{selectedHotel.location}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Rating:</span>
                    <span className="value">{selectedHotel.rating || "4.5"} / 5</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Reviews:</span>
                    <span className="value">{selectedHotel.reviews || "0"} reviews</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Price:</span>
                    <span className="value price-highlight">${selectedHotel.price} / night</span>
                  </div>
                </div>
                
                {selectedHotel.amenities && selectedHotel.amenities.length > 0 && (
                  <div className="amenities-section">
                    <h4>Amenities</h4>
                    <div className="amenities-grid">
                      {selectedHotel.amenities.map((amenity, index) => (
                        <span key={index} className="amenity-tag-modal">
                          {amenity}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            <div className="modal-footer">
              <button className="btn-secondary" onClick={closeModal}>
                Close
              </button>
              <button 
                className="btn-primary"
                onClick={() => handleBookHotel(selectedHotel)}
                disabled={bookingHotelId === selectedHotel._id}
              >
                {bookingHotelId === selectedHotel._id ? "Booking..." : "Book This Hotel"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Hotels
