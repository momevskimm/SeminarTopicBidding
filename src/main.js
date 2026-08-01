import { createApp } from "vue";
import App from "./App.vue";
import router from "./router";
import "../src/style.css"

if (localStorage.getItem("theme") === "dark") {
    document.documentElement.classList.add("dark");
}

createApp(App)
    .use(router)
    .mount("#app");
