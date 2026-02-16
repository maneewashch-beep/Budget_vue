<script setup>
import { useRouter } from "vue-router";
import { ref, onMounted, onUnmounted } from "vue";

const router = useRouter();

const slides = [
  "/images/1.jpg",
  "/images/2.jpg",
  "/images/3.jpg",
  "/images/4.jpg",
  "/images/5.jpg",
  "/images/6.jpg",
  "/images/7.jpg"
];

const currentIndex = ref(0);
let interval = null;

const nextSlide = () => {
  currentIndex.value = (currentIndex.value + 1) % slides.length;
};

onMounted(() => {
  interval = setInterval(nextSlide, 5000);
});

onUnmounted(() => {
  clearInterval(interval);
});
</script>

<template>
  <div class="relative min-h-screen overflow-hidden text-white flex flex-col items-center justify-center">

    <!-- 🔥 Background Slider -->
    <div class="absolute inset-0 w-full h-full overflow-hidden">

      <div
        class="flex transition-transform duration-1000 ease-in-out h-full"
        :style="{ transform: `translateX(-${currentIndex * 100}%)` }"
      >
        <img
          v-for="(slide, index) in slides"
          :key="index"
          :src="slide"
          class="w-full h-full object-cover flex-shrink-0 opacity-50"
        />
      </div>

      <!-- Dark Overlay -->
      <div class="absolute inset-0 bg-black/80"></div>
    </div>

    <!-- 🔥 Content -->
    <div class="relative z-10 text-center px-6">

      <h1 class="text-4xl md:text-6xl font-extrabold text-purple-400 drop-shadow-2xl animate-fadeIn">
        โครงการ ICT Challenge 2025
      </h1>

      <p class="text-xl md:text-2xl mt-6 text-gray-300 animate-fadeIn delay-200">
        ด้วยโปรแกรม Kahoot ประจำปีการศึกษา 2568
      </p>

      <!-- Buttons -->
      <div class="mt-10 space-x-6 animate-fadeIn delay-500">

        <button
          @click="router.push('/login')"
          class="px-10 py-3 bg-purple-600 rounded-2xl font-semibold shadow-lg hover:shadow-purple-500/40 hover:scale-105 transition duration-300"
        >
          Login
        </button>

        <button
          @click="router.push('/register')"
          class="px-10 py-3 bg-gray-700 rounded-2xl font-semibold hover:bg-gray-600 hover:scale-105 transition duration-300"
        >
          Register
        </button>

      </div>

    </div>

  </div>
</template>

<style scoped>
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fadeIn {
  animation: fadeIn 1.5s ease forwards;
}
</style>
