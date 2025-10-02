<script setup lang="ts">
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Icon } from '@iconify/vue'
import { ref, onMounted } from 'vue'

const projects = [
  {
    title: 'Odyssey-Studio Chat',
    description: 'A real-time Vue chat app with API Gateway, Socket.IO and Redis.',
    icon: 'mdi:chat-processing',
    link: 'https://chat.odyssey-studio.co.uk',
    tech: ['Vue', 'Naive UI', 'Fastify', 'Socket.IO', 'Redis'],
    gradient: 'from-emerald-500/20 to-teal-500/20',
  },
  {
    title: "Kelvin's Curriculum Vitae",
    description: 'A sleek CV website built with React and Tailwind CSS.',
    icon: 'mdi:file-document',
    link: 'https://kelvin.odyssey-studio.co.uk',
    tech: ['React', 'Tailwind CSS', 'Shadcn UI'],
    gradient: 'from-blue-500/20 to-cyan-500/20',
  },
  {
    title: 'Movies Series Database',
    description: 'A movie and series database using TMDB API and React.',
    icon: 'mdi:movie-open',
    link: 'https://msdb-two.vercel.app/',
    tech: ['React', 'TMDB API', 'Next.js'],
    gradient: 'from-purple-500/20 to-pink-500/20',
  },
  {
    title: 'KanBan - Task Management',
    description: 'A task management app with drag-and-drop functionality using React.',
    icon: 'mdi:view-column',
    link: 'https://task-manager-tau-two-93.vercel.app/',
    tech: ['React', 'DnD', 'Hero UI'],
    gradient: 'from-orange-500/20 to-red-500/20',
  },
  {
    title: 'Memory card game',
    description: 'A fun memory card game built with React and Tailwind CSS.',
    icon: 'mdi:memory',
    link: 'https://memory-card-game-chi-lilac.vercel.app/',
    tech: ['React', 'Tailwind CSS', 'Shadcn UI'],
    gradient: 'from-indigo-500/20 to-violet-500/20',
  },
]

const hoveredIndex = ref<number | null>(null)

onMounted(() => {
  document.title = 'Odyssey Studio | Projects'
})
</script>

<template>
  <main class="container mx-auto p-4">
    <!-- Header -->
    <div class="relative mb-12">
      <h1
        class="bg-gradient-to-br from-primary via-primary/80 to-primary/60 bg-clip-text py-8 text-4xl font-bold text-transparent sm:text-6xl tracking-tight"
      >
        Projects
      </h1>
      <p class="text-lg text-muted-foreground max-w-2xl">
        A collection of projects showcasing modern web technologies and creative solutions.
        <span class="text-primary/70">More coming soon.</span>
      </p>
    </div>

    <!-- Bento Grid -->
    <div class="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 auto-rows-[240px]">
      <Card
        v-for="(project, index) in projects"
        :key="project.title"
        @mouseenter="hoveredIndex = index"
        @mouseleave="hoveredIndex = null"
        class="group relative overflow-hidden rounded-2xl border border-primary/10 bg-background/50 backdrop-blur-md transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl hover:shadow-primary/20 hover:border-primary/30"
        :class="{ 'z-10': hoveredIndex === index }"
      >
        <!-- Animated gradient background -->
        <div
          class="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 bg-gradient-to-br animate-gradient-shift"
          :class="project.gradient"
        />

        <!-- Shimmer effect -->
        <div
          class="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        >
          <div
            class="absolute inset-0 bg-gradient-to-r from-transparent via-primary/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"
          />
        </div>

        <!-- Content -->
        <div class="relative h-full flex flex-col">
          <CardHeader class="pb-3">
            <div class="flex items-start justify-between gap-2">
              <div class="flex items-center gap-3">
                <div
                  class="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors duration-300"
                >
                  <Icon
                    :icon="project.icon"
                    class="h-6 w-6 text-primary transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6"
                  />
                </div>
                <CardTitle
                  class="text-lg font-semibold group-hover:text-primary transition-colors duration-300"
                >
                  {{ project.title }}
                </CardTitle>
              </div>
            </div>
          </CardHeader>

          <CardContent class="flex-1 flex flex-col justify-between">
            <p class="text-sm text-muted-foreground leading-relaxed mb-4">
              {{ project.description }}
            </p>

            <!-- Tech stack badges -->
            <div class="flex flex-wrap gap-2 mb-4">
              <span
                v-for="tech in project.tech"
                :key="tech"
                class="px-2 py-1 text-xs rounded-full bg-primary/10 text-primary/80 border border-primary/20 group-hover:border-primary/40 transition-colors duration-300"
              >
                {{ tech }}
              </span>
            </div>

            <a
              :href="project.link"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center justify-center"
            >
              <Button
                size="sm"
                variant="outline"
                class="w-full group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary transition-all duration-300"
              >
                <span class="text-foreground">View Project</span>
                <Icon
                  icon="mdi:arrow-right"
                  class="ml-2 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                />
              </Button>
            </a>
          </CardContent>
        </div>

        <!-- Corner accent -->
        <div
          class="pointer-events-none absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        />
        <div
          class="pointer-events-none absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        />
      </Card>
    </div>
  </main>
</template>

<style scoped>
@keyframes gradient-shift {
  0%,
  100% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
}

.animate-gradient-shift {
  background-size: 200% 200%;
  animation: gradient-shift 3s ease infinite;
}
</style>
