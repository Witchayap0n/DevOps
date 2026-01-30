const router = require("express").Router();
const db = require("../db/knex");
const fs = require("fs");

// ดึงไฟล์ที่ผู้ใช้คนนี้เคยอัปโหลดไว้
router.get("/user/:userId", async (req, res) => {
    try {
        const data = await db("attachments").where("evaluatee_id", req.params.userId);
        res.json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // 1. ค้นหาข้อมูลไฟล์ในฐานข้อมูลก่อนเพื่อเอา Path ของไฟล์
    const attachment = await db("attachments").where("id", id).first();

    if (!attachment) {
      return res.status(404).json({ message: "ไม่พบไฟล์ที่ต้องการลบ" });
    }

    // 2. ลบไฟล์จริงออกจากโฟลเดอร์ uploads (storage_path คือชื่อคอลัมน์ในตาราง attachments)
    if (fs.existsSync(attachment.storage_path)) {
      fs.unlinkSync(attachment.storage_path);
    }

    // 3. ลบข้อมูลออกจากฐานข้อมูล
    await db("attachments").where("id", id).del();

    res.json({ message: "ลบไฟล์เรียบร้อยแล้ว" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "เกิดข้อผิดพลาดในการลบไฟล์" });
  }
});

module.exports = router;