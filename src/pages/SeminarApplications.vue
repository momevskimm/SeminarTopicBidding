<script setup>
import { ref, computed, onMounted } from "vue";
import { useRoute } from "vue-router";
import { db } from "../firebase";
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  getDoc,
  updateDoc,
} from "firebase/firestore";
import DefenseTimeline from "../components/DefenseTimeline.vue";

const route = useRoute();
const seminarId = route.params.id;

const applications = ref([]);
const seminar = ref(null);

const assignedApplication = computed(() =>
  applications.value.find(
    (a) => a.studentId === seminar.value?.assignedStudentId
  )
);

const loadSeminar = async () => {
  const snap = await getDoc(doc(db, "seminars", seminarId));
  if (snap.exists()) {
    seminar.value = snap.data();
  }
};

const loadApplications = async () => {
  const q = query(
    collection(db, "applications"),
    where("seminarId", "==", seminarId)
  );
  const snap = await getDocs(q);
  applications.value = snap.docs.map(d => ({
    id: d.id,
    ...d.data(),
  }));
};

const assignStudent = async (studentId, applicationId) => {
  if (seminar.value?.status === "assigned") {
    alert("This diploma topic is already assigned.");
    return;
  }

  // 🔍 провери дали студент веќе има дипломска
  const studentRef = doc(db, "users", studentId);
  const studentSnap = await getDoc(studentRef);

  if (studentSnap.exists() && studentSnap.data().hasDiplomaTopic) {
    alert("This student already has an assigned diploma topic.");
    return;
  }

  // ✅ assign seminar
  await updateDoc(doc(db, "seminars", seminarId), {
    status: "assigned",
    assignedStudentId: studentId,
  });

  // ✅ mark student as assigned
  await updateDoc(studentRef, {
    hasDiplomaTopic: true,
    assignedSeminarId: seminarId,
  });

  // ✅ старт на дипломскиот процес (по чекор 1: продекан)
  await updateDoc(doc(db, "applications", applicationId), {
    stage: 1,
  });

  await loadSeminar();
  await loadApplications();
};

onMounted(async () => {
  await loadSeminar();
  await loadApplications();
});
</script>

<template>
  <div class="page">
    <p class="eyebrow">Пријави</p>
    <h1>{{ seminar?.title }}</h1>

    <!-- ✅ ASSIGNED → покажи timeline -->
    <div v-if="seminar?.status === 'assigned' && assignedApplication" class="assigned-block">
      <p class="assigned-note">
        Доделено на <strong>{{ assignedApplication.fullName }}</strong>
        ({{ assignedApplication.indexNumber }})
      </p>

      <DefenseTimeline
        :application-id="assignedApplication.id"
        :application="assignedApplication"
        editable
        @updated="loadApplications"
      />
    </div>

    <!-- 🕓 STILL OPEN → листа на пријавени -->
    <div v-else class="grid">
      <div
        v-for="app in applications"
        :key="app.id"
        class="card"
      >
        <p class="name">{{ app.fullName }}</p>
        <p class="index">Индекс: {{ app.indexNumber }}</p>

        <p class="label">Мотивација</p>
        <p class="text">{{ app.motivation }}</p>

        <p v-if="app.qualifications" class="text">
          <span class="label">Квалификации:</span> {{ app.qualifications }}
        </p>

        <div v-if="app.additionalLinks?.length" class="links">
          <span class="label">Дополнителни линкови:</span>
          <ul>
            <li v-for="(l, i) in app.additionalLinks" :key="i">
              <a :href="l" target="_blank">{{ l }}</a>
            </li>
          </ul>
        </div>

        <button
          class="btn btn-primary"
          @click="assignStudent(app.studentId, app.id)"
        >
          Додели
        </button>
      </div>

      <p v-if="applications.length === 0" class="empty">
        Сè уште нема пријавени студенти.
      </p>
    </div>
  </div>
</template>

<style scoped>
.page {
  padding: 40px;
  max-width: 800px;
  margin: 0 auto;
}

.eyebrow {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--ink-soft);
  margin: 0 0 6px;
}

h1 {
  font-size: 24px;
  margin-bottom: 28px;
}

.assigned-note {
  font-size: 14px;
  color: var(--ink-soft);
  margin-bottom: 24px;
}

.assigned-note strong {
  color: var(--ink);
}

.grid {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 20px;
}

.name {
  font-weight: 500;
  font-size: 15px;
  margin: 0 0 4px;
}

.index {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--ink-soft);
  margin: 0 0 14px;
}

.label {
  font-family: var(--font-mono);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--ink-soft);
  margin: 0 0 4px;
}

.text {
  font-size: 13px;
  color: var(--ink-soft);
  line-height: 1.5;
  margin: 0 0 12px;
}

.links ul {
  margin: 4px 0 0;
  padding-left: 18px;
  font-size: 13px;
}

.btn {
  font-size: 13px;
  padding: 8px 16px;
  border-radius: var(--radius);
  background: transparent;
  margin-top: 4px;
}

.btn-primary {
  border: 1px solid var(--accent);
  color: var(--accent);
}

.btn-primary:hover {
  background: var(--bg);
}

.empty {
  color: var(--ink-soft);
  padding: 24px;
  border: 1px dashed var(--border);
  text-align: center;
}
</style>
