<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { auth, db } from "../firebase";
import { doc, getDoc } from "firebase/firestore";

const router = useRouter();

const role = ref(null);
const loading = ref(true);

const logout = async () => {
  await auth.signOut();
  router.push("/login");
};

onMounted(async () => {
  if (!auth.currentUser) return;

  const userSnap = await getDoc(
    doc(db, "users", auth.currentUser.uid)
  );

  if (userSnap.exists()) {
    role.value = userSnap.data().role; // "student" | "professor"
  }

  loading.value = false;
});
</script>

<template>
  <nav class="navbar" v-if="!loading">
    <router-link to="/" class="logotype">ИндексБид</router-link>

    <div class="left">
      <!-- PROFESSOR NAV -->
      <template v-if="role === 'professor'">
        <button @click="$router.push('/professor')">
          Мои теми
        </button>

        <button class="create" @click="$router.push('/professor/create')">
          + Нова тема
        </button>
      </template>

      <!-- STUDENT NAV -->
      <template v-else-if="role === 'student'">
        <button @click="$router.push('/seminars')">
          Достапни теми
        </button>

        <button @click="$router.push('/my-applications')">
          Мои пријави
        </button>
      </template>
    </div>

    <button class="logout" @click="logout">
      Одјава
    </button>
  </nav>
</template>


<style scoped>
.navbar {
  background: var(--forest);
  color: var(--bg);
  display: flex;
  justify-content: space-between;
  padding: 14px 24px;
  align-items: center;
}

.logotype {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 17px;
  color: var(--brass);
  text-decoration: none;
}

.left {
  display: flex;
  gap: 8px;
}

button {
  background: transparent;
  border: 1px solid transparent;
  color: var(--bg);
  padding: 8px 14px;
  font-size: 14px;
  font-weight: 500;
  opacity: 0.85;
}

button:hover {
  opacity: 1;
  border-bottom: 1px solid var(--brass);
}

button.create {
  opacity: 1;
  color: var(--brass);
  border-bottom: 1px solid var(--brass);
}

.logout {
  opacity: 0.7;
}
</style>
