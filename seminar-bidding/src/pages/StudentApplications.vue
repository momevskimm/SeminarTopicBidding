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

const seminars = ref([]);
const loading = ref(true);

onMounted(async () => {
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
        applicationStatus: app.data().status
      });
    }
  }

  seminars.value = results;
  loading.value = false;
});
</script>

<template>
  <div class="page">
    <h1>My Applications</h1>

    <p v-if="loading">Loading...</p>

    <div v-else class="grid">
      <SeminarCard
        v-for="s in seminars"
        :key="s.id"
        :seminar="s"
        mode="student"
      />
    </div>
  </div>
</template>

<style scoped>
.page {
  padding: 32px;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 24px;
}
</style>
