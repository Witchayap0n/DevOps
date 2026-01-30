<script setup>
import { ref, onMounted, computed } from "vue";
import axios from "axios";
// import { useRoute } from 'vue-router'; // 👈 ไม่ใช้ useRoute แล้ว

// -----------------------------------------------------------------------
// 1. DYNAMIC STATE MANAGEMENT
// -----------------------------------------------------------------------

const allUsers = ref([]); // 👈 เก็บข้อมูล Users ทั้งหมดที่โหลดมาจาก API
const filterRole = ref("all"); // 👈 ตัวแปรสำหรับกรองข้อมูล: 'all', 'admin', 'evaluator', 'evaluatee'
const isEdit = ref(false);
const dialog = ref(false);

const form = ref({
    id: "",
    email: "",
    password_hash: "",
    name_th: "",
    role: "", // ค่าเริ่มต้นสำหรับ Add/Edit
    status: "active",
    department_id: 1, 
    org_group_id: 1,
});

// Computed Property สำหรับรายชื่อที่แสดงในตาราง (กรองตาม filterRole)
const list = computed(() => {
    if (filterRole.value === "all") {
        return allUsers.value;
    }
    return allUsers.value.filter(user => user.role === filterRole.value);
});

// Computed Property สำหรับชื่อหน้า Dynamic
const pageTitle = computed(() => {
    switch (filterRole.value) {
        case 'admin':
            return 'รายชื่อผู้ใช้ระดับ Admin';
        case 'evaluator':
            return 'รายชื่อผู้ใช้ระดับ Evaluator';
        case 'evaluatee':
            return 'รายชื่อผู้ใช้ระดับ Evaluatee';
        default:
            return 'รายชื่อผู้ใช้ทั้งหมด'; // 👈 Title สำหรับหน้าหลัก
    }
});

const addButtonText = computed(() => `เพิ่มผู้ใช้ใหม่`); // ปุ่มเพิ่มจะไม่เฉพาะเจาะจง

const headers = [
    { title: "ID", key: "id", align: 'start' },
    { title: "Email", key: "email" },
    { title: "Password_hash", key: "password_hash" },
    { title: "ชื่อไทย", key: "name_th" },
    { title: "Role", key: "role" },
    { title: "Actions", key: "actions", sortable: false, align: 'center' },
];

// -----------------------------------------------------------------------
// 2. CRUD OPERATIONS
// -----------------------------------------------------------------------

const saveData = () => {
    if (isEdit.value) {
        updateUser();
    } else {
        createUser();
    }
    dialog.value = false;
};

// โหลดข้อมูลทั้งหมดจาก API /list_all_users
const loadData = async () => {
    try {
        // 👈 เรียก API สำหรับ Users ทั้งหมด
        const res = await axios.get(`http://localhost:7000/api/users/list_all_users`);
        allUsers.value = res.data.list; 
    } catch (error) {
        console.error("Error loading all users data:", error);
    }
};

// เพิ่มข้อมูล
const createUser = async () => {
    try {
        // 1. ส่งข้อมูลไป Backend
        await axios.post("http://localhost:7000/api/users", form.value);
        
        // 2. โหลดข้อมูลทั้งหมดใหม่และรอ (Await) ให้เสร็จสิ้น
        await loadData(); 
        
        // 3. เมื่อโหลดเสร็จแล้ว ค่อยรีเซ็ตฟอร์มและปิด Dialog
        resetForm();
        dialog.value = false; // ปิด Dialog หลังโหลดข้อมูลเสร็จ
        
    } catch (error) {
         // แสดงข้อความ Error หากมีปัญหาในการ Create หรือ LoadData
         console.error("Error creating user or subsequent reload:", error);
         // หาก Error ที่นี่ ผู้ใช้จะเห็น Dialog ค้างอยู่เพื่อตรวจสอบ Error ใน Console
    }
};

// ลบข้อมูล
const deleteUser = async (id) => {
    if (!confirm(`คุณต้องการลบรายการ ID: ${id} นี้หรือไม่?`)) return;
    try {
        await axios.delete(`http://localhost:7000/api/users/${id}`);
        loadData();
    } catch (error) {
        console.error("Error deleting user:", error);
    }
};

// เตรียมข้อมูลแก้ไข
const startEdit = (user) => {
    isEdit.value = true;
    form.value = { ...user };
    dialog.value = true;
};

// บันทึกการแก้ไข
const updateUser = async () => {
    try {
        await axios.put(`http://localhost:7000/api/users/${form.value.id}`, form.value);
        resetForm();
        loadData();
    } catch (error) {
        console.error("Error updating user:", error);
    }
};

// เคลียร์ฟอร์ม
const resetForm = () => {
    isEdit.value = false;
    form.value = {
        id: "",
        email: "",
        password_hash: "",
        name_th: "",
        role: filterRole.value !== 'all' ? filterRole.value : 'evaluatee', // กำหนด Role ตาม Filter ถ้าไม่ใช่ 'all'
        status: "active",
        department_id: 1, 
        org_group_id: 1,
    };
};

// -----------------------------------------------------------------------
// 3. LIFECYCLE HOOK
// -----------------------------------------------------------------------

// โหลดข้อมูลทั้งหมดเมื่อ Component ถูก Mount
onMounted(loadData); 
</script>

<template>
  <div>
    <v-toolbar color="grey-lighten-4" density="compact" class="mb-4" elevation="1" rounded="lg">
        <v-toolbar-title class="text-caption text-grey-darken-2">
            ตัวกรองบทบาท (Role Filter):
        </v-toolbar-title>
        
        <v-spacer></v-spacer>

        <v-btn
            :variant="filterRole === 'all' ? 'flat' : 'text'"
            color="brown-darken-1"
            @click="filterRole = 'all'"
            prepend-icon="mdi-account-group-outline"
        >
            ทั้งหมด ({{ allUsers.length }})
        </v-btn>
        
        <v-btn
            :variant="filterRole === 'admin' ? 'flat' : 'text'"
            color="brown-darken-1"
            @click="filterRole = 'admin'"
            prepend-icon="mdi-account-star-outline"
        >
            Admin ({{ allUsers.filter(u => u.role === 'admin').length }})
        </v-btn>

        <v-btn
            :variant="filterRole === 'evaluator' ? 'flat' : 'text'"
            color="brown-darken-1"
            @click="filterRole = 'evaluator'"
            prepend-icon="mdi-account-eye-outline"
        >
            Evaluator ({{ allUsers.filter(u => u.role === 'evaluator').length }})
        </v-btn>

        <v-btn
            :variant="filterRole === 'evaluatee' ? 'flat' : 'text'"
            color="brown-darken-1"
            @click="filterRole = 'evaluatee'"
            prepend-icon="mdi-account-tie-outline"
        >
            Evaluatee ({{ allUsers.filter(u => u.role === 'evaluatee').length }})
        </v-btn>
    </v-toolbar>

    <v-card class="mx-auto" elevation="1" rounded="lg" color="grey-lighten-5" border>
      <v-data-table
        :headers="headers"
        :items="list"
        :hide-default-footer="list.length < 11"
      >
        <template #top>
          <v-toolbar color="brown-lighten-5" flat class="px-2">
            <v-toolbar-title class="text-h6 font-weight-regular text-brown-darken-1">
              <v-icon icon="mdi-database" size="small" start />
              {{ pageTitle }} 
            </v-toolbar-title>

            <v-spacer></v-spacer>

            <v-btn
              prepend-icon="mdi-plus"
              rounded="lg"
              :text="addButtonText"
              variant="flat" 
              color="brown-darken-1"
              @click="resetForm(); dialog = true"
            ></v-btn>
          </v-toolbar>
          <v-divider></v-divider>
        </template>

        <template #no-data>
          <div class="pa-4 text-center">
            <v-btn 
              prepend-icon="mdi-refresh" 
              text="โหลดข้อมูล"
              variant="tonal"
              color="grey-darken-1"
              @click="loadData"
            ></v-btn>
            <p class="mt-2 text-medium-emphasis text-caption">ไม่พบข้อมูลผู้ใช้ในระบบ</p>
          </div>
        </template>

        <template #item.actions="{ item }">
          <div class="d-flex ga-2 justify-center">
            <v-btn 
                icon="mdi-pencil-outline" 
                size="small" 
                variant="text" 
                color="brown-darken-1" 
                @click="startEdit(item)"
                title="แก้ไข"
            ></v-btn>

            <v-btn 
                icon="mdi-delete-outline" 
                size="small" 
                variant="text" 
                color="red-darken-2" 
                @click="deleteUser(item.id)"
                title="ลบ"
            ></v-btn>
          </div>
        </template>
        
        <template #bottom>
            <v-divider></v-divider>
            <div class="pa-4 text-caption text-right text-grey-darken-1">
                <v-icon size="x-small" icon="mdi-information-outline" class="me-1"></v-icon>
                แสดงผล {{ list.length }} รายการ (จากทั้งหมด {{ allUsers.length }} รายการ)
            </div>
        </template>

      </v-data-table>
    </v-card>

    <v-dialog v-model="dialog" max-width="450">
      <v-card :title="isEdit ? 'แก้ไขข้อมูลผู้ใช้' : `เพิ่มผู้ใช้ใหม่`">
        
        <v-card-text>
          <v-row dense>
            <v-col cols="12">
              <v-text-field 
                v-model="form.id" 
                label="ID" 
                readonly 
                variant="solo-filled" 
                density="compact" 
                flat 
                bg-color="brown-lighten-5" 
              ></v-text-field>
            </v-col>

            <v-col cols="12" md="6">
              <v-text-field v-model="form.email" label="Email" variant="outlined" density="compact" required></v-text-field>
            </v-col>

            <v-col cols="12" md="6">
              <v-text-field v-model="form.password_hash" label="Password_hash" variant="outlined" density="compact" required></v-text-field>
            </v-col>

            <v-col cols="12" md="6">
              <v-text-field v-model="form.name_th" label="ชื่อไทย" variant="outlined" density="compact" required></v-text-field>
            </v-col>

            <v-col cols="12">
              <v-select
                :items="['admin','evaluatee','evaluator']"
                v-model="form.role"
                label="Role"
                variant="outlined"
                density="compact"
                required
              ></v-select>
            </v-col>
          </v-row>
        </v-card-text>

        <v-divider></v-divider>

        <v-card-actions class="pa-4">
          <v-spacer></v-spacer>
          <v-btn text="ยกเลิก" variant="text" color="grey-darken-1" @click="dialog = false"></v-btn>
          <v-btn text="บันทึก" color="brown-darken-1" variant="flat" @click="saveData"></v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

  </div>
</template>