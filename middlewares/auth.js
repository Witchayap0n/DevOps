const jwt = require("jsonwebtoken");
module.exports = (...roles) => {
  console.log("Auth Middleware - Required Roles on Init:", roles);
  return (req, res, next) => {
    if (req.method === "OPTIONS") {
      return res.sendStatus(204);
    }
    // เพิ่มฟังก์ชันสำหรับสร้าง headers อัตโนมัติ
    const getAuthHeader = () => {
      const token = localStorage.getItem("token");
      return { headers: { Authorization: `Bearer ${token}` } };
    };

    // แก้ไขฟังก์ชัน handleUpload
    const handleUpload = async () => {
      if (!selectedFile.value || !selectedEvidenceType.value) {
        alert("กรุณาเลือกไฟล์และประเภทหลักฐาน");
        return;
      }

      const formData = new FormData();
      formData.append("file", selectedFile.value);
      formData.append("indicator_id", currentIndicator.value.id);
      formData.append("evidence_type_id", selectedEvidenceType.value);
      formData.append("evaluatee_id", user.value.id); // ใช้ user.value.id จาก ref
      formData.append("period_id", 1); // ใน schema.sql เริ่มต้นที่ 1

      try {
        loading.value = true;
        await axios.post(
          "http://localhost:7000/api/uploads/evidence",
          formData,
          {
            headers: {
              ...getAuthHeader().headers,
              "Content-Type": "multipart/form-data",
            },
          },
        );
        alert("อัปโหลดสำเร็จ!");
        uploadDialog.value = false;
        selectedFile.value = null;
        loadData();
      } catch (err) {
        alert(
          "เกิดข้อผิดพลาด: " + (err.response?.data?.message || err.message),
        );
      } finally {
        loading.value = false;
      }
    };
    const authHeader = req.headers?.authorization || "";
    console.log("Auth Middleware - Auth Header:", authHeader);
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
    console.log("Auth Middleware - Token:", token);
    if (!token) return res.status(401).json({ message: "No token provided" });

    jwt.verify(token, process.env.JWT_SECRET || "testing123", (err, user) => {
      if (err) return res.status(403).json({ message: "Invalid token" });
      console.log("Auth Middleware - Decoded User:", user);
      req.user = user;
      console.log("Auth Middleware - Required Roles:", roles);
      console.log("Auth Middleware - User Role:", user.role);
      console.log(
        "Auth Middleware - Role Check Result:",
        roles.length && !roles.includes(user.role),
      );
      console.log(
        "Auth Middleware - Access Granted:",
        !(roles.length && !roles.includes(user.role)),
      );
      //ตรวจสอบสิทธิ์ตามบทบาท
      if (roles.length && !roles.includes(user.role)) {
        return res
          .status(403)
          .json({ message: "Forbidden: insufficient role" });
      }
      next();
    });
  };
};
