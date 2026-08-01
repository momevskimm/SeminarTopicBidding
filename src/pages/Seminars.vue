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
const difficultyFilter = ref("");
const techFilter = ref("");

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

const allTechnologies = computed(() => {
  const set = new Set();
  seminars.value.forEach((s) => (s.technologies || []).forEach((t) => set.add(t)));
  return [...set].sort();
});

// 🔍 Пребарување по ментор/наслов + филтри
const filteredSeminars = computed(() => {
  return seminars.value.filter((s) => {
    const q = search.value.trim().toLowerCase();
    const matchesSearch =
      !q ||
      s.mentorName?.toLowerCase().includes(q) ||
      s.title?.toLowerCase().includes(q);

    const matchesDifficulty =
      !difficultyFilter.value || s.difficulty === difficultyFilter.value;

    const matchesTech =
      !techFilter.value || (s.technologies || []).includes(techFilter.value);

    return matchesSearch && matchesDifficulty && matchesTech;
  });
});
</script>

<template>
  <div class="page">
    <p class="eyebrow">Студентски поглед</p>
    <h1>Достапни теми за дипломски труд</h1>

    <!-- 🔍 Filters -->
    <div class="filters">
      <input
        v-model="search"
        placeholder="Пребарувај по наслов или ментор..."
        class="search"
      />

      <select v-model="difficultyFilter">
        <option value="">Сите тежини</option>
        <option value="easy">🟢 Лесна</option>
        <option value="medium">🟡 Средна</option>
        <option value="hard">🔴 Тешка</option>
      </select>

      <select v-model="techFilter">
        <option value="">Сите технологии</option>
        <option v-for="t in allTechnologies" :key="t" :value="t">{{ t }}</option>
      </select>
    </div>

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
  color: var(--ink-soft);
  margin: 0 0 6px;
}

h1 {
  font-size: 26px;
  margin-bottom: 24px;
}

.filters {
  display: flex;
  gap: 10px;
  margin-bottom: 28px;
  flex-wrap: wrap;
}

.search {
  padding: 10px 14px;
  width: 280px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--surface);
  font-size: 14px;
  color: var(--ink);
}

.filters select {
  padding: 10px 14px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--surface);
  font-size: 14px;
  color: var(--ink);
}

.search:focus,
.filters select:focus {
  outline: none;
  border-color: var(--accent);
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.status-text {
  color: var(--ink-soft);
}

.empty {
  margin-top: 40px;
  padding: 32px;
  text-align: center;
  border: 1px dashed var(--border);
  color: var(--ink-soft);
}
</style>
