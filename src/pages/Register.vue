<script setup>
import { ref } from "vue";
import { useRouter, useRoute } from "vue-router";
import { auth, db } from "../firebase";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";

const router = useRouter();
const route = useRoute();

const firstName = ref("");
const lastName = ref("");
const email = ref("");
const password = ref("");
const role = ref(route.query.role === "professor" ? "professor" : "student");

const errorMessage = ref("");
const loading = ref(false);

// ========================
// EMAIL / PASSWORD REGISTER
// ========================
const register = async () => {
  errorMessage.value = "";

  if (!firstName.value || !lastName.value) {
    errorMessage.value = "First name and last name are required.";
    return;
  }

  if (password.value.length < 6) {
    errorMessage.value = "Password must be at least 6 characters.";
    return;
  }

  try {
    loading.value = true;

    const credentials = await createUserWithEmailAndPassword(
      auth,
      email.value,
      password.value
    );

    await setDoc(doc(db, "users", credentials.user.uid), {
      firstName: firstName.value,
      lastName: lastName.value,
      email: email.value,
      role: role.value,
      createdAt: serverTimestamp(),
    });

    router.push(role.value === "student" ? "/seminars" : "/professor");
  } catch (err) {
    errorMessage.value =
      err.code === "auth/email-already-in-use"
        ? "Email already in use."
        : err.message;
  } finally {
    loading.value = false;
  }
};

// ========================
// GOOGLE REGISTER
// ========================
const registerWithGoogle = async () => {
  errorMessage.value = "";

  try {
    loading.value = true;

    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);
    const user = result.user;

    const userRef = doc(db, "users", user.uid);
    const snap = await getDoc(userRef);

    // ➕ ако нема Firestore документ → креирај
    if (!snap.exists()) {
      const nameParts = user.displayName?.split(" ") || [];

      await setDoc(userRef, {
        firstName: nameParts[0] || "",
        lastName: nameParts.slice(1).join(" ") || "",
        email: user.email,
        role: role.value, // избраната улога
        createdAt: serverTimestamp(),
      });
    }

    router.push(role.value === "student" ? "/seminars" : "/professor");
  } catch (err) {
    errorMessage.value = err.message;
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <div class="auth-wrapper">
    <div class="auth-card">
      <router-link to="/" class="logotype">ИндексБид</router-link>
      <h2 class="auth-title">Регистрација</h2>

      <input v-model="firstName" placeholder="Име" />
      <input v-model="lastName" placeholder="Презиме" />
      <input v-model="email" type="email" placeholder="Емаил" />
      <input v-model="password" type="password" placeholder="Лозинка" />

      <select v-model="role">
        <option value="student">Студент</option>
        <option value="professor">Професор</option>
      </select>

      <button class="primary-btn" :disabled="loading" @click="register">
        Регистрирај се
      </button>

      <button class="google-btn" :disabled="loading" @click="registerWithGoogle">
        Регистрирај се со Google
      </button>

      <p v-if="errorMessage" class="error">
        {{ errorMessage }}
      </p>

      <p class="switch-auth">
        Веќе имаш профил?
        <router-link to="/login">Најави се</router-link>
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

.primary-btn:disabled,
.google-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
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


