<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useOrdersStore, type ProductionOrder } from './stores/orders'

const store = useOrdersStore()
const orderForm = reactive({ productName: '', quantity: '', dueDate: '' })
const loginForm = reactive({ username: 'admin', password: 'demo1234' })
const orderError = ref('')
const loginError = ref('')
const submitting = ref(false)
const loggingIn = ref(false)

const statusOptions: ProductionOrder['status'][] = ['Pending', 'In Progress', 'Completed']

async function submitOrder() {
  orderError.value = ''
  submitting.value = true
  try {
    await store.createOrder({
      productName: orderForm.productName,
      quantity: Number(orderForm.quantity),
      dueDate: orderForm.dueDate
    })
    orderForm.productName = ''
    orderForm.quantity = ''
    orderForm.dueDate = ''
  } catch (error) {
    orderError.value = error instanceof Error ? error.message : 'Unable to create order'
  } finally {
    submitting.value = false
  }
}

async function signIn() {
  loginError.value = ''
  loggingIn.value = true
  try {
    await store.login(loginForm.username, loginForm.password)
  } catch (error) {
    loginError.value = error instanceof Error ? error.message : 'Login failed'
  } finally {
    loggingIn.value = false
  }
}

async function changeStatus(order: ProductionOrder, event: Event) {
  const status = (event.target as HTMLSelectElement).value as ProductionOrder['status']
  try {
    await store.updateStatus(order.id, status)
  } catch (error) {
    orderError.value = error instanceof Error ? error.message : 'Unable to update order'
  }
}

onMounted(() => store.fetchOrders())
</script>

<template>
  <a class="skip-link" href="#main-content">Skip to main content</a>
  <main id="main-content" class="app-shell">
    <section v-if="!store.token" class="login-screen">
      <form class="login-card" @submit.prevent="signIn">
        <p class="eyebrow">SuDu AI · Manufacturing</p>
        <h1>Sign in</h1>
        <p class="muted">Demo manager account</p>
        <label for="username">Username</label>
        <input id="username" v-model="loginForm.username" autocomplete="username" required />
        <label for="password">Password</label>
        <input id="password" v-model="loginForm.password" type="password" autocomplete="current-password" required />
        <p v-if="loginError" class="error" role="alert">{{ loginError }}</p>
        <button class="primary" type="submit" :disabled="loggingIn">{{ loggingIn ? 'Signing in…' : 'Sign in' }}</button>
      </form>
    </section>

    <template v-else>
      <header class="topbar">
        <div>
          <p class="eyebrow">SuDu AI · Manufacturing</p>
          <h1>Production Orders</h1>
        </div>
        <div class="summary" aria-label="Active production order count">
          <strong>{{ store.activeCount }}</strong><span>Active</span>
        </div>
        <button v-if="store.user" type="button" class="logout-button" @click="store.logout">Sign out {{ store.user.username }}</button>
      </header>

      <section class="layout" aria-label="Production order dashboard">
        <aside class="panel create-panel">
          <h2>Create order</h2>
          <p class="muted">Add work to the production queue.</p>
          <form @submit.prevent="submitOrder">
            <label for="productName">Product name</label>
            <input id="productName" v-model="orderForm.productName" required maxlength="120" placeholder="Industrial pump" />

            <label for="quantity">Quantity</label>
            <input id="quantity" v-model="orderForm.quantity" type="number" min="1" step="1" required />

            <label for="dueDate">Due date</label>
            <input id="dueDate" v-model="orderForm.dueDate" type="date" required />

            <p v-if="orderError" class="error" role="alert">{{ orderError }}</p>
            <button class="primary" type="submit" :disabled="submitting">
              {{ submitting ? 'Creating…' : 'Create order' }}
            </button>
          </form>
        </aside>

        <section class="panel table-panel">
          <div class="table-heading">
            <div><h2>Order queue</h2><p class="muted">Sorted by due date</p></div>
            <button class="icon-button" type="button" :disabled="store.loading" @click="store.fetchOrders" aria-label="Refresh production orders">↻</button>
          </div>

          <p v-if="store.loading" role="status" aria-live="polite">Loading orders…</p>
          <p v-else-if="store.error" class="error" role="alert" aria-live="assertive">{{ store.error }}</p>
          <p v-else-if="store.orders.length === 0" class="empty">No production orders yet.</p>

          <div v-else class="table-wrap" tabindex="0" role="region" aria-label="Scrollable production orders table">
            <table aria-label="Production orders">
              <caption class="sr-only">Production order queue sorted by due date</caption>
              <thead><tr><th scope="col">Order ID</th><th scope="col">Product name</th><th scope="col">Quantity</th><th scope="col">Status</th><th scope="col">Due date</th><th scope="col">Priority</th><th scope="col"><span class="sr-only">Actions</span></th></tr></thead>
              <tbody>
                <tr v-for="order in store.orders" :key="order.id">
                  <td><span class="order-id">#{{ order.id }}</span></td>
                  <td><strong>{{ order.productName }}</strong></td>
                  <td>{{ order.quantity }}</td>
                  <td><span class="status" :class="order.status.toLowerCase().replaceAll(' ', '-')">{{ order.status }}</span></td>
                  <td>{{ order.dueDate }}</td>
                  <td>{{ order.priorityScore }}</td>
                  <td>
                    <label class="sr-only" :for="`status-${order.id}`">Status for order {{ order.id }}</label>
                    <select :id="`status-${order.id}`" :value="order.status" @change="changeStatus(order, $event)" class="status-selector" :aria-label="`Change status for order ${order.id}`">
                      <option v-for="status in statusOptions" :key="status" :value="status">{{ status }}</option>
                    </select>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </section>
    </template>
  </main>
</template>
