# 智慧教育云平台 - 功能增强版

本项目在原有智慧教育云平台基础上，新增了以下核心功能模块，提升了系统的工程化程度和用户体验。

## 新增功能

### 1. 大文件上传功能
- **增量MD5算法**：计算大文件唯一标识符，实现文件秒传功能
- **分片上传**：将大文件进行分片处理，支持断点续传
- **WebWorker多线程**：使用WebWorker API多线程计算分片标识码
- **断点续传**：支持上传中断后继续上传
- **文件完整度校验**：确保文件传输的完整性

**技术实现：**
- `src/utils/fileUpload.ts` - 文件上传核心类
- `public/workers/hashWorker.js` - WebWorker MD5计算
- `src/components/FileUpload.vue` - 文件上传组件

### 2. 并发控制与权限管理
- **Promise队列**：基于Promise队列的请求并发管理优化
- **用户权限差异化**：不同用户权限提供差异化服务
- **动态路由**：前端动态添加路由，支持权限控制
- **路由守卫**：自定义路由守卫和指令
- **Token鉴权**：防止越权操作的发生

**技术实现：**
- `src/utils/permissionManager.ts` - 权限管理和Promise队列
- `src/utils/routeGuard.ts` - 路由守卫和动态路由
- `src/pages/PermissionManagementPage.vue` - 权限管理页面

### 3. 高度封装的FetchAPI
- **请求拦截**：自动添加认证信息、时间戳等
- **响应拦截**：统一处理响应格式和错误
- **错误重发机制**：支持自动重试和指数退避
- **SSE流式传输**：基于HTTP2.0协议的Server-Sent Events
- **大语言模型支持**：流式传输大语言模型结果

**技术实现：**
- `src/utils/fetchAPI.ts` - 封装的FetchAPI类
- `src/components/SSEStream.vue` - SSE流式传输组件

### 4. 工具函数封装
- **网络请求工具**：文件下载、URL检查、网络状态检测
- **数据库处理工具**：UUID生成、深度克隆、数据分页排序
- **日期处理工具**：格式化、相对时间、日期范围计算
- **图像处理工具**：图片压缩、缩略图生成、格式转换
- **字符串和数字处理工具**：格式化、验证、转换

**技术实现：**
- `src/utils/tools.ts` - 综合工具函数集合

### 5. UI组件封装
- **增强表格组件**：支持搜索、排序、分页、列控制
- **增强表单组件**：动态表单、验证、多种输入类型
- **增强对话框组件**：全屏、拖拽、自定义头部底部
- **页面布局组件**：响应式布局、面包屑、侧边栏
- **Element Plus二次封装**：提升组件复用性

**技术实现：**
- `src/components/EnhancedTable.vue` - 增强表格
- `src/components/EnhancedForm.vue` - 增强表单
- `src/components/EnhancedDialog.vue` - 增强对话框
- `src/components/PageLayout.vue` - 页面布局
- `src/components/index.ts` - 组件统一导出

## 项目结构

```
src/
├── components/           # 增强组件
│   ├── FileUpload.vue   # 文件上传组件
│   ├── EnhancedTable.vue # 增强表格
│   ├── EnhancedForm.vue  # 增强表单
│   ├── EnhancedDialog.vue # 增强对话框
│   ├── PageLayout.vue   # 页面布局
│   ├── SSEStream.vue    # SSE流式传输
│   └── index.ts         # 组件导出
├── pages/               # 页面组件
│   ├── DemoPage.vue     # 功能演示页面
│   └── PermissionManagementPage.vue # 权限管理页面
├── utils/               # 工具类
│   ├── fileUpload.ts    # 文件上传工具
│   ├── permissionManager.ts # 权限管理工具
│   ├── routeGuard.ts   # 路由守卫工具
│   ├── fetchAPI.ts     # FetchAPI封装
│   └── tools.ts        # 综合工具函数
└── main.ts             # 应用入口
```

## 技术栈

- **前端框架**：Vue 3 + TypeScript
- **UI组件库**：Element Plus
- **构建工具**：Vite
- **桌面应用**：Tauri
- **样式处理**：Tailwind CSS
- **多线程**：WebWorker
- **流式传输**：Server-Sent Events (SSE)
- **加密算法**：MD5 (增量计算)

## 快速开始

### 环境要求
- Node.js 16+ 
- npm 或 pnpm
- Rust (仅桌面应用需要)

### 安装依赖
```bash
npm install
# 或
pnpm install
```

### 开发模式
```bash
# Web开发
npm run dev
# 或
pnpm dev

# 桌面应用开发
npm run tauri:dev
# 或
pnpm tauri:dev
```

### 构建应用
```bash
# Web版本构建
npm run build
# 或
pnpm build

# 桌面应用构建
npm run tauri:build
# 或
pnpm tauri:build
```

### 访问应用
- **Web版本**: http://localhost:5173 (端口可能不同)
- **桌面版本**: 运行构建后的可执行文件

## 使用说明

### 1. 文件上传
```vue
<template>
  <FileUpload 
    @success="handleUploadSuccess"
    @error="handleUploadError"
  />
</template>

<script setup>
import { FileUpload } from '@/components';

const handleUploadSuccess = (result) => {
  console.log('上传成功:', result);
};

const handleUploadError = (error) => {
  console.error('上传失败:', error);
};
</script>
```

### 2. 权限控制
```vue
<template>
  <!-- 基于权限显示/隐藏 -->
  <div v-permission="'user.manage'">
    只有管理员可见
  </div>
  
  <!-- 基于角色显示/隐藏 -->
  <div v-role="['admin', 'teacher']">
    管理员和教师可见
  </div>
</template>
```

### 3. 增强表格
```vue
<template>
  <EnhancedTable
    :data="tableData"
    :columns="tableColumns"
    :show-toolbar="true"
    :show-pagination="true"
    @edit="handleEdit"
    @delete="handleDelete"
  />
</template>
```

### 4. FetchAPI使用
```typescript
import { api } from '@/utils/fetchAPI';

// GET请求
const data = await api.get('/api/users');

// POST请求
const result = await api.post('/api/users', userData);

// SSE流式传输
const eventSource = api.createSSE({
  url: '/api/stream',
  onMessage: (data) => console.log(data)
});
```

## 功能演示

访问 `/demo` 页面可以体验所有新增功能：

1. **大文件上传演示** - 体验分片上传和断点续传
2. **权限管理演示** - 体验用户权限和角色管理
3. **SSE流式传输演示** - 体验实时数据流传输
4. **工具函数演示** - 体验各种工具函数功能
5. **UI组件演示** - 体验增强的UI组件

## 配置说明

### 权限配置
在 `src/main.ts` 中配置路由权限：
```typescript
routeGuard.addRoutePermission({
  path: '/admin',
  permissions: ['admin.access'],
  roles: ['admin']
});
```

### API配置
在 `src/utils/fetchAPI.ts` 中配置API基础信息：
```typescript
export const api = new FetchAPI({
  baseURL: '/api',
  timeout: 30000,
  retryCount: 3
});
```

## 更新日志

### v2.0.0 (2024-01-XX)
- 新增大文件上传功能
- 新增并发控制与权限管理
- 新增FetchAPI封装
- 新增工具函数封装
- 新增UI组件封装
- 优化用户界面和体验
- 提升项目工程化程度

## 贡献指南

1. Fork 本仓库
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开 Pull Request

## 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 致谢

感谢所有为这个项目做出贡献的开发者和用户！