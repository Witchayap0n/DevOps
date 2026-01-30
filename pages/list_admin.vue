<script setup>
import { ref, onMounted } from "vue";
import axios from "axios";

/* =====================
   CONFIG
===================== */
const pageRole = "admin";

/* =====================
   STATE
===================== */
const list = ref([]);
const dialog = ref(false);
const dialogKey = ref(0);
const isEdit = ref(false);

const snackbar = ref(false);
const snackbarText = ref("");
const snackbarColor = ref("success");

const form = ref({
  id: null,
  email: "",
  password_hash: "",
  name_th: "",
  role: pageRole,
  status: "active",
});

/* =====================
   TABLE HEADER
===================== */
const headers = [
  { title: "ID", key: "id" },
  { title: "Email", key: "email" },
  { title: "ชื่อ", key: "name_th" },
  { title: "Role", key: "role" },
  { title: "จัดการ", key: "actions", sortable: false },
];

/* =====================
   UTIL
===================== */
const showSnackbar = (text, color = "success") => {
  snackbarText.value = text;
  snackbarColor.value = color;
  snackbar.value = true;
};

const resetForm = () => {
  form.value = {
    id: null,
    email: "",
    password_hash: "",
    name_th: "",
    role: pageRole,
    status: "active",
  };
  isEdit.value = false;
};

/* =====================
   API
===================== */
const loadData = async () => {
  const res = await axios.get(
    `http://localhost:7000/api/users/listusers?role=${pageRole}`
  );
  list.value = res.data.list;
};

const saveData = async () => {
  try {
    if (isEdit.value) {
      await axios.put(
        `http://localhost:7000/api/users/${form.value.id}`,
        form.value
      );
      showSnackbar("แก้ไขข้อมูลสำเร็จ");
    } else {
      await axios.post(
        "http://localhost:7000/api/users",
        form.value
      );
      showSnackbar("บันทึกข้อมูลสำเร็จ");
    }

    dialog.value = false;   // ปิด dialog
    dialogKey.value++;      // 🔥 บังคับ re-render
    resetForm();
    await loadData();

  } catch (error) {
    console.error(error);
    showSnackbar("เกิดข้อผิดพลาด", "error");
  }
};



const deleteUser = async (id) => {
  if (!confirm("ต้องการลบข้อมูลนี้หรือไม่?")) return;

  await axios.delete(`http://localhost:7000/api/users/${id}`);
  list.value = list.value.filter((u) => u.id !== id);

  showSnackbar("ลบข้อมูลสำเร็จ");
};

const startEdit = (item) => {
  isEdit.value = true;
  form.value = { ...item };
  dialog.value = true;
};

const logout = () => {
  localStorage.clear();
  window.location.href = "/login";
};

onMounted(loadData);
</script>

<template>
  <div class="admin-page">
    <v-card class="mx-auto" max-width="1100" elevation="1" rounded="lg">
      <v-data-table
        :headers="headers"
        :items="list"
        class="elevation-0"
      >
        <!-- TOOLBAR -->
        <template #top>
          <v-toolbar flat color="blue-lighten-5">
            <v-toolbar-title class="text-blue-darken-3">
              <v-icon start>mdi-shield-account</v-icon>
              จัดการผู้ดูแลระบบ
            </v-toolbar-title>

            <v-spacer />

            <v-btn
              color="blue-darken-2"
              variant="flat"
              prepend-icon="mdi-plus"
              @click="resetForm(); dialog = true"
            >
              เพิ่มผู้ใช้
            </v-btn>

            <v-btn
              class="ms-2"
              color="red-lighten-2"
              variant="tonal"
              prepend-icon="mdi-logout"
              @click="logout"
            >
              ออกจากระบบ
            </v-btn>
          </v-toolbar>
        </template>

        <!-- ACTION -->
        <template #item.actions="{ item }">
          <v-btn
            icon
            size="small"
            color="blue-darken-2"
            @click="startEdit(item)"
          >
            <v-icon>mdi-pencil</v-icon>
          </v-btn>

          <v-btn
            icon
            size="small"
            color="red-lighten-1"
            @click="deleteUser(item.id)"
          >
            <v-icon>mdi-delete</v-icon>
          </v-btn>
        </template>
      </v-data-table>
    </v-card>

    <!-- DIALOG -->
    <v-dialog v-model="dialog" :key="dialogKey" max-width="450">
      <v-card rounded="lg">
        <v-card-title class="text-blue-darken-3">
          {{ isEdit ? "แก้ไขผู้ใช้" : "เพิ่มผู้ใช้ใหม่" }}
        </v-card-title>

        <v-card-text>
          <v-text-field
            v-model="form.email"
            label="Email"
            variant="outlined"
            density="compact"
          />
          <v-text-field
            v-model="form.password_hash"
            label="Password"
            variant="outlined"
            density="compact"
          />
          <v-text-field
            v-model="form.name_th"
            label="ชื่อ"
            variant="outlined"
            density="compact"
          />
          <v-select
            v-model="form.role"
            :items="['admin','evaluator','evaluatee']"
            label="Role"
            variant="outlined"
            density="compact"
          />
        </v-card-text>

        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="dialog = false">
            ยกเลิก
          </v-btn>
          <v-btn color="blue-darken-2" @click="saveData">
            บันทึก
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- SNACKBAR -->
    <v-snackbar
      v-model="snackbar"
      :color="snackbarColor"
      timeout="2000"
    >
      {{ snackbarText }}
    </v-snackbar>
  </div>
</template>

<style scoped>
.admin-page {
  min-height: 100vh;
  padding: 2rem;
  background: linear-gradient(
    135deg,
    #e3f2fd,
    #f8fbff
  );
}

.v-card {
  transition: 0.3s ease;
}

.v-card:hover {
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
}
</style>
