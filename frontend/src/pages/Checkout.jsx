"use client"

import { useState, useEffect } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { bookingsAPI } from "../utils/api"
import "./Checkout.css"

const Checkout = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const { bookingData, itemType, itemData } = location.state || {}

  const [formData, setFormData] = useState({
    // Personal Information
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    dateOfBirth: "",
    
    // Address Information
    address: "",
    city: "",
    state: "",
    zipCode: "",
    country: "",
    
    // Travel Information
    adults: bookingData?.guests?.adults || 1,
    children: bookingData?.guests?.children || 0,
    startDate: bookingData?.startDate || "",
    endDate: bookingData?.endDate || "",
    
    // Payment Information
    cardNumber: "",
    expiryDate: "",
    cvv: "",
    cardName: "",
    
    // Special Requests
    specialRequests: "",
    emergencyContact: "",
    emergencyPhone: "",
  })

  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [currentStep, setCurrentStep] = useState(1)

  useEffect(() => {
    if (!bookingData || !itemData) {
      navigate("/")
      return
    }

    // Pre-fill user data if available
    const user = JSON.parse(localStorage.getItem("user") || "{}")
    if (user.name) {
      const [firstName, ...lastNameParts] = user.name.split(" ")
      setFormData(prev => ({
        ...prev,
        firstName: firstName || "",
        lastName: lastNameParts.join(" ") || "",
        email: user.email || "",
      }))
    }
  }, [bookingData, itemData, navigate])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleNextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => prev + 1)
    }
  }

  const handlePrevStep = () => {
    setCurrentStep(prev => prev - 1)
  }

  const validateStep = (step) => {
    switch (step) {
      case 1:
        if (!formData.firstName || !formData.lastName || !formData.email || !formData.phone) {
          setError("Please fill in all required personal information")
          return false
        }
        break
      case 2:
        if (!formData.address || !formData.city || !formData.country) {
          setError("Please fill in all required address information")
          return false
        }
        break
      case 3:
        if (!formData.cardNumber || !formData.expiryDate || !formData.cvv || !formData.cardName) {
          setError("Please fill in all payment information")
          return false
        }
        break
    }
    setError("")
    return true
  }

  const calculateTotal = () => {
    const basePrice = itemData.price * formData.adults
    const childPrice = itemData.price * 0.7 * formData.children // 30% discount for children
    const subtotal = basePrice + childPrice
    const taxes = subtotal * 0.1 // 10% tax
    return {
      subtotal: subtotal.toFixed(2),
      taxes: taxes.toFixed(2),
      total: (subtotal + taxes).toFixed(2)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateStep(currentStep)) {
      return
    }

    setIsLoading(true)
    setError("")

    try {
      const pricing = calculateTotal()
      
      const finalBookingData = {
        ...bookingData,
        totalPrice: parseFloat(pricing.total),
        customerDetails: {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          dateOfBirth: formData.dateOfBirth,
          address: {
            street: formData.address,
            city: formData.city,
            state: formData.state,
            zipCode: formData.zipCode,
            country: formData.country,
          }
        },
        guests: {
          adults: formData.adults,
          children: formData.children
        },
        paymentDetails: {
          cardLastFour: formData.cardNumber.slice(-4),
          paymentMethod: "Credit Card",
          paymentStatus: "paid"
        },
        specialRequests: formData.specialRequests,
        emergencyContact: {
          name: formData.emergencyContact,
          phone: formData.emergencyPhone
        },
        pricing: {
          subtotal: parseFloat(pricing.subtotal),
          taxes: parseFloat(pricing.taxes),
          total: parseFloat(pricing.total)
        }
      }

      const response = await bookingsAPI.create(finalBookingData)
      
      if (response.success) {
        // Redirect to success page
        navigate("/booking-success", { 
          state: { 
            booking: response.data, 
            itemData,
            itemType 
          } 
        })
      }
    } catch (err) {
      setError(err.message || "Failed to complete booking. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  if (!bookingData || !itemData) {
    return <div>Loading...</div>
  }

  const pricing = calculateTotal()

  return (
    <div className="checkout-page">
      <div className="checkout-container">
        <div className="checkout-header">
          <h1>Complete Your Booking</h1>
          <div className="checkout-steps">
            <div className={`step ${currentStep >= 1 ? "active" : ""}`}>
              <span className="step-number">1</span>
              <span className="step-text">Personal Info</span>
            </div>
            <div className={`step ${currentStep >= 2 ? "active" : ""}`}>
              <span className="step-number">2</span>
              <span className="step-text">Address</span>
            </div>
            <div className={`step ${currentStep >= 3 ? "active" : ""}`}>
              <span className="step-number">3</span>
              <span className="step-text">Payment</span>
            </div>
            <div className={`step ${currentStep >= 4 ? "active" : ""}`}>
              <span className="step-number">4</span>
              <span className="step-text">Review</span>
            </div>
          </div>
        </div>

        <div className="checkout-content">
          <div className="checkout-form-section">
            <form onSubmit={handleSubmit}>
              {error && (
                <div className="error-message">
                  <p>{error}</p>
                </div>
              )}

              {/* Step 1: Personal Information */}
              {currentStep === 1 && (
                <div className="checkout-step">
                  <h2>Personal Information</h2>
                  <div className="form-grid">
                    <div className="form-group">
                      <label>First Name *</label>
                      <input
                        type="text"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Last Name *</label>
                      <input
                        type="text"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Email *</label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Phone Number *</label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Date of Birth</label>
                      <input
                        type="date"
                        name="dateOfBirth"
                        value={formData.dateOfBirth}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                  
                  <div className="travelers-section">
                    <h3>Travelers</h3>
                    <div className="form-grid">
                      <div className="form-group">
                        <label>Adults *</label>
                        <select
                          name="adults"
                          value={formData.adults}
                          onChange={handleInputChange}
                          required
                        >
                          {[1,2,3,4,5,6].map(num => (
                            <option key={num} value={num}>{num} Adult{num > 1 ? 's' : ''}</option>
                          ))}
                        </select>
                      </div>
                      <div className="form-group">
                        <label>Children</label>
                        <select
                          name="children"
                          value={formData.children}
                          onChange={handleInputChange}
                        >
                          {[0,1,2,3,4].map(num => (
                            <option key={num} value={num}>{num} Child{num !== 1 ? 'ren' : ''}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Address Information */}
              {currentStep === 2 && (
                <div className="checkout-step">
                  <h2>Address Information</h2>
                  <div className="form-grid">
                    <div className="form-group full-width">
                      <label>Street Address *</label>
                      <input
                        type="text"
                        name="address"
                        value={formData.address}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>City *</label>
                      <input
                        type="text"
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>State/Province</label>
                      <input
                        type="text"
                        name="state"
                        value={formData.state}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div className="form-group">
                      <label>ZIP/Postal Code</label>
                      <input
                        type="text"
                        name="zipCode"
                        value={formData.zipCode}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div className="form-group">
                      <label>Country *</label>
                      <select
                        name="country"
                        value={formData.country}
                        onChange={handleInputChange}
                        required
                      >
                        <option value="">Select Country</option>
                        <option value="US">United States</option>
                        <option value="CA">Canada</option>
                        <option value="UK">United Kingdom</option>
                        <option value="AU">Australia</option>
                        <option value="DE">Germany</option>
                        <option value="FR">France</option>
                        <option value="JP">Japan</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div className="emergency-contact-section">
                    <h3>Emergency Contact</h3>
                    <div className="form-grid">
                      <div className="form-group">
                        <label>Emergency Contact Name</label>
                        <input
                          type="text"
                          name="emergencyContact"
                          value={formData.emergencyContact}
                          onChange={handleInputChange}
                        />
                      </div>
                      <div className="form-group">
                        <label>Emergency Contact Phone</label>
                        <input
                          type="tel"
                          name="emergencyPhone"
                          value={formData.emergencyPhone}
                          onChange={handleInputChange}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3: Payment Information */}
              {currentStep === 3 && (
                <div className="checkout-step">
                  <h2>Payment Information</h2>
                  <div className="form-grid">
                    <div className="form-group full-width">
                      <label>Card Number *</label>
                      <input
                        type="text"
                        name="cardNumber"
                        value={formData.cardNumber}
                        onChange={handleInputChange}
                        placeholder="1234 5678 9012 3456"
                        maxLength="19"
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Expiry Date *</label>
                      <input
                        type="text"
                        name="expiryDate"
                        value={formData.expiryDate}
                        onChange={handleInputChange}
                        placeholder="MM/YY"
                        maxLength="5"
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>CVV *</label>
                      <input
                        type="text"
                        name="cvv"
                        value={formData.cvv}
                        onChange={handleInputChange}
                        placeholder="123"
                        maxLength="4"
                        required
                      />
                    </div>
                    <div className="form-group full-width">
                      <label>Name on Card *</label>
                      <input
                        type="text"
                        name="cardName"
                        value={formData.cardName}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="special-requests-section">
                    <h3>Special Requests</h3>
                    <div className="form-group">
                      <label>Special Requests or Notes</label>
                      <textarea
                        name="specialRequests"
                        value={formData.specialRequests}
                        onChange={handleInputChange}
                        placeholder="Any special dietary requirements, accessibility needs, or other requests..."
                        rows="4"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Step 4: Review and Confirm */}
              {currentStep === 4 && (
                <div className="checkout-step">
                  <h2>Review Your Booking</h2>
                  
                  <div className="booking-review">
                    <div className="review-section">
                      <h3>Personal Information</h3>
                      <p><strong>Name:</strong> {formData.firstName} {formData.lastName}</p>
                      <p><strong>Email:</strong> {formData.email}</p>
                      <p><strong>Phone:</strong> {formData.phone}</p>
                      <p><strong>Travelers:</strong> {formData.adults} Adult{formData.adults > 1 ? 's' : ''} {formData.children > 0 && `, ${formData.children} Child${formData.children > 1 ? 'ren' : ''}`}</p>
                    </div>

                    <div className="review-section">
                      <h3>Address</h3>
                      <p>{formData.address}</p>
                      <p>{formData.city}, {formData.state} {formData.zipCode}</p>
                      <p>{formData.country}</p>
                    </div>

                    <div className="review-section">
                      <h3>Payment</h3>
                      <p><strong>Card:</strong> **** **** **** {formData.cardNumber.slice(-4)}</p>
                      <p><strong>Name on Card:</strong> {formData.cardName}</p>
                    </div>

                    {formData.specialRequests && (
                      <div className="review-section">
                        <h3>Special Requests</h3>
                        <p>{formData.specialRequests}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="checkout-navigation">
                {currentStep > 1 && (
                  <button type="button" onClick={handlePrevStep} className="btn-secondary">
                    Previous
                  </button>
                )}
                
                {currentStep < 4 ? (
                  <button type="button" onClick={handleNextStep} className="btn-primary">
                    Next
                  </button>
                ) : (
                  <button type="submit" disabled={isLoading} className="btn-primary">
                    {isLoading ? "Processing..." : "Complete Booking"}
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Booking Summary Sidebar */}
          <div className="booking-summary">
            <h3>Booking Summary</h3>
            
            <div className="summary-item">
              <img 
                src={itemData.image || "/placeholder.svg?height=100&width=150"} 
                alt={itemData.title || itemData.name || itemData.airline} 
                className="summary-image"
              />
              <div className="summary-info">
                <h4>{itemData.title || itemData.name || `${itemData.airline} ${itemData.flightNumber}`}</h4>
                <p>{itemData.destination || itemData.location || `${itemData.from} → ${itemData.to}`}</p>
                {itemData.duration && <p>Duration: {itemData.duration} {itemType === 'tour' ? 'days' : ''}</p>}
              </div>
            </div>

            <div className="summary-details">
              <div className="detail-row">
                <span>Check-in/Start:</span>
                <span>{new Date(formData.startDate).toLocaleDateString()}</span>
              </div>
              {formData.endDate && (
                <div className="detail-row">
                  <span>Check-out/End:</span>
                  <span>{new Date(formData.endDate).toLocaleDateString()}</span>
                </div>
              )}
              <div className="detail-row">
                <span>Travelers:</span>
                <span>{formData.adults} Adult{formData.adults > 1 ? 's' : ''} {formData.children > 0 && `, ${formData.children} Child${formData.children > 1 ? 'ren' : ''}`}</span>
              </div>
            </div>

            <div className="pricing-breakdown">
              <div className="price-row">
                <span>${itemData.price} x {formData.adults} Adult{formData.adults > 1 ? 's' : ''}</span>
                <span>${(itemData.price * formData.adults).toFixed(2)}</span>
              </div>
              {formData.children > 0 && (
                <div className="price-row">
                  <span>${(itemData.price * 0.7).toFixed(2)} x {formData.children} Child{formData.children > 1 ? 'ren' : ''}</span>
                  <span>${(itemData.price * 0.7 * formData.children).toFixed(2)}</span>
                </div>
              )}
              <div className="price-row">
                <span>Subtotal</span>
                <span>${pricing.subtotal}</span>
              </div>
              <div className="price-row">
                <span>Taxes & Fees</span>
                <span>${pricing.taxes}</span>
              </div>
              <div className="price-row total">
                <span>Total</span>
                <span>${pricing.total}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Checkout