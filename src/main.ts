import { createApp } from 'vue'
import App from './App.vue'
import './index.css'
import { Button, Form, Input, message } from 'ant-design-vue'
import 'ant-design-vue/dist/reset.css'

const app = createApp(App)

// 全局注册组件
app.use(Button)
app.use(Form)
app.use(Input)
app.config.globalProperties.$message = message

app.mount('#root')
