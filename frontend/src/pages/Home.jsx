"use client"

import { useState, useEffect } from "react"
import { Link, useNavigate } from "react-router-dom"
import { toursAPI } from "../utils/api"
import "./Home.css"

const Home = () => {
  const navigate = useNavigate()
  const [featuredDestinations, setFeaturedDestinations] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  
  // Search form state
  const [activeTab, setActiveTab] = useState("tours")
  const [searchForm, setSearchForm] = useState({
    destination: "",
    checkIn: "",
    checkOut: "",
    travelers: "1"
  })

  useEffect(() => {
    fetchFeaturedDestinations()
  }, [])

  const fetchFeaturedDestinations = async () => {
    try {
      const response = await toursAPI.getAll()
      if (response.success) {
        // Get first 4 tours as featured destinations
        setFeaturedDestinations(response.data.slice(0, 4))
      }
    } catch (err) {
      setError(err.message || "Failed to fetch destinations")
    } finally {
      setIsLoading(false)
    }
  }

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target
    setSearchForm(prev => ({
      ...prev,
      [name]: value
    }))
  }

  // Handle tab switching
  const handleTabChange = (tab) => {
    setActiveTab(tab)
    // Reset form when switching tabs
    setSearchForm({
      destination: "",
      checkIn: "",
      checkOut: "",
      travelers: "1"
    })
  }

  // Handle search form submission
  const handleSearch = (e) => {
    e.preventDefault()
    
    if (!searchForm.destination.trim()) {
      alert("Please enter a destination")
      return
    }

    // Validate dates for tours and hotels
    if (activeTab !== "flights" && searchForm.checkIn && searchForm.checkOut) {
      if (new Date(searchForm.checkOut) <= new Date(searchForm.checkIn)) {
        alert("Check-out date must be after check-in date")
        return
      }
    }

    // Create search parameters
    const searchParams = new URLSearchParams({
      destination: searchForm.destination,
      checkIn: searchForm.checkIn,
      checkOut: searchForm.checkOut,
      travelers: searchForm.travelers
    })

    // Navigate to appropriate page based on active tab
    switch (activeTab) {
      case "tours":
        navigate(`/packages?${searchParams.toString()}`)
        break
      case "flights":
        navigate(`/flights?${searchParams.toString()}`)
        break
      case "hotels":
        navigate(`/hotels?${searchParams.toString()}`)
        break
      default:
        navigate(`/packages?${searchParams.toString()}`)
    }
  }

  // Get minimum date (today)
  const getMinDate = () => {
    return new Date().toISOString().split('T')[0]
  }

  // Get minimum checkout/return date (day after checkin)
  const getMinCheckoutDate = () => {
    if (searchForm.checkIn) {
      const checkInDate = new Date(searchForm.checkIn)
      checkInDate.setDate(checkInDate.getDate() + 1)
      return checkInDate.toISOString().split('T')[0]
    }
    return getMinDate()
  }

  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1>Discover the World's Cultural and Historical Treasures</h1>
          <p>Unforgettable travel experiences tailored to your interests</p>
          <div className="hero-buttons">
            <Link to="/packages" className="btn-primary">
              Explore Tours
            </Link>
            <Link to="/flights" className="btn-secondary">
              Find Flights
            </Link>
          </div>
        </div>
      </section>

      {/* Search Section */}
      <section className="search-section">
        <div className="search-container">
          <h2>Find Your Perfect Trip</h2>
          <div className="search-tabs">
            <button 
              className={`search-tab ${activeTab === "tours" ? "active" : ""}`}
              onClick={() => handleTabChange("tours")}
            >
              Tours
            </button>
            <button 
              className={`search-tab ${activeTab === "flights" ? "active" : ""}`}
              onClick={() => handleTabChange("flights")}
            >
              Flights
            </button>
            <button 
              className={`search-tab ${activeTab === "hotels" ? "active" : ""}`}
              onClick={() => handleTabChange("hotels")}
            >
              Hotels
            </button>
          </div>
          <form className="search-form" onSubmit={handleSearch}>
            <div className="form-group">
              <label>{activeTab === "flights" ? "From / To" : "Destination"}</label>
              <input 
                type="text" 
                name="destination"
                value={searchForm.destination}
                onChange={handleInputChange}
                placeholder={
                  activeTab === "flights" 
                    ? "e.g., New York to Paris" 
                    : "Where do you want to go?"
                } 
                className="form-control" 
                required
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>{activeTab === "hotels" ? "Check In" : activeTab === "flights" ? "Departure" : "Check In"}</label>
                <input 
                  type="date" 
                  name="checkIn"
                  value={searchForm.checkIn}
                  onChange={handleInputChange}
                  className="form-control" 
                  min={getMinDate()}
                  required
                />
              </div>
              <div className="form-group">
                <label>{activeTab === "hotels" ? "Check Out" : activeTab === "flights" ? "Return" : "Check Out"}</label>
                <input 
                  type="date" 
                  name="checkOut"
                  value={searchForm.checkOut}
                  onChange={handleInputChange}
                  className="form-control"
                  min={getMinCheckoutDate()}
                />
              </div>
            </div>
            <div className="form-group">
              <label>{activeTab === "flights" ? "Passengers" : "Travelers"}</label>
              <select 
                name="travelers"
                value={searchForm.travelers}
                onChange={handleInputChange}
                className="form-control"
              >
                <option value="1">1 Adult</option>
                <option value="2">2 Adults</option>
                <option value="2-1">2 Adults, 1 Child</option>
                <option value="2-2">2 Adults, 2 Children</option>
                <option value="3">3 Adults</option>
                <option value="4">4 Adults</option>
                <option value="4-2">4 Adults, 2 Children</option>
              </select>
            </div>
            <button type="submit" className="search-btn">
              Search {activeTab === "tours" ? "Tours" : activeTab === "flights" ? "Flights" : "Hotels"}
            </button>
          </form>
        </div>
      </section>

      {/* Featured Destinations */}
      <section className="featured-section">
        <div className="container">
          <h2 className="section-title">Featured Destinations</h2>
          {error && (
            <div className="error-message">
              <p>{error}</p>
              <button onClick={fetchFeaturedDestinations} className="btn-primary">
                Retry
              </button>
            </div>
          )}
          {isLoading ? (
            <div className="loading">Loading destinations...</div>
          ) : (
            <div className="destinations-grid">
              {featuredDestinations.map((destination) => (
                <div className="destination-card" key={destination._id}>
                  <div className="destination-img">
                    <img src={destination.image || `/placeholder.svg?height=300&width=400`} alt={destination.title} />
                  </div>
                  <div className="destination-content">
                    <h3>{destination.title}</h3>
                    <p>{destination.description}</p>
                    <div className="destination-footer">
                      <span className="price">From ${destination.price}</span>
                      <Link to={`/packages/${destination._id}`} className="view-btn">
                        View Details
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="why-us-section">
        <div className="container">
          <h2 className="section-title">Why Choose Us</h2>
          <div className="features-grid">
            <div className="feature">
              <div className="feature-icon">🌍</div>
              <h3>Expert Guides</h3>
              <p>Our knowledgeable guides bring history and culture to life at every destination.</p>
            </div>
            <div className="feature">
              <div className="feature-icon">💰</div>
              <h3>Best Value</h3>
              <p>Competitive prices with no hidden fees and plenty of inclusions.</p>
            </div>
            <div className="feature">
              <div className="feature-icon">🛡️</div>
              <h3>Safe Travel</h3>
              <p>Your safety is our priority with 24/7 support during your journey.</p>
            </div>
            <div className="feature">
              <div className="feature-icon">🎯</div>
              <h3>Tailored Experiences</h3>
              <p>Customized itineraries based on your interests and preferences.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="testimonials-section">
        <div className="container">
          <h2 className="section-title">What Our Travelers Say</h2>
          <div className="testimonials-grid">
            <div className="testimonial">
              <div className="testimonial-content">
                <p>
                  "The Paris tour exceeded all my expectations. Our guide was incredibly knowledgeable and showed us
                  hidden gems we would never have found on our own."
                </p>
              </div>
              <div className="testimonial-author">
                <div className="author-name">Sarah Johnson</div>
                <div className="author-trip">Paris Cultural Tour</div>
              </div>
            </div>
            <div className="testimonial">
              <div className="testimonial-content">
                <p>
                  "From the Colosseum to the Vatican, our Rome experience was unforgettable. The small group size made
                  it personal and engaging."
                </p>
              </div>
              <div className="testimonial-author">
                <div className="author-name">Michael Chen</div>
                <div className="author-trip">Rome Historical Tour</div>
              </div>
            </div>
            <div className="testimonial">
              <div className="testimonial-content">
                <p>
                  "Istanbul was magical! The tour perfectly balanced historical sites, local cuisine, and free time to
                  explore on our own."
                </p>
              </div>
              <div className="testimonial-author">
                <div className="author-name">Elena Petrova</div>
                <div className="author-trip">Istanbul Discovery</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="newsletter-section">
        <div className="container">
          <div className="newsletter-container">
            <div className="newsletter-content">
              <h2>Get Inspired for Your Next Journey</h2>
              <p>Subscribe to our newsletter for travel tips, exclusive offers, and destination insights.</p>
            </div>
            <div className="newsletter-form">
              <input type="email" placeholder="Your email address" className="form-control" />
              <button className="btn-primary">Subscribe</button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home
