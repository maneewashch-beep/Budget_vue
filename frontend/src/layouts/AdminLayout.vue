<script setup>
import Navbar from '../components/Navbar.vue';
import { useRouter } from "vue-router";

const router = useRouter();

const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  router.push("/login");
};
</script>

<template>
    <div class="min-h-screen bg-black text-white">
        <Navbar />
        <router-view />
    </div>
</template>