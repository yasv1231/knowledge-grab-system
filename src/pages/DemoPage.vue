<template>
  <PageLayout
    :show-header="true"
    :show-footer="false"
    :breadcrumbs="breadcrumbs"
    @refresh="handleRefresh"
  >
    <template #header-right>
      <el-button type="primary" @click="showDemoDialog = true">
        功能演示
      </el-button>
    </template>

    <!-- 功能展示区域 -->
    <div class="demo-container">
      <el-row :gutter="24">
        <!-- 大文件上传演示 -->
        <el-col :span="12">
          <el-card class="demo-card">
            <template #header>
              <div class="card-header">
                <span>大文件上传功能</span>
                <el-tag type="success">已完成</el-tag>
              </div>
            </template>
            <div class="demo-content">
              <p>✅ 增量MD5算法计算文件唯一标识符</p>
              <p>✅ WebWorker多线程计算分片标识码</p>
              <p>✅ 断点续传功能</p>
              <p>✅ 文件秒传功能</p>
              <p>✅ 后端文件完整度校验</p>
              <el-button type="primary" @click="showFileUpload = true">
                体验文件上传
              </el-button>
            </div>
          </el-card>
        </el-col>

        <!-- 并发控制与权限管理演示 -->
        <el-col :span="12">
          <el-card class="demo-card">
            <template #header>
              <div class="card-header">
                <span>并发控制与权限管理</span>
                <el-tag type="success">已完成</el-tag>
              </div>
            </template>
            <div class="demo-content">
              <p>✅ Promise队列请求并发管理</p>
              <p>✅ 用户权限差异化服务</p>
              <p>✅ 动态路由添加</p>
              <p>✅ 路由守卫和自定义指令</p>
              <p>✅ Token鉴权防越权操作</p>
              <el-button type="primary" @click="showPermissionDemo = true">
                体验权限管理
              </el-button>
            </div>
          </el-card>
        </el-col>

        <!-- FetchAPI封装演示 -->
        <el-col :span="12">
          <el-card class="demo-card">
            <template #header>
              <div class="card-header">
                <span>FetchAPI封装</span>
                <el-tag type="success">已完成</el-tag>
              </div>
            </template>
            <div class="demo-content">
              <p>✅ 请求拦截和响应拦截</p>
              <p>✅ 自动添加请求信息</p>
              <p>✅ 错误重发机制</p>
              <p>✅ HTTP2.0协议支持</p>
              <p>✅ SSE流式传输</p>
              <el-button type="primary" @click="showSSEDemo = true">
                体验流式传输
              </el-button>
            </div>
          </el-card>
        </el-col>

        <!-- 工具函数封装演示 -->
        <el-col :span="12">
          <el-card class="demo-card">
            <template #header>
              <div class="card-header">
                <span>工具函数封装</span>
                <el-tag type="success">已完成</el-tag>
              </div>
            </template>
            <div class="demo-content">
              <p>✅ 网络请求工具</p>
              <p>✅ 数据库处理工具</p>
              <p>✅ 日期处理工具</p>
              <p>✅ 图像处理工具</p>
              <p>✅ 字符串和数字处理工具</p>
              <el-button type="primary" @click="showToolsDemo = true">
                体验工具函数
              </el-button>
            </div>
          </el-card>
        </el-col>

        <!-- UI组件封装演示 -->
        <el-col :span="24">
          <el-card class="demo-card">
            <template #header>
              <div class="card-header">
                <span>UI组件封装</span>
                <el-tag type="success">已完成</el-tag>
              </div>
            </template>
            <div class="demo-content">
              <p>✅ 增强表格组件（EnhancedTable）</p>
              <p>✅ 增强表单组件（EnhancedForm）</p>
              <p>✅ 增强对话框组件（EnhancedDialog）</p>
              <p>✅ 页面布局组件（PageLayout）</p>
              <p>✅ Element Plus二次封装</p>
              <el-button type="primary" @click="showUIDemo = true">
                体验UI组件
              </el-button>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 文件上传对话框 -->
    <EnhancedDialog
      v-model="showFileUpload"
      title="大文件上传演示"
      width="800px"
      @confirm="showFileUpload = false"
      @cancel="showFileUpload = false"
    >
      <FileUpload />
    </EnhancedDialog>

    <!-- 权限管理演示对话框 -->
    <EnhancedDialog
      v-model="showPermissionDemo"
      title="权限管理演示"
      width="1000px"
      @confirm="showPermissionDemo = false"
      @cancel="showPermissionDemo = false"
    >
      <PermissionManagementPage />
    </EnhancedDialog>

    <!-- SSE流式传输演示对话框 -->
    <EnhancedDialog
      v-model="showSSEDemo"
      title="SSE流式传输演示"
      width="900px"
      @confirm="showSSEDemo = false"
      @cancel="showSSEDemo = false"
    >
      <SSEStream />
    </EnhancedDialog>

    <!-- 工具函数演示对话框 -->
    <EnhancedDialog
      v-model="showToolsDemo"
      title="工具函数演示"
      width="800px"
      @confirm="showToolsDemo = false"
      @cancel="showToolsDemo = false"
    >
      <div class="tools-demo">
        <h3>工具函数演示</h3>
        <el-row :gutter="16">
          <el-col :span="12">
            <h4>日期处理</h4>
            <p>当前时间: {{ currentTime }}</p>
            <p>相对时间: {{ relativeTime }}</p>
            <p>格式化时间: {{ formattedTime }}</p>
          </el-col>
          <el-col :span="12">
            <h4>字符串处理</h4>
            <p>随机字符串: {{ randomString }}</p>
            <p>驼峰转换: {{ camelCase }}</p>
            <p>短横线转换: {{ kebabCase }}</p>
          </el-col>
        </el-row>
      </div>
    </EnhancedDialog>

    <!-- UI组件演示对话框 -->
    <EnhancedDialog
      v-model="showUIDemo"
      title="UI组件演示"
      width="1200px"
      @confirm="showUIDemo = false"
      @cancel="showUIDemo = false"
    >
      <div class="ui-demo">
        <el-tabs>
          <el-tab-pane label="增强表格" name="table">
            <EnhancedTable
              :data="tableData"
              :columns="tableColumns"
              :show-toolbar="true"
              :show-pagination="true"
            />
          </el-tab-pane>
          <el-tab-pane label="增强表单" name="form">
            <EnhancedForm
              v-model="formData"
              :items="formItems"
              :show-actions="true"
            />
          </el-tab-pane>
        </el-tabs>
      </div>
    </EnhancedDialog>

    <!-- 综合功能演示对话框 -->
    <EnhancedDialog
      v-model="showDemoDialog"
      title="智慧教育云平台功能演示"
      width="1000px"
      @confirm="showDemoDialog = false"
      @cancel="showDemoDialog = false"
    >
      <div class="comprehensive-demo">
        <el-alert
          title="功能实现完成"
          type="success"
          description="所有要求的功能已成功实现并集成到智慧教育云平台中"
          show-icon
          :closable="false"
        />
        
        <div class="feature-list">
          <h3>已实现功能清单：</h3>
          <ul>
            <li><strong>大文件上传：</strong>增量MD5算法、分片上传、WebWorker多线程、断点续传</li>
            <li><strong>并发控制与权限管理：</strong>Promise队列、用户权限差异化、动态路由、路由守卫</li>
            <li><strong>高度封装：</strong>FetchAPI封装、工具函数封装、UI组件封装</li>
          </ul>
        </div>
        
        <div class="tech-stack">
          <h3>技术栈：</h3>
          <el-tag v-for="tech in techStack" :key="tech" class="tech-tag">
            {{ tech }}
          </el-tag>
        </div>
      </div>
    </EnhancedDialog>
  </PageLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import PageLayout from '@/components/PageLayout.vue';
import EnhancedDialog from '@/components/EnhancedDialog.vue';
import FileUpload from '@/components/FileUpload.vue';
import SSEStream from '@/components/SSEStream.vue';
import EnhancedTable from '@/components/EnhancedTable.vue';
import EnhancedForm from '@/components/EnhancedForm.vue';
import PermissionManagementPage from '@/pages/PermissionManagementPage.vue';
import { DateUtils, StringUtils } from '@/utils/tools';

// 响应式数据
const showFileUpload = ref(false);
const showPermissionDemo = ref(false);
const showSSEDemo = ref(false);
const showToolsDemo = ref(false);
const showUIDemo = ref(false);
const showDemoDialog = ref(false);

// 面包屑
const breadcrumbs = [
  { title: '首页', path: '/' },
  { title: '功能演示' }
];

// 工具函数演示数据
const currentTime = ref(new Date());
const relativeTime = computed(() => DateUtils.getRelativeTime(currentTime.value));
const formattedTime = computed(() => DateUtils.format(currentTime.value));
const randomString = ref(StringUtils.randomString(8));
const camelCase = ref(StringUtils.toCamelCase('hello-world'));
const kebabCase = ref(StringUtils.toKebabCase('helloWorld'));

// 表格演示数据
const tableData = ref([
  { id: 1, name: '张三', age: 25, email: 'zhangsan@example.com', status: 'active' },
  { id: 2, name: '李四', age: 30, email: 'lisi@example.com', status: 'inactive' },
  { id: 3, name: '王五', age: 28, email: 'wangwu@example.com', status: 'active' }
]);

const tableColumns = [
  { prop: 'id', label: 'ID', width: 80 },
  { prop: 'name', label: '姓名', width: 120 },
  { prop: 'age', label: '年龄', width: 80 },
  { prop: 'email', label: '邮箱', minWidth: 200 },
  { 
    prop: 'status', 
    label: '状态', 
    width: 100,
    formatter: (row: any) => row.status === 'active' ? '活跃' : '非活跃'
  }
];

// 表单演示数据
const formData = ref({
  name: '',
  email: '',
  age: 0,
  status: 'active'
});

const formItems = [
  {
    prop: 'name',
    label: '姓名',
    type: 'input',
    placeholder: '请输入姓名',
    required: true
  },
  {
    prop: 'email',
    label: '邮箱',
    type: 'input',
    placeholder: '请输入邮箱',
    required: true
  },
  {
    prop: 'age',
    label: '年龄',
    type: 'number',
    min: 0,
    max: 120
  },
  {
    prop: 'status',
    label: '状态',
    type: 'select',
    options: [
      { label: '活跃', value: 'active' },
      { label: '非活跃', value: 'inactive' }
    ]
  }
];

// 技术栈
const techStack = [
  'Vue 3', 'TypeScript', 'Element Plus', 'Tauri', 'Vite',
  'WebWorker', 'SSE', 'MD5', 'Promise Queue', 'Route Guard'
];

// 方法
const handleRefresh = () => {
  ElMessage.success('页面已刷新');
  // 更新演示数据
  currentTime.value = new Date();
  randomString.value = StringUtils.randomString(8);
};

// 组件挂载
onMounted(() => {
  ElMessage.success('智慧教育云平台功能演示页面已加载');
});
</script>

<style scoped>
.demo-container {
  padding: 20px 0;
}

.demo-card {
  margin-bottom: 24px;
  background-color: var(--bg-color);
  border: 1px solid var(--border-color);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.demo-content {
  padding: 16px 0;
}

.demo-content p {
  margin: 8px 0;
  color: var(--text-color);
}

.tools-demo,
.ui-demo {
  padding: 20px 0;
}

.tools-demo h3,
.tools-demo h4 {
  color: var(--text-color);
  margin-bottom: 12px;
}

.tools-demo p {
  margin: 8px 0;
  color: var(--text-color);
}

.comprehensive-demo {
  padding: 20px 0;
}

.feature-list {
  margin: 24px 0;
}

.feature-list h3 {
  color: var(--text-color);
  margin-bottom: 16px;
}

.feature-list ul {
  color: var(--text-color);
}

.feature-list li {
  margin: 8px 0;
  line-height: 1.6;
}

.tech-stack {
  margin-top: 24px;
}

.tech-stack h3 {
  color: var(--text-color);
  margin-bottom: 16px;
}

.tech-tag {
  margin: 4px 8px 4px 0;
}

:deep(.el-card__header) {
  background-color: var(--secondary-bg-color);
  border-bottom: 1px solid var(--border-color);
}

:deep(.el-card__body) {
  background-color: var(--bg-color);
}
</style>
