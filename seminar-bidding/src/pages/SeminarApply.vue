<script setup>
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { auth, db } from "../firebase";
import {
  doc,
  getDoc,
  addDoc,
  collection,
  serverTimestamp,
  query,
  where,
  getDocs,
} from "firebase/firestore";

const route = useRoute();
const router = useRouter();

const seminar = ref(null);
const alreadyApplied = ref(false);
const blocked = ref(false);

// 🧑‍🎓 Basic info
const fullName = ref("");
const indexNumber = ref("");

// 🧠 Application
const motivation = ref("");
const qualifications = ref("");
const linksInput = ref("");

// ⚖️ Committee proposal
const committeeMember1 = ref("");
const committeeMember2 = ref("");

// 📅 Defense
const defenseSession = ref("");
const defenseDate = ref("");

// UI
const error = ref("");
const success = ref("");

onMounted(async () => {
  // 🔹 Load seminar
  const seminarSnap = await getDoc(
    doc(db, "seminars", route.params.id)
  );

  if (seminarSnap.exists()) {
    seminar.value = seminarSnap.data();
  }

  // 🔹 Check if already applied for THIS seminar
  const q1 = query(
    collection(db, "applications"),
    where("seminarId", "==", route.params.id),
    where("studentId", "==", auth.currentUser.uid)
  );

  const appliedSnap = await getDocs(q1);
  if (!appliedSnap.empty) alreadyApplied.value = true;

  // 🔹 Check if student already has ASSIGNED diploma
  const q2 = query(
    collection(db, "seminars"),
    where("assignedStudentId", "==", auth.currentUser.uid)
  );

  const assignedSnap = await getDocs(q2);
  if (!assignedSnap.empty) blocked.value = true;
});

const submitApplication = async () => {
  error.value = "";
  success.value = "";

  if (blocked.value) {
    error.value =
      "You already have an assigned diploma topic.";
    return;
  }

  if (alreadyApplied.value) {
    error.value =
      "You have already applied for this diploma topic.";
    return;
  }

  if (!fullName.value || !indexNumber.value || !motivation.value) {
    error.value =
      "Full name, index number and motivation are required.";
    return;
  }

  const additionalLinks = linksInput.value
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  await addDoc(collection(db, "applications"), {
    seminarId: route.params.id,
    studentId: auth.currentUser.uid,

    fullName: fullName.value,
    indexNumber: indexNumber.value,
    motivation: motivation.value,
    qualifications: qualifications.value,
    additionalLinks,

    committeeProposal: {
      member1: committeeMember1.value || null,
      member2: committeeMember2.value || null,
    },

    defense: {
      session: defenseSession.value || null,
      proposedDate: defenseDate.value || null,
    },

    status: "submitted",
    createdAt: serverTimestamp(),
  });

  success.value = "Application submitted successfully!";
  setTimeout(() => router.push("/seminars"), 1500);
};
</script>

<template>
  <div class="page">
    <h1>Apply for Diploma Topic</h1>

    <!-- 🚫 BLOCKED -->
    <p v-if="blocked" class="error">
      You already have an assigned diploma topic and cannot apply
      for another one.
    </p>

    <!-- ⚠️ ALREADY APPLIED -->
    <p v-else-if="alreadyApplied" class="warning">
      You have already applied for this diploma topic.
    </p>

    <!-- ✅ FORM -->
    <div v-else class="card">
      <div class="grid">
        <input v-model="fullName" placeholder="Full Name *" />
        <input v-model="indexNumber" placeholder="Index Number *" />
      </div>

      <textarea
        v-model="motivation"
        placeholder="Motivation *"
        rows="4"
      />

      <textarea
        v-model="qualifications"
        placeholder="Qualifications / Experience"
        rows="3"
      />

      <textarea
        v-model="linksInput"
        placeholder="Additional links (one per line)"
        rows="2"
      />

      <h3>Committee proposal</h3>

      <div class="grid">
        <input
          v-model="committeeMember1"
          placeholder="Proposed committee member 1"
        />
        <input
          v-model="committeeMember2"
          placeholder="Proposed committee member 2"
        />
      </div>

      <h3>Defense proposal</h3>

      <div class="grid">
        <select v-model="defenseSession">
          <option value="">Select session (optional)</option>
          <option value="January">January</option>
          <option value="June">June</option>
          <option value="September">September</option>
        </select>

        <input
          type="date"
          v-model="defenseDate"
          placeholder="Proposed date"
        />
      </div>

      <button class="primary" @click="submitApplication">
        Submit Application
      </button>

      <p v-if="error" class="error">{{ error }}</p>
      <p v-if="success" class="success">{{ success }}</p>
    </div>
  </div>
</template>

<style scoped>
.page {
  padding: 32px;
  max-width: 800px;
  margin: auto;
}

.card {
  background: #fff;
  padding: 24px;
  border-radius: 14px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
}

.grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
  margin-bottom: 14px;
}

input,
textarea,
select {
  width: 100%;
  padding: 12px;
  border-radius: 8px;
  border: 1px solid #ccc;
}

textarea {
  margin-bottom: 14px;
}

h3 {
  margin: 18px 0 8px;
}

button.primary {
  margin-top: 20px;
  width: 100%;
  padding: 14px;
  background: #2563eb;
  color: white;
  border: none;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
}

.error {
  margin-top: 14px;
  color: #dc2626;
}

.warning {
  color: #d97706;
}

.success {
  color: #16a34a;
}
</style>
