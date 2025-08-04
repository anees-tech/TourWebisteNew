"use client"

import { useState, useEffect } from "react"
import { bookingsAPI, usersAPI, toursAPI, hotelsAPI, flightsAPI } from "../utils/api"
import "./AdminPanel.css"

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState("bookings")
  const [bookings, setBookings] = useState([])
  const [users, setUsers] = useState([])
  const [packages, setPackages] = useState([])
  const [hotels, setHotels] = useState([])
  const [flights, setFlights] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedItem, setSelectedItem] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalType, setModalType] = useState("view") // "view", "edit", "create"
  const [error, setError] = useState("")
  const [stats, setStats] = useState({
    totalBookings: 0,
    totalUsers: 0,
    totalRevenue: 0,
    pendingBookings: 0
  })

  // Form states for editing/creating
  const [formData, setFormData] = useState({})

  useEffect(() => {
    fetchData()
    fetchStats()
  }, [activeTab])

  const fetchStats = async () => {
    try {
      const bookingsRes = await bookingsAPI.getAll()
      if (bookingsRes.success) {
        const allBookings = bookingsRes.data
        const totalRevenue = allBookings.reduce((sum, booking) => sum + (booking.totalPrice || 0), 0)
        const pendingBookings = allBookings.filter(b => b.status === 'pending').length
        
        setStats({
          totalBookings: allBookings.length,
          totalUsers: users.length,
          totalRevenue,
          pendingBookings
        })
      }
    } catch (err) {
      console.error("Failed to fetch stats:", err)
    }
  }

  const fetchData = async () => {
    setIsLoading(true)
    setError("")

    try {
      switch (activeTab) {
        case "bookings":
          const bookingsResponse = await bookingsAPI.getAll()
          if (bookingsResponse.success) {
            setBookings(bookingsResponse.data)
          }
          break
        case "users":
          const usersResponse = await usersAPI.getAll()
          if (usersResponse.success) {
            setUsers(usersResponse.data)
          }
          break
        case "packages":
          const packagesResponse = await toursAPI.getAll()
          if (packagesResponse.success) {
            setPackages(packagesResponse.data)
          }
          break
        case "hotels":
          const hotelsResponse = await hotelsAPI.getAll()
          if (hotelsResponse.success) {
            setHotels(hotelsResponse.data)
          }
          break
        case "flights":
          const flightsResponse = await flightsAPI.getAll()
          if (flightsResponse.success) {
            setFlights(flightsResponse.data)
          }
          break
      }
    } catch (err) {
      setError(err.message || "Failed to fetch data")
    } finally {
      setIsLoading(false)
    }
  }

  const handleSearch = (e) => {
    setSearchTerm(e.target.value)
  }

  // Generic CRUD operations
  const handleCreate = (type) => {
    const emptyForms = {
      booking: {
        type: "tour",
        guests: { adults: 1, children: 0 },
        startDate: "",
        endDate: "",
        status: "pending",
        totalPrice: 0
      },
      user: {
        name: "",
        email: "",
        password: "",
        role: "user"
      },
      package: {
        title: "",
        destination: "",
        description: "",
        price: 0,
        duration: 1,
        highlights: [],
        available: true,
        image: ""
      },
      hotel: {
        name: "",
        location: "",
        description: "",
        price: 0,
        rating: 0,
        amenities: [],
        available: true,
        image: ""
      },
      flight: {
        airline: "",
        flightNumber: "",
        from: "",
        to: "",
        departTime: "",
        arriveTime: "",
        duration: "",
        price: 0,
        stops: 0,
        available: true
      }
    }

    setFormData(emptyForms[type] || {})
    setModalType("create")
    setSelectedItem(null)
    setIsModalOpen(true)
  }

  const handleEdit = (item, type) => {
    setSelectedItem(item)
    setFormData({ ...item })
    setModalType("edit")
    setIsModalOpen(true)
  }

  const handleView = (item) => {
    setSelectedItem(item)
    setModalType("view")
    setIsModalOpen(true)
  }

  const handleDelete = async (id, type) => {
    if (!window.confirm(`Are you sure you want to delete this ${type}?`)) return

    try {
      let response
      switch (type) {
        case "booking":
          response = await bookingsAPI.delete(id)
          if (response.success) {
            setBookings(prev => prev.filter(item => item._id !== id))
          }
          break
        case "user":
          response = await usersAPI.delete(id)
          if (response.success) {
            setUsers(prev => prev.filter(item => item._id !== id))
          }
          break
        case "package":
          response = await toursAPI.delete(id)
          if (response.success) {
            setPackages(prev => prev.filter(item => item._id !== id))
          }
          break
        case "hotel":
          response = await hotelsAPI.delete(id)
          if (response.success) {
            setHotels(prev => prev.filter(item => item._id !== id))
          }
          break
        case "flight":
          response = await flightsAPI.delete(id)
          if (response.success) {
            setFlights(prev => prev.filter(item => item._id !== id))
          }
          break
      }
      alert(`${type.charAt(0).toUpperCase() + type.slice(1)} deleted successfully!`)
    } catch (err) {
      alert(`Failed to delete ${type}: ${err.message}`)
    }
  }

  const handleSave = async () => {
    try {
      let response
      const type = activeTab.slice(0, -1) // Remove 's' from plural

      if (modalType === "create") {
        switch (activeTab) {
          case "bookings":
            response = await bookingsAPI.create(formData)
            if (response.success) {
              setBookings(prev => [response.data, ...prev])
            }
            break
          case "users":
            response = await usersAPI.create(formData)
            if (response.success) {
              setUsers(prev => [response.data, ...prev])
            }
            break
          case "packages":
            response = await toursAPI.create(formData)
            if (response.success) {
              setPackages(prev => [response.data, ...prev])
            }
            break
          case "hotels":
            response = await hotelsAPI.create(formData)
            if (response.success) {
              setHotels(prev => [response.data, ...prev])
            }
            break
          case "flights":
            response = await flightsAPI.create(formData)
            if (response.success) {
              setFlights(prev => [response.data, ...prev])
            }
            break
        }
        alert(`${type.charAt(0).toUpperCase() + type.slice(1)} created successfully!`)
      } else if (modalType === "edit") {
        switch (activeTab) {
          case "bookings":
            response = await bookingsAPI.update(selectedItem._id, formData)
            if (response.success) {
              setBookings(prev => prev.map(item => 
                item._id === selectedItem._id ? response.data : item
              ))
            }
            break
          case "users":
            response = await usersAPI.update(selectedItem._id, formData)
            if (response.success) {
              setUsers(prev => prev.map(item => 
                item._id === selectedItem._id ? response.data : item
              ))
            }
            break
          case "packages":
            response = await toursAPI.update(selectedItem._id, formData)
            if (response.success) {
              setPackages(prev => prev.map(item => 
                item._id === selectedItem._id ? response.data : item
              ))
            }
            break
          case "hotels":
            response = await hotelsAPI.update(selectedItem._id, formData)
            if (response.success) {
              setHotels(prev => prev.map(item => 
                item._id === selectedItem._id ? response.data : item
              ))
            }
            break
          case "flights":
            response = await flightsAPI.update(selectedItem._id, formData)
            if (response.success) {
              setFlights(prev => prev.map(item => 
                item._id === selectedItem._id ? response.data : item
              ))
            }
            break
        }
        alert(`${type.charAt(0).toUpperCase() + type.slice(1)} updated successfully!`)
      }

      closeModal()
      fetchStats() // Refresh stats after changes
    } catch (err) {
      alert(`Failed to save: ${err.message}`)
    }
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setSelectedItem(null)
    setFormData({})
    setModalType("view")
  }

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target
    
    if (name.includes('.')) {
      // Handle nested objects (e.g., "guests.adults")
      const [parent, child] = name.split('.')
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: type === 'number' ? parseFloat(value) : value
        }
      }))
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : 
                type === 'number' ? parseFloat(value) : value
      }))
    }
  }

  // Status change for bookings
  const handleStatusChange = async (bookingId, newStatus) => {
    try {
      const response = await bookingsAPI.update(bookingId, { status: newStatus })
      if (response.success) {
        setBookings(prev => prev.map(booking => 
          booking._id === bookingId ? { ...booking, status: newStatus } : booking
        ))
      }
    } catch (err) {
      alert(err.message || "Failed to update booking status")
    }
  }

  // Filter functions
  const getFilteredData = () => {
    const searchLower = searchTerm.toLowerCase()
    
    switch (activeTab) {
      case "bookings":
        return bookings.filter(booking => {
          const userName = booking.userId?.name?.toLowerCase() || ""
          const userEmail = booking.userId?.email?.toLowerCase() || ""
          const status = booking.status.toLowerCase()
          return userName.includes(searchLower) || userEmail.includes(searchLower) || status.includes(searchLower)
        })
      
      case "users":
        return users.filter(user => {
          return user.name.toLowerCase().includes(searchLower) ||
                 user.email.toLowerCase().includes(searchLower) ||
                 user.role.toLowerCase().includes(searchLower)
        })
      
      case "packages":
        return packages.filter(pkg => {
          return pkg.title.toLowerCase().includes(searchLower) ||
                 pkg.destination.toLowerCase().includes(searchLower)
        })
      
      case "hotels":
        return hotels.filter(hotel => {
          return hotel.name.toLowerCase().includes(searchLower) ||
                 hotel.location.toLowerCase().includes(searchLower)
        })
      
      case "flights":
        return flights.filter(flight => {
          return flight.airline.toLowerCase().includes(searchLower) ||
                 flight.flightNumber.toLowerCase().includes(searchLower) ||
                 flight.from.toLowerCase().includes(searchLower) ||
                 flight.to.toLowerCase().includes(searchLower)
        })
      
      default:
        return []
    }
  }

  const filteredData = getFilteredData()

  return (
    <div className="admin-panel">
      <div className="admin-header">
        <h1>Admin Dashboard</h1>
        <p>Comprehensive management system for your travel platform</p>
      </div>

      {/* Dashboard Stats */}
      <div className="admin-stats">
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-info">
            <h3>Total Bookings</h3>
            <div className="stat-number">{stats.totalBookings}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-info">
            <h3>Total Users</h3>
            <div className="stat-number">{stats.totalUsers}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-info">
            <h3>Total Revenue</h3>
            <div className="stat-number">${stats.totalRevenue.toLocaleString()}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⏳</div>
          <div className="stat-info">
            <h3>Pending Bookings</h3>
            <div className="stat-number">{stats.pendingBookings}</div>
          </div>
        </div>
      </div>

      <div className="admin-tabs">
        <button
          className={`admin-tab ${activeTab === "bookings" ? "active" : ""}`}
          onClick={() => setActiveTab("bookings")}
        >
          📋 Bookings
        </button>
        <button 
          className={`admin-tab ${activeTab === "users" ? "active" : ""}`} 
          onClick={() => setActiveTab("users")}
        >
          👥 Users
        </button>
        <button
          className={`admin-tab ${activeTab === "packages" ? "active" : ""}`}
          onClick={() => setActiveTab("packages")}
        >
          🎒 Packages
        </button>
        <button
          className={`admin-tab ${activeTab === "hotels" ? "active" : ""}`}
          onClick={() => setActiveTab("hotels")}
        >
          🏨 Hotels
        </button>
        <button
          className={`admin-tab ${activeTab === "flights" ? "active" : ""}`}
          onClick={() => setActiveTab("flights")}
        >
          ✈️ Flights
        </button>
      </div>

      <div className="admin-controls">
        <div className="admin-search">
          <input
            type="text"
            placeholder={`Search ${activeTab}...`}
            value={searchTerm}
            onChange={handleSearch}
            className="search-input"
          />
        </div>
        <button 
          className="btn-primary create-btn"
          onClick={() => handleCreate(activeTab.slice(0, -1))}
        >
          + Add New {activeTab.slice(0, -1).charAt(0).toUpperCase() + activeTab.slice(1, -1)}
        </button>
      </div>

      <div className="admin-content">
        {error && (
          <div className="error-message">
            <p>{error}</p>
            <button onClick={fetchData} className="btn-primary">
              Retry
            </button>
          </div>
        )}

        {isLoading ? (
          <div className="admin-loading">
            <div className="loading-spinner"></div>
            <p>Loading data...</p>
          </div>
        ) : (
          <div className="admin-table-container">
            {activeTab === "bookings" && (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Customer</th>
                    <th>Type</th>
                    <th>Details</th>
                    <th>Dates</th>
                    <th>Status</th>
                    <th>Price</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.length > 0 ? (
                    filteredData.map((booking) => (
                      <tr key={booking._id}>
                        <td>{booking._id.slice(-6)}</td>
                        <td>
                          <div>{booking.userId?.name || "N/A"}</div>
                          <div className="table-secondary-text">{booking.userId?.email || "N/A"}</div>
                        </td>
                        <td>{booking.type.charAt(0).toUpperCase() + booking.type.slice(1)}</td>
                        <td>
                          {booking.tourId?.title ||
                            booking.hotelId?.name ||
                            (booking.flightId
                              ? `${booking.flightId.airline} ${booking.flightId.flightNumber}`
                              : "N/A")}
                          <div className="table-secondary-text">
                            {booking.tourId?.destination ||
                              booking.hotelId?.location ||
                              (booking.flightId ? `${booking.flightId.from} to ${booking.flightId.to}` : "N/A")}
                          </div>
                        </td>
                        <td>
                          {booking.startDate && booking.endDate ? (
                            <>
                              {new Date(booking.startDate).toLocaleDateString()} -
                              {new Date(booking.endDate).toLocaleDateString()}
                            </>
                          ) : booking.startDate ? (
                            <>{new Date(booking.startDate).toLocaleDateString()}</>
                          ) : (
                            "N/A"
                          )}
                        </td>
                        <td>
                          <select
                            value={booking.status}
                            onChange={(e) => handleStatusChange(booking._id, e.target.value)}
                            className={`status-select ${booking.status}`}
                          >
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="completed">Completed</option>
                            <option value="canceled">Canceled</option>
                          </select>
                        </td>
                        <td>${booking.totalPrice}</td>
                        <td>
                          <div className="action-buttons">
                            <button 
                              className="btn-secondary btn-sm" 
                              onClick={() => handleView(booking)}
                            >
                              View
                            </button>
                            <button 
                              className="btn-primary btn-sm" 
                              onClick={() => handleEdit(booking, "booking")}
                            >
                              Edit
                            </button>
                            <button 
                              className="btn-danger btn-sm" 
                              onClick={() => handleDelete(booking._id, "booking")}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="8" className="no-results">
                        No bookings found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}

            {activeTab === "users" && (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Registered</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.length > 0 ? (
                    filteredData.map((user) => (
                      <tr key={user._id}>
                        <td>{user._id.slice(-6)}</td>
                        <td>{user.name}</td>
                        <td>{user.email}</td>
                        <td>
                          <span className={`role-badge ${user.role}`}>
                            {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                          </span>
                        </td>
                        <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                        <td>
                          <div className="action-buttons">
                            <button 
                              className="btn-secondary btn-sm" 
                              onClick={() => handleView(user)}
                            >
                              View
                            </button>
                            <button 
                              className="btn-primary btn-sm" 
                              onClick={() => handleEdit(user, "user")}
                            >
                              Edit
                            </button>
                            <button 
                              className="btn-danger btn-sm" 
                              onClick={() => handleDelete(user._id, "user")}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="no-results">
                        No users found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}

            {activeTab === "packages" && (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Title</th>
                    <th>Destination</th>
                    <th>Duration</th>
                    <th>Price</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.length > 0 ? (
                    filteredData.map((pkg) => (
                      <tr key={pkg._id}>
                        <td>{pkg._id.slice(-6)}</td>
                        <td>{pkg.title}</td>
                        <td>{pkg.destination}</td>
                        <td>{pkg.duration} days</td>
                        <td>${pkg.price}</td>
                        <td>
                          <span className={`status-badge ${pkg.available ? 'available' : 'unavailable'}`}>
                            {pkg.available ? 'Available' : 'Unavailable'}
                          </span>
                        </td>
                        <td>
                          <div className="action-buttons">
                            <button 
                              className="btn-secondary btn-sm" 
                              onClick={() => handleView(pkg)}
                            >
                              View
                            </button>
                            <button 
                              className="btn-primary btn-sm" 
                              onClick={() => handleEdit(pkg, "package")}
                            >
                              Edit
                            </button>
                            <button 
                              className="btn-danger btn-sm" 
                              onClick={() => handleDelete(pkg._id, "package")}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" className="no-results">
                        No packages found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}

            {activeTab === "hotels" && (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Location</th>
                    <th>Price</th>
                    <th>Rating</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.length > 0 ? (
                    filteredData.map((hotel) => (
                      <tr key={hotel._id}>
                        <td>{hotel._id.slice(-6)}</td>
                        <td>{hotel.name}</td>
                        <td>{hotel.location}</td>
                        <td>${hotel.price}/night</td>
                        <td>{hotel.rating || "N/A"} ⭐</td>
                        <td>
                          <span className={`status-badge ${hotel.available ? 'available' : 'unavailable'}`}>
                            {hotel.available ? 'Available' : 'Unavailable'}
                          </span>
                        </td>
                        <td>
                          <div className="action-buttons">
                            <button 
                              className="btn-secondary btn-sm" 
                              onClick={() => handleView(hotel)}
                            >
                              View
                            </button>
                            <button 
                              className="btn-primary btn-sm" 
                              onClick={() => handleEdit(hotel, "hotel")}
                            >
                              Edit
                            </button>
                            <button 
                              className="btn-danger btn-sm" 
                              onClick={() => handleDelete(hotel._id, "hotel")}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" className="no-results">
                        No hotels found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}

            {activeTab === "flights" && (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Airline</th>
                    <th>Flight No.</th>
                    <th>Route</th>
                    <th>Price</th>
                    <th>Duration</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.length > 0 ? (
                    filteredData.map((flight) => (
                      <tr key={flight._id}>
                        <td>{flight._id.slice(-6)}</td>
                        <td>{flight.airline}</td>
                        <td>{flight.flightNumber}</td>
                        <td>{flight.from} → {flight.to}</td>
                        <td>${flight.price}</td>
                        <td>{flight.duration}</td>
                        <td>
                          <div className="action-buttons">
                            <button 
                              className="btn-secondary btn-sm" 
                              onClick={() => handleView(flight)}
                            >
                              View
                            </button>
                            <button 
                              className="btn-primary btn-sm" 
                              onClick={() => handleEdit(flight, "flight")}
                            >
                              Edit
                            </button>
                            <button 
                              className="btn-danger btn-sm" 
                              onClick={() => handleDelete(flight._id, "flight")}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" className="no-results">
                        No flights found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>

      {/* Enhanced Modal for CRUD operations */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content large-modal">
            <div className="modal-header">
              <h2>
                {modalType === "create" ? `Create New ${activeTab.slice(0, -1).charAt(0).toUpperCase() + activeTab.slice(1, -1)}` :
                 modalType === "edit" ? `Edit ${activeTab.slice(0, -1).charAt(0).toUpperCase() + activeTab.slice(1, -1)}` :
                 `${activeTab.slice(0, -1).charAt(0).toUpperCase() + activeTab.slice(1, -1)} Details`}
              </h2>
              <button className="modal-close" onClick={closeModal}>
                ×
              </button>
            </div>
            <div className="modal-body">
              {modalType === "view" ? (
                // View Mode - Display only
                <div className="view-details">
                  {activeTab === "bookings" && selectedItem && (
                    <div className="detail-grid">
                      <div className="detail-item">
                        <label>Booking ID:</label>
                        <span>{selectedItem._id}</span>
                      </div>
                      <div className="detail-item">
                        <label>Customer:</label>
                        <span>{selectedItem.userId?.name || "N/A"}</span>
                      </div>
                      <div className="detail-item">
                        <label>Email:</label>
                        <span>{selectedItem.userId?.email || "N/A"}</span>
                      </div>
                      <div className="detail-item">
                        <label>Type:</label>
                        <span>{selectedItem.type}</span>
                      </div>
                      <div className="detail-item">
                        <label>Status:</label>
                        <span className={`status-badge ${selectedItem.status}`}>{selectedItem.status}</span>
                      </div>
                      <div className="detail-item">
                        <label>Total Price:</label>
                        <span>${selectedItem.totalPrice}</span>
                      </div>
                      <div className="detail-item">
                        <label>Guests:</label>
                        <span>{selectedItem.guests?.adults} Adults, {selectedItem.guests?.children || 0} Children</span>
                      </div>
                      <div className="detail-item">
                        <label>Created:</label>
                        <span>{new Date(selectedItem.createdAt).toLocaleString()}</span>
                      </div>
                    </div>
                  )}
                  
                  {activeTab === "users" && selectedItem && (
                    <div className="detail-grid">
                      <div className="detail-item">
                        <label>User ID:</label>
                        <span>{selectedItem._id}</span>
                      </div>
                      <div className="detail-item">
                        <label>Name:</label>
                        <span>{selectedItem.name}</span>
                      </div>
                      <div className="detail-item">
                        <label>Email:</label>
                        <span>{selectedItem.email}</span>
                      </div>
                      <div className="detail-item">
                        <label>Role:</label>
                        <span className={`role-badge ${selectedItem.role}`}>{selectedItem.role}</span>
                      </div>
                      <div className="detail-item">
                        <label>Registered:</label>
                        <span>{new Date(selectedItem.createdAt).toLocaleString()}</span>
                      </div>
                    </div>
                  )}

                  {activeTab === "packages" && selectedItem && (
                    <div className="detail-grid">
                      <div className="detail-item">
                        <label>Package ID:</label>
                        <span>{selectedItem._id}</span>
                      </div>
                      <div className="detail-item">
                        <label>Title:</label>
                        <span>{selectedItem.title}</span>
                      </div>
                      <div className="detail-item">
                        <label>Destination:</label>
                        <span>{selectedItem.destination}</span>
                      </div>
                      <div className="detail-item">
                        <label>Price:</label>
                        <span>${selectedItem.price}</span>
                      </div>
                      <div className="detail-item">
                        <label>Duration:</label>
                        <span>{selectedItem.duration} days</span>
                      </div>
                      <div className="detail-item">
                        <label>Status:</label>
                        <span className={`status-badge ${selectedItem.available ? 'available' : 'unavailable'}`}>
                          {selectedItem.available ? 'Available' : 'Unavailable'}
                        </span>
                      </div>
                      <div className="detail-item full-width">
                        <label>Description:</label>
                        <span>{selectedItem.description}</span>
                      </div>
                    </div>
                  )}

                  {activeTab === "hotels" && selectedItem && (
                    <div className="detail-grid">
                      <div className="detail-item">
                        <label>Hotel ID:</label>
                        <span>{selectedItem._id}</span>
                      </div>
                      <div className="detail-item">
                        <label>Name:</label>
                        <span>{selectedItem.name}</span>
                      </div>
                      <div className="detail-item">
                        <label>Location:</label>
                        <span>{selectedItem.location}</span>
                      </div>
                      <div className="detail-item">
                        <label>Price:</label>
                        <span>${selectedItem.price}/night</span>
                      </div>
                      <div className="detail-item">
                        <label>Rating:</label>
                        <span>{selectedItem.rating || "N/A"} ⭐</span>
                      </div>
                      <div className="detail-item">
                        <label>Status:</label>
                        <span className={`status-badge ${selectedItem.available ? 'available' : 'unavailable'}`}>
                          {selectedItem.available ? 'Available' : 'Unavailable'}
                        </span>
                      </div>
                      <div className="detail-item full-width">
                        <label>Description:</label>
                        <span>{selectedItem.description}</span>
                      </div>
                    </div>
                  )}

                  {activeTab === "flights" && selectedItem && (
                    <div className="detail-grid">
                      <div className="detail-item">
                        <label>Flight ID:</label>
                        <span>{selectedItem._id}</span>
                      </div>
                      <div className="detail-item">
                        <label>Airline:</label>
                        <span>{selectedItem.airline}</span>
                      </div>
                      <div className="detail-item">
                        <label>Flight Number:</label>
                        <span>{selectedItem.flightNumber}</span>
                      </div>
                      <div className="detail-item">
                        <label>From:</label>
                        <span>{selectedItem.from}</span>
                      </div>
                      <div className="detail-item">
                        <label>To:</label>
                        <span>{selectedItem.to}</span>
                      </div>
                      <div className="detail-item">
                        <label>Price:</label>
                        <span>${selectedItem.price}</span>
                      </div>
                      <div className="detail-item">
                        <label>Duration:</label>
                        <span>{selectedItem.duration}</span>
                      </div>
                      <div className="detail-item">
                        <label>Departure:</label>
                        <span>{selectedItem.departTime}</span>
                      </div>
                      <div className="detail-item">
                        <label>Arrival:</label>
                        <span>{selectedItem.arriveTime}</span>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                // Edit/Create Mode - Form inputs
                <form className="crud-form">
                  {activeTab === "bookings" && (
                    <div className="form-grid">
                      <div className="form-group">
                        <label>Type:</label>
                        <select
                          name="type"
                          value={formData.type || ""}
                          onChange={handleInputChange}
                          required
                        >
                          <option value="tour">Tour Package</option>
                          <option value="hotel">Hotel</option>
                          <option value="flight">Flight</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label>Status:</label>
                        <select
                          name="status"
                          value={formData.status || ""}
                          onChange={handleInputChange}
                          required
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="completed">Completed</option>
                          <option value="canceled">Canceled</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label>Adults:</label>
                        <input
                          type="number"
                          name="guests.adults"
                          value={formData.guests?.adults || 1}
                          onChange={handleInputChange}
                          min="1"
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>Children:</label>
                        <input
                          type="number"
                          name="guests.children"
                          value={formData.guests?.children || 0}
                          onChange={handleInputChange}
                          min="0"
                        />
                      </div>
                      <div className="form-group">
                        <label>Start Date:</label>
                        <input
                          type="date"
                          name="startDate"
                          value={formData.startDate || ""}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>End Date:</label>
                        <input
                          type="date"
                          name="endDate"
                          value={formData.endDate || ""}
                          onChange={handleInputChange}
                        />
                      </div>
                      <div className="form-group">
                        <label>Total Price:</label>
                        <input
                          type="number"
                          name="totalPrice"
                          value={formData.totalPrice || 0}
                          onChange={handleInputChange}
                          min="0"
                          step="0.01"
                          required
                        />
                      </div>
                    </div>
                  )}

                  {activeTab === "users" && (
                    <div className="form-grid">
                      <div className="form-group">
                        <label>Name:</label>
                        <input
                          type="text"
                          name="name"
                          value={formData.name || ""}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>Email:</label>
                        <input
                          type="email"
                          name="email"
                          value={formData.email || ""}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                      {modalType === "create" && (
                        <div className="form-group">
                          <label>Password:</label>
                          <input
                            type="password"
                            name="password"
                            value={formData.password || ""}
                            onChange={handleInputChange}
                            required
                          />
                        </div>
                      )}
                      <div className="form-group">
                        <label>Role:</label>
                        <select
                          name="role"
                          value={formData.role || ""}
                          onChange={handleInputChange}
                          required
                        >
                          <option value="user">User</option>
                          <option value="admin">Admin</option>
                        </select>
                      </div>
                    </div>
                  )}

                  {activeTab === "packages" && (
                    <div className="form-grid">
                      <div className="form-group">
                        <label>Title:</label>
                        <input
                          type="text"
                          name="title"
                          value={formData.title || ""}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>Destination:</label>
                        <input
                          type="text"
                          name="destination"
                          value={formData.destination || ""}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>Price:</label>
                        <input
                          type="number"
                          name="price"
                          value={formData.price || 0}
                          onChange={handleInputChange}
                          min="0"
                          step="0.01"
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>Duration (days):</label>
                        <input
                          type="number"
                          name="duration"
                          value={formData.duration || 1}
                          onChange={handleInputChange}
                          min="1"
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>Image URL:</label>
                        <input
                          type="url"
                          name="image"
                          value={formData.image || ""}
                          onChange={handleInputChange}
                        />
                      </div>
                      <div className="form-group">
                        <label>Available:</label>
                        <input
                          type="checkbox"
                          name="available"
                          checked={formData.available || false}
                          onChange={handleInputChange}
                        />
                      </div>
                      <div className="form-group full-width">
                        <label>Description:</label>
                        <textarea
                          name="description"
                          value={formData.description || ""}
                          onChange={handleInputChange}
                          rows="4"
                          required
                        />
                      </div>
                    </div>
                  )}

                  {activeTab === "hotels" && (
                    <div className="form-grid">
                      <div className="form-group">
                        <label>Name:</label>
                        <input
                          type="text"
                          name="name"
                          value={formData.name || ""}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>Location:</label>
                        <input
                          type="text"
                          name="location"
                          value={formData.location || ""}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>Price per night:</label>
                        <input
                          type="number"
                          name="price"
                          value={formData.price || 0}
                          onChange={handleInputChange}
                          min="0"
                          step="0.01"
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>Rating:</label>
                        <input
                          type="number"
                          name="rating"
                          value={formData.rating || 0}
                          onChange={handleInputChange}
                          min="0"
                          max="5"
                          step="0.1"
                        />
                      </div>
                      <div className="form-group">
                        <label>Image URL:</label>
                        <input
                          type="url"
                          name="image"
                          value={formData.image || ""}
                          onChange={handleInputChange}
                        />
                      </div>
                      <div className="form-group">
                        <label>Available:</label>
                        <input
                          type="checkbox"
                          name="available"
                          checked={formData.available || false}
                          onChange={handleInputChange}
                        />
                      </div>
                      <div className="form-group full-width">
                        <label>Description:</label>
                        <textarea
                          name="description"
                          value={formData.description || ""}
                          onChange={handleInputChange}
                          rows="4"
                          required
                        />
                      </div>
                    </div>
                  )}

                  {activeTab === "flights" && (
                    <div className="form-grid">
                      <div className="form-group">
                        <label>Airline:</label>
                        <input
                          type="text"
                          name="airline"
                          value={formData.airline || ""}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>Flight Number:</label>
                        <input
                          type="text"
                          name="flightNumber"
                          value={formData.flightNumber || ""}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>From:</label>
                        <input
                          type="text"
                          name="from"
                          value={formData.from || ""}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>To:</label>
                        <input
                          type="text"
                          name="to"
                          value={formData.to || ""}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>Departure Time:</label>
                        <input
                          type="time"
                          name="departTime"
                          value={formData.departTime || ""}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>Arrival Time:</label>
                        <input
                          type="time"
                          name="arriveTime"
                          value={formData.arriveTime || ""}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>Duration:</label>
                        <input
                          type="text"
                          name="duration"
                          value={formData.duration || ""}
                          onChange={handleInputChange}
                          placeholder="e.g., 2h 30m"
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>Price:</label>
                        <input
                          type="number"
                          name="price"
                          value={formData.price || 0}
                          onChange={handleInputChange}
                          min="0"
                          step="0.01"
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>Stops:</label>
                        <input
                          type="number"
                          name="stops"
                          value={formData.stops || 0}
                          onChange={handleInputChange}
                          min="0"
                        />
                      </div>
                      <div className="form-group">
                        <label>Available:</label>
                        <input
                          type="checkbox"
                          name="available"
                          checked={formData.available || false}
                          onChange={handleInputChange}
                        />
                      </div>
                    </div>
                  )}
                </form>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={closeModal}>
                {modalType === "view" ? "Close" : "Cancel"}
              </button>
              {modalType !== "view" && (
                <button className="btn-primary" onClick={handleSave}>
                  {modalType === "create" ? "Create" : "Save Changes"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminPanel
