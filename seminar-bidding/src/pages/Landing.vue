<script setup>
import { useRouter } from "vue-router";

const router = useRouter();

const goRegister = (role) => {
  router.push({ path: "/register", query: { role } });
};
</script>

<template>
  <div class="landing">
    <header class="topbar">
      <span class="logotype">ИндексБид</span>
      <div class="topbar-actions">
        <router-link to="/login" class="link">Најави се</router-link>
      </div>
    </header>

    <section class="hero">
      <p class="eyebrow">Систем за дипломски трудови</p>
      <h1>
        Наддавање за тема кај<br />
        твојот идеален ментор
      </h1>
      <p class="lede">
        Студентите аплицираат за теми за дипломски труд, професорите ги
        прегледуваат пријавите и доделуваат. Едно место, две улоги.
      </p>
    </section>

    <section class="roles">
      <div class="role-card">
        <p class="role-tag">За студенти</p>
        <h3>Пронајди тема и аплицирај</h3>
        <p class="role-desc">
          Прегледувај отворени теми по професор, следи го статусот на
          твоите пријави и добиј известување штом ќе бидеш доделен.
        </p>
        <div class="role-actions">
          <router-link to="/login" class="btn btn-primary">
            Најави се
          </router-link>
          <button class="btn-link" @click="goRegister('student')">
            Немаш профил? Регистрирај се
          </button>
        </div>
      </div>

      <div class="role-card">
        <p class="role-tag">За професори</p>
        <h3>Управувај со твоите теми</h3>
        <p class="role-desc">
          Додади теми за дипломски труд, прегледувај пријавени студенти
          и додели тема со еден клик.
        </p>
        <div class="role-actions">
          <router-link to="/login" class="btn btn-primary">
            Најави се
          </router-link>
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
  background: var(--forest);
}

.logotype {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 20px;
  color: var(--brass);
}

.link {
  color: #efeae0;
  font-size: 14px;
  text-decoration: none;
  border-bottom: 1px solid var(--brass);
  padding-bottom: 2px;
}

.hero {
  padding: 72px 40px 48px;
  max-width: 720px;
}

.eyebrow {
  font-family: var(--font-mono);
  font-size: 12px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--brass);
  margin: 0 0 16px;
}

.hero h1 {
  font-size: 40px;
  line-height: 1.2;
  margin-bottom: 20px;
}

.lede {
  font-size: 16px;
  color: var(--ink-soft);
  line-height: 1.6;
  max-width: 520px;
  margin: 0;
}

.roles {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  padding: 0 40px 72px;
  flex: 1;
}

.role-card {
  background: var(--surface);
  border: 0.5px solid var(--border);
  border-radius: 2px;
  padding: 32px;
  display: flex;
  flex-direction: column;
}

.role-tag {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--olive);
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
  font-weight: 500;
  padding: 10px 20px;
  border-radius: 2px;
  text-decoration: none;
  border: 1px solid var(--forest);
}

.btn-primary {
  background: var(--forest);
  color: var(--bg);
}

.btn-primary:hover {
  background: var(--forest-dark);
}

.btn-link {
  background: none;
  border: none;
  font-size: 13px;
  color: var(--olive);
  padding: 0;
  border-bottom: 1px solid var(--olive);
}

.foot {
  padding: 20px 40px;
  border-top: 0.5px solid var(--border);
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--olive);
}

@media (max-width: 720px) {
  .roles {
    grid-template-columns: 1fr;
  }
  .hero h1 {
    font-size: 30px;
  }
}
</style>
