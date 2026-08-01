<script setup>
import { ref, onMounted } from "vue";
import { auth, db } from "../firebase";
import { collection, query, where, getDocs } from "firebase/firestore";
import SeminarCard from "../components/SeminarCard.vue";

const seminars = ref([]);
const loading = ref(true);

onMounted(async () => {
  try {
    const q = query(
      collection(db, "seminars"),
      where("mentorId", "==", auth.currentUser.uid)
    );

    const snap = await getDocs(q);
    seminars.value = snap.docs.map(d => ({
      id: d.id,
      ...d.data(),
    }));
  } catch (err) {
    console.error("Failed to load seminars", err);
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div class="page">
    <p class="eyebrow">Професорски поглед</p>
    <h1 class="title">Мои теми за дипломски труд</h1>

    <p class="subtitle">
      Управувај со твоите теми и прегледувај пријавени студенти
    </p>

    <div v-if="loading" class="loading">
      Се вчитуваат темите...
    </div>

    <div v-else-if="seminars.length === 0" class="empty">
      <p>Сè уште немаш додадено теми за дипломски труд.</p>
      <p>Кликни на <strong>+ Нова тема</strong> во навигацијата за да додадеш.</p>
    </div>

    <div v-else class="grid">
      <SeminarCard
        v-for="s in seminars"
        :key="s.id"
        :seminar="s"
        mode="professor"
      />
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

.title {
  font-size: 26px;
  margin-bottom: 6px;
}

.subtitle {
  color: var(--ink-soft);
  font-size: 14px;
  margin-bottom: 28px;
}

.loading {
  margin-top: 40px;
  color: var(--ink-soft);
}

.empty {
  margin-top: 48px;
  padding: 40px;
  text-align: center;
  border: 1px dashed var(--border);
  color: var(--ink-soft);
}

.empty strong {
  color: var(--accent);
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}
</style>
