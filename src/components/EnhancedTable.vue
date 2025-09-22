<template>
  <div class="enhanced-table">
    <!-- 表格工具栏 -->
    <div class="table-toolbar" v-if="showToolbar">
      <div class="toolbar-left">
        <slot name="toolbar-left">
          <el-button 
            v-if="showRefresh" 
            type="primary" 
            :icon="Refresh" 
            @click="handleRefresh"
          >
            刷新
          </el-button>
          <el-button 
            v-if="showAdd" 
            type="success" 
            :icon="Plus" 
            @click="handleAdd"
          >
            添加
          </el-button>
        </slot>
      </div>
      
      <div class="toolbar-right">
        <slot name="toolbar-right">
          <!-- 搜索框 -->
          <el-input
            v-if="showSearch"
            v-model="searchKeyword"
            placeholder="请输入搜索关键词"
            :prefix-icon="Search"
            style="width: 200px; margin-right: 8px;"
            @input="handleSearch"
          />
          
          <!-- 列显示控制 -->
          <el-dropdown v-if="showColumnControl" @command="handleColumnCommand">
            <el-button :icon="Setting">
              列设置
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item 
                  v-for="column in columns" 
                  :key="column.prop"
                  :command="column.prop"
                >
                  <el-checkbox 
                    v-model="column.visible" 
                    @change="handleColumnVisibilityChange"
                  >
                    {{ column.label }}
                  </el-checkbox>
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
          
          <!-- 导出按钮 -->
          <el-button 
            v-if="showExport" 
            :icon="Download" 
            @click="handleExport"
          >
            导出
          </el-button>
        </slot>
      </div>
    </div>

    <!-- 表格主体 -->
    <el-table
      ref="tableRef"
      :data="paginatedData"
      :loading="loading"
      :border="border"
      :stripe="stripe"
      :height="height"
      :max-height="maxHeight"
      :row-key="rowKey"
      :default-sort="defaultSort"
      @selection-change="handleSelectionChange"
      @sort-change="handleSortChange"
      @row-click="handleRowClick"
      @row-dblclick="handleRowDblClick"
    >
      <!-- 选择列 -->
      <el-table-column 
        v-if="showSelection" 
        type="selection" 
        width="55" 
        fixed="left"
      />
      
      <!-- 序号列 -->
      <el-table-column 
        v-if="showIndex" 
        type="index" 
        label="序号" 
        width="80" 
        fixed="left"
      />
      
      <!-- 数据列 -->
      <el-table-column
        v-for="column in visibleColumns"
        :key="column.prop"
        :prop="column.prop"
        :label="column.label"
        :width="column.width"
        :min-width="column.minWidth"
        :fixed="column.fixed"
        :sortable="column.sortable"
        :show-overflow-tooltip="column.showOverflowTooltip"
        :align="column.align || 'left'"
      >
        <template #default="{ row, $index }">
          <slot 
            :name="column.prop" 
            :row="row" 
            :index="$index"
            :column="column"
          >
            <!-- 默认渲染 -->
            <span v-if="column.formatter">
              {{ column.formatter(row, column, row[column.prop], $index) }}
            </span>
            <span v-else>
              {{ row[column.prop] }}
            </span>
          </slot>
        </template>
      </el-table-column>
      
      <!-- 操作列 -->
      <el-table-column 
        v-if="showActions" 
        label="操作" 
        :width="actionWidth"
        fixed="right"
      >
        <template #default="{ row, $index }">
          <slot name="actions" :row="row" :index="$index">
            <el-button 
              v-if="showEdit" 
              type="primary" 
              size="small" 
              @click="handleEdit(row, $index)"
            >
              编辑
            </el-button>
            <el-button 
              v-if="showDelete" 
              type="danger" 
              size="small" 
              @click="handleDelete(row, $index)"
            >
              删除
            </el-button>
          </slot>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页器 -->
    <div class="table-pagination" v-if="showPagination">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="pageSizes"
        :total="total"
        :layout="paginationLayout"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { 
  Refresh, 
  Plus, 
  Search, 
  Setting, 
  Download 
} from '@element-plus/icons-vue';
import { DatabaseUtils } from '@/utils/tools';

// 定义接口
export interface TableColumn {
  prop: string;
  label: string;
  width?: number;
  minWidth?: number;
  fixed?: 'left' | 'right';
  sortable?: boolean | 'custom';
  showOverflowTooltip?: boolean;
  align?: 'left' | 'center' | 'right';
  visible?: boolean;
  formatter?: (row: any, column: TableColumn, cellValue: any, index: number) => string;
}

export interface TableProps {
  data: any[];
  columns: TableColumn[];
  loading?: boolean;
  border?: boolean;
  stripe?: boolean;
  height?: string | number;
  maxHeight?: string | number;
  rowKey?: string;
  defaultSort?: { prop: string; order: 'ascending' | 'descending' };
  showToolbar?: boolean;
  showRefresh?: boolean;
  showAdd?: boolean;
  showSearch?: boolean;
  showColumnControl?: boolean;
  showExport?: boolean;
  showSelection?: boolean;
  showIndex?: boolean;
  showActions?: boolean;
  showEdit?: boolean;
  showDelete?: boolean;
  showPagination?: boolean;
  actionWidth?: number;
  pageSizes?: number[];
  paginationLayout?: string;
}

// Props
const props = withDefaults(defineProps<TableProps>(), {
  data: () => [],
  columns: () => [],
  loading: false,
  border: true,
  stripe: true,
  showToolbar: true,
  showRefresh: true,
  showAdd: true,
  showSearch: true,
  showColumnControl: true,
  showExport: true,
  showSelection: false,
  showIndex: true,
  showActions: true,
  showEdit: true,
  showDelete: true,
  showPagination: true,
  actionWidth: 150,
  pageSizes: () => [10, 20, 50, 100],
  paginationLayout: 'total, sizes, prev, pager, next, jumper'
});

// Emits
const emit = defineEmits<{
  refresh: [];
  add: [];
  edit: [row: any, index: number];
  delete: [row: any, index: number];
  selectionChange: [selection: any[]];
  sortChange: [sort: { prop: string; order: string }];
  rowClick: [row: any, column: any, event: Event];
  rowDblClick: [row: any, column: any, event: Event];
  search: [keyword: string];
  export: [];
  pageChange: [page: number, pageSize: number];
}>();

// 响应式数据
const tableRef = ref();
const searchKeyword = ref('');
const currentPage = ref(1);
const pageSize = ref(20);
const selectedRows = ref<any[]>([]);
const sortInfo = ref<{ prop: string; order: string } | null>(null);

// 计算属性
const visibleColumns = computed(() => {
  return props.columns.filter(column => column.visible !== false);
});

const filteredData = computed(() => {
  let result = [...props.data];
  
  // 搜索过滤
  if (searchKeyword.value) {
    result = result.filter(row => {
      return props.columns.some(column => {
        const value = row[column.prop];
        return value && value.toString().toLowerCase().includes(searchKeyword.value.toLowerCase());
      });
    });
  }
  
  // 排序
  if (sortInfo.value) {
    result = DatabaseUtils.sort(result, sortInfo.value.prop as any, sortInfo.value.order as any);
  }
  
  return result;
});

const paginatedData = computed(() => {
  if (!props.showPagination) return filteredData.value;
  
  const start = (currentPage.value - 1) * pageSize.value;
  const end = start + pageSize.value;
  return filteredData.value.slice(start, end);
});

const total = computed(() => filteredData.value.length);

// 方法
const handleRefresh = () => {
  emit('refresh');
};

const handleAdd = () => {
  emit('add');
};

const handleEdit = (row: any, index: number) => {
  emit('edit', row, index);
};

const handleDelete = async (row: any, index: number) => {
  try {
    await ElMessageBox.confirm(
      '确定要删除这条记录吗？',
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    );
    
    emit('delete', row, index);
  } catch {
    // 用户取消删除
  }
};

const handleSelectionChange = (selection: any[]) => {
  selectedRows.value = selection;
  emit('selectionChange', selection);
};

const handleSortChange = (sort: { prop: string; order: string }) => {
  sortInfo.value = sort;
  emit('sortChange', sort);
};

const handleRowClick = (row: any, column: any, event: Event) => {
  emit('rowClick', row, column, event);
};

const handleRowDblClick = (row: any, column: any, event: Event) => {
  emit('rowDblClick', row, column, event);
};

const handleSearch = () => {
  currentPage.value = 1;
  emit('search', searchKeyword.value);
};

const handleColumnCommand = (command: string) => {
  // 列显示控制逻辑
};

const handleColumnVisibilityChange = () => {
  // 列可见性变化处理
};

const handleExport = () => {
  emit('export');
};

const handleSizeChange = (newSize: number) => {
  pageSize.value = newSize;
  currentPage.value = 1;
  emit('pageChange', currentPage.value, pageSize.value);
};

const handleCurrentChange = (newPage: number) => {
  currentPage.value = newPage;
  emit('pageChange', currentPage.value, pageSize.value);
};

// 暴露方法
defineExpose({
  refresh: handleRefresh,
  clearSelection: () => tableRef.value?.clearSelection(),
  toggleRowSelection: (row: any, selected?: boolean) => 
    tableRef.value?.toggleRowSelection(row, selected),
  toggleAllSelection: () => tableRef.value?.toggleAllSelection(),
  setCurrentRow: (row: any) => tableRef.value?.setCurrentRow(row),
  clearSort: () => tableRef.value?.clearSort(),
  clearFilter: (columnKeys?: string[]) => tableRef.value?.clearFilter(columnKeys),
  doLayout: () => tableRef.value?.doLayout(),
  sort: (prop: string, order: string) => tableRef.value?.sort(prop, order)
});
</script>

<style scoped>
.enhanced-table {
  background-color: var(--bg-color);
}

.table-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding: 12px;
  background-color: var(--secondary-bg-color);
  border-radius: 4px;
}

.toolbar-left,
.toolbar-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.table-pagination {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}

.el-table {
  background-color: var(--bg-color);
}

:deep(.el-table__header) {
  background-color: var(--secondary-bg-color);
}

:deep(.el-table__row) {
  background-color: var(--bg-color);
}

:deep(.el-table__row:hover) {
  background-color: var(--border-color);
}
</style>
