<script setup lang="ts">
import { Icon } from '@iconify/vue'
import { ref, onMounted } from 'vue'

const sections = ref([
  { visible: false },
  { visible: false },
  { visible: false },
  { visible: false },
])

onMounted(() => {
  document.title = 'Odyssey Studio | About'
  sections.value.forEach((section, index) => {
    setTimeout(() => {
      section.visible = true
    }, index * 200)
  })
})
</script>

<template>
  <main class="container mx-auto p-4 max-w-4xl">
    <!-- Header -->
    <div class="relative mb-8">
      <h1
        class="bg-gradient-to-br from-primary via-primary/80 to-primary/60 bg-clip-text py-8 text-4xl font-bold text-transparent sm:text-6xl tracking-tight"
      >
        About Odyssey-Studio
      </h1>
    </div>

    <!-- Tagline with icons -->
    <div class="mb-12 flex items-center gap-4 flex-wrap">
      <div class="flex items-center gap-2 text-primary font-semibold text-lg group">
        <Icon
          icon="mdi:code-braces"
          class="h-6 w-6 transition-transform group-hover:rotate-180 duration-500"
        />
        <span class="relative">
          Code without barriers
          <span
            class="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"
          ></span>
        </span>
      </div>
      <span class="text-primary/50">•</span>
      <div class="flex items-center gap-2 text-primary font-semibold text-lg group">
        <Icon
          icon="mdi:lightbulb-on"
          class="h-6 w-6 transition-transform group-hover:scale-110 duration-300"
        />
        <span class="relative">
          Turning challenges into creativity
          <span
            class="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"
          ></span>
        </span>
      </div>
    </div>

    <!-- Content sections with staggered animation -->
    <div class="space-y-8">
      <!-- Introduction -->
      <div
        class="transition-all duration-700 transform"
        :class="sections[0].visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'"
      >
        <div
          class="relative pl-6 border-l-2 border-primary/30 hover:border-primary/60 transition-colors duration-300"
        >
          <div class="absolute -left-2 top-2 w-3 h-3 rounded-full bg-primary animate-pulse" />
          <p class="text-lg leading-relaxed text-muted-foreground">
            Hi, my name is <span class="text-primary font-semibold">Kelvin</span>. I am a software
            developer, and building things has become a way for me to inspire others. My portfolio
            is a collection of projects that I've created — you can explore them by following the
            link at the top.
          </p>
        </div>
      </div>

      <!-- Journey -->
      <div
        class="transition-all duration-700 transform delay-200"
        :class="sections[1].visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'"
      >
        <div
          class="group relative p-6 rounded-2xl bg-gradient-to-br from-primary/5 to-transparent border border-primary/10 hover:border-primary/30 transition-all duration-500 hover:shadow-lg hover:shadow-primary/10"
        >
          <div
            class="absolute top-4 right-4 opacity-20 group-hover:opacity-40 transition-opacity duration-300"
          >
            <Icon icon="mdi:sign-language" class="h-12 w-12 text-primary" />
          </div>
          <p class="text-lg leading-relaxed text-muted-foreground relative z-10">
            My journey hasn't been straightforward. I was born deaf, and
            <span class="text-primary font-semibold">British Sign Language</span> is my first
            language — English is my second. Because of that, I've often faced barriers when it
            comes to communication. But programming became a turning point in my life:
            <span class="text-primary/80 font-medium"
              >code has no grammar rules, no restrictions on language</span
            >. It gave me freedom to create, express, and connect in ways that words alone couldn't.
          </p>
        </div>
      </div>

      <!-- Proud Project -->
      <div
        class="transition-all duration-700 transform delay-300"
        :class="sections[2].visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'"
      >
        <div
          class="group relative p-6 rounded-2xl bg-gradient-to-br from-emerald-500/5 to-transparent border border-emerald-500/10 hover:border-emerald-500/30 transition-all duration-500 hover:shadow-lg hover:shadow-emerald-500/10"
        >
          <div
            class="absolute top-4 right-4 opacity-20 group-hover:opacity-40 transition-opacity duration-300"
          >
            <Icon icon="mdi:chat-processing" class="h-12 w-12 text-emerald-500" />
          </div>
          <div class="flex items-start gap-3 mb-3">
            <div
              class="p-2 rounded-lg bg-emerald-500/10 group-hover:bg-emerald-500/20 transition-colors duration-300"
            >
              <Icon icon="mdi:trophy" class="h-5 w-5 text-emerald-500" />
            </div>
            <h3 class="text-xl font-semibold text-emerald-500/90">Featured Project</h3>
          </div>
          <p class="text-lg leading-relaxed text-muted-foreground relative z-10">
            One of my proudest projects is a custom
            <span class="text-emerald-500 font-semibold">chat server</span> I built. It was designed
            to open communication where my own barriers exist — a space where people can connect in
            real time, regardless of hearing or language. What began as a personal solution has
            grown into a tool that others can benefit from, showing how technology can bridge
            divides.
          </p>
        </div>
      </div>

      <!-- Closing Statement -->
      <div
        class="transition-all duration-700 transform delay-500"
        :class="sections[3].visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'"
      >
        <div
          class="relative pl-6 border-l-2 border-primary/30 hover:border-primary/60 transition-colors duration-300"
        >
          <div class="absolute -left-2 top-2 w-3 h-3 rounded-full bg-primary animate-pulse" />
          <p class="text-lg leading-relaxed text-muted-foreground">
            <span class="text-primary font-semibold">Odyssey Studio</span> is more than just a
            portfolio. It's a reflection of my story — where challenges turn into creativity, and
            where technology becomes a bridge, not a barrier.
          </p>
        </div>
      </div>

      <!-- Quote card -->
      <div class="mt-12 relative">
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
    </div>
  </main>
</template>

<style scoped></style>
