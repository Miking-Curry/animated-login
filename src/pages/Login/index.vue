<script setup lang="ts">
import { ref, reactive } from 'vue'
import {
  EyeInvisibleOutlined,
  EyeOutlined,
  LockOutlined,
  UserOutlined
} from '@ant-design/icons-vue'
import AnimatedCharacters from '../../components/AnimatedCharacters/index.vue'
import styles from './index.module.css'
import {message} from "ant-design-vue";

interface LoginValues {
  username: string
  password: string
}

async function mockLogin(_values: LoginValues) {
  await new Promise((resolve) => setTimeout(resolve, 800))
  return { data: { access_token: 'mock_token_' + Date.now() } }
}

const loading = ref(false)
const formRef = ref()
const showPassword = ref(false)
const isTyping = ref(false)
const error = ref('')

const formState = reactive<LoginValues>({
  username: '',
  password: ''
})

const rules = {
  username: [
    { required: true, message: '请输入账号', trigger: 'blur' },
    { min: 3, message: '账号长度不能少于3个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6个字符', trigger: 'blur' }
  ]
}

const handleLogin = async () => {
  // 清除之前的错误消息
  error.value = ''

  try {
    await formRef.value.validate()
    loading.value = true
    error.value = ''

    // 测试用账号密码
    const { data } = await mockLogin(formState)
    localStorage.setItem('access_token', data.access_token)
    message.success('登录成功！')

    // 延跳转以便看到成功消息
    setTimeout(() => {
      window.location.href = '/'
    }, 1000)
  } catch (e: any) {
    console.log('表单验证失败:', e)
    if (e.errorFields && e.errorFields.length > 0) {
      const firstError = e.errorFields[0]
      error.value = firstError.errors[0] || '请检查输入'
      message.error(error.value)
    } else {
      message.error('登录失败，请重试')
    }
  } finally {
    loading.value = false
  }
}

const clearPasswordError = () => {
  // 当用户开始输入密码时，清除表单验证错误消息
  formRef.value.clearValidate('password')
  error.value = ''
}
</script>

<template>
  <div :class="styles.container">
    <div :class="styles.leftPanel">
      <div :class="styles.leftTop">
        <div :class="styles.brandMark">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <rect width="28" height="28" rx="7" fill="white" fill-opacity="0.15" />
            <path d="M7 14L12 9L17 14L12 19L7 14Z" fill="white" fill-opacity="0.9" />
            <path d="M13 14L18 9L21 12V16L18 19L13 14Z" fill="white" fill-opacity="0.5" />
          </svg>
        </div>
        <span :class="styles.brandName">Nexus</span>
      </div>

      <div :class="styles.charactersArea">
        <AnimatedCharacters
          :is-typing="isTyping"
          :show-password="showPassword"
          :password-length="formState.password.length"
        />
      </div>

      <div :class="styles.leftFooter">
        <a href="#">帮助中心</a>
        <a href="#">隐私政策</a>
      </div>

      <div :class="styles.decorBlur1" />
      <div :class="styles.decorBlur2" />
      <div :class="styles.decorGrid" />
    </div>

    <div :class="styles.rightPanel">
      <div :class="styles.formWrapper">
        <div :class="styles.mobileLogo">
          <div :class="styles.mobileLogoIcon">
            <svg width="20" height="20" viewBox="0 0 28 28" fill="none">
              <path d="M7 14L12 9L17 14L12 19L7 14Z" fill="#1E40AF" fill-opacity="0.9" />
              <path d="M13 14L18 9L21 12V16L18 19L13 14Z" fill="#3B82F6" fill-opacity="0.7" />
            </svg>
          </div>
          <span>Nexus 平台</span>
        </div>

        <div :class="styles.formHeader">
          <h1 :class="styles.formTitle">登录到工作台</h1>
          <p :class="styles.formSubtitle">
            统一接入前端平台旗下所有系统
          </p>
        </div>

        <a-form
          ref="formRef"
          :model="formState"
          :rules="rules"
          size="large"
          :class="styles.form"
        >
          <div :class="styles.fieldLabel">账号</div>
          <a-form-item name="username">
            <a-input
              v-model:value="formState.username"
              placeholder="输入您的账号"
              @focus="isTyping = true"
              @blur="isTyping = false"
            >
              <template #prefix>
                <UserOutlined :class="styles.prefixIcon" />
              </template>
            </a-input>
          </a-form-item>

          <div :class="styles.fieldLabel">密码</div>
          <a-form-item name="password">
            <a-input
              v-model:value="formState.password"
              :type="showPassword ? 'text' : 'password'"
              placeholder="输入您的密码"
              @input="clearPasswordError"
            >
              <template #prefix>
                <LockOutlined :class="styles.prefixIcon" />
              </template>
              <template #suffix>
                <span :class="styles.eyeToggle" @click="showPassword = !showPassword">
                  <EyeOutlined v-if="showPassword" />
                  <EyeInvisibleOutlined v-else />
                </span>
              </template>
            </a-input>
          </a-form-item>

          <div v-if="error" :class="styles.errorBox">{{ error }}</div>

          <a-form-item :style="{ marginBottom: 0 }">
            <a-button
              type="primary"
              :loading="loading"
              block
              :class="styles.submitBtn"
              @click="handleLogin"
            >
              {{ loading ? '登录中...' : '登录' }}
            </a-button>
          </a-form-item>
        </a-form>

        <div :class="styles.divider">
          <span>或</span>
        </div>

        <a-button
          block
          :class="styles.googleBtn"
        >
          飞书账号一键登录
        </a-button>

        <div :class="styles.signupRow">
          暂无账号？{'
          <a href="#" :class="styles.signupLink">
            联系管理员申请开通
          </a>
          '}
        </div>
      </div>
    </div>
  </div>
</template>
