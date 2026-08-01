<script setup>
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { auth, db } from "../firebase";
import {
  doc,
  getDoc,
  addDoc,
  collection,
  serverTimestamp,
  query,
  where,
  getDocs,
  updateDoc,
  increment,
} from "firebase/firestore";

const route = useRoute();
const router = useRouter();

const seminar = ref(null);
const alreadyApplied = ref(false);
const blocked = ref(false);
const deadlinePassed = ref(false);
const loading = ref(true);

// 🧑‍🎓 Basic info
const fullName = ref("");
const indexNumber = ref("");

// 🧠 Application
const motivation = ref("");
const qualifications = ref("");
const githubUrl = ref("");
const linksInput = ref("");

// ⚖️ Committee proposal
const committeeMember1 = ref("");
const committeeMember2 = ref("");

// 📅 Defense
const defenseSession = ref("");
const defenseDate = ref("");

// UI
const error = ref("");
const success = ref("");
const submitting = ref(false);

onMounted(async () => {
  const seminarSnap = await getDoc(doc(db, "seminars", route.params.id));
  if (seminarSnap.exists()) {
    seminar.value = seminarSnap.data();
  }

  if (seminar.value?.deadline) {
    const diff = new Date(seminar.value.deadline) - new Date();
    if (diff < 0) deadlinePassed.value = true;
  }

  const q1 = query(
    collection(db, "applications"),
    where("seminarId", "==", route.params.id),
    where("studentId", "==", auth.currentUser.uid)
  );
  const appliedSnap = await getDocs(q1);
  if (!appliedSnap.empty) alreadyApplied.value = true;

  const q2 = query(
    collection(db, "seminars"),
    where("assignedStudentId", "==", auth.currentUser.uid)
  );
  const assignedSnap = await getDocs(q2);
  if (!assignedSnap.empty) blocked.value = true;

  loading.value = false;
});

const submitApplication = async () => {
  error.value = "";
  success.value = "";

  if (blocked.value) {
    error.value = "Веќе имате доделена тема за дипломски труд.";
    return;
  }
  if (alreadyApplied.value) {
    error.value = "Веќе аплициравте за оваа тема.";
    return;
  }
  if (!fullName.value || !indexNumber.value || !motivation.value) {
    error.value = "Име, индекс и мотивација се задолжителни.";
    return;
  }

  const additionalLinks = linksInput.value
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  submitting.value = true;
  try {
    await addDoc(collection(db, "applications"), {
      seminarId: route.params.id,
      studentId: auth.currentUser.uid,

      fullName: fullName.value,
      indexNumber: indexNumber.value,
      motivation: motivation.value,
      qualifications: qualifications.value,
      githubUrl: githubUrl.value || null,
      additionalLinks,

      committeeProposal: {
        member1: committeeMember1.value || null,
        member2: committeeMember2.value || null,
      },

      defense: {
        session: defenseSession.value || null,
        proposedDate: defenseDate.value || null,
      },

      status: "submitted",
      createdAt: serverTimestamp(),
    });

    await updateDoc(doc(db, "seminars", route.params.id), {
      applicantCount: increment(1),
    });

    success.value = "Пријавата е успешно поднесена!";
    setTimeout(() => router.push("/seminars"), 1500);
  } catch (e) {
    console.error(e);
    error.value = "Неуспешно поднесување на пријавата.";
  } finally {
    submitting.value = false;
  }
};
</script>

<template>
  <div class="page">
    <router-link :to="`/seminars/${route.params.id}`" class="back-link">
      ← Назад кон темата
    </router-link>

    <p v-if="loading" class="loading-text">Се вчитува...</p>

    <template v-else>
      <h1>Аплицирај за тема</h1>
      <p v-if="seminar" class="seminar-title">{{ seminar.title }}</p>

      <!-- 🚫 BLOCKED -->
      <p v-if="blocked" class="error-box">
        Веќе имаш доделена тема за дипломски труд и не можеш да аплицираш за друга.
      </p>

      <!-- ⚠️ ALREADY APPLIED -->
      <p v-else-if="alreadyApplied" class="warning-box">
        Веќе аплицираше за оваа тема.
      </p>
      <p v-else-if="deadlinePassed" class="warning-box">
        Рокот за пријавување истече.
      </p>

      <!-- ✅ FORM -->
      <div v-else class="card">
        <h4 class="section-title">Лични податоци</h4>
        <div class="grid-2">
          <input v-model="fullName" placeholder="Име и презиме *" />
          <input v-model="indexNumber" placeholder="Индекс број *" />
        </div>

        <h4 class="section-title">Мотивација</h4>
        <textarea
          v-model="motivation"
          placeholder="Зошто те интересира оваа тема? *"
          rows="4"
        ></textarea>

        <h4 class="section-title">Квалификации и портфолио</h4>
        <textarea
          v-model="qualifications"
          placeholder="Релевантни курсеви, проекти, искуство..."
          rows="3"
        ></textarea>

        <div class="grid-2">
          <input v-model="githubUrl" placeholder="GitHub профил (опционално)" />
          <input v-model="linksInput" placeholder="Дополнителен линк (CV, портфолио...)" />
        </div>

        <h4 class="section-title">Предлог комисија (опционално)</h4>
        <div class="grid-2">
          <input v-model="committeeMember1" placeholder="Член на комисија 1" />
          <input v-model="committeeMember2" placeholder="Член на комисија 2" />
        </div>

        <h4 class="section-title">Предлог за одбрана (опционално)</h4>
        <div class="grid-2">
          <select v-model="defenseSession">
            <option value="">Избери сесија</option>
            <option value="Јануарска">Јануарска</option>
            <option value="Јунска">Јунска</option>
            <option value="Септемвриска">Септемвриска</option>
          </select>
          <input type="date" v-model="defenseDate" />
        </div>

        <button class="btn btn-primary" :disabled="submitting" @click="submitApplication">
          {{ submitting ? "Се испраќа..." : "Поднеси пријава" }}
        </button>

        <p v-if="error" class="error-text">{{ error }}</p>
        <p v-if="success" class="success-text">{{ success }}</p>
      </div>
    </template>
  </div>
</template>

<style scoped>
.page {
  padding: 40px;
  max-width: 680px;
  margin: 0 auto;
}

.loading-text {
  color: var(--ink-soft);
}

.back-link {
  display: inline-block;
  font-size: 13px;
  color: var(--ink-soft);
  text-decoration: none;
  margin-bottom: 20px;
}

.back-link:hover {
  color: var(--ink);
}

h1 {
  font-size: 24px;
  margin-bottom: 4px;
}

.seminar-title {
  color: var(--ink-soft);
  font-size: 14px;
  margin: 0 0 24px;
}

.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 28px;
}

.section-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--ink-soft);
  margin: 20px 0 8px;
}

.section-title:first-child {
  margin-top: 0;
}

.grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

input,
textarea,
select {
  width: 100%;
  padding: 11px 13px;
  margin-bottom: 4px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--bg);
  color: var(--ink);
  font-size: 14px;
}

textarea {
  resize: vertical;
}

input:focus,
textarea:focus,
select:focus {
  outline: none;
  border-color: var(--accent);
}

.btn {
  width: 100%;
  margin-top: 24px;
  padding: 13px;
  border-radius: var(--radius-sm);
  border: none;
  font-weight: 600;
  font-size: 14px;
}

.btn-primary {
  background: var(--accent);
  color: white;
}

.btn-primary:hover {
  background: var(--accent-dark);
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.error-box {
  background: var(--danger-soft);
  color: var(--danger);
  padding: 16px;
  border-radius: var(--radius-sm);
  font-size: 14px;
}

.warning-box {
  background: var(--warning-soft);
  color: var(--warning);
  padding: 16px;
  border-radius: var(--radius-sm);
  font-size: 14px;
}

.error-text {
  color: var(--danger);
  font-size: 13px;
  margin-top: 12px;
  text-align: center;
}

.success-text {
  color: var(--success);
  font-size: 13px;
  margin-top: 12px;
  text-align: center;
}
</style>
