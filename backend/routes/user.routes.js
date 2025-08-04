const express = require("express")
const router = express.Router()
const userController = require("../controllers/user.controller")
const { protect, admin } = require("../middleware/auth")

router.get("/", userController.getAllUsers)
router.get("/:id", userController.getUserById)
router.post("/", protect, admin, userController.createUser)
router.put("/:id", userController.updateUser)
router.delete("/:id", userController.deleteUser)

module.exports = router
