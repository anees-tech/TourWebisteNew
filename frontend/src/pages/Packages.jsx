"use client"

import { useState, useEffect } from "react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { toursAPI, fetchAllTours, bookingsAPI } from "../utils/api"
import "./Packages.css"

const Packages = () => {
  const [searchParams] = useSearchParams()
  const [searchTerm, setSearchTerm] = useState("")
  const [allPackages, setAllPackages] = useState([])
  const [filteredPackages, setFilteredPackages] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [selectedPackage, setSelectedPackage] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [bookingPackageId, setBookingPackageId] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    fetchPackages()
    
    // Handle search parameters from Home page
    const destination = searchParams.get('destination')
    if (destination) {
      setSearchTerm(destination)
    }
  }, [searchParams])

  useEffect(() => {
    if (searchTerm.trim() === "") {
      setFilteredPackages(allPackages)
    } else {
      const filtered = allPackages.filter(pkg =>
        pkg.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pkg.destination.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pkg.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (pkg.highlights && pkg.highlights.some(highlight => 
          highlight.toLowerCase().includes(searchTerm.toLowerCase())
        ))
      )
      setFilteredPackages(filtered)
    }
  }, [searchTerm, allPackages])

  const fetchPackages = async () => {
    try {
      const allTours = await fetchAllTours()
      setAllPackages(allTours)
      setFilteredPackages(allTours)
    } catch (err) {
      setError(err.message || "Failed to fetch packages")
    } finally {
      setIsLoading(false)
    }
  }

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value)
  }

  const handleViewDetails = (pkg) => {
    setSelectedPackage(pkg)
    setShowModal(true)
  }

  const closeModal = () => {
    setShowModal(false)
    setSelectedPackage(null)
  }

  const handleBookPackage = async (pkg) => {
    const token = JSON.parse(localStorage.getItem("user") || "{}").token
    if (!token) {
      navigate("/login")
      return
    }

    // Redirect to checkout instead of direct booking
    const bookingData = {
      type: "tour",
      tourId: pkg._id,
      guests: {
        adults: 2,
      },
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + (pkg.duration * 24 * 60 * 60 * 1000)).toISOString().split('T')[0],
    }

    navigate("/checkout", { 
      state: { 
        bookingData, 
        itemType: "tour", 
        itemData: pkg 
      } 
    })
  }

  return (
    <div className="packages-page">
      <div className="packages-header">
        <h1>Explore Our Tour Packages</h1>
        <p>Discover curated travel experiences to the world's most fascinating destinations</p>
      </div>

      <div className="packages-search-container">
        {searchParams.get('destination') && (
          <div className="search-notification">
            <p>
              <strong>Showing results for:</strong> {searchParams.get('destination')}
              {searchParams.get('checkIn') && searchParams.get('checkOut') && (
                <span> | {new Date(searchParams.get('checkIn')).toLocaleDateString()} - {new Date(searchParams.get('checkOut')).toLocaleDateString()}</span>
              )}
              {searchParams.get('travelers') && (
                <span> | {searchParams.get('travelers')} traveler{searchParams.get('travelers') !== '1' ? 's' : ''}</span>
              )}
            </p>
            <button 
              onClick={() => {
                setSearchTerm("")
                navigate('/packages')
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
            placeholder="Search packages by destination, title, or highlights..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="search-input"
          />
        </div>
      </div>

      <div className="packages-container">
        <div className="packages-content">
          {error && (
            <div className="error-message">
              <p>{error}</p>
              <button onClick={fetchPackages} className="btn-primary">
                Retry
              </button>
            </div>
          )}

          {isLoading ? (
            <div className="packages-loading">
              <div className="loading-spinner"></div>
              <p>Loading amazing travel packages...</p>
            </div>
          ) : (
            <>
              <div className="packages-results-header">
                <h2>Available Tour Packages</h2>
                <p>{filteredPackages.length} packages {searchTerm ? `found for "${searchTerm}"` : "available"}</p>
              </div>

              {filteredPackages.length > 0 ? (
                <div className="packages-list">
                  {filteredPackages.map((pkg) => (
                    <div className="package-card" key={pkg._id}>
                      <div className="package-image">
                        <img src={pkg.image || "/placeholder.svg?height=300&width=500"} alt={pkg.title} />
                        <div className="package-duration">
                          <span>{pkg.duration} days</span>
                        </div>
                      </div>
                      <div className="package-content">
                        <h3 className="package-title">{pkg.title}</h3>
                        <p className="package-destination">{pkg.destination}</p>
                        <div className="package-rating">
                          <span className="rating-score">{pkg.rating || "4.5"}</span>
                          <span className="rating-text">({pkg.reviews || "0"} reviews)</span>
                        </div>
                        <p className="package-description">{pkg.description}</p>
                        <div className="package-highlights">
                          <h4>Highlights:</h4>
                          <ul>
                            {pkg.highlights &&
                              pkg.highlights.slice(0, 2).map((highlight, index) => <li key={index}>{highlight}</li>)}
                          </ul>
                        </div>
                        <div className="package-footer">
                          <div className="package-price">
                            <span className="price-amount">${pkg.price}</span>
                            <span className="price-text">per person</span>
                          </div>
                          <div className="package-actions">
                            <button 
                              className="view-details-btn"
                              onClick={() => handleViewDetails(pkg)}
                            >
                              View Details
                            </button>
                            <button 
                              className="book-now-btn"
                              onClick={() => handleBookPackage(pkg)}
                              disabled={bookingPackageId === pkg._id}
                            >
                              {bookingPackageId === pkg._id ? "Booking..." : "Book Now"}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="no-packages">
                  <p>{searchTerm 
                    ? `No packages found for "${searchTerm}". Please try a different search.` 
                    : "No packages are currently available. Please check back later."}</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Package Details Modal */}
      {showModal && selectedPackage && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Package Details</h3>
              <button className="close-btn" onClick={closeModal}>&times;</button>
            </div>
            
            <div className="modal-body">
              <div className="package-info-section">
                <h4>Tour Package Information</h4>
                <div className="info-grid">
                  <div className="info-item">
                    <span className="label">Package Title:</span>
                    <span className="value">{selectedPackage.title}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Destination:</span>
                    <span className="value">{selectedPackage.destination}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Duration:</span>
                    <span className="value">{selectedPackage.duration} days</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Rating:</span>
                    <span className="value">{selectedPackage.rating || "4.5"} / 5</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Reviews:</span>
                    <span className="value">{selectedPackage.reviews || "0"} reviews</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Price:</span>
                    <span className="value price-highlight">${selectedPackage.price} per person</span>
                  </div>
                </div>
                
                {selectedPackage.description && (
                  <div className="description-section">
                    <h4>Description</h4>
                    <p>{selectedPackage.description}</p>
                  </div>
                )}
                
                {selectedPackage.highlights && selectedPackage.highlights.length > 0 && (
                  <div className="highlights-section">
                    <h4>Highlights</h4>
                    <ul className="highlights-list">
                      {selectedPackage.highlights.map((highlight, index) => (
                        <li key={index}>{highlight}</li>
                      ))}
                    </ul>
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
                onClick={() => handleBookPackage(selectedPackage)}
                disabled={bookingPackageId === selectedPackage._id}
              >
                {bookingPackageId === selectedPackage._id ? "Booking..." : "Book This Package"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Packages
