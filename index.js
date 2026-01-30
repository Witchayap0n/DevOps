const app = require("./app"); // นำเข้า app ที่ตั้งค่าไว้
const port = 7000;

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
  console.log(`Uploads folder: ${__dirname}/uploads`);
});
