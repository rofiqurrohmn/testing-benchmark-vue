<template>
  <div class="max-w-4xl mx-auto p-6 space-y-12">
    <h1 class="text-3xl font-bold text-gray-900">Forms</h1>

    <!-- Basic Form Section -->
    <section class="bg-white rounded-lg shadow p-6">
      <h2 class="text-2xl font-semibold text-gray-800 mb-6">Basic Form</h2>
      <form @submit="onSubmitBasic" class="space-y-5">
        <!-- Text Input -->
        <div>
          <label for="basic-name" class="block text-sm font-medium text-gray-700 mb-1">Name</label>
          <input
            id="basic-name"
            v-model="basicName"
            type="text"
            data-test="input-name"
            class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            :class="{ 'border-red-500': basicNameError }"
            @blur="validateBasicField('name')"
          />
          <p v-if="basicNameError" class="mt-1 text-sm text-red-600">{{ basicNameError }}</p>
        </div>

        <!-- Email Input -->
        <div>
          <label for="basic-email" class="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input
            id="basic-email"
            v-model="basicEmail"
            type="email"
            data-test="input-email"
            class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            :class="{ 'border-red-500': basicEmailError }"
            @blur="validateBasicField('email')"
          />
          <p v-if="basicEmailError" class="mt-1 text-sm text-red-600">{{ basicEmailError }}</p>
        </div>

        <!-- Password Input -->
        <div>
          <label for="basic-password" class="block text-sm font-medium text-gray-700 mb-1">Password</label>
          <input
            id="basic-password"
            v-model="basicPassword"
            type="password"
            data-test="input-password"
            class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            :class="{ 'border-red-500': basicPasswordError }"
            @blur="validateBasicField('password')"
          />
          <p v-if="basicPasswordError" class="mt-1 text-sm text-red-600">{{ basicPasswordError }}</p>
        </div>

        <!-- Select Dropdown -->
        <div>
          <label for="basic-department" class="block text-sm font-medium text-gray-700 mb-1">Department</label>
          <select
            id="basic-department"
            v-model="basicDepartment"
            data-test="select-department"
            class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            :class="{ 'border-red-500': basicDepartmentError }"
            @blur="validateBasicField('department')"
          >
            <option value="">Select a department</option>
            <option v-for="dept in departments" :key="dept" :value="dept">{{ dept }}</option>
          </select>
          <p v-if="basicDepartmentError" class="mt-1 text-sm text-red-600">{{ basicDepartmentError }}</p>
        </div>

        <!-- Date Picker -->
        <div>
          <label for="basic-date" class="block text-sm font-medium text-gray-700 mb-1">Date</label>
          <input
            id="basic-date"
            v-model="basicDate"
            type="date"
            data-test="input-date"
            class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            :class="{ 'border-red-500': basicDateError }"
            @blur="validateBasicField('date')"
          />
          <p v-if="basicDateError" class="mt-1 text-sm text-red-600">{{ basicDateError }}</p>
        </div>

        <!-- Checkbox Group -->
        <div>
          <span class="block text-sm font-medium text-gray-700 mb-2">Interests</span>
          <div class="space-y-2">
            <label v-for="option in checkboxOptions" :key="option.value" class="flex items-center gap-2">
              <input
                type="checkbox"
                :value="option.value"
                v-model="basicCheckboxes"
                :data-test="`checkbox-${option.value}`"
                class="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                @change="validateBasicField('checkboxes')"
              />
              <span class="text-sm text-gray-700">{{ option.label }}</span>
            </label>
          </div>
          <p v-if="basicCheckboxesError" class="mt-1 text-sm text-red-600">{{ basicCheckboxesError }}</p>
        </div>

        <!-- Radio Group -->
        <div>
          <span class="block text-sm font-medium text-gray-700 mb-2">Priority</span>
          <div class="space-y-2">
            <label v-for="option in radioOptions" :key="option.value" class="flex items-center gap-2">
              <input
                type="radio"
                :value="option.value"
                v-model="basicRadio"
                name="basic-priority"
                :data-test="`radio-${option.value}`"
                class="h-4 w-4 border-gray-300 text-blue-600 focus:ring-blue-500"
                @change="validateBasicField('radio')"
              />
              <span class="text-sm text-gray-700">{{ option.label }}</span>
            </label>
          </div>
          <p v-if="basicRadioError" class="mt-1 text-sm text-red-600">{{ basicRadioError }}</p>
        </div>

        <!-- Textarea -->
        <div>
          <label for="basic-notes" class="block text-sm font-medium text-gray-700 mb-1">Notes</label>
          <textarea
            id="basic-notes"
            v-model="basicNotes"
            data-test="input-notes"
            rows="4"
            class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            :class="{ 'border-red-500': basicNotesError }"
            @blur="validateBasicField('notes')"
          ></textarea>
          <p v-if="basicNotesError" class="mt-1 text-sm text-red-600">{{ basicNotesError }}</p>
        </div>

        <!-- File Upload -->
        <div>
          <label for="basic-file" class="block text-sm font-medium text-gray-700 mb-1">File Upload</label>
          <input
            id="basic-file"
            type="file"
            data-test="input-file"
            accept="image/*"
            class="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            @change="handleFileChange"
          />
          <div v-if="filePreview" class="mt-2">
            <img :src="filePreview" alt="File preview" class="h-24 w-24 object-cover rounded-md border border-gray-200" />
          </div>
          <p v-if="basicFileError" class="mt-1 text-sm text-red-600">{{ basicFileError }}</p>
        </div>

        <!-- Submit Button -->
        <button
          type="submit"
          data-test="btn-submit-basic"
          class="w-full rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          Submit
        </button>
      </form>
    </section>

    <!-- Multi-step Form Section -->
    <section class="bg-white rounded-lg shadow p-6">
      <h2 class="text-2xl font-semibold text-gray-800 mb-6">Multi-step Form</h2>

      <!-- Success Message -->
      <div
        v-if="multiStepSuccess"
        data-test="success-message"
        class="rounded-md bg-green-50 border border-green-200 p-4 mb-6"
      >
        <p class="text-sm font-medium text-green-800">Form submitted successfully!</p>
      </div>

      <!-- Step Indicator -->
      <div data-test="step-indicator" class="flex items-center justify-center mb-8">
        <template v-for="step in 3" :key="step">
          <div
            class="flex items-center justify-center w-10 h-10 rounded-full text-sm font-semibold"
            :class="currentStep >= step ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'"
          >
            {{ step }}
          </div>
          <div
            v-if="step < 3"
            class="w-16 h-1 mx-2"
            :class="currentStep > step ? 'bg-blue-600' : 'bg-gray-200'"
          ></div>
        </template>
      </div>

      <!-- Step 1: Personal Data -->
      <div v-if="currentStep === 1" data-test="step-1" class="space-y-5">
        <h3 class="text-lg font-medium text-gray-800">Step 1: Personal Data</h3>

        <div>
          <label for="multi-fullname" class="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
          <input
            id="multi-fullname"
            v-model="multiFullName"
            type="text"
            data-test="input-fullname"
            class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            :class="{ 'border-red-500': multiFullNameError }"
            @blur="validateMultiField('fullName')"
          />
          <p v-if="multiFullNameError" class="mt-1 text-sm text-red-600">{{ multiFullNameError }}</p>
        </div>

        <div>
          <label for="multi-email" class="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input
            id="multi-email"
            v-model="multiEmail"
            type="email"
            data-test="input-multi-email"
            class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            :class="{ 'border-red-500': multiEmailError }"
            @blur="validateMultiField('email')"
          />
          <p v-if="multiEmailError" class="mt-1 text-sm text-red-600">{{ multiEmailError }}</p>
        </div>

        <div>
          <label for="multi-phone" class="block text-sm font-medium text-gray-700 mb-1">Phone</label>
          <input
            id="multi-phone"
            v-model="multiPhone"
            type="tel"
            data-test="input-phone"
            class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            :class="{ 'border-red-500': multiPhoneError }"
            @blur="validateMultiField('phone')"
          />
          <p v-if="multiPhoneError" class="mt-1 text-sm text-red-600">{{ multiPhoneError }}</p>
        </div>

        <div class="flex justify-end">
          <button
            type="button"
            data-test="btn-next-1"
            class="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            @click="goToStep(2)"
          >
            Next
          </button>
        </div>
      </div>

      <!-- Step 2: Configuration -->
      <div v-if="currentStep === 2" data-test="step-2" class="space-y-5">
        <h3 class="text-lg font-medium text-gray-800">Step 2: Configuration</h3>

        <div>
          <label for="multi-role" class="block text-sm font-medium text-gray-700 mb-1">Role</label>
          <select
            id="multi-role"
            v-model="multiRole"
            data-test="select-role"
            class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            :class="{ 'border-red-500': multiRoleError }"
            @blur="validateMultiField('role')"
          >
            <option value="">Select a role</option>
            <option value="developer">Developer</option>
            <option value="designer">Designer</option>
            <option value="manager">Manager</option>
            <option value="analyst">Analyst</option>
          </select>
          <p v-if="multiRoleError" class="mt-1 text-sm text-red-600">{{ multiRoleError }}</p>
        </div>

        <div>
          <span class="block text-sm font-medium text-gray-700 mb-2">Experience Level</span>
          <div class="space-y-2">
            <label v-for="level in experienceLevels" :key="level.value" class="flex items-center gap-2">
              <input
                type="radio"
                :value="level.value"
                v-model="multiExperience"
                name="multi-experience"
                :data-test="`radio-${level.value}`"
                class="h-4 w-4 border-gray-300 text-blue-600 focus:ring-blue-500"
                @change="validateMultiField('experience')"
              />
              <span class="text-sm text-gray-700">{{ level.label }}</span>
            </label>
          </div>
          <p v-if="multiExperienceError" class="mt-1 text-sm text-red-600">{{ multiExperienceError }}</p>
        </div>

        <div>
          <span class="block text-sm font-medium text-gray-700 mb-2">Skills (select at least 1)</span>
          <div class="space-y-2">
            <label v-for="skill in skillOptions" :key="skill.value" class="flex items-center gap-2">
              <input
                type="checkbox"
                :value="skill.value"
                v-model="multiSkills"
                :data-test="`checkbox-${skill.value}`"
                class="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                @change="validateMultiField('skills')"
              />
              <span class="text-sm text-gray-700">{{ skill.label }}</span>
            </label>
          </div>
          <p v-if="multiSkillsError" class="mt-1 text-sm text-red-600">{{ multiSkillsError }}</p>
        </div>

        <div class="flex justify-between">
          <button
            type="button"
            data-test="btn-back-2"
            class="rounded-md bg-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
            @click="currentStep = 1"
          >
            Back
          </button>
          <button
            type="button"
            data-test="btn-next-2"
            class="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            @click="goToStep(3)"
          >
            Next
          </button>
        </div>
      </div>

      <!-- Step 3: Review + Submit -->
      <div v-if="currentStep === 3" data-test="step-3" class="space-y-5">
        <h3 class="text-lg font-medium text-gray-800">Step 3: Review & Submit</h3>

        <div class="rounded-md bg-gray-50 border border-gray-200 p-4 space-y-3">
          <h4 class="text-sm font-semibold text-gray-700">Personal Data</h4>
          <dl class="grid grid-cols-2 gap-2 text-sm">
            <dt class="text-gray-500">Full Name:</dt>
            <dd class="text-gray-900">{{ multiFullName }}</dd>
            <dt class="text-gray-500">Email:</dt>
            <dd class="text-gray-900">{{ multiEmail }}</dd>
            <dt class="text-gray-500">Phone:</dt>
            <dd class="text-gray-900">{{ multiPhone }}</dd>
          </dl>

          <h4 class="text-sm font-semibold text-gray-700 pt-2">Configuration</h4>
          <dl class="grid grid-cols-2 gap-2 text-sm">
            <dt class="text-gray-500">Role:</dt>
            <dd class="text-gray-900">{{ multiRole }}</dd>
            <dt class="text-gray-500">Experience:</dt>
            <dd class="text-gray-900">{{ multiExperience }}</dd>
            <dt class="text-gray-500">Skills:</dt>
            <dd class="text-gray-900">{{ multiSkills.join(', ') }}</dd>
          </dl>
        </div>

        <div class="flex justify-between">
          <button
            type="button"
            data-test="btn-back-3"
            class="rounded-md bg-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
            @click="currentStep = 2"
          >
            Back
          </button>
          <button
            type="button"
            data-test="btn-submit-multi"
            class="rounded-md bg-green-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
            @click="submitMultiStep"
          >
            Submit
          </button>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useForm, useField } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { z } from 'zod'

// ==================== Basic Form ====================

const departments = [
  'Engineering', 'Marketing', 'Sales', 'HR', 'Finance',
  'Operations', 'Design', 'Product', 'Legal', 'Support'
]

const checkboxOptions = [
  { value: 'technology', label: 'Technology' },
  { value: 'sports', label: 'Sports' },
  { value: 'music', label: 'Music' },
]

const radioOptions = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
]

const basicFormSchema = toTypedSchema(
  z.object({
    name: z.string().min(3, 'Name must be at least 3 characters'),
    email: z.string().email('Please enter a valid email'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    department: z.string().min(1, 'Please select a department'),
    date: z.string().min(1, 'Please select a date'),
    checkboxes: z.array(z.string()).min(1, 'Select at least one option'),
    radio: z.string().min(1, 'Please select a priority'),
    notes: z.string().min(1, 'Notes are required'),
    file: z.string().optional(),
  })
)

const { handleSubmit: handleBasicSubmit, validateField: validateBasicFieldFn } = useForm({
  validationSchema: basicFormSchema,
})

const { value: basicName, errorMessage: basicNameError } = useField<string>('name')
const { value: basicEmail, errorMessage: basicEmailError } = useField<string>('email')
const { value: basicPassword, errorMessage: basicPasswordError } = useField<string>('password')
const { value: basicDepartment, errorMessage: basicDepartmentError } = useField<string>('department')
const { value: basicDate, errorMessage: basicDateError } = useField<string>('date')
const { value: basicCheckboxes, errorMessage: basicCheckboxesError } = useField<string[]>('checkboxes', undefined, { initialValue: [] })
const { value: basicRadio, errorMessage: basicRadioError } = useField<string>('radio')
const { value: basicNotes, errorMessage: basicNotesError } = useField<string>('notes')
const { errorMessage: basicFileError } = useField<string>('file')

const filePreview = ref<string | null>(null)

function validateBasicField(field: string) {
  ;(validateBasicFieldFn as (field: string) => void)(field)
}

function handleFileChange(event: Event) {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (file) {
    const reader = new FileReader()
    reader.onload = (e) => {
      filePreview.value = e.target?.result as string
    }
    reader.readAsDataURL(file)
  } else {
    filePreview.value = null
  }
}

const onSubmitBasic = handleBasicSubmit((values) => {
  console.log('Basic form submitted:', values)
})

// ==================== Multi-step Form ====================

const currentStep = ref(1)
const multiStepSuccess = ref(false)

const experienceLevels = [
  { value: 'junior', label: 'Junior' },
  { value: 'mid', label: 'Mid' },
  { value: 'senior', label: 'Senior' },
]

const skillOptions = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'python', label: 'Python' },
  { value: 'vue', label: 'Vue' },
  { value: 'react', label: 'React' },
]

// Step 1 schema
const step1Schema = z.object({
  fullName: z.string().min(3, 'Full name must be at least 3 characters'),
  email: z.string().email('Please enter a valid email'),
  phone: z.string().min(10, 'Phone must be at least 10 digits'),
})

// Step 2 schema
const step2Schema = z.object({
  role: z.string().min(1, 'Please select a role'),
  experience: z.string().min(1, 'Please select an experience level'),
  skills: z.array(z.string()).min(1, 'Select at least one skill'),
})

const multiFormSchema = toTypedSchema(
  z.object({
    fullName: z.string().min(3, 'Full name must be at least 3 characters'),
    email: z.string().email('Please enter a valid email'),
    phone: z.string().min(10, 'Phone must be at least 10 digits'),
    role: z.string().min(1, 'Please select a role'),
    experience: z.string().min(1, 'Please select an experience level'),
    skills: z.array(z.string()).min(1, 'Select at least one skill'),
  })
)

const { validateField: validateMultiFieldFn, validate: validateMultiForm } = useForm({
  validationSchema: multiFormSchema,
  initialValues: {
    fullName: '',
    email: '',
    phone: '',
    role: '',
    experience: '',
    skills: [],
  },
})

const { value: multiFullName, errorMessage: multiFullNameError } = useField<string>('fullName')
const { value: multiEmail, errorMessage: multiEmailError } = useField<string>('email')
const { value: multiPhone, errorMessage: multiPhoneError } = useField<string>('phone')
const { value: multiRole, errorMessage: multiRoleError } = useField<string>('role')
const { value: multiExperience, errorMessage: multiExperienceError } = useField<string>('experience')
const { value: multiSkills, errorMessage: multiSkillsError } = useField<string[]>('skills', undefined, { initialValue: [] })

function validateMultiField(field: string) {
  ;(validateMultiFieldFn as (field: string) => void)(field)
}

async function goToStep(step: number) {
  if (step === 2) {
    const fullNameResult = await validateMultiFieldFn('fullName')
    const emailResult = await validateMultiFieldFn('email')
    const phoneResult = await validateMultiFieldFn('phone')

    if (fullNameResult.valid && emailResult.valid && phoneResult.valid) {
      currentStep.value = 2
    }
  } else if (step === 3) {
    const roleResult = await validateMultiFieldFn('role')
    const experienceResult = await validateMultiFieldFn('experience')
    const skillsResult = await validateMultiFieldFn('skills')

    if (roleResult.valid && experienceResult.valid && skillsResult.valid) {
      currentStep.value = 3
    }
  }
}

function submitMultiStep() {
  multiStepSuccess.value = true
}
</script>
