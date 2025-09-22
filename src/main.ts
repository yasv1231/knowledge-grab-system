import { createApp } from 'vue';
import './style.css';
import App from './App.vue';
import ElementPlus from 'element-plus';
import 'element-plus/dist/index.css';
import 'element-plus/theme-chalk/dark/css-vars.css';
import { createRouter, createWebHistory } from 'vue-router';
import TextbookDownloadPage from '@/pages/TextbookDownloadPage.vue';
import SettingsPage from '@/pages/SettingsPage.vue';
import DisclaimerPage from '@/pages/DisclaimerPage.vue';
import HelpPage from '@/pages/HelpPage.vue';
import PermissionManagementPage from '@/pages/PermissionManagementPage.vue';
import DemoPage from '@/pages/DemoPage.vue';

// 导入增强组件和工具
import { installComponents } from '@/components';
import { permissionDirective, roleDirective } from '@/utils/routeGuard';
import { RouteGuard } from '@/utils/routeGuard';
import { permissionManager } from '@/utils/permissionManager';

const routes = [
  { 
    path: '/', 
    component: DemoPage,
    meta: { title: '功能演示', requiresAuth: false }
  },
  { 
    path: '/demo', 
    component: DemoPage,
    meta: { title: '功能演示', requiresAuth: false }
  },
  { 
    path: '/textbook-download', 
    component: TextbookDownloadPage,
    meta: { title: '课本下载', requiresAuth: true }
  },
  { 
    path: '/settings', 
    component: SettingsPage,
    meta: { title: '系统设置', requiresAuth: true, roles: ['admin'] }
  },
  { 
    path: '/permission-management', 
    component: PermissionManagementPage,
    meta: { title: '权限管理', requiresAuth: true, roles: ['admin'] }
  },
  { 
    path: '/disclaimer', 
    component: DisclaimerPage,
    meta: { title: '免责声明', requiresAuth: false }
  },
  { 
    path: '/help', 
    component: HelpPage,
    meta: { title: '帮助', requiresAuth: false }
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// 创建路由守卫
const routeGuard = new RouteGuard(router);

// 配置路由权限
routeGuard.addRoutePermission({
  path: '/textbook-download',
  permissions: ['textbook.download'],
  roles: ['admin', 'teacher', 'student']
});

routeGuard.addRoutePermission({
  path: '/settings',
  permissions: ['system.settings'],
  roles: ['admin']
});

routeGuard.addRoutePermission({
  path: '/permission-management',
  permissions: ['user.manage'],
  roles: ['admin']
});

const app = createApp(App);

// 使用Element Plus
app.use(ElementPlus);

// 使用路由
app.use(router);

// 安装增强组件
installComponents(app);

// 注册全局指令
app.directive('permission', permissionDirective);
app.directive('role', roleDirective);

// 全局属性
app.config.globalProperties.$permissionManager = permissionManager;
app.config.globalProperties.$routeGuard = routeGuard;

app.mount('#app');

