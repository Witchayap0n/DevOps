const router = require("express").Router();
const db = require("../db/knex");

// GET: http://localhost:7000/api/evaluation/indicators
router.get("/indicators", async (req, res) => {
  try {
    const data = await db("indicators").select("*");
    res.json(data); // ส่งข้อมูลไปโชว์ใน v-data-table
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET: http://localhost:7000/api/evaluation/evidence-types
router.get('/evidence-types', async (req, res) => {
  try {
    const [rows] = await db.query("SELECT id, name_th FROM evidence_types");
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post("/save-score", async (req, res) => {
    try {
        console.log("Payload received:", req.body); 

        const { 
            evaluatee_id, 
            indicator_id, 
            evaluator_id, 
            period_id, 
            score, 
            comment // รับค่าจาก frontend (ชื่อเดิม)
        } = req.body;

        if (!evaluatee_id || !indicator_id || !evaluator_id) {
            return res.status(400).json({ message: "ข้อมูลสำคัญไม่ครบ" });
        }

        const existingRecord = await db("evaluation_results")
            .where({
                evaluatee_id,
                indicator_id,
                period_id: period_id || 1
            })
            .first();

        if (existingRecord) {
            // กรณีมีอยู่แล้ว -> อัปเดต (เปลี่ยน comment เป็น notes)
            await db("evaluation_results")
                .where({ id: existingRecord.id })
                .update({
                    score: score || 0,
                    notes: comment || "", // เปลี่ยนชื่อฟิลด์ตรงนี้
                    evaluator_id: evaluator_id,
                    updated_at: db.fn.now()
                });
            res.json({ success: true, message: "อัปเดตคะแนนเรียบร้อยแล้ว" });
        } else {
            // กรณีบันทึกใหม่ -> เพิ่ม (เปลี่ยน comment เป็น notes)
            await db("evaluation_results").insert({
                evaluatee_id,
                indicator_id,
                evaluator_id,
                topic_id: 1, // กำหนดค่าเริ่มต้นตามโครงสร้างตาราง
                period_id: period_id || 1,
                score: score || 0,
                notes: comment || "", // เปลี่ยนชื่อฟิลด์ตรงนี้
                status: 'draft',
                created_at: db.fn.now(),
                updated_at: db.fn.now()
            });
            res.status(201).json({ success: true, message: "บันทึกคะแนนสำเร็จ" });
        }
    } catch (error) {
        console.error("SQL Error Details:", error.sqlMessage || error); 
        res.status(500).json({ message: "Database Error: " + (error.sqlMessage || "Check table structure") });
    }
});

// ดึงคะแนนเดิมมาแสดงผลในหน้า Review
router.get("/get-scores/:id", async (req, res) => {
    try {
        const { id } = req.params;
        // ดึงคะแนนจากตาราง evaluation_results
        const results = await db("evaluation_results").where({ evaluatee_id: id });
        
        // แปลงเป็น Object เพื่อให้ Frontend ใช้ง่าย
        const scoresMap = {};
        results.forEach(row => {
            scoresMap[row.indicator_id] = row.score;
        });
        
        res.json(scoresMap);
    } catch (error) {
        // ถ้าตารางยังไม่มี หรือ Query ผิด จะมาตกที่นี่
        console.error(error);
        res.status(200).json({}); // ส่ง {} กลับไปแทน 500 เพื่อไม่ให้หน้าจอพัง
    }
});

// เพิ่มต่อจาก API ตัวอื่นๆ ในไฟล์เดิมของคุณ
router.get("/user-detail/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const user = await db("users").where({ id }).first();
        if (!user) return res.status(404).json({ message: "User not found" });
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// เพิ่มฟังก์ชันสำหรับปิดจบการประเมิน (Complete Evaluation)
router.post("/complete", async (req, res) => {
    try {
        const { evaluatee_id, evaluator_id, total_score } = req.body;

        // 1. ตรวจสอบข้อมูลเบื้องต้น
        if (!evaluatee_id || !evaluator_id) {
            return res.status(400).json({ message: "ข้อมูล ID ไม่ครบถ้วน" });
        }

        // 2. อัปเดตสถานะในตาราง evaluation_results ของผู้ถูกประเมินคนนี้ทุกคนที่ evaluator คนนี้เป็นคนตรวจ
        // เราจะเปลี่ยน status จาก 'draft' เป็น 'completed' (หรือชื่อสถานะที่คุณต้องการ)
        const updatedRows = await db("evaluation_results")
            .where({
                evaluatee_id: evaluatee_id,
                evaluator_id: evaluator_id
            })
            .update({
                status: 'completed',
                updated_at: db.fn.now()
            });

        if (updatedRows === 0) {
            return res.status(404).json({ message: "ไม่พบรายการประเมินที่ต้องการบันทึก" });
        }

        // 3. (ทางเลือก) หากคุณมีตารางสรุปผลรวม (เช่น evaluation_summary) สามารถบันทึก total_score ลงไปได้ที่นี่
        // ตัวอย่าง: await db("evaluation_summary").insert({ user_id: evaluatee_id, score: total_score });

        res.status(200).json({ 
            success: true, 
            message: "ยืนยันการประเมินเรียบร้อยแล้ว",
            updated_count: updatedRows
        });

    } catch (error) {
        console.error("Complete Evaluation Error:", error);
        res.status(500).json({ 
            message: "เกิดข้อผิดพลาดที่เซิร์ฟเวอร์", 
            error: error.sqlMessage || error.message 
        });
    }
});

router.get("/summary/:userId", async (req, res) => {
    try {
        const { userId } = req.params;

        // ดึงข้อมูลคะแนนพร้อมชื่อหัวข้อตัวชี้วัด
        const summary = await db("evaluation_results as r")
            .join("indicators as i", "r.indicator_id", "i.id")
            .where("r.evaluatee_id", userId)
            .select(
                "i.code",
                "i.name_th",
                "i.max_score",
                "r.score",
                "r.notes",
                "r.status"
            );
        console.log("Data for ID " + userId + ":", summary);

        if (summary.length === 0) {
            return res.status(404).json({ message: "ไม่พบข้อมูลผลการประเมิน" });
        }

        res.json(summary);
    } catch (error) {
        console.error("Summary Error:", error);
        res.status(500).json({ error: "เกิดข้อผิดพลาดในการดึงผลสรุป" });
    }
});

module.exports = router;