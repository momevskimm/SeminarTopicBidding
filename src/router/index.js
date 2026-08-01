import { createRouter, createWebHistory } from "vue-router";
import { db } from "../firebase";
import { doc, getDoc } from "firebase/firestore";
import { waitForAuth } from "./authReady";

import Landing from "../pages/Landing.vue";
import Login from "../pages/Login.vue";
import Register from "../pages/Register.vue";
import Seminars from "../pages/Seminars.vue";
import SeminarDetails from "../pages/SeminarApply.vue";
import SeminarPreview from "../pages/SeminarPreview.vue";
import StudentApplications from "../pages/StudentApplications.vue";
import ProfessorDashboard from "../pages/ProfessorDashboard.vue";
import CreateDiplomaTopic from "../pages/CreateDiplomaTopic.vue";
import SeminarApplications from "../pages/SeminarApplications.vue";

const routes = [
    { path: "/", component: Landing },
    { path: "/login", component: Login },
    { path: "/register", component: Register },

    {
        path: "/seminars",
        component: Seminars,
        meta: { requiresAuth: true, role: "student" },
    },
    {
        path: "/seminars/:id",
        component: SeminarPreview,
        meta: { requiresAuth: true, role: "student" },
    },
    {
        path: "/seminars/:id/apply",
        component: SeminarDetails, // твојот apply view
        meta: { requiresAuth: true, role: "student" },
    },

    {
        path: "/seminars/:id/applications",
        component: SeminarApplications,
        meta: { requiresAuth: true, role: "professor" },
    },
    {
        path: "/my-applications",
        component: StudentApplications,
        meta: { requiresAuth: true, role: "student" },
    },
    {
        path: "/professor",
        component: ProfessorDashboard,
        meta: { requiresAuth: true, role: "professor" },
    },
    {
        path: "/professor/create",
        component: CreateDiplomaTopic,
        meta: { requiresAuth: true, role: "professor" },
    },
    {
        path: "/professor/edit/:id",
        component: CreateDiplomaTopic,
        meta: { requiresAuth: true, role: "professor" },
    },


    { path: "/:pathMatch(.*)*", redirect: "/" },
];

const router = createRouter({
    history: createWebHistory(),
    routes,
});

router.beforeEach(async (to, from, next) => {
    const user = await waitForAuth();

    // 1️⃣ Route бара auth, а нема логираn user
    if (to.meta.requiresAuth && !user) {
        return next("/login");
    }

    // Ако нема логираn user и рутата не бара auth → пушти
    if (!user) {
        return next();
    }

    try {
        // 2️⃣ Провери Firestore профил
        const snap = await getDoc(doc(db, "users", user.uid));

        // Ако нема profile → дозволи САМО register
        if (!snap.exists()) {
            if (to.path !== "/register") {
                return next("/register");
            }
            return next();
        }

        const role = snap.data().role;

        // 3️⃣ Најавен корисник не треба да гледа landing/login/register
        if (["/", "/login", "/register"].includes(to.path)) {
            return next(role === "student" ? "/seminars" : "/professor");
        }

        // 4️⃣ Role-based access
        if (to.meta.role && role !== to.meta.role) {
            return next("/login");
        }

        next();
    } catch (err) {
        // Firestore недостапен / permission denied → не рушиме навигација,
        // само враќаме на login со порака
        console.error("Router guard error:", err.message);
        if (to.path !== "/login") {
            return next("/login");
        }
        next();
    }
});


export default router;
