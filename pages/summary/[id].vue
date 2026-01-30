<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import axios from 'axios';

const router = useRouter();
const route = useRoute();
const userId = route.params.id; // ดึง ID จาก URL

// --- State Management ---
const results = ref([]); // เปลี่ยนจาก summaryData เป็น results ตามชื่อที่คุณใช้ใน v-for
const loading = ref(true);
const currentUser = ref(null);

definePageMeta({
    layout: false
});

// --- การดึงข้อมูลจาก API ---
const loadData = async () => {
    loading.value = true;
    try {
        // ดึงข้อมูลจาก Backend (ตรวจสอบพอร์ต 7000 ให้ถูกต้อง)
        const response = await axios.get(`http://localhost:7000/api/evaluation/summary/${userId}`);
        results.value = response.data;
    } catch (err) {
        console.error("Error loading summary:", err);
    } finally {
        loading.value = false;
    }
};

// --- Logic การคำนวณ (แก้ Error totalMax is not defined) ---
const totalScore = computed(() => {
    return results.value.reduce((sum, item) => sum + (Number(item.score) || 0), 0);
});

const totalMax = computed(() => {
    return results.value.reduce((sum, item) => sum + (Number(item.max_score) || 0), 0);
});

// คำนวณเกรด/ระดับการประเมิน
const grade = computed(() => {
    if (totalMax.value === 0) return { label: 'รอผล', color: 'grey' };
    const percentage = (totalScore.value / totalMax.value) * 100;

    if (percentage >= 80) return { label: 'ดีเยี่ยม', color: 'success' };
    if (percentage >= 70) return { label: 'ดี', color: 'indigo' };
    if (percentage >= 60) return { label: 'ผ่านเกณฑ์', color: 'warning' };
    return { label: 'ควรปรับปรุง', color: 'error' };
});

// --- การนำทาง (Navigation) ---
const goBack = () => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    // กลับตามสิทธิ์การใช้งาน
    if (user.role === 'evaluator' || user.role === 'admin') {
        router.push('/review_evaluatee');
    } else {
        router.push('/list_evaluatee');
    }
};

const printReport = () => {
    window.print();
};

onMounted(() => {
    loadData();
});
</script>

<template>
    <v-container class="py-10">
        <v-card v-if="!loading" class="rounded-xl elevation-6 overflow-hidden">
            <v-sheet color="indigo-darken-4" class="pa-8 text-white text-center">
                <v-icon size="64" class="mb-4">mdi-file-chart</v-icon>
                <h1 class="text-h4 font-weight-bold">สรุปผลการประเมินสมรรถนะ</h1>
                <p class="text-subtitle-1 opacity-80">รหัสผู้รับการประเมิน: {{ userId }}</p>

                <v-row class="mt-6 justify-center">
                    <v-col cols="12" md="4">
                        <div class="text-h2 font-weight-black">{{ totalScore }}</div>
                        <div class="text-subtitle-1">คะแนนที่ได้ (เต็ม {{ totalMax }})</div>
                    </v-col>
                    <v-col cols="12" md="4">
                        <v-chip :color="grade.color" size="x-large" class="font-weight-bold px-8">
                            {{ grade.label }}
                        </v-chip>
                        <div class="text-overline mt-2">ระดับผลการประเมิน</div>
                    </v-col>
                </v-row>
            </v-sheet>

            <v-table class="px-4 py-6">
                <thead>
                    <tr class="bg-grey-lighten-4">
                        <th class="text-left font-weight-bold">รหัส</th>
                        <th class="text-left font-weight-bold">หัวข้อการประเมิน</th>
                        <th class="text-center font-weight-bold">คะแนนเต็ม</th>
                        <th class="text-center font-weight-bold text-indigo">คะแนนที่ได้</th>
                        <th class="text-left font-weight-bold">หมายเหตุ</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="item in results" :key="item.code">
                        <td>
                            <v-chip size="small" variant="outlined" class="font-weight-bold">
                                {{ item.code }}
                            </v-chip>
                        </td>
                        <td class="font-weight-medium">{{ item.name_th }}</td>
                        <td class="text-center">{{ item.max_score }}</td>
                        <td class="text-center">
                            <v-avatar size="40" color="indigo-lighten-5" class="text-indigo-darken-4 font-weight-bold">
                                {{ Number(item.score).toFixed(2) }}
                            </v-avatar>
                        </td>
                        <td class="text-caption text-grey">{{ item.notes || '-' }}</td>
                    </tr>
                </tbody>
            </v-table>

            <v-divider></v-divider>

            <v-card-actions class="pa-6 bg-grey-lighten-5">
                <v-btn variant="text" color="grey-darken-1" prepend-icon="mdi-arrow-left" @click="goBack">
                    กลับ
                </v-btn>
                <v-spacer></v-spacer>
                <v-btn color="indigo-darken-4" variant="flat" prepend-icon="mdi-printer" @click="printReport">
                    พิมพ์รายงานผล
                </v-btn>
            </v-card-actions>
        </v-card>

        <v-row v-else class="text-center py-12">
            <v-col>
                <v-progress-circular indeterminate color="indigo" size="64"></v-progress-circular>
                <div class="mt-4 text-grey">กำลังดึงข้อมูลสรุปผลคะแนน...</div>
            </v-col>
        </v-row>
    </v-container>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Kanit:wght@300;400;600&display=swap');

* {
    font-family: 'Kanit', sans-serif;
}

@media print {

    /* 1. ซ่อนส่วนที่ไม่ต้องการให้เห็นในกระดาษ เช่น ปุ่มกดต่างๆ */
    .v-btn,
    .v-card-actions,
    footer {
        display: none !important;
    }

    /* 2. ปรับตัว Card ให้ไม่มีเงาและไม่มีขอบมนเพื่อให้ดูเหมือนเอกสารราชการ */
    .v-card {
        box-shadow: none !important;
        border: none !important;
    }

    /* 3. ตั้งค่าหน้ากระดาษ */
    @page {
        size: A4;
        margin: 15mm;
        /* ระยะขอบกระดาษ */
    }

    /* 4. ปรับพื้นหลังให้แสดงผลสี (ปกติ browser จะตัดสีพื้นหลังออกเพื่อประหยัดหมึก) */
    body {
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
    }

    /* 5. ปรับ Container ให้กว้างเต็มหน้ากระดาษ */
    .v-container {
        width: 100% !important;
        max-width: none !important;
        padding: 0 !important;
        margin: 0 !important;
    }
}
</style>