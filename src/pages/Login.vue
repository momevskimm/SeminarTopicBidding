<script setup>
import { ref } from "vue";
import { auth, db } from "../firebase";
import {
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { useRouter } from "vue-router";

const router = useRouter();

/* ====== STATE ====== */
const email = ref("");
const password = ref("");
const errorMessage = ref("");

/* ====== EMAIL / PASSWORD LOGIN ====== */
const login = async () => {
  errorMessage.value = "";

  if (!email.value || !password.value) {
    errorMessage.value = "Email and password are required";
    return;
  }

  try {
    const credentials = await signInWithEmailAndPassword(
      auth,
      email.value,
      password.value
    );

    const snap = await getDoc(
      doc(db, "users", credentials.user.uid)
    );

    if (!snap.exists()) {
      // theoretically should not happen, but safe fallback
      return router.push("/register");
    }

    const role = snap.data().role;
    router.push(role === "student" ? "/seminars" : "/professor");
  } catch (error) {
    errorMessage.value = "Invalid email or password";
  }
};

/* ====== GOOGLE LOGIN ====== */
const loginWithGoogle = async () => {
  errorMessage.value = "";

  try {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);
    const uid = result.user.uid;

    const snap = await getDoc(doc(db, "users", uid));

    if (!snap.exists()) {
      // Google user without role yet
      return router.push("/register");
    }

    const role = snap.data().role;
    router.push(role === "student" ? "/seminars" : "/professor");
  } catch (error) {
    errorMessage.value = error.message;
  }
};
</script>

<template>
  <div class="auth-wrapper">
    <div class="auth-card">
      <router-link to="/" class="logotype">ИндексБид</router-link>
      <h2 class="auth-title">Најави се</h2>

      <input v-model="email" type="email" placeholder="Емаил" />
      <input v-model="password" type="password" placeholder="Лозинка" />

      <button class="primary-btn" @click="login">
        Најави се
      </button>

      <button class="google-btn" @click="loginWithGoogle">
        Најави се со Google
      </button>

      <p v-if="errorMessage" class="error">
        {{ errorMessage }}
      </p>

      <p class="switch-auth">
        Немаш профил?
        <router-link to="/register">Регистрирај се</router-link>
      </p>
    </div>
  </div>
</template>


<style scoped>
.auth-wrapper {
  min-height: 100vh;
  width: 100vw;
  background: var(--bg);
  display: flex;
  align-items: center;
  justify-content: center;
}

.auth-card {
  background: var(--surface);
  width: 100%;
  max-width: 400px;
  padding: 36px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
}

.logotype {
  display: block;
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 18px;
  color: var(--accent);
  text-decoration: none;
  margin-bottom: 20px;
}

.auth-title {
  margin-bottom: 24px;
  font-size: 20px;
}

.auth-card input,
.auth-card select {
  width: 100%;
  padding: 11px 12px;
  margin-bottom: 12px;
  border-radius: var(--radius);
  border: 1px solid var(--border);
  background: var(--bg);
  color: var(--ink);
  font-size: 14px;
}

.auth-card input:focus,
.auth-card select:focus {
  outline: none;
  border-color: var(--accent);
}

.primary-btn,
.google-btn {
  width: 100%;
  padding: 11px;
  border-radius: var(--radius);
  font-weight: 500;
  font-size: 14px;
  border: 1px solid var(--accent);
}

.primary-btn {
  background: var(--accent);
  color: var(--bg);
}

.primary-btn:hover {
  background: var(--accent-dark);
}

.google-btn {
  background: transparent;
  color: var(--accent);
  margin-top: 10px;
}

.google-btn:hover {
  background: var(--bg);
}

.error {
  color: var(--danger);
  font-size: 13px;
  margin-top: 12px;
}

.switch-auth {
  margin-top: 18px;
  text-align: center;
  font-size: 13px;
  color: var(--ink-soft);
}

.switch-auth a {
  color: var(--accent);
  border-bottom: 1px solid var(--accent);
}
</style>
