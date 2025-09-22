<template>
  <div class="permission-management">
    <el-card class="mb-4">
      <template #header>
        <div class="card-header">
          <span>用户权限管理</span>
          <el-button type="primary" @click="showAddUserDialog = true">
            添加用户
          </el-button>
        </div>
      </template>

      <!-- 用户列表 -->
      <el-table :data="users" style="width: 100%">
        <el-table-column prop="name" label="用户名" width="150" />
        <el-table-column prop="role" label="角色" width="120">
          <template #default="{ row }">
            <el-tag :type="getRoleType(row.role)">
              {{ getRoleLabel(row.role) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="permissions" label="权限" min-width="200">
          <template #default="{ row }">
            <el-tag 
              v-for="permission in row.permissions" 
              :key="permission"
              size="small"
              class="mr-1 mb-1"
            >
              {{ getPermissionLabel(permission) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button size="small" @click="editUser(row)">编辑</el-button>
            <el-button size="small" type="danger" @click="deleteUser(row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 添加/编辑用户对话框 -->
    <el-dialog
      v-model="showAddUserDialog"
      :title="editingUser ? '编辑用户' : '添加用户'"
      width="600px"
    >
      <el-form :model="userForm" :rules="userFormRules" ref="userFormRef" label-width="100px">
        <el-form-item label="用户名" prop="name">
          <el-input v-model="userForm.name" placeholder="请输入用户名" />
        </el-form-item>
        
        <el-form-item label="角色" prop="role">
          <el-select v-model="userForm.role" placeholder="请选择角色">
            <el-option
              v-for="role in roleOptions"
              :key="role.value"
              :label="role.label"
              :value="role.value"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="权限" prop="permissions">
          <el-checkbox-group v-model="userForm.permissions">
            <el-checkbox
              v-for="permission in permissionOptions"
              :key="permission.value"
              :label="permission.value"
            >
              {{ permission.label }}
            </el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="showAddUserDialog = false">取消</el-button>
        <el-button type="primary" @click="saveUser">保存</el-button>
      </template>
    </el-dialog>

    <!-- 路由权限配置 -->
    <el-card class="mb-4">
      <template #header>
        <span>路由权限配置</span>
      </template>
      
      <el-table :data="routePermissions" style="width: 100%">
        <el-table-column prop="path" label="路由路径" width="200" />
        <el-table-column prop="title" label="页面标题" width="150" />
        <el-table-column prop="roles" label="允许角色" min-width="150">
          <template #default="{ row }">
            <el-tag 
              v-for="role in row.roles" 
              :key="role"
              size="small"
              class="mr-1 mb-1"
            >
              {{ getRoleLabel(role) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="permissions" label="所需权限" min-width="150">
          <template #default="{ row }">
            <el-tag 
              v-for="permission in row.permissions" 
              :key="permission"
              size="small"
              class="mr-1 mb-1"
            >
              {{ getPermissionLabel(permission) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120">
          <template #default="{ row }">
            <el-button size="small" @click="editRoutePermission(row)">编辑</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 编辑路由权限对话框 -->
    <el-dialog
      v-model="showRouteDialog"
      title="编辑路由权限"
      width="500px"
    >
      <el-form :model="routeForm" label-width="100px">
        <el-form-item label="路由路径">
          <el-input v-model="routeForm.path" disabled />
        </el-form-item>
        
        <el-form-item label="允许角色">
          <el-checkbox-group v-model="routeForm.roles">
            <el-checkbox
              v-for="role in roleOptions"
              :key="role.value"
              :label="role.value"
            >
              {{ role.label }}
            </el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        
        <el-form-item label="所需权限">
          <el-checkbox-group v-model="routeForm.permissions">
            <el-checkbox
              v-for="permission in permissionOptions"
              :key="permission.value"
              :label="permission.value"
            >
              {{ permission.label }}
            </el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="showRouteDialog = false">取消</el-button>
        <el-button type="primary" @click="saveRoutePermission">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { permissionManager, type UserPermission } from '@/utils/permissionManager';

// 响应式数据
const users = ref<UserPermission[]>([]);
const showAddUserDialog = ref(false);
const showRouteDialog = ref(false);
const editingUser = ref<UserPermission | null>(null);
const userFormRef = ref();

// 用户表单
const userForm = reactive({
  id: '',
  name: '',
  role: '',
  permissions: [] as string[]
});

// 路由表单
const routeForm = reactive({
  path: '',
  roles: [] as string[],
  permissions: [] as string[]
});

// 表单验证规则
const userFormRules = {
  name: [
    { required: true, message: '请输入用户名', trigger: 'blur' }
  ],
  role: [
    { required: true, message: '请选择角色', trigger: 'change' }
  ],
  permissions: [
    { required: true, message: '请选择权限', trigger: 'change' }
  ]
};

// 角色选项
const roleOptions = [
  { value: 'admin', label: '管理员' },
  { value: 'teacher', label: '教师' },
  { value: 'student', label: '学生' },
  { value: 'guest', label: '访客' }
];

// 权限选项
const permissionOptions = [
  { value: 'textbook.download', label: '课本下载' },
  { value: 'textbook.manage', label: '课本管理' },
  { value: 'user.manage', label: '用户管理' },
  { value: 'system.settings', label: '系统设置' },
  { value: 'file.upload', label: '文件上传' },
  { value: 'file.download', label: '文件下载' },
  { value: 'report.view', label: '查看报告' },
  { value: 'report.export', label: '导出报告' }
];

// 路由权限配置
const routePermissions = ref([
  {
    path: '/textbook-download',
    title: '课本下载',
    roles: ['admin', 'teacher', 'student'],
    permissions: ['textbook.download']
  },
  {
    path: '/settings',
    title: '系统设置',
    roles: ['admin'],
    permissions: ['system.settings']
  },
  {
    path: '/permission-management',
    title: '权限管理',
    roles: ['admin'],
    permissions: ['user.manage']
  }
]);

// 获取角色类型
const getRoleType = (role: string) => {
  const typeMap: Record<string, string> = {
    admin: 'danger',
    teacher: 'primary',
    student: 'success',
    guest: 'info'
  };
  return typeMap[role] || 'info';
};

// 获取角色标签
const getRoleLabel = (role: string) => {
  const option = roleOptions.find(opt => opt.value === role);
  return option ? option.label : role;
};

// 获取权限标签
const getPermissionLabel = (permission: string) => {
  const option = permissionOptions.find(opt => opt.value === permission);
  return option ? option.label : permission;
};

// 编辑用户
const editUser = (user: UserPermission) => {
  editingUser.value = user;
  userForm.id = user.id;
  userForm.name = user.name;
  userForm.role = user.role;
  userForm.permissions = [...user.permissions];
  showAddUserDialog.value = true;
};

// 删除用户
const deleteUser = async (user: UserPermission) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除用户 "${user.name}" 吗？`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    );

    const index = users.value.findIndex(u => u.id === user.id);
    if (index > -1) {
      users.value.splice(index, 1);
      ElMessage.success('用户删除成功');
    }
  } catch {
    // 用户取消删除
  }
};

// 保存用户
const saveUser = async () => {
  try {
    await userFormRef.value.validate();
    
    const userData: UserPermission = {
      id: userForm.id || Date.now().toString(),
      name: userForm.name,
      role: userForm.role as any,
      permissions: userForm.permissions
    };

    if (editingUser.value) {
      // 编辑用户
      const index = users.value.findIndex(u => u.id === userData.id);
      if (index > -1) {
        users.value[index] = userData;
      }
      ElMessage.success('用户更新成功');
    } else {
      // 添加用户
      users.value.push(userData);
      ElMessage.success('用户添加成功');
    }

    showAddUserDialog.value = false;
    resetUserForm();
  } catch (error) {
    console.error('保存用户失败:', error);
  }
};

// 重置用户表单
const resetUserForm = () => {
  userForm.id = '';
  userForm.name = '';
  userForm.role = '';
  userForm.permissions = [];
  editingUser.value = null;
};

// 编辑路由权限
const editRoutePermission = (route: any) => {
  routeForm.path = route.path;
  routeForm.roles = [...route.roles];
  routeForm.permissions = [...route.permissions];
  showRouteDialog.value = true;
};

// 保存路由权限
const saveRoutePermission = () => {
  const index = routePermissions.value.findIndex(r => r.path === routeForm.path);
  if (index > -1) {
    routePermissions.value[index] = {
      ...routePermissions.value[index],
      roles: [...routeForm.roles],
      permissions: [...routeForm.permissions]
    };
    ElMessage.success('路由权限更新成功');
  }
  
  showRouteDialog.value = false;
};

// 组件挂载时加载数据
onMounted(() => {
  // 模拟加载用户数据
  users.value = [
    {
      id: '1',
      name: '管理员',
      role: 'admin',
      permissions: ['*']
    },
    {
      id: '2',
      name: '张老师',
      role: 'teacher',
      permissions: ['textbook.download', 'textbook.manage', 'file.upload']
    },
    {
      id: '3',
      name: '李同学',
      role: 'student',
      permissions: ['textbook.download', 'file.download']
    }
  ];
});
</script>

<style scoped>
.permission-management {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.el-tag {
  margin-right: 4px;
  margin-bottom: 4px;
}
</style>
