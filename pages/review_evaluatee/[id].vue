<script setup>
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import axios from "axios";
import Swal from "sweetalert2";

const route = useRoute();
const router = useRouter();
const evaluateeId = route.params.id;

// --- State Management ---
const indicators = ref([]);
const attachments = ref([]);
const targetUser = ref({
    name_th: '',
    dept_name: '',
    email: ''
});
const loading = ref(false);
const scores = ref({});
const currentUser = ref({ id: null });

// ฟังก์ชันกลับหน้าหลัก
const goBack = () => {
    router.push('/list_evaluator');
};

// --- Load Data ---
// ปรับส่วนโหลดข้อมูลใน pages/review_evaluatee/[id].vue
const loadData = async () => {
    loading.value = true;
    try {
        const id = route.params.id;
        const [resInd, resAttach, resUser, resScores] = await Promise.all([
            axios.get("http://localhost:7000/api/evaluation/indicators"),
            axios.get(`http://localhost:7000/api/attachments/user/${id}`),
            axios.get(`http://localhost:7000/api/users/${id}`),
            axios.get(`http://localhost:7000/api/evaluation/get-scores/${id}`)
        ]);

        indicators.value = resInd.data;
        attachments.value = resAttach.data || [];

        // --- แก้ไขจุดนี้ ---
        // จากเดิม targetUser.value = resUser.data;
        // เปลี่ยนเป็นเข้าถึง .data.data[0] ตามที่เห็นใน Console
        if (resUser.data && resUser.data.data && resUser.data.data.length > 0) {
            targetUser.value = resUser.data.data[0];
        } else {
            targetUser.value = { name_th: 'ไม่พบข้อมูลผู้ประเมิน' };
        }

        scores.value = resScores.data || {};

    } catch (err) {
        console.error("Load Error:", err);
        targetUser.value = { name_th: 'เกิดข้อผิดพลาดในการโหลด' };
    } finally {
        loading.value = false;
    }
};

const getFilesForIndicator = (indicatorId) => {
    return attachments.value.filter(a => a.indicator_id === indicatorId);
};

const viewFile = (filePath) => {
    window.open(`http://localhost:7000/${filePath}`, '_blank');
};

const saveScore = async (indicatorId) => {
    const payload = {
        evaluatee_id: evaluateeId,
        indicator_id: indicatorId,
        evaluator_id: currentUser.value?.id, // ตรวจสอบว่ามีค่า (ไม่เป็น null)
        score: scores.value[indicatorId],
        // เพิ่ม topic_id เข้าไปด้วยถ้าดึงมาจาก indicators ได้
    };

    try {
        await axios.post("http://localhost:7000/api/evaluation/save-score", payload);
        const Toast = Swal.mixin({
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 1500,
        });
        Toast.fire({ icon: 'success', title: 'บันทึกคะแนนแล้ว' });
    } catch (err) {
        console.error("Save failed", err);
    }
};

const submitEvaluation = async () => {
    const { value: accept } = await Swal.fire({
        title: 'ยืนยันการส่งผลประเมิน?',
        text: `คะแนนรวมทั้งหมดคือ ${totalScore.value} คะแนน เมื่อยืนยันแล้วจะไม่สามารถแก้ไขได้`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#1a237e',
        confirmButtonText: 'ยืนยันส่งผล',
        cancelButtonText: 'ยกเลิก'
    });

    if (accept) {
        try {
            loading.value = true;
            // ส่งข้อมูล ID ให้ครบถ้วนตามที่ Backend ต้องการ
            await axios.post("http://localhost:7000/api/evaluation/complete", {
                evaluatee_id: evaluateeId,
                evaluator_id: currentUser.value.id, // ต้องมั่นใจว่า id นี้มีค่า
                total_score: totalScore.value
            });

            await Swal.fire({
                icon: 'success',
                title: 'สำเร็จ!',
                text: 'บันทึกผลการประเมินเรียบร้อย',
                timer: 2000
            });

            if (accept) {
                try {
                    await axios.post("http://localhost:7000/api/evaluation/complete", {
                        evaluatee_id: evaluateeId,
                        evaluator_id: currentUser.value.id
                    });

                    // เมื่อสำเร็จ ให้เด้งไปหน้าสรุปผลทันที
                    router.push(`/summary/${evaluateeId}`);

                } catch (err) {
                    Swal.fire('Error', 'ไม่สามารถบันทึกได้', 'error');
                }
            }
        } catch (err) {
            console.error(err);
            Swal.fire('Error', 'ไม่สามารถบันทึกสถานะได้: ' + (err.response?.data?.message || err.message), 'error');
        } finally {
            loading.value = false;
        }
    }
};

const progressPercentage = computed(() => {
    if (!indicators.value || indicators.value.length === 0) return 0;
    // นับจำนวน key ใน scores ที่มีค่าคะแนนอยู่จริง
    const completedTasks = Object.keys(scores.value).length;
    return (completedTasks / indicators.value.length) * 100;
});

const totalScore = computed(() => {
    return Object.values(scores.value).reduce((sum, current) => {
        const val = parseFloat(current) || 0;
        return sum + val;
    }, 0);
});

const maxPossibleScore = computed(() => {
    return indicators.value.reduce((sum, ind) => sum + (ind.max_score || 0), 0);
});

onMounted(() => {
    const userStr = localStorage.getItem("user");
    if (userStr) currentUser.value = JSON.parse(userStr);
    loadData();
});
</script>

<template>
    <div class="review-page">
        <v-container>
            <v-row class="mb-6 align-center">
                <v-col cols="12" md="8">
                    <v-btn prepend-icon="mdi-arrow-left" variant="text" color="indigo-darken-4"
                        class="mb-2 font-weight-bold" @click="goBack">
                        กลับหน้าจัดการ
                    </v-btn>
                    <div class="d-flex align-center">
                        <v-avatar color="indigo-darken-4" size="64" class="me-4 elevation-4">
                            <v-icon icon="mdi-account-search" color="white" size="32"></v-icon>
                        </v-avatar>
                        <div>
                            <h1 class="text-h4 font-weight-bold text-indigo-darken-4 mb-0">ตรวจผลงานผู้รับการประเมิน
                            </h1>
                            <p class="text-subtitle-1 text-blue-grey-darken-1">
                                คุณกำลังประเมิน: <span class="font-weight-bold text-indigo-accent-4">
                                    {{ targetUser && targetUser.name_th ? targetUser.name_th :
                                        'ไม่พบข้อมูลผู้รับการประเมิน' }}
                                </span>
                            </p>
                        </div>
                    </div>
                </v-col>
                <v-col cols="12" md="4" class="text-md-right">
                    <v-card variant="outlined" class="pa-4 rounded-xl border-indigo-lighten-4 bg-white shadow-soft">
                        <div class="text-caption font-weight-bold text-indigo-darken-1 mb-1">ความคืบหน้าการตรวจ</div>
                        <v-progress-linear :model-value="progressPercentage" color="indigo-darken-4" height="10" rounded
                            striped></v-progress-linear>
                        <div class="text-right text-caption mt-1 font-weight-bold">
                            {{ Object.keys(scores).length }} / {{ indicators.length }} หัวข้อ
                        </div>
                    </v-card>
                </v-col>
            </v-row>

            <v-row v-if="!loading">
                <v-col v-for="ind in indicators" :key="ind.id" cols="12">
                    <v-card elevation="2" rounded="xl" class="indicator-card border-left-indigo">
                        <v-row no-gutters align="stretch">
                            <v-col cols="12" md="5" class="pa-6 border-right-light">
                                <div class="text-overline font-weight-black text-indigo-lighten-1">{{ ind.code }}</div>
                                <h3 class="text-h6 font-weight-bold text-indigo-darken-4 mb-2">{{ ind.name_th }}</h3>
                                <v-chip size="x-small" color="indigo-darken-4" variant="flat" class="font-weight-bold">
                                    คะแนนเต็ม {{ ind.max_score }}
                                </v-chip>
                            </v-col>

                            <v-col cols="12" md="4" class="pa-6 bg-grey-lighten-4">
                                <div
                                    class="text-caption font-weight-bold text-blue-grey-darken-2 mb-2 d-flex align-center">
                                    <v-icon start size="18" color="indigo">mdi-attachment</v-icon> หลักฐานที่ส่งมา
                                </div>
                                <div v-if="getFilesForIndicator(ind.id).length === 0"
                                    class="text-caption text-grey-darken-1 italic">
                                    ไม่มีไฟล์แนบ
                                </div>
                                <div class="d-flex flex-wrap gap-2">
                                    <v-btn v-for="file in getFilesForIndicator(ind.id)" :key="file.id" size="small"
                                        variant="flat" color="white" class="file-btn text-none rounded-lg border"
                                        @click="viewFile(file.storage_path)">
                                        <v-icon start size="16" color="red">mdi-file-pdf-box</v-icon>
                                        <span class="text-truncate" style="max-width: 150px;">{{ file.file_name
                                            }}</span>
                                    </v-btn>
                                </div>
                            </v-col>

                            <v-col cols="12" md="3" class="pa-6 d-flex align-center justify-center">
                                <v-text-field v-model.number="scores[ind.id]" type="number" label="ระบุคะแนน"
                                    variant="outlined" rounded="lg" color="indigo-darken-4"
                                    class="score-input font-weight-bold" density="comfortable" hide-details
                                    :max="ind.max_score" @change="saveScore(ind.id)">
                                    <template v-slot:append-inner>
                                        <v-icon color="amber-darken-2">mdi-star</v-icon>
                                    </template>
                                </v-text-field>
                            </v-col>
                        </v-row>
                    </v-card>
                </v-col>
            </v-row>

            <v-row v-if="!loading && indicators.length > 0" class="mt-8">
                <v-col cols="12">
                    <v-card rounded="xl" class="pa-8 elevation-4 bg-white border-top-indigo">
                        <v-row align="center">
                            <v-col cols="12" md="6">
                                <div class="text-h6 font-weight-bold text-indigo-darken-4 mb-1">สรุปผลการประเมิน</div>
                                <div class="text-subtitle-1 text-grey-darken-1">
                                    กรุณาตรวจสอบคะแนนให้ครบถ้วนก่อนกดยืนยัน
                                </div>
                            </v-col>
                            <v-col cols="12" md="6" class="text-md-right">
                                <div class="d-flex align-center justify-md-end mb-4">
                                    <div class="me-6">
                                        <div class="text-caption font-weight-bold text-grey">คะแนนรวมสุทธิ</div>
                                        <div class="text-h3 font-weight-black text-indigo-darken-4">
                                            {{ totalScore }} <span class="text-h6 text-grey">/ {{ maxPossibleScore
                                                }}</span>
                                        </div>
                                    </div>
                                    <v-progress-circular :model-value="(totalScore / maxPossibleScore) * 100" :size="70"
                                        :width="7" color="indigo-darken-4">
                                        <span class="text-caption font-weight-bold">{{ Math.round((totalScore /
                                            maxPossibleScore) *
                                            100) }}%</span>
                                    </v-progress-circular>
                                </div>
                                <v-btn block size="x-large" color="indigo-darken-4"
                                    class="rounded-lg font-weight-bold shadow-soft" prepend-icon="mdi-check-decagram"
                                    @click="submitEvaluation"
                                    :disabled="Object.keys(scores).length < indicators.length">
                                    ยืนยันและส่งผลการประเมิน
                                </v-btn>
                                <div v-if="Object.keys(scores).length < indicators.length"
                                    class="text-caption text-red mt-2">
                                    * ต้องให้คะแนนให้ครบทุกหัวข้อก่อนยืนยัน
                                </div>
                            </v-col>
                        </v-row>
                    </v-card>
                </v-col>
            </v-row>

            <v-row v-else-if="loading" class="text-center pa-12">
                <v-col>
                    <v-progress-circular indeterminate color="indigo-darken-4" size="64"></v-progress-circular>
                    <p class="mt-4 text-indigo-darken-4 font-weight-bold">กำลังโหลดข้อมูล...</p>
                </v-col>
            </v-row>
        </v-container>
    </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Kanit:wght@300;400;500;600&display=swap');

.review-page {
    font-family: 'Kanit', sans-serif;
    min-height: 100vh;
    background: linear-gradient(180deg, #eef2f3 0%, #d5e1e6 100%);
    padding: 20px 0 80px 0;
}

.indicator-card {
    border: 1px solid rgba(255, 255, 255, 0.3);
    transition: all 0.2s ease-in-out;
}

.indicator-card:hover {
    transform: translateY(-3px);
    box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1) !important;
}

.border-left-indigo {
    border-left: 8px solid #1a237e !important;
}

.border-top-indigo {
    border-top: 10px solid #1a237e !important;
}

.border-right-light {
    border-right: 1px solid #e0e0e0;
}

.shadow-soft {
    box-shadow: 0 4px 15px rgba(26, 35, 126, 0.2) !important;
}

.file-btn {
    border: 1px solid #dee2e6 !important;
    max-width: 100%;
}

.score-input :deep(input) {
    font-size: 1.25rem;
    text-align: center;
    color: #1a237e !important;
}

.gap-2 {
    gap: 8px;
}

.italic {
    font-style: italic;
}
</style>