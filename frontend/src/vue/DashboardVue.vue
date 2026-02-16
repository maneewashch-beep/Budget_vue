<script setup>
import { onMounted, ref } from "vue";
import axios from "../axios";
import { useRouter } from "vue-router";

const router = useRouter();
const loading = ref(true);
const user = ref(null);

const summary = ref({
  totalIncome: 0,
  totalExpense: 0,
  balance: 0
});

const transactions = ref([]);

const title = ref("");
const amount = ref("");
const type = ref("income");

// ===== EDIT =====
const editModal = ref(false);
const editData = ref({
  id: null,
  title: "",
  amount: 0,
  type: "income"
});


const formatMoney = (num) => {
  return new Intl.NumberFormat("th-TH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(num);
};

const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  router.push("/login");
};

// ================= FETCH =================
const fetchTransactions = async () => {
  const res = await axios.get("/api/transactions");
  transactions.value = res.data;
};

const fetchSummary = async () => {
  const res = await axios.get("/api/dashboard/summary");
  summary.value = res.data;
};

// ================= CREATE =================
const addTransaction = async () => {
  if (!title.value || !amount.value) return;

  await axios.post("/api/transactions", {
    title: title.value,
    amount: amount.value,
    type: type.value
  });

  title.value = "";
  amount.value = "";

  await fetchTransactions();
  await fetchSummary();
};

// ================= DELETE =================
const deleteTransaction = async (id) => {
  await axios.delete(`/api/transactions/${id}`);
  await fetchTransactions();
  await fetchSummary();
};

const openEdit = (item) => {
  editData.value = {
    id: item.id,
    title: item.title,
    amount: item.amount,
    type: item.type
  };

  editModal.value = true;
};


const updateTransaction = async () => {
  await axios.put(`/api/transactions/${editData.value.id}`, {
    title: editData.value.title,
    amount: editData.value.amount,
    type: editData.value.type
  });

  editModal.value = false;

  await fetchTransactions();
  await fetchSummary();
};

onMounted(async () => {
  try {
    const profileRes = await axios.get("/api/profile");
    user.value = profileRes.data.user;

    await fetchSummary();
    await fetchTransactions();

  } catch (err) {
    localStorage.removeItem("token");
    router.push("/login");
  } finally {
    loading.value = false;
  }
});


</script>

<template>
  <div class="relative min-h-screen overflow-hidden bg-gradient-to-br from-black via-gray-950 to-gray-900 text-white p-8">

    <!-- Glow -->
    <div class="absolute w-96 h-96 bg-purple-600/20 blur-3xl rounded-full -top-20 -left-20 animate-pulse"></div>
    <div class="absolute w-96 h-96 bg-pink-600/20 blur-3xl rounded-full bottom-0 right-0 animate-pulse"></div>

    <div v-if="!loading && user" class="relative max-w-6xl mx-auto">

      <!-- Header -->
      <div class="flex justify-between items-center mb-12">
        <div>
          <h2 class="text-4xl font-extrabold text-purple-400">
            Welcome, {{ user.username }}
          </h2>
          <p class="text-gray-400 mt-2">
            Manage your financial records
          </p>
        </div>

        <button
          @click="logout"
          class="bg-purple-600 hover:bg-purple-700 px-5 py-2 rounded-xl shadow-lg hover:shadow-purple-500/40 transition"
        >
          Logout
        </button>
      </div>

      <!-- Summary Cards -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">

        <div class="glass-card border-green-500/30">
          <h3 class="card-title">Total Income</h3>
          <p class="card-amount text-green-400">
            ฿ {{ formatMoney(summary.totalIncome) }}
          </p>
        </div>

        <div class="glass-card border-red-500/30">
          <h3 class="card-title">Total Expense</h3>
          <p class="card-amount text-red-400">
            ฿ {{ formatMoney(summary.totalExpense) }}
          </p>
        </div>

        <div class="glass-card border-purple-500/30">
          <h3 class="card-title">Balance</h3>
          <p class="card-amount text-purple-400">
            ฿ {{ formatMoney(summary.balance) }}
          </p>
        </div>

      </div>

      <!-- Add Transaction -->
      <div class="glass-card mb-8">
        <h3 class="text-xl text-purple-400 mb-6 font-semibold">
          Add Transaction
        </h3>

        <div class="grid md:grid-cols-4 gap-4">

          <input
            v-model="title"
            placeholder="Title"
            class="input-style"
          />

          <input
            v-model="amount"
            type="number"
            placeholder="Amount"
            class="input-style"
          />

          <select
            v-model="type"
            class="input-style"
          >
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>

          <button
            @click="addTransaction"
            class="bg-purple-600 hover:bg-purple-700 rounded-xl font-semibold transition"
          >
            Add
          </button>

        </div>
      </div>

      <transition name="fade-scale">
        <div
          v-if="editModal"
          class="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50"
        >
          <div class="glass-card w-[450px]">

            <h3 class="text-2xl text-purple-400 mb-6 font-bold">
              Edit Transaction
            </h3>

            <div class="space-y-4">

              <input
                v-model="editData.title"
                class="input-style w-full"
              />

              <input
                v-model="editData.amount"
                type="number"
                class="input-style w-full"
              />

              <select
                v-model="editData.type"
                class="input-style w-full"
              >
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>

            </div>

            <div class="flex justify-end gap-4 mt-6">
              <button
                @click="editModal=false"
                class="px-4 py-2 bg-gray-700 rounded-xl"
              >
                Cancel
              </button>

              <button
                @click="updateTransaction"
                class="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-xl"
              >
                Save
              </button>
            </div>

          </div>
        </div>
      </transition>
      <!-- Transactions Table -->
      <div class="glass-card overflow-hidden">
        <table class="w-full text-left">
          <thead class="bg-gray-900/60">
            <tr>
              <th class="p-4">Title</th>
              <th class="p-4">Amount</th>
              <th class="p-4">Type</th>
              <th class="p-4">Action</th>
            </tr>
          </thead>

          <tbody>
            <tr
              v-for="item in transactions"
              :key="item.id"
              class="border-t border-gray-700 hover:bg-gray-900/50 transition"
            >
              <td class="p-4">{{ item.title }}</td>

              <td class="p-4">
                ฿ {{ formatMoney(item.amount) }}
              </td>

              <td class="p-4">
                <span
                  :class="item.type === 'income'
                    ? 'text-green-400'
                    : 'text-red-400'"
                >
                  {{ item.type }}
                </span>
              </td>

             <td class="p-4 space-x-4">
                <button
                  @click="openEdit(item)"
                  class="text-yellow-400 hover:text-yellow-500 transition"
                >
                  Edit
                </button>

                <button
                  @click="deleteTransaction(item.id)"
                  class="text-red-400 hover:text-red-500 transition"
                >
                  Delete
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    
    <!-- Loading -->
    <div v-else class="flex items-center justify-center h-screen">
      <p class="text-gray-400 text-xl animate-pulse">
        Loading dashboard...
      </p>
    </div>

  </div>
</template>

<style scoped>
.glass-card {
  @apply bg-gray-800/60 backdrop-blur-xl border border-purple-500/20 rounded-2xl p-8 shadow-lg transition hover:shadow-purple-500/30;
}

.card-title {
  @apply text-gray-400 text-sm uppercase tracking-wider;
}

.card-amount {
  @apply text-3xl font-bold mt-4;
}

.input-style {
  @apply px-4 py-2 bg-gray-900 border border-gray-700 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none;
}
.fade-scale-enter-active,
.fade-scale-leave-active {
  transition: all 0.25s ease;
}

.fade-scale-enter-from,
.fade-scale-leave-to {
  opacity: 0;
  transform: scale(0.95);
}

</style>
