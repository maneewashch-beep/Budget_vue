<script setup>
import { onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import axios from "../axios";

const router = useRouter();
const loading = ref(true);

const summary = ref({
  totalIncome: 0,
  totalExpense: 0,
  balance: 0
});

const users = ref([]);
const transactions = ref([]);

const editModal = ref(false);
const editData = ref({});

const userEditModal = ref(false);
const resetPasswordModal = ref(false);
const confirmModal = ref(false);

const selectedUser = ref({});
const newPassword = ref("");

const confirmAction = ref(null);
const confirmMessage = ref("");

const formatMoney = (num) => {
  return new Intl.NumberFormat("th-TH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(num || 0);
};

const logout = () => {
  localStorage.removeItem("token");
  router.push("/login");
};

const fetchSummary = async () => {
  const res = await axios.get("/api/admin/summary");
  summary.value = res.data;
};

const fetchUsers = async () => {
  const res = await axios.get("/api/admin/users");
  users.value = res.data;
};

const fetchTransactions = async () => {
  const res = await axios.get("/api/admin/transactions");
  transactions.value = res.data;
};

const deleteUser = (id) => {
  openConfirm("Delete this user?", async () => {
    await axios.delete(`/api/admin/users/${id}`);
    fetchUsers();
  });
};

const deleteTransaction = (id) => {
  openConfirm("Delete this transaction?", async () => {
    await axios.delete(`/api/admin/transactions/${id}`);
    fetchTransactions();
    fetchSummary()
  });
};


const openEdit = (item) => {
  editData.value = { ...item };
  editModal.value = true;
};

const updateTransaction = async () => {
  await axios.put(
    `/api/admin/transactions/${editData.value.id}`,
    editData.value
  );
  editModal.value = false;
  fetchTransactions();
  fetchSummary(); 
};

const openUserEdit = (user) => {
  selectedUser.value = { ...user };
  userEditModal.value = true;
};

const updateUser = async () => {
  await axios.put(`/api/admin/users/${selectedUser.value.id}`, {
    username: selectedUser.value.username,
    role: selectedUser.value.role
  });

  userEditModal.value = false;
  fetchUsers();
};

const openResetPassword = (user) => {
  selectedUser.value = user;
  newPassword.value = "";
  resetPasswordModal.value = true;
};

const resetPassword = async () => {
  await axios.put(`/api/admin/users/${selectedUser.value.id}/password`, {
    password: newPassword.value
  });

  resetPasswordModal.value = false;
};

const openConfirm = (message, action) => {
  confirmMessage.value = message;
  confirmAction.value = action;
  confirmModal.value = true;
};

const confirmYes = async () => {
  if (confirmAction.value) {
    await confirmAction.value();
  }
  confirmModal.value = false;
};

onMounted(async () => {
  try {
    await fetchSummary();
    await fetchUsers();
    await fetchTransactions();
  } catch (err) {
    logout();
  } finally {
    loading.value = false;
  }
});

const activeTab = ref("overview"); 
// overview | users | transactions

const tabClass = (tab) => {
  return activeTab.value === tab
    ? "tab-btn active-tab"
    : "tab-btn";
};

</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-black via-gray-950 to-gray-900 text-white px-12 py-10">

    <div class="max-w-7xl mx-auto">

      <!-- Header -->
      <div class="flex justify-between items-center mb-12">
        <div>
          <h1 class="text-4xl font-extrabold text-purple-400">
            Admin Dashboard
          </h1>
          <p class="text-gray-400 mt-2">
            System Management Panel
          </p>
        </div>

        <button
          @click="logout"
          class="bg-purple-600 hover:bg-purple-700 px-5 py-2 rounded-xl"
        >
          Logout
        </button>
      </div>

      <!-- Admin Navigation Tabs -->
      <div class="flex gap-4 mb-12">
        <button
          @click="activeTab = 'overview'"
          :class="tabClass('overview')"
        >
          Overview
        </button>

        <button
          @click="activeTab = 'users'"
          :class="tabClass('users')"
        >
          Manage Users
        </button>

        <button
          @click="activeTab = 'transactions'"
          :class="tabClass('transactions')"
        >
          Manage Transactions
        </button>
      </div>

      <!-- Summary -->
      <div v-if="activeTab === 'overview'" class="grid md:grid-cols-3 gap-8 mb-16">

        <div class="card border-green-500/30">
          <h3 class="card-title">Total Income</h3>
          <p class="card-amount text-green-400">
            ฿ {{ formatMoney(summary.totalIncome) }}
          </p>
        </div>

        <div class="card border-red-500/30">
          <h3 class="card-title">Total Expense</h3>
          <p class="card-amount text-red-400">
            ฿ {{ formatMoney(summary.totalExpense) }}
          </p>
        </div>

        <div class="card border-purple-500/30">
          <h3 class="card-title">Balance</h3>
          <p class="card-amount text-purple-400">
            ฿ {{ formatMoney(summary.balance) }}
          </p>
        </div>

      </div>

      <!-- User Management -->
      <div v-if="activeTab === 'users'" class="relative max-w-6xl mx-auto mt-16">
        <h2 class="text-2xl font-bold text-purple-400 mb-6">Manage Users</h2>

        <div class="glass-card">
          <table class="w-full text-left">
            <thead>
              <tr>
                <th class="p-3">ID</th>
                <th class="p-3">Username</th>
                <th class="p-3">Role</th>
                <th class="p-3">Action</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="u in users" :key="u.id" class="border-t border-gray-700">
                <td class="p-3">{{ u.id }}</td>
                <td class="p-3">{{ u.username }}</td>
                <td class="p-3">{{ u.role }}</td>
                <td class="p-3">
                </td>
                <td class="p-3 space-x-3">
                  <button @click="openUserEdit(u)" class="text-yellow-400">Edit</button>
                  <button @click="openResetPassword(u)" class="text-blue-400">Reset</button>
                  <button @click="deleteUser(u.id)" class="text-red-400">Delete</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- All Transactions -->
      <div v-if="activeTab === 'transactions'" class="relative max-w-6xl mx-auto mt-16">
        <h2 class="text-2xl font-bold text-purple-400 mb-6">Manage Transactions</h2>

        <div class="glass-card">
          <table class="w-full text-left">
            <thead>
              <tr>
                <th class="p-3">User</th>
                <th class="p-3">Title</th>
                <th class="p-3">Amount</th>
                <th class="p-3">Type</th>
                <th class="p-3">Action</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="t in transactions" :key="t.id" class="border-t border-gray-700">
                <td class="p-3">{{ t.username }}</td>
                <td class="p-3">{{ t.title }}</td>
                <td class="p-3">฿ {{ formatMoney(t.amount) }}</td>
                <td class="p-3">{{ t.type }}</td>
                <td class="p-3 space-x-3">
                  <button @click="openEdit(t)" class="text-yellow-400">Edit</button>
                  <button @click="deleteTransaction(t.id)" class="text-red-400">Delete</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      
      <!-- Luxury Edit Modal -->
      <transition name="fade-scale">
        <div
          v-if="editModal"
          class="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50"
        >
          <div class="luxury-modal">

            <!-- Header -->
            <div class="mb-8">
              <h3 class="text-3xl font-bold gradient-text">
                Edit Transaction
              </h3>
              <p class="text-gray-400 text-sm mt-2">
                Update transaction details
              </p>
            </div>

            <!-- Title -->
            <div class="floating-group">
              <input
                v-model="editData.title"
                required
                class="lux-input"
              />
              <label>Title</label>
            </div>

            <!-- Amount -->
            <div class="floating-group">
              <input
                v-model="editData.amount"
                type="number"
                required
                class="lux-input"
              />
              <label>Amount (฿)</label>
            </div>

            <!-- Type -->
            <div class="floating-group mb-8">
              <select v-model="editData.type" class="lux-select">
                <option value="" disabled>Select Type</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
              <span class="select-arrow">⌄</span>
              <label>Type</label>
            </div>


            <!-- Buttons -->
            <div class="flex justify-end gap-4">
              <button
                @click="editModal=false"
                class="btn-cancel"
              >
                Cancel
              </button>

              <button
                @click="updateTransaction"
                class="btn-primary"
              >
                Save Changes
              </button>
            </div>

          </div>
        </div>
      </transition>

      <transition name="fade-scale">
        <div v-if="userEditModal" class="modal-bg">
          <div class="luxury-modal">
            <h3 class="modal-title">Edit User</h3>

            <div class="floating-group">
              <input v-model="selectedUser.username" class="lux-input" />
              <label>Username</label>
            </div>

            <div class="floating-group mb-8">
              <select v-model="selectedUser.role" class="lux-select">
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>
              <span class="select-arrow">⌄</span>
              <label>Role</label>
            </div>

            <div class="flex justify-end gap-4">
              <button @click="userEditModal=false" class="btn-cancel">Cancel</button>
              <button @click="updateUser" class="btn-primary">Save</button>
            </div>
          </div>
        </div>
      </transition>

      <transition name="fade-scale">
        <div v-if="resetPasswordModal" class="modal-bg">
          <div class="luxury-modal">
            <h3 class="modal-title">Reset Password</h3>

            <div class="floating-group mb-8">
              <input v-model="newPassword" type="password" class="lux-input" />
              <label>New Password</label>
            </div>

            <div class="flex justify-end gap-4">
              <button @click="resetPasswordModal=false" class="btn-cancel">Cancel</button>
              <button @click="resetPassword" class="btn-primary">Reset</button>
            </div>
          </div>
        </div>
      </transition>

      <transition name="fade-scale">
        <div v-if="confirmModal" class="modal-bg">
          <div class="luxury-modal text-center">
            <h3 class="modal-title mb-6">Confirm Action</h3>
            <p class="text-gray-400 mb-8">{{ confirmMessage }}</p>

            <div class="flex justify-center gap-4">
              <button @click="confirmModal=false" class="btn-cancel">
                Cancel
              </button>
              <button @click="confirmYes" class="btn-primary">
                Yes
              </button>
            </div>
          </div>
        </div>
      </transition>

    </div>
  </div>
</template>

<style scoped>
.card {
  @apply bg-gray-800/70 backdrop-blur-md border rounded-2xl p-8 shadow-lg mb-6;
}

.card-title {
  @apply text-gray-400 text-sm uppercase tracking-wider;
}

.card-amount {
  @apply text-3xl font-bold mt-4;
}
/* ===== Modal Container ===== */
.luxury-modal {
  @apply w-[460px] p-10 rounded-3xl relative;
  background: linear-gradient(145deg, #111827, #1f2937);
  border: 1px solid rgba(168, 85, 247, 0.2);
  box-shadow: 0 0 40px rgba(168, 85, 247, 0.15);
}

/* ===== Gradient Text ===== */
.gradient-text {
  background: linear-gradient(90deg, #a855f7, #6366f1);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

/* ===== Floating Input ===== */
.floating-group {
  @apply relative mb-6;
}

.lux-input {
  @apply w-full bg-transparent border-b border-gray-600
  py-3 text-white focus:outline-none focus:border-purple-500
  transition duration-300;
}

.floating-group label {
  @apply absolute left-0 text-gray-500 text-sm transition-all duration-300 pointer-events-none;
  top: 12px;
}

.lux-input:focus + label,
.lux-input:not(:placeholder-shown) + label,
select.lux-input:valid + label {
  top: -10px;
  font-size: 12px;
  color: #a855f7;
}

/* ===== Buttons ===== */
.btn-primary {
  @apply px-6 py-2 rounded-xl font-semibold text-white transition duration-300;
  background: linear-gradient(90deg, #7c3aed, #9333ea);
  box-shadow: 0 5px 20px rgba(147, 51, 234, 0.4);
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(147, 51, 234, 0.6);
}

.btn-cancel {
  @apply px-5 py-2 rounded-xl bg-gray-700 hover:bg-gray-600 transition;
}

/* ===== Animation ===== */
.fade-scale-enter-active,
.fade-scale-leave-active {
  transition: all 0.25s ease;
}

.fade-scale-enter-from,
.fade-scale-leave-to {
  opacity: 0;
  transform: scale(0.95);
}
/* ===== Custom Select ===== */
.lux-select {
  @apply w-full bg-transparent border-b border-gray-600
  py-3 text-white focus:outline-none focus:border-purple-500
  transition duration-300 appearance-none pr-8;
}

.select-arrow {
  position: absolute;
  right: 0;
  top: 14px;
  font-size: 14px;
  color: #a855f7;
  pointer-events: none;
  transition: 0.3s;
}

.lux-select:focus + .select-arrow {
  transform: rotate(180deg);
}

/* Dark dropdown options (browser dependent) */
.lux-select option {
  background: #1f2937;
  color: white;
}
/* ===== Admin Tabs ===== */
.tab-btn {
  @apply px-6 py-2 rounded-xl font-medium transition duration-300;
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.1);
  color: #c4b5fd;
}

.tab-btn:hover {
  background: rgba(168,85,247,0.15);
}

.active-tab {
  background: linear-gradient(90deg, #7c3aed, #9333ea);
  color: white;
  box-shadow: 0 5px 20px rgba(147, 51, 234, 0.4);
}
.modal-bg {
  @apply fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50;
}

.modal-title {
  @apply text-2xl font-bold gradient-text mb-6;
}

</style>
