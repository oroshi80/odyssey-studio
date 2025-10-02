import { createRouter, createWebHistory } from 'vue-router'

//layouts
import MainLayout from '@/components/layout/mainLayout.vue'
import LandingLayout from '@/components/layout/landingLayout.vue'

// views
import HomeView from '../views/HomeView.vue'
import EntryView from '../views/EntryView.vue'
import AboutView from '../views/AboutView.vue'
import ProjectsView from '@/views/ProjectsView.vue'
import ContactView from '@/views/ContactView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),

  routes: [
    {
      path: '/',
      name: 'LandingLayout',
      component: LandingLayout,
      children: [
        {
          path: '/',
          name: 'Entry',
          component: EntryView,
        },
      ],
    },
    {
      path: '/home',
      name: 'HomeLayout',
      component: MainLayout,
      children: [
        {
          path: '/home',
          name: 'Home',
          component: HomeView,
        },
        {
          path: '/about',
          name: 'About',
          component: AboutView,
        },
        {
          path: '/projects',
          name: 'Projects',
          component: ProjectsView
        },
        {
          path: '/contact',
          name: 'Contact',
          component: ContactView
        },
      ],
    },

  ],
})

export default router
