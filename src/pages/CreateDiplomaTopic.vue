<script setup>
import { ref, onMounted, computed } from "vue";
import { useRouter, useRoute } from "vue-router";
import { auth, db } from "../firebase";
import {
  collection,
  addDoc,
  updateDoc,
  serverTimestamp,
  doc,
  getDoc,
} from "firebase/firestore";

const router = useRouter();
const route = useRoute();

const editId = route.params.id || null;
const isEdit = computed(() => !!editId);

/* =======================
   FORM FIELDS
======================= */
const title = ref("");
const description = ref("");
const qualifications = ref("");
const technologies = ref("");
const difficulty = ref("medium");
const deadline = ref("");

const committeeMember1 = ref("");
const committeeMember2 = ref("");

/* =======================
   UI STATE
======================= */
const mentorName = ref("");
const error = ref("");
const loading = ref(false);
const loadingTopic = ref(isEdit.value);

/* =======================
   LOAD MENTOR NAME / EXISTING TOPIC
======================= */
onMounted(async () => {
  if (!auth.currentUser) return;

  const snap = await getDoc(doc(db, "users", auth.currentUser.uid));
  if (snap.exists()) {
    const u = snap.data();
    mentorName.value = `${u.firstName} ${u.lastName}`;
  }

  if (isEdit.value) {
    const topicSnap = await getDoc(doc(db, "seminars", editId));
    if (topicSnap.exists()) {
      const t = topicSnap.data();
      title.value = t.title || "";
      description.value = t.description || "";
      qualifications.value = t.requiredQualifications || "";
      technologies.value = (t.technologies || []).join(", ");
      difficulty.value = t.difficulty || "medium";
      deadline.value = t.deadline || "";
      committeeMember1.value = t.committee?.member1 || "";
      committeeMember2.value = t.committee?.member2 || "";
    }
    loadingTopic.value = false;
  }
});

/* =======================
   SAVE (CREATE OR UPDATE)
======================= */
const save = async () => {
  error.value = "";

  if (!title.value || !description.value || !qualifications.value) {
    error.value = "Пополни ги задолжителните полиња.";
    return;
  }

  const payload = {
    title: title.value,
    description: description.value,
    requiredQualifications: qualifications.value,
    technologies: technologies.value
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean),
    difficulty: difficulty.value,
    deadline: deadline.value || null,
    committee: {
      member1: committeeMember1.value || null,
      member2: committeeMember2.value || null,
      editableByStudent: true,
    },
  };

  try {
    loading.value = true;

    if (isEdit.value) {
      await updateDoc(doc(db, "seminars", editId), payload);
    } else {
      await addDoc(collection(db, "seminars"), {
        ...payload,
        mentorId: auth.currentUser.uid,
        mentorName: mentorName.value,
        mentorEmail: auth.currentUser.email,
        status: "open",
        applicantCount: 0,
        createdAt: serverTimestamp(),
      });
    }

    router.push("/professor");
  } catch (e) {
    console.error(e);
    error.value = isEdit.value
      ? "Неуспешно зачувување на измените."
      : "Неуспешно креирање на темата.";
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <div class="page">
    <div class="card" v-if="!loadingTopic">
      <h2 class="title">
        {{ isEdit ? "Уреди тема за дипломски труд" : "Нова тема за дипломски труд" }}
      </h2>

      <h4 class="section-title">Основни информации</h4>

      <input v-model="title" placeholder="Наслов на темата *" />

      <textarea
        v-model="description"
        placeholder="Краток опис на темата *"
        rows="4"
      ></textarea>

      <div class="row">
        <select v-model="difficulty">
          <option value="easy">🟢 Лесна</option>
          <option value="medium">🟡 Средна</option>
          <option value="hard">🔴 Тешка</option>
        </select>

        <input v-model="deadline" type="date" />
      </div>

      <input
        v-model="technologies"
        placeholder="Технологии (одделени со запирка) — пр. Vue, Firebase, Docker"
      />

      <h4 class="section-title">Потребни квалификации</h4>

      <textarea
        v-model="qualifications"
        placeholder="Технологии, курсеви, претходно знаење, искуство..."
        rows="4"
      ></textarea>

      <h4 class="section-title">Предложена комисија (опционално)</h4>

      <input v-model="committeeMember1" placeholder="Член на комисија 1" />
      <input v-model="committeeMember2" placeholder="Член на комисија 2" />

      <p class="mentor-info">
        Ментор: <strong>{{ mentorName }}</strong>
      </p>

      <button class="primary-btn" :disabled="loading" @click="save">
        {{ loading ? "Се зачувува..." : isEdit ? "Зачувај измени" : "Креирај тема" }}
      </button>

      <p v-if="error" class="error-text">{{ error }}</p>

      <p class="back-link">
        <router-link to="/professor">← Назад кон моите теми</router-link>
      </p>
    </div>

    <p v-else class="loading-text">Се вчитува...</p>
  </div>
</template>

<style scoped>
.page {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  padding: 48px 24px;
}

.card {
  background: var(--surface);
  width: 100%;
  max-width: 620px;
  padding: 36px;
  border-radius: var(--radius);
  border: 1px solid var(--border);
  box-shadow: var(--shadow);
  height: fit-content;
}

.loading-text {
  color: var(--ink-soft);
  padding-top: 60px;
}

.title {
  font-size: 20px;
  margin-bottom: 24px;
}

.section-title {
  margin: 22px 0 10px;
  font-weight: 600;
  font-size: 13px;
  color: var(--ink-soft);
}

.row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

input,
textarea,
select {
  width: 100%;
  padding: 11px 13px;
  margin-bottom: 12px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--bg);
  color: var(--ink);
  font-size: 14px;
}

input:focus,
textarea:focus,
select:focus {
  outline: none;
  border-color: var(--accent);
}

textarea {
  resize: vertical;
}

.primary-btn {
  width: 100%;
  padding: 12px;
  border-radius: var(--radius-sm);
  background: var(--accent);
  color: white;
  font-weight: 600;
  font-size: 14px;
  border: none;
  margin-top: 8px;
}

.primary-btn:hover {
  background: var(--accent-dark);
}

.primary-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.error-text {
  color: var(--danger);
  margin-top: 12px;
  text-align: center;
  font-size: 13px;
}

.mentor-info {
  margin-top: 4px;
  font-size: 13px;
  color: var(--ink-soft);
}

.back-link {
  margin-top: 20px;
  text-align: center;
  font-size: 13px;
}

.back-link a {
  color: var(--accent);
}
</style>
