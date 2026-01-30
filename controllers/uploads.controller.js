const db = require("../db/knex");

exports.file = async (req, res) => {
  try {
    if (!req.file) {
      return res
        .status(400)
        .send({ message: "กรุณาเลือกไฟล์ที่ต้องการอัปโหลด" });
    }

    // ดึงข้อมูลจาก body และดึง id ผู้ใช้จาก token (req.user)
    const { period_id, indicator_id, evidence_type_id } = req.body;
    const evaluatee_id = req.user.id; // ดึงจาก middleware auth

    // บันทึกลงตาราง attachments
    const [insertedId] = await db("attachments").insert({
      period_id: req.body.period_id || 1, // ตรวจสอบว่ามีค่าส่งมา ถ้าไม่มีต้องใส่ค่าเริ่มต้น
      evaluatee_id: req.body.evaluatee_id,
      indicator_id: req.body.indicator_id,
      evidence_type_id: req.body.evidence_type_id,
      file_name: req.file.originalname,
      mime_type: req.file.mimetype,
      size_bytes: req.file.size,
      storage_path: req.file.path, // Path ที่ multer บันทึกไว้
    });

    res.status(201).send({
      message: "อัปโหลดไฟล์หลักฐานสำเร็จ",
      id: insertedId,
      file: req.file.filename,
    });
  } catch (error) {
    console.error("Upload Error:", error);
    res.status(500).json({
      status: "Error",
      message: "ไม่สามารถบันทึกข้อมูลไฟล์ลงฐานข้อมูลได้",
      error: error.message,
    });
  }
};
