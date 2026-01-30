const db = require("../db/knex");
//http://localhost:7000/api/catigory/list_all
exports.list_all = async (req, res) => {
  //   async function list(req,res) {
  try {
    console.log("1].code:", req.query);
    const { code } = req.query;
    const data = await db("vocational_categories");
    console.log("2].data=>", data);
    res.json({
      message: "list Data endpoint",
      list: data,
    });
  } catch (error) {
    res.status(500).json({
      status: "Error",
      message: error.message,
    });
  }
};
exports.get = async (req, res) => {
  try {
    console.log("1].code:", req.query);
    const { code } = req.query;
    const data = await db("vocational_categories");
    console.log("2].data=>", data);
    res.json({
      message: "list Data endpoint",
      list: data,
    });
  } catch (error) {
    res.status(500).json({
      status: "Error",
      message: error.message,
    });
  }
};
//http://localhost:7000/api/category/createCategory
exports.createCategory = async (req, res) => {
  console.log("Request Body:", req.body);
  const { code, name_th } = req.body;
  console.log("Create Data:", req.body);
  try {
    const [data] = await db("vocational_categories").insert({
      code: code,
      name_th: name_th
    });
    console.log("Inserted Data ID:", data);
    res.send({
      status: "Create endpoint",
      id: data,
    });
  } catch (error) {
    res.status(500).json({
      status: "Error",
      message: error.message,
    });
  }
};

//http://localhost:7000/api/catigory/:id
exports.deleteCategory = async (req, res) => {
  try {
    console.log(req.params.id);
    const id = req.params.id;
    const deleteData = await db("vocational_categories").where({ id: id }).del();
    console.log("Deleted Data Result:", deleteData);
    res.status(200).json({
      status: "Delete endpoint",
      id: req.params.id,
      data: deleteData,
    });
  } catch (error) {
    res.status(500).json({
      status: "Error",
      message: error.message,
    });
  }
};

//http://localhost:7000/api/catigory/:id
  exports.UpdateCategory = async (req, res) => {
  console.log(req.params.id);
  try {
    // const {code, name_th,} = req.body;
    const {code,name_th} = req.body;
    const id = req.params.id;
    const updateData = await db("vocational_categories").where({ id: id }).update({
      code: code,
      name_th: name_th
    });
    console.log("Updated Data Result:", updateData);
    res.status(200).json({
      status: "Update endpoint",
      id: req.params.id,
      data: updateData,
    });
  } catch (error) {
    res.status(500).json({
      status: "Error",
      message: error.message,
    });
  }
};
// app.put("/api/update/:id", async (req, res) => {
//   console.log(req.params.id);
//   //UPDATE users SET email = 'oak44@it.com', name_th = 'alonkorn2', role = 'admin' WHERE `users`.`id` = 10;
//   try {
//     // const {email, name_th, role,status} = req.body;
//     const data = req.body;
//     console.log("Update Data:", data);
//     const id = req.params.id;
//     const updateData = await db("users").where({ id: id }).update({
//       email: data.email,
//       name_th: data.name_th,
//       role: data.role,
//       status: data.status,
//     });
//     console.log("Updated Data Result:", updateData);
//     res.status(200).json({
//       status: "Update endpoint",
//       id: req.params.id,
//       data: updateData,
//     });
//   } catch (error) {
//     res.status(500).json({
//       status: "Error",
//       message: error.message,
//     });
//   }
// });
// app.delete("/api/delete/:id", async (req, res) => {
//   try {
//     console.log(req.params.id);
//     //DELETE FROM users WHERE `users`.`id` = 11;
//     const id = req.params.id;
//     const deleteData = await db("users").where({ id: id }).del();
//     console.log("Deleted Data Result:", deleteData);
//     res.status(200).json({
//       status: "Delete endpoint",
//       id: req.params.id,
//       data: deleteData,
//     });
//   } catch (error) {
//     res.status(500).json({
//       status: "Error",
//       message: error.message,
//     });
//   }
// });