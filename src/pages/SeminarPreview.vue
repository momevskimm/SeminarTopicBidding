<script setup>
import { ref, computed, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { db } from "../firebase";
import { doc, getDoc } from "firebase/firestore";

const route = useRoute();
const router = useRouter();

const seminar = ref(null);
const loading = ref(true);

const DIFFICULTY = {
  easy: { icon: "🟢", label: "Лесна" },
  medium: { icon: "🟡", label: "Средна" },
  hard: { icon: "🔴", label: "Тешка" },
};

const difficultyMeta = computed(() =>
  seminar.value ? DIFFICULTY[seminar.value.difficulty] : null
);

const daysLeft = computed(() => {
  if (!seminar.value?.deadline) return null;
  const diff = new Date(seminar.value.deadline) - new Date();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
});

const competitionLevel = computed(() => {
  const n = seminar.value?.applicantCount || 0;
  if (n >= 8) return { label: "🔴 Висока конкуренција", cls: "high" };
  if (n >= 3) return { label: "🟡 Средна конкуренција", cls: "medium" };
  return { label: "🟢 Ниска конкуренција", cls: "low" };
});

onMounted(async () => {
  const snap = await getDoc(doc(db, "seminars", route.params.id));
  if (snap.exists()) {
    seminar.value = { id: snap.id, ...snap.data() };
  }
  loading.value = false;
});

const goToApply = () => {
  router.push(`/seminars/${route.params.id}/apply`);
};
</script>

<template>
  <div class="page" v-if="loading">
    <p class="loading-text">Се вчитува...</p>
  </div>

  <div class="page" v-else-if="seminar">
    <router-link to="/seminars" class="back-link">← Назад кон сите теми</router-link>

    <div class="layout">
      <!-- LEFT: MAIN CONTENT -->
      <div class="main">
        <div class="top-row">
          <span class="status-badge" :class="seminar.status">
            {{ seminar.status === "open" ? "Отворено" : seminar.status === "assigned" ? "Доделено" : "Затворено" }}
          </span>
          <span v-if="difficultyMeta" class="badge">
            {{ difficultyMeta.icon }} {{ difficultyMeta.label }}
          </span>
        </div>

        <h1>{{ seminar.title }}</h1>

        <div v-if="seminar.technologies?.length" class="tech-tags">
          <span v-for="t in seminar.technologies" :key="t" class="tag">{{ t }}</span>
        </div>

        <section>
          <h3>Опис на темата</h3>
          <p>{{ seminar.description }}</p>
        </section>

        <section v-if="seminar.requiredQualifications">
          <h3>Потребни квалификации</h3>
          <p>{{ seminar.requiredQualifications }}</p>
        </section>

        <section v-if="seminar.committee?.member1 || seminar.committee?.member2">
          <h3>Предложена комисија</h3>
          <ul>
            <li v-if="seminar.committee.member1">{{ seminar.committee.member1 }}</li>
            <li v-if="seminar.committee.member2">{{ seminar.committee.member2 }}</li>
          </ul>
        </section>

        <button
  v-if="seminar.status === 'open' && (daysLeft === null || daysLeft > 0)"
  class="btn btn-primary apply-btn"
  @click="goToApply"
>
  Аплицирај за оваа тема
</button>
<p v-else-if="daysLeft !== null && daysLeft <= 0" class="closed-note">
  Рокот за пријавување истече.
</p>
<p v-else class="closed-note">
  Оваа тема не прима повеќе пријави.
</p>
      </div>

      <!-- RIGHT: SIDEBAR -->
      <aside class="sidebar">
        <div class="mentor-card">
          <p class="sidebar-label">Ментор</p>
          <div class="mentor-row">
            <div class="avatar">{{ seminar.mentorName?.[0] || "?" }}</div>
            <div>
              <p class="mentor-name">{{ seminar.mentorName }}</p>
              <p class="mentor-email">{{ seminar.mentorEmail }}</p>
            </div>
          </div>
        </div>

        <div class="stat-card">
          <p class="sidebar-label">Конкуренција</p>
          <p class="stat-main">{{ seminar.applicantCount || 0 }} пријавени</p>
          <p class="competition-tag" :class="competitionLevel.cls">
            {{ competitionLevel.label }}
          </p>
        </div>

        <div v-if="daysLeft !== null" class="stat-card">
          <p class="sidebar-label">Рок за пријавување</p>
          <p class="stat-main" :class="{ urgent: daysLeft <= 3 }">
            {{ daysLeft > 0 ? `Уште ${daysLeft} дена` : "Рокот истече" }}
          </p>
        </div>

        <div class="stat-card">
          <p class="sidebar-label">Објавено</p>
          <p class="stat-main small">
            {{ seminar.createdAt?.toDate().toLocaleDateString("mk-MK") || "—" }}
          </p>
        </div>
      </aside>
    </div>
  </div>

  <div class="page" v-else>
    <p class="loading-text">Темата не е пронајдена.</p>
  </div>
</template>

<style scoped>
.page {
  padding: 40px;
  max-width: 1100px;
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
  margin-bottom: 24px;
}

.back-link:hover {
  color: var(--ink);
}

.layout {
  display: grid;
  grid-template-columns: 1fr 300px;
  gap: 32px;
  align-items: start;
}

.main {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 32px;
}

.top-row {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}

.status-badge {
  font-size: 11px;
  font-weight: 600;
  padding: 3px 10px;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--accent);
}

.status-badge.assigned {
  background: var(--success-soft);
  color: var(--success);
}

.status-badge.closed {
  background: var(--surface-2);
  color: var(--ink-soft);
}

.badge {
  font-size: 11px;
  font-weight: 500;
  padding: 3px 10px;
  border-radius: 999px;
  background: var(--surface-2);
  color: var(--ink-soft);
}

h1 {
  font-size: 26px;
  margin-bottom: 16px;
}

.tech-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 24px;
}

.tag {
  font-family: var(--font-mono);
  font-size: 11px;
  padding: 4px 10px;
  border-radius: var(--radius-sm);
  background: var(--surface-2);
  color: var(--ink-soft);
}

section {
  margin-bottom: 26px;
}

section h3 {
  font-size: 14px;
  margin-bottom: 8px;
  color: var(--ink);
}

section p {
  font-size: 14px;
  color: var(--ink-soft);
  line-height: 1.65;
  margin: 0;
  white-space: pre-line;
}

section ul {
  margin: 0;
  padding-left: 18px;
  font-size: 14px;
  color: var(--ink-soft);
  line-height: 1.8;
}

.apply-btn {
  margin-top: 8px;
}

.btn {
  display: inline-block;
  font-size: 14px;
  font-weight: 600;
  padding: 12px 24px;
  border-radius: var(--radius-sm);
  border: none;
}

.btn-primary {
  background: var(--accent);
  color: white;
}

.btn-primary:hover {
  background: var(--accent-dark);
}

.closed-note {
  color: var(--ink-soft);
  font-size: 13px;
}

.sidebar {
  display: flex;
  flex-direction: column;
  gap: 14px;
  position: sticky;
  top: 24px;
}

.mentor-card,
.stat-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 18px;
}

.sidebar-label {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--ink-soft);
  margin: 0 0 10px;
}

.mentor-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.avatar {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: var(--accent-soft);
  color: var(--accent);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 15px;
  flex-shrink: 0;
}

.mentor-name {
  font-size: 14px;
  font-weight: 600;
  margin: 0;
}

.mentor-email {
  font-size: 12px;
  color: var(--ink-soft);
  margin: 2px 0 0;
}

.stat-main {
  font-size: 16px;
  font-weight: 600;
  margin: 0;
}

.stat-main.small {
  font-size: 14px;
  font-weight: 500;
}

.stat-main.urgent {
  color: var(--danger);
}

.competition-tag {
  font-size: 12px;
  margin: 6px 0 0;
}

.competition-tag.high {
  color: var(--danger);
}

.competition-tag.medium {
  color: var(--warning);
}

.competition-tag.low {
  color: var(--success);
}

@media (max-width: 760px) {
  .layout {
    grid-template-columns: 1fr;
  }
}
</style>
