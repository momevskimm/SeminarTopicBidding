<script setup>
import { computed } from "vue";
import { useRoute } from "vue-router";
import Navbar from "./components/Navbar.vue";

const route = useRoute();

// navbar се крие на landing, login и register
const showNavbar = computed(() => {
  return !["/", "/login", "/register"].includes(route.path);
});
</script>

<template>
  <Navbar v-if="showNavbar" />
  <router-view />
</template>
