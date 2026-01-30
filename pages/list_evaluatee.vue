<script setup>
import { ref, onMounted, computed } from "vue"; // เพิ่ม computed เข้ามา
import { useRouter } from "vue-router"; // ใช้สำหรับการเปลี่ยนหน้า
import axios from "axios";
import Swal from "sweetalert2";

// --- Configuration ---
const router = useRouter();
const API_URL = "http://localhost:7000/api"; // ตั้งค่า URL หลัก

// --- State Management ---
const indicators = ref([]);
const attachments = ref([]);
const evidenceTypes = ref([]);
const loading = ref(false);
const uploadDialog = ref(false);
const viewFilesDialog = ref(false);

const selectedFile = ref(null);
const currentIndicator = ref(null);
const selectedEvidenceType = ref(null);

const user = ref({ name_th: '', id: null, dept_name: '' });

const headers = [
  { title: "รหัส", key: "code", width: "100px", align: 'start' },
  { title: "ตัวชี้วัด/เกณฑ์การประเมิน", key: "name_th", class: "font-weight-bold" },
  { title: "คะแนนเต็ม", key: "max_score", align: 'center', width: "120px" },
  { title: "สถานะการส่ง", key: "status", sortable: false, width: "150px" },
  { title: "จัดการหลักฐาน", key: "actions", sortable: false, align: 'center', width: "120px" },
];

// --- 1. แก้ไข Error: loadData is not defined ---
const loadData = async () => {
  loading.value = true;
  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  try {
    // แยกดึงทีละส่วน เพื่อให้ถ้าอันไหนพัง อันอื่นยังแสดงผลได้
    const indRes = await axios.get(`${API_URL}/evaluation/indicators`, { headers }).catch(e => ({ data: [] }));
    const attachRes = await axios.get(`${API_URL}/attachments/user/${user.value.id}`).catch(e => ({ data: [] }));
    const typeRes = await axios.get(`${API_URL}/evidence-types`).catch(e => {
        console.error("API evidence-types พัง (404):", e); //
        return { data: [] };
    });

    indicators.value = indRes.data;
    attachments.value = attachRes.data;
    evidenceTypes.value = typeRes.data;
  } catch (err) {
    console.error("Error loading data:", err);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  const storedUser = localStorage.getItem("user");
  const token = localStorage.getItem("token");
  if (storedUser && token) {
    user.value = JSON.parse(storedUser);
    loadData(); // เรียกใช้งานหลังจาก set user สำเร็จ
  } else {
    router.push("/login");
  }
});

// --- Logic การคำนวณสถานะ ---
const getFileCount = (indicatorId) => {
  return attachments.value.filter(a => a.indicator_id === indicatorId).length;
};

const completedCount = computed(() => {
  return indicators.value.filter(ind => getFileCount(ind.id) > 0).length;
});

const pendingCount = computed(() => {
  return indicators.value.length - completedCount.value;
});

// ตรวจสอบว่ากรรมการยืนยันผลครบทุกข้อหรือยัง
const isCompleted = computed(() => {
  if (indicators.value.length === 0) return false;
  // เช็คสถานะ 'completed' ที่ส่งมาจาก Backend
  return indicators.value.every(item => item.status === 'completed');
});

const goToSummary = () => {
  if (isCompleted.value) {
    router.push(`/summary/${user.value.id}`); // เปลี่ยนหน้าโดยไม่รีเฟรช
  }
};

// --- Custom Alert ---
const showAlert = (title, text, icon = 'success') => {
  Swal.fire({
    title, text, icon,
    confirmButtonColor: '#0284c7',
    customClass: { popup: 'rounded-xl font-kanit' } // เพิ่ม Class ฟอนต์
  });
};

// --- Actions (Upload/Delete) ---
const openUploadDialog = (item) => {
  currentIndicator.value = item;
  selectedFile.value = null;
  selectedEvidenceType.value = null;
  uploadDialog.value = true;
};

const handleUpload = async () => {
  if (!selectedFile.value || !selectedEvidenceType.value) {
    showAlert('ข้อมูลไม่ครบ', 'กรุณาเลือกไฟล์และประเภทหลักฐาน', 'warning');
    return;
  }

  const formData = new FormData();
  formData.append("file", selectedFile.value);
  formData.append("indicator_id", currentIndicator.value.id);
  formData.append("evidence_type_id", selectedEvidenceType.value);
  formData.append("evaluatee_id", user.value.id);
  formData.append("period_id", 1);

  try {
    const token = localStorage.getItem("token");
    await axios.post(`${API_URL}/upload/file`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
        "Authorization": `Bearer ${token}`
      }
    });

    uploadDialog.value = false;
    showAlert('สำเร็จ!', 'อัปโหลดไฟล์หลักฐานเรียบร้อยแล้ว');
    loadData();
  } catch (err) {
    showAlert('เกิดข้อผิดพลาด', err.response?.data?.message || 'ไม่สามารถอัปโหลดได้', 'error');
  }
};

const deleteFile = async (id) => {
  const result = await Swal.fire({
    title: 'ยืนยันการลบ?',
    text: "ไฟล์นี้จะถูกลบออกจากระบบถาวร",
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    confirmButtonText: 'ใช่, ลบเลย!',
    cancelButtonText: 'ยกเลิก'
  });

  if (result.isConfirmed) {
    try {
      await axios.delete(`${API_URL}/attachments/${id}`);
      showAlert('ลบแล้ว!', 'ไฟล์ถูกลบออกจากระบบแล้ว');
      loadData();
      
      const remainingFiles = attachments.value.filter(a => a.indicator_id === currentIndicator.value.id);
      if (remainingFiles.length === 0) viewFilesDialog.value = false;
    } catch (err) {
      showAlert('ผิดพลาด', 'ไม่สามารถลบไฟล์ได้', 'error');
    }
  }
};

function logout() {
  localStorage.clear();
  router.push("/login");
}


</script>

<template>
  <div class="evaluatee-dashboard">
    <v-container>
      <v-row class="mb-8 align-center">
        <v-col cols="12" md="8">
          <div class="d-flex align-center">
            <v-avatar color="blue-darken-1" size="64" class="me-4 elevation-3">
              <v-icon icon="mdi-account-circle" color="white" size="40"></v-icon>
            </v-avatar>
            <div>
              <h1 class="text-h4 font-weight-bold text-blue-darken-4 mb-1">
                ระบบส่งผลงานครู
              </h1>
              <p class="text-subtitle-1 text-blue-grey-darken-1 mb-0">
                <v-icon size="18" class="me-1">mdi-account</v-icon> {{ user?.name_th }}
                <span class="mx-2">|</span>
                <v-icon size="18" class="me-1">mdi-domain</v-icon> แผนก{{ user?.dept_name }}
              </p>
            </div>
          </div>
        </v-col>
        <v-col cols="12" md="4" class="text-md-right">
          <v-btn color="white" variant="elevated" prepend-icon="mdi-logout" @click="logout" rounded="xl"
            class="text-red-darken-1 font-weight-bold px-6">
            ออกจากระบบ
          </v-btn>
        </v-col>
      </v-row>

      <v-row class="mb-6">
        <v-col cols="12" sm="4">
          <v-card class="pa-4 rounded-xl border-blue elevation-2" flat>
            <div class="text-overline text-blue-lighten-1">ตัวชี้วัดทั้งหมด</div>
            <div class="text-h4 font-weight-bold">{{ indicators.length }}</div>
          </v-card>
        </v-col>

        <v-col cols="12" sm="4">
          <v-card class="pa-4 rounded-xl border-green elevation-2" flat style="border-left: 6px solid #4caf50">
            <div class="text-overline text-green-lighten-1">ส่งงานแล้ว</div>
            <div class="text-h4 font-weight-bold text-green">{{ completedCount }}</div>
          </v-card>
        </v-col>

        <v-col cols="12" sm="4">
          <v-card class="pa-4 rounded-xl border-orange elevation-2" flat style="border-left: 6px solid #fb8c00">
            <div class="text-overline text-orange-lighten-1">ยังไม่ได้ส่ง</div>
            <div class="text-h4 font-weight-bold text-orange">{{ pendingCount }}</div>
          </v-card>
        </v-col>
      </v-row>
      <v-row v-if="isCompleted" class="mb-4">
        <v-col cols="12">
          <v-alert color="indigo-darken-4" theme="dark" variant="elevated" border="start"
            class="rounded-xl elevation-4">
            <template v-slot:prepend>
              <v-icon size="x-large">mdi-certificate</v-icon>
            </template>
            <div class="d-flex justify-space-between align-center">
              <div>
                <div class="text-h6 font-weight-bold">การประเมินเสร็จสมบูรณ์แล้ว!</div>
                <div class="text-body-2 opacity-80">กรรมการได้ยืนยันผลการประเมินแล้ว คุณสามารถตรวจสอบคะแนนได้ทันที</div>
              </div>
              <v-btn color="white" variant="flat" rounded="lg" class="text-indigo-darken-4 font-weight-bold"
                prepend-icon="mdi-file-chart" @click="goToSummary">
                ดูผลสรุปคะแนน
              </v-btn>
            </div>
          </v-alert>
        </v-col>
      </v-row>

      <v-row v-else class="mb-4">
        <v-col cols="12">
          <v-alert color="blue-grey-lighten-5" class="rounded-xl border-dashed" icon="mdi-clock-outline">
            <span class="text-blue-grey-darken-2">ขณะนี้ระบบกำลังอยู่ระหว่างการตรวจสอบและให้คะแนนจากกรรมการ</span>
          </v-alert>
        </v-col>
      </v-row>

      <v-card elevation="12" rounded="xl" class="overflow-hidden main-table-card">
        <v-data-table :headers="headers" :items="indicators" :loading="loading" class="custom-table">
          <template #item.status="{ item }">
            <v-chip v-if="getFileCount(item.id) > 0" color="success" variant="flat" rounded="pill"
              class="px-4 font-weight-bold">
              <v-icon start icon="mdi-check-circle" size="18"></v-icon>
              ส่งแล้ว ({{ getFileCount(item.id) }} ไฟล์)
            </v-chip>

            <v-chip v-else color="orange-lighten-5" class="px-4 font-weight-bold text-orange-darken-3" variant="flat"
              rounded="pill">
              <v-icon start icon="mdi-alert-circle" size="18"></v-icon>
              ยังไม่ได้ส่ง
            </v-chip>
          </template>

          <template #item.actions="{ item }">
            <v-btn icon="mdi-cloud-upload-outline" variant="tonal" color="blue-darken-1" size="small"
              class="me-2 rounded-lg" @click="openUploadDialog(item)"></v-btn>

            <v-btn icon="mdi-folder-open-outline" variant="tonal" color="indigo-lighten-1" size="small"
              class="rounded-lg" :disabled="getFileCount(item.id) === 0"
              @click="currentIndicator = item; viewFilesDialog = true"></v-btn>
          </template>
        </v-data-table>
      </v-card>

      <v-dialog v-model="uploadDialog" max-width="550" persistent>
        <v-card rounded="xl" class="pa-4">
          <v-card-title class="d-flex align-center text-h5 text-blue-darken-3">
            <v-icon color="blue-darken-1" class="me-3" size="32">mdi-cloud-upload</v-icon>
            ส่งหลักฐานใหม่
          </v-card-title>
          <v-divider class="my-3"></v-divider>
          <v-card-text>
            <div class="mb-4 text-body-1 font-weight-medium text-blue-grey-darken-3">
              {{ currentIndicator?.code }}: {{ currentIndicator?.name_th }}
            </div>

            <v-select v-model="selectedEvidenceType" :items="evidenceTypes" item-title="name_th" item-value="id"
              label="เลือกประเภทหลักฐาน" variant="outlined" rounded="lg" color="blue" class="mb-4"></v-select>

            <v-file-input v-model="selectedFile" label="เลือกไฟล์หลักฐาน (PDF, รูปภาพ)"
              prepend-inner-icon="mdi-paperclip" prepend-icon="" variant="outlined" rounded="lg" color="blue"
              show-size></v-file-input>
          </v-card-text>

          <v-card-actions class="pa-4">
            <v-spacer></v-spacer>
            <v-btn variant="text" color="grey-darken-1" @click="uploadDialog = false" class="px-6">ยกเลิก</v-btn>
            <v-btn color="blue-darken-2" variant="elevated" @click="handleUpload" :loading="loading"
              class="px-8 font-weight-bold" rounded="lg">ส่งข้อมูล</v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>

      <v-dialog v-model="viewFilesDialog" max-width="600">
        <v-card rounded="xl">
          <v-toolbar color="blue-darken-3" flat>
            <v-toolbar-title class="text-subtitle-1">เอกสารที่ส่งแล้ว</v-toolbar-title>
            <v-spacer></v-spacer>
            <v-btn icon @click="viewFilesDialog = false"><v-icon>mdi-close</v-icon></v-btn>
          </v-toolbar>
          <v-list class="pa-4">
            <v-list-item v-for="file in attachments.filter(a => a.indicator_id === currentIndicator?.id)" :key="file.id"
              class="border rounded-lg mb-2 pa-3">
              <template v-slot:prepend>
                <v-icon color="blue-darken-1" size="32">mdi-file-check-outline</v-icon>
              </template>
              <v-list-item-title class="font-weight-bold">{{ file.file_name }}</v-list-item-title>
              <v-list-item-subtitle>{{ new Date(file.created_at).toLocaleDateString('th-TH') }}</v-list-item-subtitle>

              <template v-slot:append>
                <v-btn icon="mdi-delete-outline" color="red-lighten-1" variant="text"
                  @click="deleteFile(file.id)"></v-btn>
              </template>
            </v-list-item>
          </v-list>
        </v-card>
      </v-dialog>
    </v-container>
  </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Kanit:wght@300;400;500;600&display=swap');

.evaluatee-dashboard {
  min-height: 100vh;
  /* พื้นหลังสีฟ้าอ่อนไล่เฉดดูพรีเมียม */
  background: linear-gradient(180deg, #f0f7ff 0%, #e0effe 100%);
  font-family: 'Kanit', sans-serif;
  padding: 40px 0;
}

html,
body,
.v-application {
  font-family: 'Kanit', sans-serif !important;
}

/* ปรับความหนาของหัวข้อตาม Vuetify classes */
.text-h1,
.text-h2,
.text-h3,
.text-h4,
.text-h5,
.text-h6,
.text-subtitle-1,
.text-subtitle-2,
.text-body-1,
.text-body-2,
.v-btn,
.v-chip {
  font-family: 'Kanit', sans-serif !important;
}

.main-table-card {
  border: 1px solid rgba(186, 230, 253, 0.5);
}

.custom-table {
  background: white !important;
}

:deep(.v-data-table-header) {
  background-color: #f8fafc !important;
  height: 60px;
}

:deep(.v-data-table-header th) {
  font-weight: 600 !important;
  color: #1e3a8a !important;
  /* Blue Darken 4 */
  text-transform: uppercase;
  font-size: 0.9rem;
  letter-spacing: 0.5px;
}

.border-blue {
  border-left: 6px solid #0284c7;
}

.v-btn {
  text-transform: none;
  letter-spacing: 0;
}
</style>