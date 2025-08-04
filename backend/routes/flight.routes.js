const express = require("express")
const router = express.Router()
const flightController = require("../controllers/flight.controller")
const { protect, admin } = require("../middleware/auth")

router.get("/", flightController.getAllFlights)
router.get("/:id", flightController.getFlightById)
router.post("/search", flightController.searchFlights)

// Add these missing routes for admin panel
router.post("/", protect, admin, flightController.createFlight)
router.put("/:id", protect, admin, flightController.updateFlight)
router.delete("/:id", protect, admin, flightController.deleteFlight)

module.exports = router
