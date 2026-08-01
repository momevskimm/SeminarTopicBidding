<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { db } from "../firebase";
import {
  collection,
  query,
  where,
  getCountFromServer,
} from "firebase/firestore";

const router = useRouter();

const stats = ref({ topics: null, professors: null, applications: null });
const isDark = ref(false);

const toggleDark = () => {
  isDark.value = !isDark.value;
  document.documentElement.classList.toggle("dark", isDark.value);
  localStorage.setItem("theme", isDark.value ? "dark" : "light");
};

const goRegister = (role) => {
  router.push({ path: "/register", query: { role } });
};

onMounted(async () => {
  isDark.value = document.documentElement.classList.contains("dark");

  try {
    const [topicsSnap, profSnap, appsSnap] = await Promise.all([
      getCountFromServer(collection(db, "seminars")),
      getCountFromServer(
        query(collection(db, "users"), where("role", "==", "professor"))
      ),
      getCountFromServer(collection(db, "applications")),
    ]);

    stats.value = {
      topics: topicsSnap.data().count,
      professors: profSnap.data().count,
      applications: appsSnap.data().count,
    };
  } catch (e) {
    // тивко без статистики ако rules/офлајн блокираат
    console.error(e);
  }
});
</script>

<template>
  <div class="landing">
    <header class="topbar">
      <span class="logotype">ИндексБид</span>
      <div class="topbar-actions">
        <button class="icon-btn" @click="toggleDark">{{ isDark ? "☀️" : "🌙" }}</button>
        <router-link to="/login" class="link">Најави се</router-link>
      </div>
    </header>

    <section class="hero">
      <h1>
        Дипломски трудови<br />
        на едно место.
      </h1>
      <p class="lede">
        Изберете тема. Аплицирајте. Наддавајте се со вашите квалификации.
      </p>

      <router-link to="/seminars" class="btn btn-primary">
        Прегледај теми
      </router-link>

      <div class="stats">
        <div class="stat">
          <span class="stat-num">{{ stats.topics ?? "—" }}</span>
          <span class="stat-label">активни теми</span>
        </div>
        <div class="stat">
          <span class="stat-num">{{ stats.professors ?? "—" }}</span>
          <span class="stat-label">професори</span>
        </div>
        <div class="stat">
          <span class="stat-num">{{ stats.applications ?? "—" }}</span>
          <span class="stat-label">вкупно апликации</span>
        </div>
      </div>
    </section>

    <section class="how">
      <h2>Како функционира?</h2>
      <div class="steps">
        <div class="step">
          <span class="step-num">1</span>
          <p>Професорот објавува тема</p>
        </div>
        <div class="arrow">→</div>
        <div class="step">
          <span class="step-num">2</span>
          <p>Студентите аплицираат</p>
        </div>
        <div class="arrow">→</div>
        <div class="step">
          <span class="step-num">3</span>
          <p>Професорот ги разгледува</p>
        </div>
        <div class="arrow">→</div>
        <div class="step">
          <span class="step-num">4</span>
          <p>Избира победник</p>
        </div>
      </div>
    </section>

    <section class="roles">
      <div class="role-card">
        <p class="role-tag">За студенти</p>
        <h3>Пронајди тема и аплицирај</h3>
        <p class="role-desc">
          Прегледувај отворени теми, следи го статусот на твоите пријави
          и добиј известување штом ќе бидеш доделен.
        </p>
        <div class="role-actions">
          <router-link to="/login" class="btn btn-primary">Најави се</router-link>
          <button class="btn-link" @click="goRegister('student')">
            Немаш профил? Регистрирај се
          </button>
        </div>
      </div>

      <div class="role-card">
        <p class="role-tag">За професори</p>
        <h3>Управувај со твоите теми</h3>
        <p class="role-desc">
          Додади теми, прегледувај пријавени студенти и додели тема
          со еден клик.
        </p>
        <div class="role-actions">
          <router-link to="/login" class="btn btn-primary">Најави се</router-link>
          <button class="btn-link" @click="goRegister('professor')">
            Немаш профил? Регистрирај се
          </button>
        </div>
      </div>
    </section>

    <footer class="foot">
      <span>ИндексБид · Факултет за информатички науки</span>
    </footer>
  </div>
</template>

<style scoped>
.landing {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.topbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 40px;
  border-bottom: 1px solid var(--border);
}

.logotype {
  font-weight: 700;
  font-size: 18px;
}

.link {
  font-size: 14px;
  text-decoration: none;
  color: var(--ink);
}

.topbar-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.icon-btn {
  background: none;
  border: none;
  font-size: 15px;
  padding: 4px;
}

.hero {
  padding: 88px 40px 56px;
  max-width: 720px;
}

.hero h1 {
  font-size: 44px;
  line-height: 1.15;
  margin-bottom: 18px;
  letter-spacing: -0.02em;
}

.lede {
  font-size: 17px;
  color: var(--ink-soft);
  line-height: 1.6;
  max-width: 480px;
  margin: 0 0 28px;
}

.stats {
  display: flex;
  gap: 40px;
  margin-top: 48px;
}

.stat {
  display: flex;
  flex-direction: column;
}

.stat-num {
  font-size: 28px;
  font-weight: 700;
}

.stat-label {
  font-size: 13px;
  color: var(--ink-soft);
}

.how {
  padding: 56px 40px;
  background: var(--surface-2);
}

.how h2 {
  font-size: 22px;
  margin-bottom: 32px;
}

.steps {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.step {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 20px;
  min-width: 160px;
  flex: 1;
}

.step-num {
  display: inline-flex;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: var(--accent-soft);
  color: var(--accent);
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 700;
  margin-bottom: 12px;
}

.step p {
  margin: 0;
  font-size: 14px;
}

.arrow {
  color: var(--ink-soft);
  font-size: 18px;
}

.roles {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  padding: 56px 40px;
  flex: 1;
}

.role-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 32px;
  display: flex;
  flex-direction: column;
}

.role-tag {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--accent);
  margin: 0 0 10px;
}

.role-card h3 {
  font-size: 20px;
  margin-bottom: 12px;
}

.role-desc {
  font-size: 14px;
  color: var(--ink-soft);
  line-height: 1.6;
  margin: 0 0 28px;
  flex: 1;
}

.role-actions {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
}

.btn {
  display: inline-block;
  font-size: 14px;
  font-weight: 600;
  padding: 11px 22px;
  border-radius: var(--radius-sm);
  text-decoration: none;
}

.btn-primary {
  background: var(--accent);
  color: white;
}

.btn-primary:hover {
  background: var(--accent-dark);
}

.btn-link {
  background: none;
  border: none;
  font-size: 13px;
  color: var(--ink-soft);
  padding: 0;
  text-decoration: underline;
}

.foot {
  padding: 20px 40px;
  border-top: 1px solid var(--border);
  font-size: 12px;
  color: var(--ink-soft);
}

@media (max-width: 720px) {
  .roles {
    grid-template-columns: 1fr;
  }
  .hero h1 {
    font-size: 32px;
  }
}
</style>
