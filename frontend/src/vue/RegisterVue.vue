<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import axios from "../axios";

const router = useRouter();

const username = ref("");
const password = ref("");
const showPassword = ref(false);
const loading = ref(false);

const register = async () => {
  try {
    loading.value = true;

    await axios.post("/api/auth/register", {
      username: username.value,
      password: password.value
    });

    alert("Register Success 🎉");
    router.push("/login");

  } catch (error) {
    alert("Register Failed");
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
        Create Account
      </h2>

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
      <!-- Register Button -->
      <button
        @click="register"
        :disabled="loading"
        class="w-full py-3 bg-purple-600 rounded-xl font-semibold shadow-lg hover:shadow-purple-500/40 hover:scale-[1.02] transition duration-300 disabled:opacity-50"
      >
        {{ loading ? "Registering..." : "Register" }}
      </button>

      <!-- Back to Login -->
      <p class="text-center text-gray-400 mt-6 text-sm">
        Already have an account?
        <span
          @click="router.push('/login')"
          class="text-purple-400 hover:underline cursor-pointer"
        >
          Login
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
