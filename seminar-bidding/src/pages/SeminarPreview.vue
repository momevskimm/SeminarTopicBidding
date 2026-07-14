<script setup>
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { db } from "../firebase";
import { doc, getDoc } from "firebase/firestore";

const route = useRoute();
const router = useRouter();

const seminar = ref(null);

onMounted(async () => {
  const snap = await getDoc(
    doc(db, "seminars", route.params.id)
  );

  if (snap.exists()) {
    seminar.value = snap.data();
  }
});

const goToApply = () => {
  router.push(`/seminars/${route.params.id}/apply`);
};
</script>

<template>
  <div class="page" v-if="seminar">
    <h1>{{ seminar.title }}</h1>

    <p class="mentor">
      <strong>Mentor:</strong> {{ seminar.mentorName }}
    </p>

    <!-- 📝 DESCRIPTION -->
    <section>
      <h3>Short Description</h3>
      <p>{{ seminar.description }}</p>
    </section>

    <!-- 🎯 QUALIFICATIONS -->
    <section>
      <h3>Required Qualifications</h3>
      <ul>
        <li
          v-for="(skill, i) in seminar.requiredSkills"
          :key="i"
        >
          {{ skill }}
        </li>
      </ul>
    </section>

    <!-- 📌 EXPECTED OUTCOMES -->
    <section v-if="seminar.expectedOutcomes">
      <h3>Expected Outcomes</h3>
      <p>{{ seminar.expectedOutcomes }}</p>
    </section>

    <!-- ⚖️ SELECTION -->
    <section v-if="seminar.selectionCriteria">
      <h3>Selection Criteria</h3>
      <p>{{ seminar.selectionCriteria }}</p>
    </section>

    <!-- 🧑‍⚖️ COMMITTEE -->
    <section v-if="seminar.committeeProposal">
      <h3>Proposed Committee</h3>
      <ul>
        <li v-if="seminar.committeeProposal.member1">
          {{ seminar.committeeProposal.member1 }}
        </li>
        <li v-if="seminar.committeeProposal.member2">
          {{ seminar.committeeProposal.member2 }}
        </li>
      </ul>
    </section>

    <!-- 📅 META -->
    <section class="meta">
      <p>
        <strong>Published on:</strong>
        {{
          seminar.createdAt?.toDate().toLocaleDateString()
        }}
      </p>

      <p>
        <strong>Status:</strong>
        {{ seminar.status }}
      </p>
    </section>

    <!-- ✅ APPLY -->
    <button
      v-if="seminar.status === 'open'"
      class="primary"
      @click="goToApply"
    >
      Apply for this Diploma Topic
    </button>
  </div>
</template>

<style scoped>
.page {
  max-width: 900px;
  margin: auto;
  padding: 32px;
}

h1 {
  margin-bottom: 6px;
}

.mentor {
  margin-bottom: 24px;
  color: #374151;
}

section {
  margin-bottom: 22px;
}

ul {
  padding-left: 18px;
}

.meta {
  margin-top: 24px;
  color: #555;
}

button.primary {
  margin-top: 30px;
  padding: 14px 24px;
  background: #2563eb;
  color: white;
  border: none;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
}
</style>
