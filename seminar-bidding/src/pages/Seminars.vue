<script setup>
import { ref, onMounted, computed } from "vue";
import { db } from "../firebase";
import {
  collection,
  query,
  where,
  getDocs,
} from "firebase/firestore";
import SeminarCard from "../components/SeminarCard.vue";

const seminars = ref([]);
const loading = ref(true);
const search = ref("");

// 🔹 Load ONLY open diploma topics
onMounted(async () => {
  try {
    const q = query(
      collection(db, "seminars"),
      where("status", "==", "open")
    );

    const snap = await getDocs(q);

    seminars.value = snap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    }));
  } catch (err) {
    console.error("Error loading seminars:", err);
  } finally {
    loading.value = false;
  }
});

// 🔍 Live search by mentor name
const filteredSeminars = computed(() => {
  if (!search.value.trim()) return seminars.value;

  return seminars.value.filter((s) =>
    s.mentorName
      ?.toLowerCase()
      .includes(search.value.toLowerCase())
  );
});
</script>

<template>
  <div class="page">
    <p class="eyebrow">Студентски поглед</p>
    <h1>Достапни теми за дипломски труд</h1>

    <!-- 🔍 Search -->
    <input
      v-model="search"
      placeholder="Пребарувај по име на професор..."
      class="search"
    />

    <!-- ⏳ Loading -->
    <p v-if="loading" class="status-text">Се вчитуваат темите...</p>

    <!-- 📦 Empty -->
    <p v-else-if="filteredSeminars.length === 0" class="empty">
      Нема теми што одговараат на пребарувањето.
    </p>

    <!-- 🎓 Cards -->
    <div v-else class="grid">
      <SeminarCard
        v-for="s in filteredSeminars"
        :key="s.id"
        :seminar="s"
        mode="student"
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
  color: var(--olive);
  margin: 0 0 6px;
}

h1 {
  font-size: 26px;
  margin-bottom: 24px;
}

.search {
  padding: 10px 14px;
  width: 320px;
  margin-bottom: 28px;
  border-radius: 2px;
  border: 0.5px solid var(--border);
  background: var(--surface);
  font-size: 14px;
  color: var(--ink);
}

.search:focus {
  outline: none;
  border-color: var(--forest);
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.status-text {
  color: var(--olive);
}

.empty {
  margin-top: 40px;
  padding: 32px;
  text-align: center;
  border: 1px dashed var(--border);
  color: var(--olive);
}
</style>
