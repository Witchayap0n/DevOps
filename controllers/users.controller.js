const db = require("../db/knex");

exports.listrole = async (req, res) => {
  console.log("role:", req.query);
  const { role } = req.query;

  const data = await db("users").select("*").where("role", role);

  console.log("data => ", data);

  res.json({
    message: "list Data endpoint",
    list: data,
  });
};

exports.list_all_users = async (req, res) => {
    // 👈 ตรวจสอบให้แน่ใจว่าไม่มี where clause ที่จำกัดข้อมูล
    const data = await db("users").select("*"); 
    console.log("2].data=>", data);
    res.json({
        message: "list All Data endpoint",
        list: data, // 👈 ใช้ 'list' key ในการส่งข้อมูล
    });
};

exports.list_all = async (req, res) => {
  //   async function list(req,res) {
  console.log("1].code:", req.query);
  const { code } = req.query;
  const data = await db("vocational_categories");
  console.log("2].data=>", data);
  res.json({
    message: "list Data endpoint",
    list: data,
  });
};
// module.exports = {
//     list,
// };

// app.get('/api/users-dep', async (req, res) => {
//     // const data = await db.raw('SELECT u.name_th AS users ,d.name_th AS departments FROM users u, departments d WHERE u.department_id = d.id');
//     const data = await db('users as u')
//         .join('departments as d', 'u.department_id', 'd.id')
//         .select('u.name_th as users', 'd.name_th as departments');
//     console.log('Users-Departments Data:', data[0]);
//     res.send({
//         status: 'Users-Departments endpoint',
//         data: data
//     })
// })

exports.get = async (req, res) => {
  // const { status } = req.query;
  // let data =await db.select('*').from('users')
  // let data =await db('users')
  // let [data] = await db.raw('SELECT code,name_th FROM vocational_categories WHERE code = "CAT08"');
  // let [data] = await db.raw("SELECT code, name_th FROM vocational_categories WHERE code = '"+ code +"'"");
  // let [data] = await db.raw("SELECT code, name_th FROM vocational_categories WHERE code = ? ", [code]);
  // let [data] = await db.raw(`SELECT code, name_th FROM vocational_categories WHERE code = '${code}'`);
  const data = await db("users")
    .select("*")
    // .where( 'code', code );
    .where({ status: "active" });
  res.json({
    message: "Active Users endpoint",
    data: data,
  });
};

exports.getUserById = async (req, res) => {
  const { id } = req.params; // ✅ ดึง id ออกมาจาก URL
  try {
    const data = await db("users").select("*").where({ id }); // ✅ where id = ?

    if (!data) {
      console.log(`User ID ${id} not found`);
      return res.status(404).json({ message: "User not found" });
    }

    console.log(`Fetched user ID ${id}:`, data);
    res.json({
      message: "Get User by ID",
      data: data,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Error",
      error: error.message,
    });
  }
};

// // http://localhost:7000/api/create
exports.createUser = async (req, res) => {
    console.log('Request Body:', req.body);

    const { 
        email, 
        password_hash = '', // 👈 แก้ไขตรงนี้ 
        name_th, 
        role = "evaluatee", 
        department_id = 1, // 👈 เพิ่มค่า default เพื่อแก้ปัญหา NOT NULL (ถ้ายังไม่แก้ใน Vue)
        org_group_id = 1   // 👈 เพิ่มค่า default เพื่อแก้ปัญหา NOT NULL (ถ้ายังไม่แก้ใน Vue)
    } = req.body;

    try {
        const [data] = await db('users').insert({
            email,
            // ถ้า password_hash เป็น 'initial_default_hash' จะไม่เกิด error
            password_hash, 
            name_th,
            role,
            status: 'active',
            department_id,
            org_group_id
        });

    } catch (error) {
        // 🚨 เพิ่ม console.error เพื่อให้เห็น Error ใน Terminal ชัดเจน
        console.error("Database Error during user creation:", error); 
        res.status(500).json({
            status: 'Error',
            message: error.message
        });
    }
};


exports.updateUser = async (req, res) => {
  console.log(req.params.id);
  //UPDATE users SET email = 'oak44@it.com', name_th = 'alonkorn2', role = 'admin' WHERE `users`.`id` = 10;
  try {
    // const {email, name_th, role,status} = req.body;
    const data = req.body;
    console.log("Update Data:", data);
    const id = req.params.id;
    const updateData = await db("users").where({ id: id }).update({
      email: data.email,
      name_th: data.name_th,
      role: data.role,
      status: data.status,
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

exports.deleteUser = async (req, res) => {
  try {
    console.log(req.params.id);
    //DELETE FROM users WHERE `users`.`id` = 11;
    const id = req.params.id;
    const deleteData = await db("users").where({ id: id }).del();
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
