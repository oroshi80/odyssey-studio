<script setup lang="ts">
import { onMounted } from 'vue'
import { useUserStore } from '@/stores/user'
import { Icon } from '@iconify/vue'

const userStore = useUserStore()
const { username } = userStore

onMounted(() => {
  document.title = 'Odyssey Studio | Home'
})
</script>

<template>
  <main class="container mx-auto p-6 space-y-12 text-center">
    <!-- Hero Welcome -->
    <section class="space-y-4">
      <h1
        class="bg-gradient-to-br from-primary to-primary/60 bg-clip-text text-5xl font-extrabold text-transparent sm:text-6xl h-[5rem]"
      >
        Welcome to Odyssey Studio
      </h1>
      <p class="text-2xl text-muted-foreground">Hi {{ username }} 👋</p>
      <p class="max-w-2xl mx-auto text-lg text-muted-foreground">
        This is my digital space — where code, design, and creativity collide. Odyssey Studio is
        about turning challenges into creativity and building without barriers.
      </p>
    </section>

    <section class="space-y-2">
      <div class="max-w-2xl mx-auto text-muted-foreground/70 text-xl">
        <span class="font-bold">Note:</span> You can turn off the custom cursor, chromatic
        aberration.
      </div>
    </section>

    <!-- Quick Access Bento -->
    <section class="grid gap-8 md:grid-cols-2 lg:grid-cols-3 auto-rows-[220px] mt-10">
      <!-- About -->
      <div
        class="group relative overflow-hidden rounded-2xl border border-primary/30 bg-background/50 p-6 backdrop-blur-md hover:shadow-lg hover:shadow-primary/40 transition"
      >
        <Icon icon="mdi:account" class="h-8 w-8 text-primary mb-3" />
        <h2 class="text-xl font-bold text-primary">About</h2>
        <p class="text-muted-foreground mt-2">
          Learn about my journey, story, and the philosophy behind Odyssey Studio.
        </p>
        <router-link
          to="/about"
          class="absolute bottom-4 right-4 text-primary font-semibold group-hover:underline"
        >
          Read →
        </router-link>
      </div>

      <!-- Projects -->
      <div
        class="group relative overflow-hidden rounded-2xl border border-primary/30 bg-background/50 p-6 backdrop-blur-md hover:shadow-lg hover:shadow-primary/40 transition"
      >
        <Icon icon="mdi:laptop" class="h-8 w-8 text-primary mb-3" />
        <h2 class="text-xl font-bold text-primary">Projects</h2>
        <p class="text-muted-foreground mt-2">
          Explore apps, tools, and experiments I’ve built to inspire and connect.
        </p>
        <router-link
          to="/projects"
          class="absolute bottom-4 right-4 text-primary font-semibold group-hover:underline"
        >
          Explore →
        </router-link>
      </div>

      <!-- Chat Server -->
      <div
        class="group relative overflow-hidden rounded-2xl border border-primary/30 bg-background/50 p-6 backdrop-blur-md hover:shadow-lg hover:shadow-primary/40 transition"
      >
        <Icon icon="mdi:chat" class="h-8 w-8 text-primary mb-3" />
        <h2 class="text-xl font-bold text-primary">Chat Server</h2>
        <p class="text-muted-foreground mt-2">
          Join the real-time chat system I created to break down communication barriers.
        </p>
        <a
          href="https://chat.odyssey-studio.co.uk"
          target="_blank"
          class="absolute bottom-4 right-4 text-primary font-semibold group-hover:underline"
        >
          Join →
        </a>
      </div>
    </section>

    <!-- Tagline -->
    <!-- Quote card -->
    <div class="mt-12 max-w-3xl mx-auto relative">
      <div
        class="absolute inset-0 bg-gradient-to-r from-primary/0 via-primary/10 to-primary/0 blur-xl"
      />
      <div
        class="relative p-8 rounded-2xl border border-primary/20 bg-background/50 backdrop-blur-sm"
      >
        <Icon icon="mdi:format-quote-open" class="h-10 w-10 text-primary/30 mb-4" />
        <p class="text-xl italic text-muted-foreground/90 leading-relaxed">
          "Technology becomes a bridge, not a barrier.<br />
          Code without barriers. Creativity without limits."
        </p>
        <div class="mt-4 flex items-center gap-2">
          <div class="h-px flex-1 bg-gradient-to-r from-primary/50 to-transparent" />
          <span class="text-sm text-primary/70">Kelvin, Odyssey Studio</span>
        </div>
      </div>
    </div>
  </main>
</template>

<style scoped></style>
