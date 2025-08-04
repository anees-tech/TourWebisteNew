const express = require("express")
const router = express.Router()
const hotelController = require("../controllers/hotel.controller")
const { protect, admin } = require("../middleware/auth")

router.get("/", hotelController.getAllHotels)
router.get("/:id", hotelController.getHotelById)
router.post("/search", hotelController.searchHotels)

// Add these missing routes for admin panel
router.post("/", protect, admin, hotelController.createHotel)
router.put("/:id", protect, admin, hotelController.updateHotel)
router.delete("/:id", protect, admin, hotelController.deleteHotel)

module.exports = router
