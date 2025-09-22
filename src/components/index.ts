/**
 * 组件导出文件
 * 统一导出所有增强组件和工具
 */

// 增强组件
export { default as FileUpload } from './FileUpload.vue';
export { default as EnhancedTable } from './EnhancedTable.vue';
export { default as EnhancedForm } from './EnhancedForm.vue';
export { default as EnhancedDialog } from './EnhancedDialog.vue';
export { default as PageLayout } from './PageLayout.vue';
export { default as SSEStream } from './SSEStream.vue';

// 工具类
export { default as FileUploader } from '../utils/fileUpload';
export { default as FetchAPI } from '../utils/fetchAPI';
export { default as PromiseQueue, PermissionManager, permissionManager, promiseQueue } from '../utils/permissionManager';
export { default as RouteGuard, permissionDirective, roleDirective } from '../utils/routeGuard';
export { 
  default as Tools,
  NetworkUtils,
  DatabaseUtils,
  DateUtils,
  ImageUtils,
  StringUtils,
  NumberUtils,
  StorageUtils
} from '../utils/tools';

// 类型定义
export type { 
  FileChunk, 
  UploadProgress, 
  UploadOptions 
} from '../utils/fileUpload';

export type { 
  RequestConfig, 
  ResponseConfig, 
  Interceptor, 
  SSEConfig 
} from '../utils/fetchAPI';

export type { 
  QueueOptions, 
  QueueItem, 
  UserPermission, 
  RoutePermission 
} from '../utils/permissionManager';

export type { 
  DynamicRoute 
} from '../utils/routeGuard';

export type { 
  TableColumn, 
  TableProps 
} from './EnhancedTable.vue';

export type { 
  FormItem, 
  FormProps 
} from './EnhancedForm.vue';

export type { 
  DialogProps 
} from './EnhancedDialog.vue';

export type { 
  BreadcrumbItem, 
  PageLayoutProps 
} from './PageLayout.vue';

// 创建组件安装函数
import type { App } from 'vue';

export function installComponents(app: App) {
  // 注册全局组件
  app.component('FileUpload', () => import('./FileUpload.vue'));
  app.component('EnhancedTable', () => import('./EnhancedTable.vue'));
  app.component('EnhancedForm', () => import('./EnhancedForm.vue'));
  app.component('EnhancedDialog', () => import('./EnhancedDialog.vue'));
  app.component('PageLayout', () => import('./PageLayout.vue'));
  app.component('SSEStream', () => import('./SSEStream.vue'));
  
  // 注册全局指令
  app.directive('permission', () => import('../utils/routeGuard').then(m => m.permissionDirective));
  app.directive('role', () => import('../utils/routeGuard').then(m => m.roleDirective));
}

// 默认导出
export default {
  installComponents,
  FileUpload: () => import('./FileUpload.vue'),
  EnhancedTable: () => import('./EnhancedTable.vue'),
  EnhancedForm: () => import('./EnhancedForm.vue'),
  EnhancedDialog: () => import('./EnhancedDialog.vue'),
  PageLayout: () => import('./PageLayout.vue'),
  SSEStream: () => import('./SSEStream.vue')
};
