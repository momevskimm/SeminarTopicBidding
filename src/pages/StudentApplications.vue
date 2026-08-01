<script setup>
import { ref, onMounted } from "vue";
import { auth, db } from "../firebase";
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  getDoc
} from "firebase/firestore";
import SeminarCard from "../components/SeminarCard.vue";
import DefenseTimeline from "../components/DefenseTimeline.vue";

const seminars = ref([]);
const loading = ref(true);

const load = async () => {
  const q = query(
    collection(db, "applications"),
    where("studentId", "==", auth.currentUser.uid)
  );

  const snap = await getDocs(q);

  const results = [];

  for (const app of snap.docs) {
    const seminarSnap = await getDoc(
      doc(db, "seminars", app.data().seminarId)
    );

    if (seminarSnap.exists()) {
      results.push({
        id: seminarSnap.id,
        ...seminarSnap.data(),
        applicationId: app.id,
        applicationData: app.data(),
        applicationStatus: app.data().status,
      });
    }
  }

  seminars.value = results;
  loading.value = false;
};

onMounted(load);
</script>

<template>
  <div class="page">
    <p class="eyebrow">Студентски поглед</p>
    <h1>Мои пријави</h1>

    <p v-if="loading" class="status-text">Се вчитува...</p>

    <div v-else class="grid">
      <div v-for="s in seminars" :key="s.id" class="entry">
        <SeminarCard :seminar="s" mode="student" />

        <div v-if="s.status === 'assigned' && s.applicationData?.stage" class="timeline-wrap">
          <DefenseTimeline
            :application-id="s.applicationId"
            :application="s.applicationData"
            :editable="false"
          />
        </div>
      </div>

      <p v-if="seminars.length === 0" class="empty">
        Сè уште немаш поднесено пријава.
      </p>
    </div>
  </div>
</template>

<style scoped>
.page {
  padding: 40px;
  max-width: 1200px;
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
  font-size: 26px;
  margin-bottom: 28px;
}

.status-text {
  color: var(--ink-soft);
}

.grid {
  display: flex;
  flex-direction: column;
  gap: 20px;
  max-width: 640px;
}

.entry {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.timeline-wrap {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 20px;
}

.empty {
  padding: 32px;
  text-align: center;
  border: 1px dashed var(--border);
  color: var(--ink-soft);
}
</style>
