<template>
  <div class="login-page">
    <div class="bg-circle circle-1"></div>
    <div class="bg-circle circle-2"></div>
    <div class="bg-circle circle-3"></div>

    <v-container fluid class="fill-height justify-center align-center">
      <v-card class="login-card pa-10" elevation="0">
        <div class="text-center mb-6">
          <v-avatar class="avatar-shadow" color="blue-lighten-5" size="90">
            <v-icon size="45" color="blue-darken-3">mdi-account-lock-outline</v-icon>
          </v-avatar>
        </div>

        <h2 class="text-center font-weight-bold mb-1 login-title">ยินดีต้อนรับเข้าสู่ระบบ</h2>
        <p class="text-center text-subtitle-2 text-blue-grey-lighten-1 mb-8">
          กรุณากรอกข้อมูลเพื่อเข้าถึงแดชบอร์ดของคุณ
        </p>

        <v-form @submit.prevent="login">
          <div class="input-label">อีเมลผู้ใช้งาน</div>
          <v-text-field
            v-model="email"
            placeholder="example@mail.com"
            prepend-inner-icon="mdi-email-outline"
            variant="outlined"
            class="mb-2 custom-input"
            density="comfortable"
            hide-details="auto"
            color="blue-darken-2"
          />

          <div class="input-label mt-5">รหัสผ่าน</div>
          <v-text-field
            v-model="password"
            placeholder="••••••••"
            prepend-inner-icon="mdi-lock-outline"
            :type="showPassword ? 'text' : 'password'"
            :append-inner-icon="showPassword ? 'mdi-eye' : 'mdi-eye-off'"
            @click:append-inner="showPassword = !showPassword"
            variant="outlined"
            class="mb-2 custom-input"
            density="comfortable"
            hide-details="auto"
            color="blue-darken-2"
          />

          <v-expand-transition>
            <v-alert
              v-if="errorMessage"
              type="error"
              variant="tonal"
              density="compact"
              class="mt-5 rounded-lg text-caption"
            >
              {{ errorMessage }}
            </v-alert>
          </v-expand-transition>

          <v-btn
            block
            height="54"
            color="blue-darken-3"
            class="login-btn mt-10 text-none"
            :loading="loading"
            size="large"
            flat
            type="submit"
          >
            ลงชื่อเข้าใช้งาน
          </v-btn>
        </v-form>

        <div class="text-center mt-10 text-blue-grey-lighten-2 text-caption">
          &copy; {{ new Date().getFullYear() }} <strong>My Enterprise System</strong>. <br>
          <span class="text-grey-lighten-1">Security & Performance Excellence</span>
        </div>
      </v-card>
    </v-container>
  </div>
</template>

<script setup>
import { ref } from "vue";
import axios from "axios";

const email = ref("");
const password = ref("");
const errorMessage = ref("");
const loading = ref(false);
const showPassword = ref(false);

const login = async () => {
  if (!email.value || !password.value) {
    errorMessage.value = "กรุณากรอก Email และ Password";
    return;
  }

  errorMessage.value = "";
  loading.value = true;

  try {
    const { data } = await axios.post("http://localhost:7000/api/auth/login", {
      email: email.value,
      password: password.value,
    });

    // 1. เก็บ Token
    localStorage.setItem("token", data.token);
    
    // 2. เก็บข้อมูล User แบบ Object (สำคัญมาก! เพื่อให้หน้า Dashboard ดึงไปใช้)
    localStorage.setItem("user", JSON.stringify(data.user)); 
    
    // 3. เก็บ Role (ถ้ายังอยากเก็บแยกไว้)
    localStorage.setItem("role", data.user.role);

    const role = data.user.role;
    if (role === "admin") window.location.href = "/list_admin";
    else if (role === "evaluator") window.location.href = "/list_evaluator";
    else if (role === "evaluatee") window.location.href = "/list_evaluatee";
    else errorMessage.value = "ไม่มีสิทธิ์เข้าใช้งานระบบ";

  } catch (err) {
    errorMessage.value = err.response?.data?.message || "เข้าสู่ระบบไม่สำเร็จ กรุณาลองใหม่";
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Kanit:wght@300;400;500;600&display=swap');

.login-page {
  min-height: 100vh;
  /* พื้นหลังไล่สีโทนฟ้าเย็นตาดูแพง */
  background: radial-gradient(circle at top left, #e0f2fe 0%, #f0f9ff 40%, #bae6fd 100%);
  position: relative;
  overflow: hidden;
  font-family: 'Kanit', sans-serif;
}

/* ตกแต่งวงกลม Abstract */
.bg-circle {
  position: absolute;
  border-radius: 50%;
  filter: blur(100px);
  z-index: 0;
  opacity: 0.6;
}
.circle-1 {
  width: 500px;
  height: 500px;
  background: #7dd3fc;
  top: -150px;
  right: -100px;
}
.circle-2 {
  width: 400px;
  height: 400px;
  background: #0ea5e9;
  bottom: -100px;
  left: -50px;
}
.circle-3 {
  width: 300px;
  height: 300px;
  background: #38bdf8;
  top: 40%;
  left: 10%;
}

/* Card ดีไซน์หรูหราแบบ Modern Glassmorphism */
.login-card {
  width: 100%;
  max-width: 450px;
  background: rgba(255, 255, 255, 0.85) !important;
  backdrop-filter: blur(15px);
  border: 1px solid rgba(255, 255, 255, 0.6);
  border-radius: 32px !important;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.08) !important;
  z-index: 1;
}

.avatar-shadow {
  box-shadow: 0 10px 20px rgba(14, 165, 233, 0.15);
}

.login-title {
  color: #0c4a6e;
  letter-spacing: -0.5px;
  font-size: 1.75rem;
}

.input-label {
  font-size: 0.85rem;
  font-weight: 500;
  color: #0369a1;
  margin-bottom: 8px;
  margin-left: 4px;
}

/* ปรับแต่ง Text Field ให้เรียบหรู */
.custom-input :deep(.v-field) {
  border-radius: 16px !important;
  background-color: rgba(255, 255, 255, 0.7) !important;
  transition: all 0.25s ease;
}

.custom-input :deep(.v-field__outline) {
  --v-field-border-opacity: 0.1;
  color: #0ea5e9;
}

.custom-input :deep(.v-field--focused) {
  background-color: #ffffff !important;
  transform: translateY(-1px);
}

/* ปุ่ม Login แบบมีมิติ */
.login-btn {
  border-radius: 16px !important;
  font-weight: 500;
  font-size: 1.1rem;
  background: linear-gradient(90deg, #0284c7 0%, #0369a1 100%) !important;
  box-shadow: 0 10px 25px rgba(2, 132, 199, 0.3) !important;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.login-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 15px 30px rgba(2, 132, 199, 0.4) !important;
  filter: brightness(1.1);
}

.login-btn:active {
  transform: translateY(0);
}
</style>