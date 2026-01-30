const router = require("express").Router();
const catController = require("../controllers/category.controller");
const auth = require("../middlewares/auth");


//http://localhost:7000/api/catigory/list_all
router.get("/list_all", catController.list_all);
//http://localhost:7000/api/catigory/
router.get("/", catController.get);
//http://localhost:7000/api/catigory/createCategory 
router.post("/createCategory", catController.createCategory);

// router.get("/:id", usersController.getUserById);
// router.post("/", usersController.createUser);
router.put("/:id", catController.UpdateCategory);
router.delete("/:id", catController.deleteCategory);  





module.exports = router;