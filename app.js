const express = require("express");
const cors = require("cors");
const path = require("path");
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// *** สำคัญ: เปิดให้เข้าถึงไฟล์ใน Folder uploads ผ่าน URL ได้ ***
// เช่น http://localhost:7000/uploads/123-file.pdf
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// นำเข้า Routes
const userRouter = require("./routes/users.routes");
const authRouter = require("./routes/users.auth");
const uploadRouter = require("./routes/uploads.routes");
const catRouter = require("./routes/category.routes");
const evaluationRouter = require("./routes/evaluation.routes");
const attachmentRouter = require("./routes/attachments.routes");


// ใช้งาน Routes
app.use("/api/users", userRouter);
app.use("/api/auth", authRouter);
app.use("/api/category", catRouter);
app.use("/api/upload", uploadRouter);
app.use("/api/evaluation", evaluationRouter);
app.use("/api/attachments", attachmentRouter);
app.use("/api/evaluation-results", evaluationRouter);

module.exports = app;