import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'

const routes = [
  {
    path: '/',
    redirect: () => {
      const auth = useAuthStore()
      if (!auth.isAuthenticated) return '/login'
      return auth.currentUser.role === 'manager' ? '/manager/dashboard' : '/worker/dashboard'
    }
  },
  {
    path: '/login',
    component: () => import('@/layouts/AuthLayout.vue'),
    children: [
      { path: '', name: 'login', component: () => import('@/pages/auth/LoginPage.vue') }
    ],
    meta: { guestOnly: true }
  },
  {
    path: '/manager',
    component: () => import('@/layouts/ManagerLayout.vue'),
    meta: { requiresAuth: true, role: 'manager' },
    children: [
      { path: 'dashboard', name: 'manager-dashboard', component: () => import('@/pages/manager/ManagerDashboard.vue') },
      { path: 'workers/:id', name: 'manager-worker-detail', component: () => import('@/pages/manager/WorkerDetails.vue') },
      { path: 'sites/:id', name: 'manager-site-view', component: () => import('@/pages/manager/SiteView.vue') },
      { path: 'users', name: 'manager-users', component: () => import('@/pages/manager/UserManagement.vue') },
      { path: 'assign-inventory', name: 'manager-assign-inventory', component: () => import('@/pages/manager/AssignInventory.vue') }
    ]
  },
  {
    path: '/worker',
    component: () => import('@/layouts/WorkerLayout.vue'),
    meta: { requiresAuth: true, role: 'worker' },
    children: [
      { path: 'dashboard', name: 'worker-dashboard', component: () => import('@/pages/worker/WorkerDashboard.vue') },
      { path: 'create-site', name: 'worker-create-site', component: () => import('@/pages/worker/CreateSite.vue') },
      { path: 'work-details', name: 'worker-work-details', component: () => import('@/pages/worker/WorkDetails.vue') },
      { path: 'site/:id', name: 'worker-site-detail', component: () => import('@/pages/worker/WorkerSiteDetail.vue') }
    ]
  },
  { path: '/:pathMatch(.*)*', redirect: '/' }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 })
})

router.beforeEach((to) => {
  const auth = useAuthStore()

  if (to.meta.guestOnly && auth.isAuthenticated) {
    return auth.currentUser.role === 'manager' ? '/manager/dashboard' : '/worker/dashboard'
  }

  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return '/login'
  }

  if (to.meta.requiresAuth && to.meta.role && auth.currentUser?.role !== to.meta.role) {
    return auth.currentUser.role === 'manager' ? '/manager/dashboard' : '/worker/dashboard'
  }
})

export default router
