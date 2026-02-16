<script setup>
import { useRouter } from "vue-router";
import { computed, ref } from "vue";

const router = useRouter();
const dropdownOpen = ref(false);

const user = computed(() => {
  const storedUser = localStorage.getItem("user");

  if (!storedUser || storedUser === "undefined") {
    return null;
  }

  try {
    return JSON.parse(storedUser);
  } catch (error) {
    return null;
  }
});

const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  router.push("/login");
};
</script>

<template>
  <nav
    class="sticky top-0 z-50 bg-gray-900/70 backdrop-blur-xl border-b border-purple-500/20 shadow-lg"
  >
    <div
      class="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center text-white"
    >
      <!-- Logo -->
      <h3
        class="text-2xl font-extrabold bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent tracking-wide"
      >
        Budget System
      </h3>

      <!-- User Section -->
      <div v-if="user" class="relative flex items-center gap-4">
        
        <!-- Avatar -->
        <div
          @click="dropdownOpen = !dropdownOpen"
          class="flex items-center gap-3 cursor-pointer group"
        >
          <div
            class="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center font-bold shadow-lg group-hover:scale-105 transition"
          >
            {{ user.username.charAt(0).toUpperCase() }}
          </div>

          <div class="hidden md:block text-right">
            <p class="text-sm font-semibold text-white">
              {{ user.username }}
            </p>
            <p class="text-xs text-purple-400 uppercase tracking-wide">
              {{ user.role }}
            </p>
          </div>
        </div>

        <!-- Dropdown -->
        <transition name="fade">
          <div
            v-if="dropdownOpen"
            class="absolute right-0 top-14 w-48 bg-gray-800/90 backdrop-blur-xl border border-purple-500/20 rounded-xl shadow-xl p-3"
          >
            <p class="text-sm text-gray-300 mb-2">
              Signed in as
            </p>

            <p class="text-purple-400 font-semibold mb-3">
              {{ user.username }}
            </p>

            <button
              @click="logout"
              class="w-full bg-purple-600 hover:bg-purple-700 transition px-4 py-2 rounded-lg text-sm"
            >
              Logout
            </button>
          </div>
        </transition>

      </div>
    </div>
  </nav>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: all 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(-5px);
}
</style>
