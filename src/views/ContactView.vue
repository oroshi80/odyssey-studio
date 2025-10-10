<script setup lang="ts">
import { ref, watch } from 'vue'
import { Button } from '@/components/ui/button'
import VueTurnstile from 'vue-turnstile'
import { User, Mail, FileText, MessageSquare, Send } from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import { tailspin } from 'ldrs'

tailspin.register()

const formData = ref({
  name: '',
  email: '',
  subject: '',
  message: '',
  token: '',
})

const isVerified = ref(false)
const isSubmitting = ref(false)

const sitekey = import.meta.env.VITE_TURNSTILE_SITE_KEY as string
const API_URL = import.meta.env.VITE_API_URL

// Handle Turnstile verification
watch(
  () => formData.value.token,
  (newToken) => {
    isVerified.value = !!newToken
  },
)

const handleSubmit = async () => {
  if (!isVerified.value || !formData.value.token) {
    toast.error('Please complete the verification', { position: 'top-right' })
    return
  }

  isSubmitting.value = true

  try {
    toast.promise(new Promise((resolve) => setTimeout(resolve, 1500)), {
      loading: 'Sending message...',
      position: 'top-right',
      success: 'Message sent successfully!',
      error: 'Failed to send message. Please try again.',
    })

    // TODO: Uncomment when ready to use real API
    // const response = await fetch(`${API_URL}/api/v1/os/contact`, {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(formData.value),
    // })
    //
    // if (!response.ok) {
    //   throw new Error('Failed to send message')
    // }

    // Reset form
    formData.value = { name: '', email: '', subject: '', message: '', token: '' }
    isVerified.value = false
  } catch (error) {
    toast.error('Failed to send message. Please try again.', { position: 'top-right' })
    console.error(error)
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <section class="container mx-auto p-4 max-w-4xl">
    <!-- Header -->
    <div class="relative mb-8">
      <h1
        class="bg-gradient-to-br from-primary via-primary/80 to-primary/60 bg-clip-text py-8 text-4xl font-bold text-transparent sm:text-6xl tracking-tight"
      >
        Contact Us
      </h1>
      <p class="text-xl text-gray-600 dark:text-gray-300">
        We'd love to hear from you! Reach out with any questions or feedback.
      </p>
    </div>

    <!-- Contact Form -->
    <form @submit.prevent="handleSubmit" class="space-y-6">
      <!-- Name Field -->
      <div>
        <label for="name" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Name
        </label>
        <div class="relative">
          <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <User class="h-5 w-5 text-gray-400" />
          </div>
          <input
            id="name"
            v-model="formData.name"
            type="text"
            name="name"
            required
            class="block w-full pl-10 pr-3 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500 dark:focus:ring-green-500 focus:border-transparent transition-colors"
            placeholder="John Doe"
          />
        </div>
      </div>

      <!-- Email Field -->
      <div>
        <label for="email" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Email
        </label>
        <div class="relative">
          <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Mail class="h-5 w-5 text-gray-400" />
          </div>
          <input
            id="email"
            v-model="formData.email"
            type="email"
            name="email"
            required
            class="block w-full pl-10 pr-3 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500 dark:focus:ring-green-500 focus:border-transparent transition-colors"
            placeholder="john@example.com"
          />
        </div>
      </div>

      <!-- Subject Field -->
      <div>
        <label
          for="subject"
          class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
        >
          Subject
        </label>
        <div class="relative">
          <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <FileText class="h-5 w-5 text-gray-400" />
          </div>
          <input
            id="subject"
            v-model="formData.subject"
            type="text"
            name="subject"
            required
            class="block w-full pl-10 pr-3 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500 dark:focus:ring-green-500 focus:border-transparent transition-colors"
            placeholder="How can we help?"
          />
        </div>
      </div>

      <!-- Message Field -->
      <div>
        <label
          for="message"
          class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
        >
          Message
        </label>
        <div class="relative">
          <div class="absolute top-3 left-0 pl-3 pointer-events-none">
            <MessageSquare class="h-5 w-5 text-gray-400" />
          </div>
          <textarea
            id="message"
            v-model="formData.message"
            name="message"
            rows="6"
            required
            class="block w-full pl-10 pr-3 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500 dark:focus:ring-green-500 focus:border-transparent transition-colors resize-none"
            placeholder="Tell us what's on your mind..."
          ></textarea>
        </div>
      </div>

      <!-- Turnstile Verification -->
      <div
        class="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-4 flex justify-center"
      >
        <vue-turnstile :site-key="sitekey" size="flexible" theme="auto" v-model="formData.token" />
      </div>

      <!-- Submit Button -->
      <Button
        type="submit"
        class="w-full h-[50px] flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-lg text-white bg-amber-600 dark:bg-green-600 hover:bg-amber-700 dark:hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 dark:focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg"
        :disabled="isSubmitting"
      >
        <span v-if="isSubmitting" class="flex items-center">
          <l-tailspin size="40" stroke="5" speed="0.9" color="white"></l-tailspin>
          <span class="ml-2">Sending...</span>
        </span>
        <span v-else class="flex items-center">
          <Send class="w-5 h-5 mr-2" />
          Send Message
        </span>
      </Button>
    </form>
  </section>
</template>
