import { createRouter, createWebHistory } from "vue-router";

import IndexVue from "../vue/IndexVue.vue";
import LoginVue from "../vue/LoginVue.vue";
import RegisterVue from "../vue/RegisterVue.vue";
import MainLayout from "../layouts/MainLayout.vue";
import AdminLayout from "../layouts/AdminLayout.vue";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [

    // ================= PUBLIC =================
    {
      path: "/",
      component: IndexVue
    },
    {
      path: "/login",
      component: LoginVue
    },
    {
      path: "/register",
      component: RegisterVue
    },

    // ================= USER =================
    {
      path: "/",
      component: MainLayout,
      meta: { requiresAuth: true },
      children: [
        {
          path: "dashboard",
          component: () => import("../vue/DashboardVue.vue"),
          meta: { requiresAuth: true, role: "user" }
        }
      ]
    },

    // ================= ADMIN =================
    {
      path: "/admin",
      component: AdminLayout,
      meta: { requiresAuth: true, role: "admin" },
      children: [
        {
          path: "",
          component: () => import("../vue/AdminDashboard.vue")
        }
      ]
    }

  ]
});


// ================= ROUTE GUARD =================
router.beforeEach((to, from, next) => {

  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  // ถ้า route ต้อง login แต่ไม่มี token
  if (to.meta.requiresAuth && !token) {
    return next("/login");
  }

  // ถ้ามี role กำหนด และ role ไม่ตรง
  if (to.meta.role && to.meta.role !== role) {

    // ถ้า user พยายามเข้า admin
    if (role === "user") {
      return next("/dashboard");
    }

    return next("/login");
  }

  next();
});

export default router;
