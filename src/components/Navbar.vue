<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { auth, db } from "../firebase";
import { doc, getDoc } from "firebase/firestore";

const router = useRouter();

const role = ref(null);
const loading = ref(true);
const isDark = ref(false);

const logout = async () => {
  await auth.signOut();
  router.push("/login");
};

const toggleDark = () => {
  isDark.value = !isDark.value;
  document.documentElement.classList.toggle("dark", isDark.value);
  localStorage.setItem("theme", isDark.value ? "dark" : "light");
};

onMounted(async () => {
  const saved = localStorage.getItem("theme");
  isDark.value = saved === "dark";
  document.documentElement.classList.toggle("dark", isDark.value);

  if (!auth.currentUser) {
    loading.value = false;
    return;
  }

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
        <button @click="$router.push('/professor')">Мои теми</button>
        <button class="create" @click="$router.push('/professor/create')">
          + Нова тема
        </button>
      </template>

      <!-- STUDENT NAV -->
      <template v-else-if="role === 'student'">
        <button @click="$router.push('/seminars')">Достапни теми</button>
        <button @click="$router.push('/my-applications')">Мои пријави</button>
      </template>
    </div>

    <div class="right">
      <button class="icon-btn" @click="toggleDark" :title="isDark ? 'Светла тема' : 'Темна тема'">
        {{ isDark ? "☀️" : "🌙" }}
      </button>
      <button class="logout" @click="logout">Одјава</button>
    </div>
  </nav>
</template>

<style scoped>
.navbar {
  background: var(--surface);
  border-bottom: 1px solid var(--border);
  color: var(--ink);
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 24px;
}

.logotype {
  font-weight: 700;
  font-size: 16px;
  color: var(--accent);
  text-decoration: none;
}

.left {
  display: flex;
  gap: 6px;
}

.right {
  display: flex;
  align-items: center;
  gap: 6px;
}

button {
  background: transparent;
  border: none;
  color: var(--ink-soft);
  padding: 8px 14px;
  border-radius: var(--radius-sm);
  font-size: 14px;
  font-weight: 500;
}

button:hover {
  background: var(--surface-2);
  color: var(--ink);
}

button.create {
  background: var(--accent);
  color: white;
}

button.create:hover {
  background: var(--accent-dark);
  color: white;
}

.icon-btn {
  padding: 8px 10px;
}

.logout {
  color: var(--ink-soft);
}
</style>
