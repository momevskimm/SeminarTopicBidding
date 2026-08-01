<template>
  <div class="seminar-card">
    <div class="top">
      <span class="status-badge" :class="seminar.status">
        {{ statusLabel }}
      </span>

      <span v-if="difficultyMeta" class="badge" :class="'diff-' + seminar.difficulty">
        {{ difficultyMeta.icon }} {{ difficultyMeta.label }}
      </span>
    </div>

    <p v-if="seminar.mentorName" class="mentor">{{ seminar.mentorName }}</p>
    <h3>{{ seminar.title }}</h3>
    <p class="description">{{ seminar.description }}</p>

    <div v-if="seminar.technologies?.length" class="tech-tags">
      <span v-for="t in seminar.technologies.slice(0, 4)" :key="t" class="tag">
        {{ t }}
      </span>
    </div>

    <!-- COMPETITION -->
    <div v-if="seminar.applicantCount" class="competition">
      <span class="competition-count">
        {{ seminar.applicantCount }} {{ seminar.applicantCount === 1 ? "пријавен студент" : "пријавени студенти" }}
      </span>
      <span v-if="competitionLevel" class="competition-tag" :class="competitionLevel.cls">
        {{ competitionLevel.label }}
      </span>
    </div>
    <p v-else class="competition-count no-applicants">Сè уште нема пријавени</p>

    <p v-if="daysLeft !== null" class="deadline" :class="{ urgent: daysLeft <= 3 }">
      ⏳ {{ daysLeft > 0 ? `Уште ${daysLeft} дена` : "Рокот истече" }}
    </p>

    <div class="footer">
      <button v-if="mode === 'professor'" class="link-action secondary" @click="editTopic">
        Уреди
      </button>
      <span v-else></span>

      <button v-if="mode === 'student'" class="link-action" @click="viewDetails">
        Детали
      </button>

      <button
        v-if="mode === 'professor'"
        class="link-action"
        @click="viewApplications"
      >
        Пријави
      </button>
    </div>
  </div>
</template>

<script>
const DIFFICULTY = {
  easy: { icon: "🟢", label: "Лесна" },
  medium: { icon: "🟡", label: "Средна" },
  hard: { icon: "🔴", label: "Тешка" },
};

export default {
  computed: {
    statusLabel() {
      const labels = { open: "Отворено", assigned: "Доделено", closed: "Затворено" };
      return labels[this.seminar.status] || this.seminar.status;
    },
    difficultyMeta() {
      return DIFFICULTY[this.seminar.difficulty] || null;
    },
    competitionLevel() {
      const n = this.seminar.applicantCount || 0;
      if (n >= 8) return { label: "🔴 Високa конкуренција", cls: "high" };
      if (n >= 3) return { label: "🟡 Средна конкуренција", cls: "medium" };
      return { label: "🟢 Ниска конкуренција", cls: "low" };
    },
    daysLeft() {
      if (!this.seminar.deadline) return null;
      const diff = new Date(this.seminar.deadline) - new Date();
      return Math.ceil(diff / (1000 * 60 * 60 * 24));
    },
  },
  methods: {
    viewDetails() {
      this.$router.push(`/seminars/${this.seminar.id}`);
    },
    viewApplications() {
      this.$router.push(`/seminars/${this.seminar.id}/applications`);
    },
    editTopic() {
      this.$router.push(`/professor/edit/${this.seminar.id}`);
    },
  },
  props: {
    seminar: { type: Object, required: true },
    mode: { type: String, default: "student" },
  },
};
</script>

<style scoped>
.seminar-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  transition: box-shadow 0.15s ease, border-color 0.15s ease, transform 0.15s ease;
}

.seminar-card:hover {
  box-shadow: var(--shadow);
  border-color: var(--accent);
  transform: translateY(-2px);
}

.top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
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

.mentor {
  font-size: 12px;
  color: var(--ink-soft);
  margin: 0 0 4px;
}

h3 {
  font-size: 16px;
  margin: 0 0 8px;
}

.description {
  color: var(--ink-soft);
  font-size: 13px;
  line-height: 1.55;
  margin: 0 0 12px;
}

.tech-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 14px;
}

.tag {
  font-family: var(--font-mono);
  font-size: 11px;
  padding: 3px 8px;
  border-radius: var(--radius-sm);
  background: var(--surface-2);
  color: var(--ink-soft);
}

.competition {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  font-size: 12px;
}

.competition-count {
  color: var(--ink-soft);
  font-size: 12px;
  margin: 0 0 8px;
}

.competition-count.no-applicants {
  font-style: italic;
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

.deadline {
  font-size: 12px;
  color: var(--ink-soft);
  margin: 0 0 12px;
}

.deadline.urgent {
  color: var(--danger);
  font-weight: 500;
}

.footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1px solid var(--border);
  padding-top: 12px;
  margin-top: auto;
}

.meta-item {
  font-size: 12px;
  color: var(--ink-soft);
}

.link-action {
  background: none;
  border: none;
  padding: 0;
  font-size: 13px;
  font-weight: 600;
  color: var(--accent);
}

.link-action.secondary {
  color: var(--ink-soft);
  font-weight: 500;
}
</style>
