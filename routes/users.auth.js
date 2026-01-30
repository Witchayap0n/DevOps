const router = require('express').Router();
const usersController = require("../controllers/auth.controller");

// http://localhost:7000/api/auth/login
router.post("/login", usersController.login);
// http://localhost:7000/api/auth/register
// router.post("/register", usersController.register)

module.exports = router;