<template>
  <div>
    <v-sheet class="p-4" rounded elevation="2" color="green-lighten-5">
      <v-data-table :headers="headers" :items="categories" :hide-default-footer="categories.length < 11"
        class="elevation-0">
        <!-- 🔹 Toolbar ด้านบน -->
        <template v-slot:top>
          <v-toolbar flat class="px-4" color="green-lighten-4" rounded>
            <v-toolbar-title class="text-h6 d-flex align-center">
              <v-icon color="green-darken-2" class="me-2">mdi-book-open-page-variant</v-icon>
              ประเภทวิชา
            </v-toolbar-title>

            <v-spacer></v-spacer>

            <!-- ปุ่มเพิ่มข้อมูล -->
            <v-btn prepend-icon="mdi-plus-circle" color="green-darken-2" class="text-white" rounded="lg" elevation="2"
              @click="add">
              เพิ่มประเภทวิชา
            </v-btn>

            <!-- ปุ่ม Logout -->
            <v-btn prepend-icon="mdi-logout" color="red-lighten-1" rounded="lg" variant="tonal" class="ms-3"
              @click="logout">
              ออกจากระบบ
            </v-btn>
          </v-toolbar>
        </template>

        <!-- 🔹 Chip Column -->
        <template v-slot:item.title="{ value }">
          <v-chip color="green-lighten-3" text-color="green-darken-3" class="font-weight-medium" rounded small
            prepend-icon="mdi-book">
            {{ value }}
          </v-chip>
        </template>

        <!-- 🔹 Action Buttons -->
        <template v-slot:item.actions="{ item }">
          <div class="d-flex gap-1 justify-end">
            <!-- ปุ่มแก้ไข -->
            <v-btn icon small color="green-darken-2" @click="edit(item.id)">
              <v-icon small>mdi-pencil</v-icon>
            </v-btn>

            <!-- ปุ่มลบ -->
            <v-btn icon small color="red-lighten-1" @click="remove(item.id)">
              <v-icon small>mdi-delete</v-icon>
            </v-btn>
          </div>
        </template>

        <!-- 🔹 เมื่อไม่มีข้อมูล -->
        <template v-slot:no-data>
          <v-btn prepend-icon="mdi-backup-restore" rounded="lg" color="green-lighten-3" text-color="green-darken-3"
            @click="reset">
            Reset data
          </v-btn>
        </template>
      </v-data-table>
    </v-sheet>

    <!-- 🔹 Dialog Add/Edit -->
    <v-dialog v-model="dialog" max-width="500">
      <v-card rounded elevation="3">
        <v-card-title class="text-h6 green-darken-2">
          {{ isEditing ? 'แก้ไข' : 'เพิ่ม' }} ประเภทวิชา
        </v-card-title>

        <v-card-text>
          <v-row>
            <v-col cols="12">
              <v-text-field v-model="formModel.id" label="ID" readonly outlined rounded></v-text-field>
            </v-col>

            <v-col cols="12" md="6">
              <v-text-field v-model="formModel.code" label="CODE" outlined rounded></v-text-field>
            </v-col>

            <v-col cols="12" md="6">
              <v-text-field v-model="formModel.name_th" label="ชื่อไทย" outlined rounded></v-text-field>
            </v-col>

            <v-col cols="12" md="6">
              <v-text-field v-model="formModel.created_at" label="สร้างเมื่อ" readonly outlined rounded></v-text-field>
            </v-col>
          </v-row>
        </v-card-text>

        <v-divider></v-divider>

        <v-card-actions class="bg-green-lighten-5">
          <v-btn text variant="plain" color="green-darken-2" @click="dialog = false">ยกเลิก</v-btn>
          <v-spacer></v-spacer>
          <v-btn color="green-darken-2" text @click="save">บันทึก</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>


<script setup>
import { onMounted, ref, shallowRef, toRef } from "vue";
import axios from "axios";

const currentYear = new Date().getFullYear();

// 🔹 ฟังก์ชันสร้างค่าว่างของฟอร์ม
function createNewRecord() {
  return {
    id: "",
    code: "",
    name_th: "",
    created_at: currentYear,
  };
}

// ตัวแปรหลัก
const formModel = ref(createNewRecord());
const dialog = shallowRef(false);
const isEditing = toRef(() => !!formModel.value.id);
const categories = ref([]);

// Header ของตาราง
const headers = [
  { title: "ID", key: "id", align: "start" },
  { title: "CODE", key: "code" },
  { title: "ชื่อไทย", key: "name_th" },
  { title: "วันที่สร้าง", key: "created_at", align: "end" },
  { title: "Actions", key: "actions", align: "end", sortable: false },
];

// โหลดข้อมูลตอนเข้า
onMounted(async () => {
  const { data } = await axios.get("http://localhost:7000/api/users/list_all");
  categories.value = data.list;
});

// 🔹 เพิ่มข้อมูลใหม่
function add() {
  formModel.value = createNewRecord();
  dialog.value = true;
}

// 🔹 แก้ไขข้อมูล
function edit(id) {
  const found = categories.value.find((categories) => categories.id === id);
  formModel.value = { ...found };
  dialog.value = true;
}

// 🔹 ลบข้อมูล
async function remove(id) {
  const ok = confirm("แน่ใจว่าจะลบข้อมูลนี้?");
  if (!ok) return;

  await axios.delete(`http://localhost:7000/api/category/${id}`);
  categories.value = categories.value.filter((c) => c.id !== id);
}

// 🔹 บันทึกข้อมูล
async function save() {
  if (isEditing.value) {
    await axios.put(`http://localhost:7000/api/category/${formModel.value.id}`, formModel.value);
  } else {
    await axios.post("http://localhost:7000/api/category/createCategory", formModel.value);
  }

  dialog.value = false;
}

// 🔹 reset ทั้งหมด
function reset() {
  dialog.value = false;
  formModel.value = createNewRecord();
  categories.value = [];
}

// 🔹 ฟังก์ชัน Logout
function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");

  alert("ออกจากระบบสำเร็จแล้วค่ะ!");
  window.location.href = "/login";
}
</script>