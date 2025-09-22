# 项目结构说明

## 目录结构

```
knowledge-grab-main/
├── src/                          # 源代码目录
│   ├── components/               # Vue组件
│   │   ├── EnhancedDialog.vue   # 增强对话框组件
│   │   ├── EnhancedForm.vue     # 增强表单组件
│   │   ├── EnhancedTable.vue    # 增强表格组件
│   │   ├── FileUpload.vue       # 文件上传组件
│   │   ├── PageLayout.vue       # 页面布局组件
│   │   ├── Sidebar.vue          # 侧边栏组件
│   │   ├── SSEStream.vue        # SSE流式传输组件
│   │   ├── TextbookItem.vue     # 课本项组件
│   │   └── index.ts             # 组件统一导出
│   ├── pages/                   # 页面组件
│   │   ├── DemoPage.vue         # 功能演示页面
│   │   ├── DisclaimerPage.vue   # 免责声明页面
│   │   ├── HelpPage.vue         # 帮助页面
│   │   ├── PermissionManagementPage.vue # 权限管理页面
│   │   ├── SettingsPage.vue     # 设置页面
│   │   └── TextbookDownloadPage.vue # 课本下载页面
│   ├── utils/                   # 工具类
│   │   ├── fetchAPI.ts          # FetchAPI封装
│   │   ├── fileUpload.ts        # 文件上传工具
│   │   ├── permissionManager.ts # 权限管理工具
│   │   ├── routeGuard.ts        # 路由守卫工具
│   │   └── tools.ts             # 综合工具函数
│   ├── assets/                  # 静态资源
│   │   └── vue.svg             # Vue图标
│   ├── App.vue                 # 根组件
│   ├── main.ts                 # 应用入口
│   ├── style.css               # 全局样式
│   └── vite-env.d.ts           # Vite类型声明
├── public/                     # 公共资源
│   ├── icon.png               # 应用图标
│   ├── vite.svg               # Vite图标
│   └── workers/               # WebWorker文件
│       └── hashWorker.js      # MD5计算Worker
├── src-tauri/                 # Tauri桌面应用配置
│   ├── src/                   # Rust源代码
│   │   ├── api.rs             # API接口
│   │   ├── downloader.rs      # 下载器
│   │   ├── lib.rs             # 库文件
│   │   ├── main.rs            # 主程序
│   │   └── models.rs          # 数据模型
│   ├── icons/                 # 应用图标
│   ├── capabilities/          # 权限配置
│   ├── Cargo.toml             # Rust依赖配置
│   ├── tauri.conf.json        # Tauri配置
│   └── build.rs               # 构建脚本
├── package.json               # Node.js依赖配置
├── vite.config.ts            # Vite配置
├── tsconfig.json              # TypeScript配置
├── README.md                  # 项目说明文档
├── LICENSE                    # 许可证
└── .gitignore                # Git忽略文件
```

## 新增功能模块

### 1. 大文件上传功能
- **文件位置**: `src/utils/fileUpload.ts`, `src/components/FileUpload.vue`, `public/workers/hashWorker.js`
- **功能**: 增量MD5算法、分片上传、WebWorker多线程、断点续传

### 2. 并发控制与权限管理
- **文件位置**: `src/utils/permissionManager.ts`, `src/utils/routeGuard.ts`, `src/pages/PermissionManagementPage.vue`
- **功能**: Promise队列、用户权限差异化、动态路由、路由守卫

### 3. 高度封装的FetchAPI
- **文件位置**: `src/utils/fetchAPI.ts`, `src/components/SSEStream.vue`
- **功能**: 请求拦截、响应拦截、错误重发、SSE流式传输

### 4. 工具函数封装
- **文件位置**: `src/utils/tools.ts`
- **功能**: 网络请求、数据库处理、日期处理、图像处理等工具函数

### 5. UI组件封装
- **文件位置**: `src/components/` 目录下的增强组件
- **功能**: 增强表格、表单、对话框、页面布局等组件

## 文件说明

### 核心文件
- `src/main.ts` - 应用入口，集成所有新功能
- `src/App.vue` - 根组件，处理Tauri API兼容性
- `src/components/index.ts` - 组件统一导出

### 配置文件
- `package.json` - 项目依赖和脚本
- `vite.config.ts` - Vite构建配置
- `tsconfig.json` - TypeScript配置
- `.gitignore` - Git忽略规则

### 文档文件
- `README.md` - 项目说明和使用指南
- `LICENSE` - MIT许可证

## 环境兼容性

项目支持两种运行环境：
1. **浏览器环境** - 使用模拟数据，所有功能可正常演示
2. **Tauri桌面环境** - 使用真实API调用，完整功能支持

## 部署说明

- **Web版本**: 运行 `npm run build` 构建，部署到Web服务器
- **桌面版本**: 运行 `npm run tauri:build` 构建桌面应用
- **开发版本**: 运行 `npm run dev` 启动开发服务器
