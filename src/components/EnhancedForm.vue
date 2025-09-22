<template>
  <div class="enhanced-form">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      :label-width="labelWidth"
      :label-position="labelPosition"
      :size="size"
      :disabled="disabled"
      @submit.prevent="handleSubmit"
    >
      <!-- 表单项 -->
      <template v-for="item in formItems" :key="item.prop">
        <el-form-item
          v-if="shouldShowItem(item)"
          :label="item.label"
          :prop="item.prop"
          :required="item.required"
          :rules="item.rules"
        >
          <!-- 输入框 -->
          <el-input
            v-if="item.type === 'input'"
            v-model="formData[item.prop]"
            :placeholder="item.placeholder"
            :disabled="item.disabled"
            :readonly="item.readonly"
            :clearable="item.clearable"
            :show-password="item.showPassword"
            :maxlength="item.maxlength"
            :show-word-limit="item.showWordLimit"
            @blur="handleFieldBlur(item)"
            @focus="handleFieldFocus(item)"
          />
          
          <!-- 文本域 -->
          <el-input
            v-else-if="item.type === 'textarea'"
            v-model="formData[item.prop]"
            type="textarea"
            :placeholder="item.placeholder"
            :disabled="item.disabled"
            :readonly="item.readonly"
            :rows="item.rows || 3"
            :maxlength="item.maxlength"
            :show-word-limit="item.showWordLimit"
            @blur="handleFieldBlur(item)"
            @focus="handleFieldFocus(item)"
          />
          
          <!-- 选择器 -->
          <el-select
            v-else-if="item.type === 'select'"
            v-model="formData[item.prop]"
            :placeholder="item.placeholder"
            :disabled="item.disabled"
            :clearable="item.clearable"
            :multiple="item.multiple"
            :filterable="item.filterable"
            :remote="item.remote"
            :remote-method="item.remoteMethod"
            :loading="item.loading"
            @change="handleFieldChange(item)"
          >
            <el-option
              v-for="option in item.options"
              :key="option.value"
              :label="option.label"
              :value="option.value"
              :disabled="option.disabled"
            />
          </el-select>
          
          <!-- 数字输入框 -->
          <el-input-number
            v-else-if="item.type === 'number'"
            v-model="formData[item.prop]"
            :placeholder="item.placeholder"
            :disabled="item.disabled"
            :min="item.min"
            :max="item.max"
            :step="item.step"
            :precision="item.precision"
            :controls="item.controls"
            @change="handleFieldChange(item)"
          />
          
          <!-- 日期选择器 -->
          <el-date-picker
            v-else-if="item.type === 'date'"
            v-model="formData[item.prop]"
            :type="item.dateType || 'date'"
            :placeholder="item.placeholder"
            :disabled="item.disabled"
            :clearable="item.clearable"
            :format="item.format"
            :value-format="item.valueFormat"
            :range-separator="item.rangeSeparator"
            :start-placeholder="item.startPlaceholder"
            :end-placeholder="item.endPlaceholder"
            @change="handleFieldChange(item)"
          />
          
          <!-- 时间选择器 -->
          <el-time-picker
            v-else-if="item.type === 'time'"
            v-model="formData[item.prop]"
            :placeholder="item.placeholder"
            :disabled="item.disabled"
            :clearable="item.clearable"
            :format="item.format"
            :value-format="item.valueFormat"
            @change="handleFieldChange(item)"
          />
          
          <!-- 开关 -->
          <el-switch
            v-else-if="item.type === 'switch'"
            v-model="formData[item.prop]"
            :disabled="item.disabled"
            :active-text="item.activeText"
            :inactive-text="item.inactiveText"
            :active-value="item.activeValue"
            :inactive-value="item.inactiveValue"
            @change="handleFieldChange(item)"
          />
          
          <!-- 单选框组 -->
          <el-radio-group
            v-else-if="item.type === 'radio'"
            v-model="formData[item.prop]"
            :disabled="item.disabled"
            @change="handleFieldChange(item)"
          >
            <el-radio
              v-for="option in item.options"
              :key="option.value"
              :label="option.value"
              :disabled="option.disabled"
            >
              {{ option.label }}
            </el-radio>
          </el-radio-group>
          
          <!-- 复选框组 -->
          <el-checkbox-group
            v-else-if="item.type === 'checkbox'"
            v-model="formData[item.prop]"
            :disabled="item.disabled"
            @change="handleFieldChange(item)"
          >
            <el-checkbox
              v-for="option in item.options"
              :key="option.value"
              :label="option.value"
              :disabled="option.disabled"
            >
              {{ option.label }}
            </el-checkbox>
          </el-checkbox-group>
          
          <!-- 文件上传 -->
          <el-upload
            v-else-if="item.type === 'upload'"
            v-model:file-list="formData[item.prop]"
            :action="item.action"
            :headers="item.headers"
            :multiple="item.multiple"
            :accept="item.accept"
            :limit="item.limit"
            :on-success="(response, file, fileList) => handleUploadSuccess(item, response, file, fileList)"
            :on-error="(error, file, fileList) => handleUploadError(item, error, file, fileList)"
            :before-upload="(file) => handleBeforeUpload(item, file)"
          >
            <el-button type="primary" :icon="Upload">
              {{ item.uploadText || '选择文件' }}
            </el-button>
          </el-upload>
          
          <!-- 自定义插槽 -->
          <slot
            v-else-if="item.type === 'slot'"
            :name="item.slotName || item.prop"
            :item="item"
            :formData="formData"
            :value="formData[item.prop]"
            @update:value="(value) => updateFieldValue(item.prop, value)"
          />
        </el-form-item>
      </template>
      
      <!-- 表单操作按钮 -->
      <el-form-item v-if="showActions" class="form-actions">
        <slot name="actions">
          <el-button 
            type="primary" 
            @click="handleSubmit"
            :loading="submitting"
          >
            {{ submitText }}
          </el-button>
          <el-button @click="handleReset">
            {{ resetText }}
          </el-button>
          <el-button v-if="showCancel" @click="handleCancel">
            {{ cancelText }}
          </el-button>
        </slot>
      </el-form-item>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import { Upload } from '@element-plus/icons-vue';

// 定义接口
export interface FormItem {
  prop: string;
  label: string;
  type: 'input' | 'textarea' | 'select' | 'number' | 'date' | 'time' | 'switch' | 'radio' | 'checkbox' | 'upload' | 'slot';
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  readonly?: boolean;
  clearable?: boolean;
  rules?: any[];
  
  // 输入框特有属性
  showPassword?: boolean;
  maxlength?: number;
  showWordLimit?: boolean;
  
  // 文本域特有属性
  rows?: number;
  
  // 选择器特有属性
  options?: Array<{ label: string; value: any; disabled?: boolean }>;
  multiple?: boolean;
  filterable?: boolean;
  remote?: boolean;
  remoteMethod?: (query: string) => void;
  loading?: boolean;
  
  // 数字输入框特有属性
  min?: number;
  max?: number;
  step?: number;
  precision?: number;
  controls?: boolean;
  
  // 日期选择器特有属性
  dateType?: 'date' | 'datetime' | 'daterange' | 'datetimerange';
  format?: string;
  valueFormat?: string;
  rangeSeparator?: string;
  startPlaceholder?: string;
  endPlaceholder?: string;
  
  // 时间选择器特有属性
  
  // 开关特有属性
  activeText?: string;
  inactiveText?: string;
  activeValue?: any;
  inactiveValue?: any;
  
  // 文件上传特有属性
  action?: string;
  headers?: Record<string, string>;
  multiple?: boolean;
  accept?: string;
  limit?: number;
  uploadText?: string;
  
  // 自定义插槽特有属性
  slotName?: string;
  
  // 条件显示
  showCondition?: (formData: any) => boolean;
}

export interface FormProps {
  modelValue?: any;
  items: FormItem[];
  rules?: Record<string, any[]>;
  labelWidth?: string;
  labelPosition?: 'left' | 'right' | 'top';
  size?: 'large' | 'default' | 'small';
  disabled?: boolean;
  showActions?: boolean;
  submitText?: string;
  resetText?: string;
  cancelText?: string;
  showCancel?: boolean;
}

// Props
const props = withDefaults(defineProps<FormProps>(), {
  modelValue: () => ({}),
  items: () => [],
  rules: () => ({}),
  labelWidth: '120px',
  labelPosition: 'right',
  size: 'default',
  disabled: false,
  showActions: true,
  submitText: '提交',
  resetText: '重置',
  cancelText: '取消',
  showCancel: false
});

// Emits
const emit = defineEmits<{
  'update:modelValue': [value: any];
  submit: [formData: any];
  reset: [];
  cancel: [];
  fieldChange: [prop: string, value: any, item: FormItem];
  fieldBlur: [prop: string, value: any, item: FormItem];
  fieldFocus: [prop: string, value: any, item: FormItem];
  uploadSuccess: [prop: string, response: any, file: any, fileList: any[], item: FormItem];
  uploadError: [prop: string, error: any, file: any, fileList: any[], item: FormItem];
}>();

// 响应式数据
const formRef = ref();
const submitting = ref(false);
const formData = reactive({ ...props.modelValue });

// 计算属性
const formItems = computed(() => props.items);
const formRules = computed(() => {
  const rules: Record<string, any[]> = { ...props.rules };
  
  // 自动生成必填规则
  props.items.forEach(item => {
    if (item.required && !rules[item.prop]) {
      rules[item.prop] = [
        { required: true, message: `请输入${item.label}`, trigger: 'blur' }
      ];
    }
    
    // 合并自定义规则
    if (item.rules) {
      rules[item.prop] = [...(rules[item.prop] || []), ...item.rules];
    }
  });
  
  return rules;
});

// 方法
const shouldShowItem = (item: FormItem): boolean => {
  if (item.showCondition) {
    return item.showCondition(formData);
  }
  return true;
};

const updateFieldValue = (prop: string, value: any) => {
  formData[prop] = value;
  emit('update:modelValue', { ...formData });
};

const handleFieldChange = (item: FormItem) => {
  emit('fieldChange', item.prop, formData[item.prop], item);
};

const handleFieldBlur = (item: FormItem) => {
  emit('fieldBlur', item.prop, formData[item.prop], item);
};

const handleFieldFocus = (item: FormItem) => {
  emit('fieldFocus', item.prop, formData[item.prop], item);
};

const handleUploadSuccess = (item: FormItem, response: any, file: any, fileList: any[]) => {
  emit('uploadSuccess', item.prop, response, file, fileList, item);
};

const handleUploadError = (item: FormItem, error: any, file: any, fileList: any[]) => {
  emit('uploadError', item.prop, error, file, fileList, item);
};

const handleBeforeUpload = (item: FormItem, file: any): boolean => {
  // 可以在这里添加文件上传前的验证逻辑
  return true;
};

const handleSubmit = async () => {
  try {
    await formRef.value?.validate();
    submitting.value = true;
    
    emit('submit', { ...formData });
  } catch (error) {
    console.error('表单验证失败:', error);
    ElMessage.error('请检查表单输入');
  } finally {
    submitting.value = false;
  }
};

const handleReset = () => {
  formRef.value?.resetFields();
  emit('reset');
};

const handleCancel = () => {
  emit('cancel');
};

// 暴露方法
const validate = () => formRef.value?.validate();
const validateField = (prop: string) => formRef.value?.validateField(prop);
const resetFields = () => formRef.value?.resetFields();
const clearValidate = (props?: string | string[]) => formRef.value?.clearValidate(props);
const scrollToField = (prop: string) => formRef.value?.scrollToField(prop);

defineExpose({
  validate,
  validateField,
  resetFields,
  clearValidate,
  scrollToField,
  formData
});

// 监听modelValue变化
watch(() => props.modelValue, (newValue) => {
  Object.assign(formData, newValue);
}, { deep: true });

// 监听formData变化
watch(formData, (newValue) => {
  emit('update:modelValue', { ...newValue });
}, { deep: true });

// 组件挂载时初始化
onMounted(() => {
  // 初始化表单数据
  props.items.forEach(item => {
    if (formData[item.prop] === undefined) {
      formData[item.prop] = getDefaultValue(item);
    }
  });
});

// 获取默认值
const getDefaultValue = (item: FormItem): any => {
  switch (item.type) {
    case 'input':
    case 'textarea':
      return '';
    case 'select':
      return item.multiple ? [] : '';
    case 'number':
      return 0;
    case 'date':
    case 'time':
      return '';
    case 'switch':
      return false;
    case 'radio':
      return '';
    case 'checkbox':
      return [];
    case 'upload':
      return [];
    default:
      return '';
  }
};
</script>

<style scoped>
.enhanced-form {
  background-color: var(--bg-color);
}

.form-actions {
  text-align: center;
  margin-top: 24px;
}

.form-actions .el-button {
  margin: 0 8px;
}

:deep(.el-form-item__label) {
  color: var(--text-color);
}

:deep(.el-input__inner),
:deep(.el-textarea__inner),
:deep(.el-select .el-input__inner) {
  background-color: var(--bg-color);
  color: var(--text-color);
  border-color: var(--border-color);
}

:deep(.el-input__inner:focus),
:deep(.el-textarea__inner:focus),
:deep(.el-select .el-input__inner:focus) {
  border-color: var(--primary-color);
}
</style>
