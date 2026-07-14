<script setup>
import { ref, onMounted } from "vue";
import { useRoute } from "vue-router";
import { db } from "../firebase";
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  getDoc,
  updateDoc,
} from "firebase/firestore";

const route = useRoute();
const seminarId = route.params.id;

const applications = ref([]);
const seminar = ref(null);

const loadSeminar = async () => {
  const snap = await getDoc(doc(db, "seminars", seminarId));
  if (snap.exists()) {
    seminar.value = snap.data();
  }
};

const loadApplications = async () => {
  const q = query(
    collection(db, "applications"),
    where("seminarId", "==", seminarId)
  );
  const snap = await getDocs(q);
  applications.value = snap.docs.map(d => ({
    id: d.id,
    ...d.data(),
  }));
};

const assignStudent = async (studentId) => {
  if (seminar.value?.status === "assigned") {
    alert("This diploma topic is already assigned.");
    return;
  }

  // 🔍 провери дали студент веќе има дипломска
  const studentRef = doc(db, "users", studentId);
  const studentSnap = await getDoc(studentRef);

  if (studentSnap.exists() && studentSnap.data().hasDiplomaTopic) {
    alert("This student already has an assigned diploma topic.");
    return;
  }

  // ✅ assign seminar
  await updateDoc(doc(db, "seminars", seminarId), {
    status: "assigned",
    assignedStudentId: studentId,
  });

  // ✅ mark student as assigned
  await updateDoc(studentRef, {
    hasDiplomaTopic: true,
    assignedSeminarId: seminarId,
  });

  await loadSeminar();
  alert("Student successfully assigned to diploma topic.");
};

onMounted(async () => {
  await loadSeminar();
  await loadApplications();
});
</script>

<template>
  <div class="page">
    <h2>Applications</h2>

    <p v-if="seminar?.status === 'assigned'" class="success">
      ✅ This diploma topic is already assigned.
    </p>

    <div
      v-for="app in applications"
      :key="app.id"
      class="card"
    >
      <p><strong>Name:</strong> {{ app.fullName }}</p>
      <p><strong>Index:</strong> {{ app.indexNumber }}</p>

      <p><strong>Motivation:</strong></p>
      <p>{{ app.motivation }}</p>

      <p v-if="app.qualifications">
        <strong>Qualifications:</strong> {{ app.qualifications }}
      </p>

      <div v-if="app.additionalLinks?.length">
        <strong>Additional links:</strong>
        <ul>
          <li v-for="(l, i) in app.additionalLinks" :key="i">
            <a :href="l" target="_blank">{{ l }}</a>
          </li>
        </ul>
      </div>

      <button
        @click="assignStudent(app.studentId)"
        :disabled="seminar?.status === 'assigned'"
      >
        Assign Student
      </button>
    </div>

    <p v-if="applications.length === 0">
      No applications yet.
    </p>
  </div>
</template>

<style scoped>
.page {
  padding: 24px;
}

.card {
  background: white;
  padding: 16px;
  border-radius: 12px;
  margin-bottom: 16px;
  box-shadow: 0 8px 20px rgba(0,0,0,0.1);
}

.success {
  color: green;
  margin-bottom: 12px;
}
</style>
