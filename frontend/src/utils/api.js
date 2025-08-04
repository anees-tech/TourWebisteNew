const API_BASE_URL = "http://localhost:5000/api"

// Get auth token from localStorage
const getAuthToken = () => {
  const user = JSON.parse(localStorage.getItem("user") || "{}")
  return user.token
}

// API request helper
const apiRequest = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`
  const token = getAuthToken()

  const config = {
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    ...options,
  }

  if (config.body && typeof config.body === "object") {
    config.body = JSON.stringify(config.body)
  }

  try {
    const response = await fetch(url, config)
    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || "Something went wrong")
    }

    return data
  } catch (error) {
    console.error("API Error:", error)
    throw error
  }
}

// Auth API
export const authAPI = {
  login: (credentials) =>
    apiRequest("/auth/login", {
      method: "POST",
      body: credentials,
    }),

  register: (userData) =>
    apiRequest("/auth/register", {
      method: "POST",
      body: userData,
    }),

  getMe: () => apiRequest("/auth/me"),
}

// Tours API
export const toursAPI = {
  getAll: () => apiRequest("/tours"),
  getById: (id) => apiRequest(`/tours/${id}`),
  create: (tourData) =>
    apiRequest("/tours", {
      method: "POST",
      body: tourData,
    }),
  update: (id, tourData) =>
    apiRequest(`/tours/${id}`, {
      method: "PUT",
      body: tourData,
    }),
  delete: (id) =>
    apiRequest(`/tours/${id}`, {
      method: "DELETE",
    }),
}

// Flights API
export const flightsAPI = {
  getAll: () => apiRequest("/flights"),
  getById: (id) => apiRequest(`/flights/${id}`),
  create: (flightData) =>
    apiRequest("/flights", {
      method: "POST",
      body: flightData,
    }),
  update: (id, flightData) =>
    apiRequest(`/flights/${id}`, {
      method: "PUT",
      body: flightData,
    }),
  delete: (id) =>
    apiRequest(`/flights/${id}`, {
      method: "DELETE",
    }),
}

// fetch all flights
export const fetchAllFlights = async () => { 
  try {
    const response = await flightsAPI.getAll()
    return response.data
  } catch (error) {
    console.error("Failed to fetch flights:", error)
    throw error
  }
}

// Hotels API
export const hotelsAPI = {
  getAll: () => apiRequest("/hotels"),
  getById: (id) => apiRequest(`/hotels/${id}`),
  create: (hotelData) =>
    apiRequest("/hotels", {
      method: "POST",
      body: hotelData,
    }),
  update: (id, hotelData) =>
    apiRequest(`/hotels/${id}`, {
      method: "PUT",
      body: hotelData,
    }),
  delete: (id) =>
    apiRequest(`/hotels/${id}`, {
      method: "DELETE",
    }),
}

// fetch all hotels
export const fetchAllHotels = async () => { 
  try {
    const response = await hotelsAPI.getAll()
    return response.data
  } catch (error) {
    console.error("Failed to fetch hotels:", error)
    throw error
  }
}

// Bookings API
export const bookingsAPI = {
  getAll: () => apiRequest("/bookings"),
  getMy: () => apiRequest("/bookings/my-bookings"),
  getById: (id) => apiRequest(`/bookings/${id}`),
  create: (bookingData) =>
    apiRequest("/bookings", {
      method: "POST",
      body: bookingData,
    }),
  update: (id, bookingData) =>
    apiRequest(`/bookings/${id}`, {
      method: "PUT",
      body: bookingData,
    }),
  delete: (id) =>
    apiRequest(`/bookings/${id}`, {
      method: "DELETE",
    }),
  cancel: (id) =>
    apiRequest(`/bookings/${id}`, {
      method: "DELETE",
    }),
}

// Users API
export const usersAPI = {
  getAll: () => apiRequest("/users"),
  getById: (id) => apiRequest(`/users/${id}`),
  create: (userData) =>
    apiRequest("/users", {
      method: "POST",
      body: userData,
    }),
  update: (id, userData) =>
    apiRequest(`/users/${id}`, {
      method: "PUT",
      body: userData,
    }),
  delete: (id) =>
    apiRequest(`/users/${id}`, {
      method: "DELETE",
    }),
}

// fetch all tours/packages
export const fetchAllTours = async () => { 
  try {
    const response = await toursAPI.getAll()
    return response.data
  } catch (error) {
    console.error("Failed to fetch tours:", error)
    throw error
  }
}
