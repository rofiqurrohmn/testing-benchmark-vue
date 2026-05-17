<template>
  <QPage padding>
    <div class="q-gutter-lg" style="max-width: 800px; margin: 0 auto">
      <!-- Basic Form -->
      <QCard>
        <QCardSection>
          <div class="text-h5">Basic Form</div>
        </QCardSection>
        <QCardSection>
          <QForm @submit="onBasicSubmit" class="q-gutter-md">
            <QInput
              v-model="basicForm.name"
              label="Name"
              data-test="input-name"
              :rules="[
                (val: string) => !!val || 'Name is required',
                (val: string) => val.length >= 3 || 'Name must be at least 3 characters',
              ]"
              lazy-rules
            />

            <QInput
              v-model="basicForm.email"
              label="Email"
              type="email"
              data-test="input-email"
              :rules="[
                (val: string) => !!val || 'Email is required',
                (val: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) || 'Enter a valid email',
              ]"
              lazy-rules
            />

            <QInput
              v-model="basicForm.password"
              label="Password"
              type="password"
              data-test="input-password"
              :rules="[
                (val: string) => !!val || 'Password is required',
                (val: string) => val.length >= 8 || 'Password must be at least 8 characters',
              ]"
              lazy-rules
            />

            <QSelect
              v-model="basicForm.department"
              label="Department"
              :options="departments"
              data-test="select-department"
              :rules="[(val: string | null) => !!val || 'Department is required']"
              lazy-rules
            />

            <QInput
              v-model="basicForm.date"
              label="Date"
              type="date"
              data-test="input-date"
            />

            <QOptionGroup
              v-model="basicForm.checkboxes"
              :options="checkboxOptions"
              type="checkbox"
              data-test="checkbox-group"
            />

            <QOptionGroup
              v-model="basicForm.radio"
              :options="radioOptions"
              type="radio"
              data-test="radio-group"
            />

            <QInput
              v-model="basicForm.notes"
              label="Notes"
              type="textarea"
              data-test="input-notes"
            />

            <QFile
              v-model="basicForm.file"
              label="Upload Image"
              accept="image/*"
              data-test="input-file"
            >
              <template #prepend>
                <QIcon name="attach_file" />
              </template>
            </QFile>

            <div v-if="basicForm.file" class="q-mt-sm">
              <img
                :src="filePreviewUrl"
                alt="Preview"
                style="max-width: 200px; max-height: 200px; object-fit: cover"
              />
            </div>

            <div>
              <QBtn
                type="submit"
                label="Submit"
                color="primary"
                data-test="btn-submit-basic"
              />
            </div>
          </QForm>
        </QCardSection>
      </QCard>

      <!-- Multi-step Form -->
      <QCard>
        <QCardSection>
          <div class="text-h5">Multi-step Form</div>
        </QCardSection>
        <QCardSection>
          <QStepper
            v-model="currentStep"
            ref="stepperRef"
            animated
            data-test="step-indicator"
          >
            <!-- Step 1: Personal Data -->
            <QStep
              :name="1"
              title="Personal Data"
              :done="currentStep > 1"
              data-test="step-1"
            >
              <QForm ref="step1FormRef" class="q-gutter-md">
                <QInput
                  v-model="multiForm.fullName"
                  label="Full Name"
                  :rules="[
                    (val: string) => !!val || 'Full name is required',
                    (val: string) => val.length >= 3 || 'Must be at least 3 characters',
                  ]"
                  lazy-rules
                />

                <QInput
                  v-model="multiForm.email"
                  label="Email"
                  type="email"
                  :rules="[
                    (val: string) => !!val || 'Email is required',
                    (val: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) || 'Enter a valid email',
                  ]"
                  lazy-rules
                />

                <QInput
                  v-model="multiForm.phone"
                  label="Phone"
                  :rules="[
                    (val: string) => !!val || 'Phone is required',
                    (val: string) => val.replace(/\D/g, '').length >= 10 || 'Must be at least 10 digits',
                  ]"
                  lazy-rules
                />
              </QForm>

              <QStepperNavigation>
                <QBtn
                  color="primary"
                  label="Next"
                  data-test="btn-next-1"
                  @click="validateStep1"
                />
              </QStepperNavigation>
            </QStep>

            <!-- Step 2: Configuration -->
            <QStep
              :name="2"
              title="Configuration"
              :done="currentStep > 2"
              data-test="step-2"
            >
              <QForm ref="step2FormRef" class="q-gutter-md">
                <QSelect
                  v-model="multiForm.role"
                  label="Role"
                  :options="roleOptions"
                  :rules="[(val: string | null) => !!val || 'Role is required']"
                  lazy-rules
                />

                <div>
                  <div class="text-subtitle2 q-mb-sm">Experience Level</div>
                  <QOptionGroup
                    v-model="multiForm.experience"
                    :options="experienceOptions"
                    type="radio"
                  />
                </div>

                <div>
                  <div class="text-subtitle2 q-mb-sm">Skills</div>
                  <QOptionGroup
                    v-model="multiForm.skills"
                    :options="skillOptions"
                    type="checkbox"
                  />
                  <div v-if="skillsError" class="text-negative text-caption q-mt-xs">
                    Select at least one skill
                  </div>
                </div>
              </QForm>

              <QStepperNavigation>
                <QBtn
                  color="primary"
                  label="Next"
                  data-test="btn-next-2"
                  @click="validateStep2"
                />
                <QBtn
                  flat
                  color="primary"
                  label="Back"
                  data-test="btn-back-2"
                  class="q-ml-sm"
                  @click="currentStep = 1"
                />
              </QStepperNavigation>
            </QStep>

            <!-- Step 3: Review + Submit -->
            <QStep
              :name="3"
              title="Review & Submit"
              data-test="step-3"
            >
              <QCard flat bordered class="q-mb-md">
                <QCardSection>
                  <div class="text-subtitle1 q-mb-sm">Personal Data</div>
                  <div><strong>Full Name:</strong> {{ multiForm.fullName }}</div>
                  <div><strong>Email:</strong> {{ multiForm.email }}</div>
                  <div><strong>Phone:</strong> {{ multiForm.phone }}</div>
                </QCardSection>
                <QCardSection>
                  <div class="text-subtitle1 q-mb-sm">Configuration</div>
                  <div><strong>Role:</strong> {{ multiForm.role }}</div>
                  <div><strong>Experience:</strong> {{ multiForm.experience }}</div>
                  <div><strong>Skills:</strong> {{ multiForm.skills.join(', ') }}</div>
                </QCardSection>
              </QCard>

              <QStepperNavigation>
                <QBtn
                  color="primary"
                  label="Submit"
                  data-test="btn-submit-multi"
                  @click="onMultiSubmit"
                />
                <QBtn
                  flat
                  color="primary"
                  label="Back"
                  data-test="btn-back-3"
                  class="q-ml-sm"
                  @click="currentStep = 2"
                />
              </QStepperNavigation>
            </QStep>
          </QStepper>

          <div
            v-if="multiSubmitSuccess"
            class="q-mt-md text-positive text-subtitle1"
            data-test="success-message"
          >
            Form submitted successfully!
          </div>
        </QCardSection>
      </QCard>
    </div>
  </QPage>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useQuasar } from 'quasar'
import {
  QPage,
  QCard,
  QCardSection,
  QForm,
  QInput,
  QSelect,
  QOptionGroup,
  QFile,
  QBtn,
  QIcon,
  QStepper,
  QStep,
  QStepperNavigation,
} from 'quasar'

const $q = useQuasar()

// Basic Form
const basicForm = ref({
  name: '',
  email: '',
  password: '',
  department: null as string | null,
  date: '',
  checkboxes: [] as string[],
  radio: '',
  notes: '',
  file: null as File | null,
})

const departments = [
  'Engineering',
  'Marketing',
  'Sales',
  'HR',
  'Finance',
  'Operations',
  'Design',
  'Product',
  'Legal',
  'Support',
]

const checkboxOptions = [
  { label: 'Option A', value: 'a' },
  { label: 'Option B', value: 'b' },
  { label: 'Option C', value: 'c' },
]

const radioOptions = [
  { label: 'Choice 1', value: '1' },
  { label: 'Choice 2', value: '2' },
  { label: 'Choice 3', value: '3' },
]

const filePreviewUrl = computed(() => {
  if (basicForm.value.file) {
    return URL.createObjectURL(basicForm.value.file)
  }
  return ''
})

function onBasicSubmit() {
  $q.notify({
    type: 'positive',
    message: 'Basic form submitted successfully!',
  })
}

// Multi-step Form
const currentStep = ref(1)
const step1FormRef = ref<InstanceType<typeof QForm> | null>(null)
const step2FormRef = ref<InstanceType<typeof QForm> | null>(null)
const stepperRef = ref(null)
const multiSubmitSuccess = ref(false)
const skillsError = ref(false)

const multiForm = ref({
  fullName: '',
  email: '',
  phone: '',
  role: null as string | null,
  experience: 'junior',
  skills: [] as string[],
})

const roleOptions = [
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Developer',
  'DevOps Engineer',
  'Designer',
]

const experienceOptions = [
  { label: 'Junior', value: 'junior' },
  { label: 'Mid', value: 'mid' },
  { label: 'Senior', value: 'senior' },
]

const skillOptions = [
  { label: 'JavaScript', value: 'javascript' },
  { label: 'TypeScript', value: 'typescript' },
  { label: 'Python', value: 'python' },
  { label: 'Go', value: 'go' },
  { label: 'Rust', value: 'rust' },
]

async function validateStep1() {
  if (step1FormRef.value) {
    const valid = await step1FormRef.value.validate()
    if (valid) {
      currentStep.value = 2
    }
  }
}

async function validateStep2() {
  let formValid = true
  if (step2FormRef.value) {
    formValid = await step2FormRef.value.validate()
  }

  skillsError.value = multiForm.value.skills.length === 0

  if (formValid && !skillsError.value) {
    currentStep.value = 3
  }
}

function onMultiSubmit() {
  multiSubmitSuccess.value = true
  $q.notify({
    type: 'positive',
    message: 'Multi-step form submitted successfully!',
  })
}
</script>
