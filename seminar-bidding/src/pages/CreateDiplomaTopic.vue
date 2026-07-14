<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { auth, db } from "../firebase";
import {
  collection,
  addDoc,
  serverTimestamp,
  doc,
  getDoc,
} from "firebase/firestore";

const router = useRouter();

/* =======================
   FORM FIELDS
======================= */
const title = ref("");
const shortDescription = ref("");
const qualifications = ref("");

const committeeMember1 = ref("");
const committeeMember2 = ref("");

/* =======================
   UI STATE
======================= */
const mentorName = ref("");
const error = ref("");
const loading = ref(false);

/* =======================
   LOAD MENTOR NAME
======================= */
onMounted(async () => {
  if (!auth.currentUser) return;

  const snap = await getDoc(
    doc(db, "users", auth.currentUser.uid)
  );

  if (snap.exists()) {
    const u = snap.data();
    mentorName.value = `${u.firstName} ${u.lastName}`;
  }
});

/* =======================
   CREATE DIPLOMA TOPIC
======================= */
const createDiplomaTopic = async () => {
  error.value = "";

  if (
    !title.value ||
    !shortDescription.value ||
    !qualifications.value
  ) {
    error.value = "Please fill all required fields.";
    return;
  }

  try {
    loading.value = true;

    await addDoc(collection(db, "seminars"), {
      /* CORE DATA */
      title: title.value,
      shortDescription: shortDescription.value,
      requiredQualifications: qualifications.value,

      /* MENTOR */
      mentorId: auth.currentUser.uid,
      mentorName: mentorName.value,
      mentorEmail: auth.currentUser.email,

      /* COMMITTEE (PROPOSED) */
      committee: {
        member1: committeeMember1.value || null,
        member2: committeeMember2.value || null,
        editableByStudent: true,
      },

      /* STATUS */
      status: "open",

      /* META */
      createdAt: serverTimestamp(),
    });

    router.push("/professor");
  } catch (e) {
    console.error(e);
    error.value = "Failed to create diploma topic.";
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <div class="auth-wrapper">
    <div class="auth-card wide">
      <h2 class="auth-title">Create Diploma Topic</h2>

      <!-- BASIC INFO -->
      <h4 class="section-title">Basic Information</h4>

      <input
        v-model="title"
        placeholder="Diploma Topic Title *"
      />

      <textarea
        v-model="shortDescription"
        placeholder="Short description of the diploma topic *"
        rows="4"
      ></textarea>

      <!-- QUALIFICATIONS -->
      <h4 class="section-title">Required Qualifications</h4>

      <textarea
        v-model="qualifications"
        placeholder="Technologies, courses, prior knowledge, experience..."
        rows="4"
      ></textarea>

      <!-- COMMITTEE -->
      <h4 class="section-title">
        Proposed Committee (optional)
      </h4>

      <input
        v-model="committeeMember1"
        placeholder="Committee Member 1 (Professor)"
      />

      <input
        v-model="committeeMember2"
        placeholder="Committee Member 2 (Assistant / Professor)"
      />

      <!-- MENTOR INFO -->
      <p class="mentor-info">
        Mentor: <strong>{{ mentorName }}</strong>
      </p>

      <!-- ACTION -->
      <button
        class="primary-btn"
        :disabled="loading"
        @click="createDiplomaTopic"
      >
        {{ loading ? "Creating..." : "Create Diploma Topic" }}
      </button>

      <p v-if="error" class="error-text">
        {{ error }}
      </p>

      <p class="back-link">
        <router-link to="/professor">
          ← Back to My Topics
        </router-link>
      </p>
    </div>
  </div>
</template>

<style scoped>
.auth-wrapper {
  min-height: 100vh;
  width: 100vw;
  background: #66b2b2;
  display: flex;
  align-items: center;
  justify-content: center;
}

.auth-card.wide {
  background: white;
  width: 100%;
  max-width: 760px;
  padding: 40px;
  border-radius: 18px;
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.18);
}

.auth-title {
  text-align: center;
  margin-bottom: 28px;
}

.section-title {
  margin-top: 26px;
  margin-bottom: 12px;
  font-weight: 600;
  color: #374151;
}

input,
textarea {
  width: 100%;
  padding: 12px;
  margin-bottom: 14px;
  border-radius: 10px;
  border: 1px solid #ccc;
  font-family: inherit;
}

textarea {
  resize: vertical;
}

.primary-btn {
  width: 100%;
  padding: 14px;
  border-radius: 12px;
  background: #2563eb;
  color: white;
  font-weight: 600;
  border: none;
  margin-top: 14px;
  cursor: pointer;
}

.primary-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.error-text {
  color: #dc2626;
  margin-top: 12px;
  text-align: center;
}

.mentor-info {
  margin-top: 16px;
  font-size: 0.95em;
  color: #374151;
}

.back-link {
  margin-top: 22px;
  text-align: center;
}
</style>
