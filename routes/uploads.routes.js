const router = require("express").Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const ctrl = require("../controllers/uploads.controller");
const auth = require("../middlewares/auth");

// สร้าง Folder อัปโหลดถ้ายังไม่มี
const uploadDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    // ตั้งชื่อไฟล์ให้ไม่ซ้ำ: timestamp-สุ่มตัวเลข-ชื่อเดิม
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + "-" + file.originalname);
  },
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 } // จำกัดขนาดไฟล์ 10MB
});

// ใช้ middleware auth เพื่อระบุตัวตน evaluatee
router.post("/file", auth("evaluatee"), upload.single("file"), ctrl.file);



module.exports = router;