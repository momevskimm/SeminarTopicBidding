<script setup>
import { useRouter } from "vue-router";

const props = defineProps({
  seminar: Object,
  mode: {
    type: String,
    default: "professor",
  },
});

const router = useRouter();

const viewApplications = () => {
  router.push(`/seminars/${props.seminar.id}/applications`);
};

const viewDetails = () => {
  router.push(`/seminars/${props.seminar.id}`);
};
</script>

<template>
  <div class="seminar-card">
    <!-- SEAL -->
    <div class="seal" :class="seminar.status">
      {{ sealLabel }}
    </div>

    <!-- MENTOR -->
    <p v-if="seminar.mentorName" class="mentor">
      {{ seminar.mentorName }}
    </p>

    <!-- TITLE -->
    <h3>{{ seminar.title }}</h3>

    <!-- DESCRIPTION -->
    <p class="description">
      {{ seminar.description }}
    </p>

    <!-- FOOTER -->
    <div class="footer">
      <span class="meta-item" v-if="seminar.applicantCount !== undefined">
        {{ seminar.applicantCount }} пријавени
      </span>
      <span class="meta-item" v-else></span>

      <!-- STUDENT -->
      <button
        v-if="mode === 'student'"
        class="link-action"
        @click="viewDetails"
      >
        Детали
      </button>

      <!-- PROFESSOR -->
      <button
        v-if="mode === 'professor' && seminar.status === 'open'"
        class="link-action"
        @click="viewApplications"
      >
        Пријави
      </button>
    </div>
  </div>
</template>

<script>
export default {
  computed: {
    sealLabel() {
      const labels = {
        open: "ОТВОРЕНО",
        assigned: "ДОДЕЛЕНО",
        closed: "ЗАТВОРЕНО",
      };
      return labels[this.seminar.status] || this.seminar.status?.toUpperCase();
    },
  },
};
</script>

<style scoped>
.seminar-card {
  position: relative;
  background: var(--surface);
  border: 0.5px solid var(--border);
  border-radius: 2px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  transition: border-color 0.15s ease;
}

.seminar-card:hover {
  border-color: var(--olive);
}

.seal {
  position: absolute;
  top: 14px;
  right: 14px;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  border: 1.5px dashed var(--brass);
  color: var(--brass);
  transform: rotate(-6deg);
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  font-family: var(--font-mono);
  font-size: 8px;
  font-weight: 500;
  letter-spacing: 0.03em;
  line-height: 1.25;
  padding: 4px;
}

.seal.assigned {
  border-color: var(--forest);
  color: var(--forest);
}

.seal.closed {
  border-color: var(--oxblood);
  color: var(--oxblood);
}

.mentor {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--olive);
  margin: 0 70px 6px 0;
}

h3 {
  font-size: 17px;
  margin: 0 70px 10px 0;
}

.description {
  color: var(--ink-soft);
  font-size: 13px;
  line-height: 1.55;
  margin: 0 0 16px;
  flex: 1;
}

.footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 0.5px solid var(--border);
  padding-top: 12px;
}

.meta-item {
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--olive);
}

.link-action {
  background: none;
  border: none;
  padding: 0;
  font-size: 13px;
  font-weight: 500;
  color: var(--forest);
  border-bottom: 1px solid var(--forest);
}
</style>
