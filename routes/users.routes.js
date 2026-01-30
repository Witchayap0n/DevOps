const router = require("express").Router();
const usersController = require("../controllers/users.controller");
const auth = require("../middlewares/auth");


//http://localhost:7000/api/users/list?code=01
// router.get("/list", usersController.list);
// ,auth('admin','evaluatee')
//http://localhost:7000/api/users
router.get("/", usersController.get);
router.get("/list_all", usersController.list_all)
router.get("/list_all_users", usersController.list_all_users)
router.get("/listusers", usersController.listrole);



router.get("/:id", usersController.getUserById);
router.post("/", usersController.createUser);
router.put("/:id", usersController.updateUser);
router.delete("/:id", usersController.deleteUser);  

router.get("/:id", async (req, res) => {
    try {
        const user = await db("users").where({ id: req.params.id }).first();
        if (user) {
            res.json(user); // ต้องมั่นใจว่าใน user มี field name_th
        } else {
            res.status(404).send("User not found");
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;