<script setup>
import { ref, onMounted, computed } from "vue";
import axios from "axios";
import Swal from "sweetalert2";

const pageRole = "evaluatee"; // กรรมการเข้ามาเพื่อจัดการ/ตรวจ "ผู้รับการประเมิน"
const list = ref([]);
const loading = ref(false);
const dialog = ref(false);
const isEdit = ref(false);

const user = ref({ name_th: '', id: null, dept_name: '' });

const form = ref({
    id: null,
    email: "",
    name_th: "",
    role: "evaluatee",
    status: "active",
    department_id: 1,
});

const headers = [
  { title: "รหัสพนักงาน", key: "id", width: "120px" },
  { title: "ชื่อ-นามสกุล", key: "name_th", class: "font-weight-bold" },
  { title: "อีเมล", key: "email" },
  { title: "สถานะ", key: "status", align: 'center' },
  { title: "จัดการข้อมูล", key: "actions", sortable: false, align: 'center' },
];

const loadData = async () => {
    loading.value = true;
    try {
        // ดึงรายชื่อผู้รับการประเมิน (Evaluatee) มาให้กรรมการดู
        const res = await axios.get(`http://localhost:7000/api/users/listusers?role=${pageRole}`);
        list.value = res.data.list;
    } catch (error) {
        console.error("Load failed:", error);
    } finally {
        loading.value = false;
    }
};

const saveData = async () => {
    try {
        if (isEdit.value) {
            await axios.put(`http://localhost:7000/api/users/${form.value.id}`, form.value);
            Swal.fire('สำเร็จ', 'แก้ไขข้อมูลเรียบร้อย', 'success');
        } else {
            await axios.post("http://localhost:7000/api/users", form.value);
            Swal.fire('สำเร็จ', 'เพิ่มผู้ใช้ใหม่เรียบร้อย', 'success');
        }
        dialog.value = false;
        loadData();
    } catch (error) {
        Swal.fire('ผิดพลาด', 'ไม่สามารถบันทึกข้อมูลได้', 'error');
    }
};

const deleteUser = async (id) => {
    const result = await Swal.fire({
        title: 'ยืนยันการลบ?',
        text: "ข้อมูลผู้ใช้นี้จะหายไปจากระบบ",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#ef4444',
        confirmButtonText: 'ลบข้อมูล'
    });

    if (result.isConfirmed) {
        await axios.delete(`http://localhost:7000/api/users/${id}`);
        loadData();
    }
};

const startEdit = (item) => {
    isEdit.value = true;
    form.value = { ...item };
    dialog.value = true;
};

const resetForm = () => {
    isEdit.value = false;
    form.value = { id: null, email: "", name_th: "", role: "evaluatee", status: "active", department_id: 1 };
};

function logout() {
    localStorage.clear();
    window.location.href = "/login";
}

onMounted(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) user.value = JSON.parse(storedUser);
    loadData();
});
</script>

<template>
  <div class="evaluator-dashboard">
    <v-container>
      <v-row class="mb-8 align-center">
        <v-col cols="12" md="8">
          <div class="d-flex align-center">
            <v-avatar color="indigo-darken-4" size="64" class="me-4 elevation-4">
              <v-icon icon="mdi-shield-check" color="white" size="40"></v-icon>
            </v-avatar>
            <div>
              <h1 class="text-h4 font-weight-bold text-indigo-darken-4 mb-1">พื้นที่จัดการสำหรับกรรมการ</h1>
              <p class="text-subtitle-1 text-blue-grey-darken-1 mb-0">
                สวัสดีคุณ: {{ user?.name_th }} | <span class="text-indigo-accent-4">Evaluator Mode</span>
              </p>
            </div>
          </div>
        </v-col>
        <v-col cols="12" md="4" class="text-md-right">
          <v-btn color="white" variant="elevated" prepend-icon="mdi-logout" @click="logout"
            rounded="xl" class="text-red-darken-1 font-weight-bold px-6 elevation-2">
            ออกจากระบบ
          </v-btn>
        </v-col>
      </v-row>

      <v-row class="mb-6">
        <v-col cols="12" sm="4">
          <v-card class="pa-5 rounded-xl border-left-blue elevation-3" flat>
            <div class="text-overline text-indigo-lighten-1">ผู้รับการประเมินทั้งหมด</div>
            <div class="text-h4 font-weight-bold text-indigo-darken-3">{{ list.length }} ท่าน</div>
          </v-card>
        </v-col>
      </v-row>

      <v-card elevation="10" rounded="xl" class="main-card overflow-hidden">
        <v-data-table 
          :headers="headers" 
          :items="list" 
          :loading="loading"
          class="custom-table"
        >
          <template #top>
            <v-toolbar color="white" flat class="px-4 py-2">
              <v-toolbar-title class="text-h6 font-weight-bold text-indigo-darken-4">
                รายชื่อผู้รับการประเมิน (Evaluatees)
              </v-toolbar-title>
              <v-spacer></v-spacer>
              <v-btn
                prepend-icon="mdi-account-plus"
                color="indigo-darken-2"
                variant="elevated"
                rounded="pill"
                class="px-6 font-weight-bold"
                @click="resetForm(); dialog = true"
              >เพิ่มรายชื่อ</v-btn>
            </v-toolbar>
            <v-divider></v-divider>
          </template>

          <template #item.status="{ item }">
            <v-chip
              :color="item.status === 'active' ? 'green-lighten-5' : 'red-lighten-5'"
              :text-color="item.status === 'active' ? 'green-darken-2' : 'red-darken-2'"
              rounded="pill"
              class="font-weight-bold"
              variant="flat"
            >
              <v-icon start size="16" :icon="item.status === 'active' ? 'mdi-check-circle' : 'mdi-minus-circle'"></v-icon>
              {{ item.status === 'active' ? 'ใช้งานปกติ' : 'ระงับใช้งาน' }}
            </v-chip>
          </template>

          <template #item.actions="{ item }">
            <v-btn icon="mdi-pencil-box-outline" variant="text" color="indigo-lighten-1" class="me-1" @click="startEdit(item)"></v-btn>
            <v-btn icon="mdi-trash-can-outline" variant="text" color="red-lighten-2" @click="deleteUser(item.id)"></v-btn>
            <v-btn icon="mdi-eye-circle-outline" variant="tonal" color="blue-darken-2" :to="'/review_evaluatee/' + item.id" title="ตรวจผลงาน"></v-btn>
          </template>
        </v-data-table>
      </v-card>
    </v-container>

    <v-dialog v-model="dialog" max-width="500px">
      <v-card rounded="xl" class="pa-4">
        <v-card-title class="text-h5 font-weight-bold text-indigo-darken-4">
          {{ isEdit ? 'แก้ไขข้อมูลผู้รับการประเมิน' : 'ลงทะเบียนผู้รับการประเมินใหม่' }}
        </v-card-title>
        <v-card-text>
          <v-text-field v-model="form.name_th" label="ชื่อ-นามสกุล (ภาษาไทย)" variant="outlined" rounded="lg" class="mb-2"></v-text-field>
          <v-text-field v-model="form.email" label="อีเมล (สำหรับ Login)" variant="outlined" rounded="lg" class="mb-2"></v-text-field>
          <v-select 
            v-model="form.status" 
            :items="[{title:'ปกติ', value:'active'}, {title:'ระงับ', value:'inactive'}]"
            label="สถานะการใช้งาน" variant="outlined" rounded="lg"
          ></v-select>
        </v-card-text>
        <v-card-actions class="pa-4">
          <v-spacer></v-spacer>
          <v-btn variant="text" color="grey-darken-1" @click="dialog = false">ยกเลิก</v-btn>
          <v-btn color="indigo-darken-2" variant="elevated" rounded="lg" class="px-8" @click="saveData">บันทึกข้อมูล</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Kanit:wght@300;400;500;600&display=swap');

.evaluator-dashboard {
  min-height: 100vh;
  background: linear-gradient(180deg, #eef2f3 0%, #d5e1e6 100%);
  font-family: 'Kanit', sans-serif;
  padding: 40px 0;
}

.border-left-blue {
  border-left: 8px solid #1a237e !important;
}

.main-card {
  border: 1px solid rgba(255, 255, 255, 0.3);
  backdrop-filter: blur(10px);
}

.custom-table :deep(.v-data-table-header) {
  background-color: #f1f5f9 !important;
}

.custom-table :deep(.v-data-table-header th) {
  color: #1e3a8a !important;
  font-weight: 600 !important;
}
</style>