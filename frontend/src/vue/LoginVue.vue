<script setup>
import { ref } from "vue";
import axios from "../axios";
import { useRouter } from "vue-router";

const router = useRouter();

const username = ref("");
const password = ref("");
const error = ref("");
const showPassword = ref(false);
const loading = ref(false);

const handlelogin = async () => {
  error.value = "";

  try {
    loading.value = true;

    const response = await axios.post("/api/auth/login", {
      username: username.value.trim(),
      password: password.value.trim(),
    });

    localStorage.setItem("token", response.data.token);
    localStorage.setItem("role", response.data.role);

    if (response.data.role === "admin") {
      router.push("/admin");
    } else {
      router.push("/dashboard");
    }

  } catch (err) {
    error.value = err.response?.data?.message || "Login failed";
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <div class="relative min-h-screen flex items-center justify-center bg-black overflow-hidden text-white">

    <!-- Background Glow -->
    <div class="absolute w-[500px] h-[500px] bg-purple-600 opacity-20 blur-[150px] rounded-full -top-32 -left-32 animate-pulse"></div>
    <div class="absolute w-[400px] h-[400px] bg-indigo-600 opacity-20 blur-[150px] rounded-full bottom-0 right-0 animate-pulse"></div>

    <!-- Card -->
    <div class="relative z-10 bg-white/5 backdrop-blur-lg border border-purple-500/30 p-10 rounded-3xl w-96 shadow-2xl">
      <h2 class="text-3xl font-bold text-purple-400 mb-8 text-center">
        Login
      </h2>

      <form @submit.prevent="handlelogin">

        <!-- Username -->
        <div class="mb-5">
          <label class="text-sm text-gray-400">Username</label>
          <input
            v-model="username"
            type="text"
            placeholder="Enter username"
            class="w-full mt-2 px-4 py-3 bg-gray-900 border border-gray-700 rounded-xl focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-600 transition"
          />
        </div>

        <!-- Password -->
        <div class="mb-6 relative">
          <label class="text-sm text-gray-400">Password</label>

          <input
            v-model="password"
            :type="showPassword ? 'text' : 'password'"
            placeholder="Enter password"
            class="w-full mt-2 px-4 py-3 bg-gray-900 border border-gray-700 rounded-xl focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-600 transition"
          />

          <button
            type="button"
            @click="showPassword = !showPassword"
            class="absolute right-3 top-11 text-gray-400 hover:text-purple-400 text-sm"
          >
            {{ showPassword ? "Hide" : "Show" }}
          </button>
        </div>

        <!-- Error -->
        <p v-if="error" class="text-red-400 text-sm mb-4 text-center">
          {{ error }}
        </p>

        <!-- Login Button -->
        <button
          type="submit"
          :disabled="loading"
          class="w-full py-3 bg-purple-600 rounded-xl font-semibold shadow-lg hover:shadow-purple-500/40 hover:scale-[1.02] transition duration-300 disabled:opacity-50"
        >
          {{ loading ? "Logging in..." : "Login" }}
        </button>

      </form>

      <!-- Link to Register -->
      <p class="text-center text-gray-400 mt-6 text-sm">
        Don't have an account?
        <span
          @click="router.push('/register')"
          class="text-purple-400 hover:underline cursor-pointer"
        >
          Register
        </span>
      </p>
      <p class="text-center text-gray-400 mt-6 text-sm">
        Back to Home
        <span
          @click="router.push('/')"
          class="text-purple-400 hover:underline cursor-pointer"
        >
          Click here
        </span>
      </p>
    </div>

  </div>
</template>
