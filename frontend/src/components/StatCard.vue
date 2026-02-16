<script setup>
import { onMounted, ref } from "vue";
import axios from "../axios";

const summary = ref({
  totalIncome: 0,
  totalExpense: 0,
  balance: 0
});

onMounted(async () => {
  const token = localStorage.getItem("token");

  const res = await axios.get("/api/admin/summary", {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  summary.value = res.data;
});
</script>

<template>
  <div class="p-6 bg-gray-100 min-h-screen">
    <h1 class="text-2xl font-bold mb-6">Admin Dashboard</h1>

    <div class="grid md:grid-cols-3 gap-6">
      
      <!-- Income -->
      <div class="bg-white p-6 rounded-xl shadow hover:shadow-lg transition">
        <h2 class="text-gray-500 text-sm">Total Income</h2>
        <p class="text-2xl font-bold text-green-600 mt-2">
          ฿ {{ summary.totalIncome }}
        </p>
      </div>

      <!-- Expense -->
      <div class="bg-white p-6 rounded-xl shadow hover:shadow-lg transition">
        <h2 class="text-gray-500 text-sm">Total Expense</h2>
        <p class="text-2xl font-bold text-red-600 mt-2">
          ฿ {{ summary.totalExpense }}
        </p>
      </div>

      <!-- Balance -->
      <div class="bg-white p-6 rounded-xl shadow hover:shadow-lg transition">
        <h2 class="text-gray-500 text-sm">Balance</h2>
        <p class="text-2xl font-bold text-blue-600 mt-2">
          ฿ {{ summary.balance }}
        </p>
      </div>

    </div>
  </div>
</template>
