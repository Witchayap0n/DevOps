const db = require("../db/knex");
const bcrypt = require("bcrypt"); 
const jwt = require("jsonwebtoken"); 

exports.login = async (req, res) => {   
    // รับค่าจาก Body
    const { email, username, password } = req.body;
    const loginName = email || username;

    console.log("1]. Login Attempt:", loginName);

    try {
        // ใช้ .first() เพื่อรับเป็น Object ตัวเดียว (ถ้าไม่เจอจะเป็น null)
        const user = await db("users").where("email", loginName).first();

        // เช็คว่ามี User หรือไม่
        if (!user) {
            console.log("Error: User not found");
            return res.status(401).json({ message: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" });
        }

        // เช็คสถานะ User (ถ้ามีคอลัมน์ status ใน schema)
        if (user.status !== 'active') {
            return res.status(403).json({ message: "บัญชีนี้ถูกระงับการใช้งาน" });
        }

        // เปรียบเทียบรหัสผ่าน
        const passwordMatch = await bcrypt.compare(password, user.password_hash);
        if (!passwordMatch) {
            console.log("Error: Password mismatch");
            return res.status(401).json({ message: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" });
        }

        // สร้าง Token (แนะนำให้เพิ่มอายุเป็น 1 วัน หรือ 7 วันในช่วงพัฒนาระบบ)
        const token = jwt.sign(
            { id: user.id, username: user.email, role: user.role },
            process.env.JWT_SECRET || "testing123",
            { expiresIn: "1d" } // เปลี่ยนเป็น 1 วัน เพื่อให้ไม่หลุดบ่อย
        );  

        console.log("2]. Login Success for:", user.email);

        // ส่งข้อมูลกลับไปที่ Frontend
        res.json({
            message: "Login successful",
            token: token,
            user: {
                id: user.id,
                email: user.email,
                name_th: user.name_th,
                role: user.role,
                department_id: user.department_id // ส่งเพิ่มไปเพื่อให้หน้า Evaluatee ใช้งานได้
            },
        });
    } catch (error) {
        console.error("Login Error:", error);
        res.status(500).json({
            status: "Error",
            message: "เกิดข้อผิดพลาดที่ระบบเซิร์ฟเวอร์",
        });
    }   
};