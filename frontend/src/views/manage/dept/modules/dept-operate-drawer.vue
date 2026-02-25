<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { jsonClone } from '@sa/utils';
import { enableStatusOptions } from '@/constants/business';
import { fetchGetDepartmentList, fetchCreateDepartment, fetchUpdateDepartment } from '@/service/api';
import { useFormRules, useNaiveForm } from '@/hooks/common/form';
import { $t } from '@/locales';

defineOptions({
  name: 'DeptOperateDrawer'
});

interface Props {
  /** the type of operation */
  operateType: NaiveUI.TableOperateType;
  /** the edit row data */
  rowData?: Api.SystemManage.Department | null;
}

const props = defineProps<Props>();

interface Emits {
  (e: 'submitted'): void;
}

const emit = defineEmits<Emits>();

const visible = defineModel<boolean>('visible', {
  default: false
});

const { formRef, validate, restoreValidation } = useNaiveForm();
const { defaultRequiredRule } = useFormRules();

const title = computed(() => {
  const titles: Record<NaiveUI.TableOperateType, string> = {
    add: $t('page.manage.dept.addDept'),
    edit: $t('page.manage.dept.editDept')
  };
  return titles[props.operateType];
});

type Model = Pick<
  Api.SystemManage.Department,
  'deptName' | 'parentId' | 'leader' | 'phone' | 'email' | 'sort' | 'remark' | 'status'
>;

const model = ref(createDefaultModel());

function createDefaultModel(): Model {
  return {
    deptName: '',
    parentId: 0,
    leader: '',
    phone: '',
    email: '',
    sort: 0,
    remark: '',
    status: null
  };
}

type RuleKey = Extract<keyof Model, 'deptName' | 'status'>;

const rules: Record<RuleKey, App.Global.FormRule> = {
  deptName: defaultRequiredRule,
  status: defaultRequiredRule
};

/** the parent department options */
const parentDeptOptions = ref<CommonType.Option<number>[]>([]);

async function getParentDeptOptions() {
  const { error, data } = await fetchGetDepartmentList();

  if (!error) {
    const options = data.records.map(item => ({
      label: item.deptName,
      value: item.id
    }));

    // 添加根部门选项
    parentDeptOptions.value = [{ label: $t('page.manage.dept.rootDept'), value: 0 }, ...options];
  }
}

function handleInitModel() {
  model.value = createDefaultModel();

  if (props.operateType === 'edit' && props.rowData) {
    Object.assign(model.value, jsonClone(props.rowData));
  }
}

function closeDrawer() {
  visible.value = false;
}

async function handleSubmit() {
  await validate();

  try {
    if (props.operateType === 'add') {
      await fetchCreateDepartment(model.value);
      window.$message.success($t('common.addSuccess'));
    } else {
      if (props.rowData) {
        await fetchUpdateDepartment(props.rowData.id, model.value);
        window.$message.success($t('common.updateSuccess'));
      }
    }

    closeDrawer();
    emit('submitted');
  } catch (error) {
    console.error('Department operation failed:', error);
    window.$message.error($t('common.operationFailed'));
  }
}

watch(visible, () => {
  if (visible.value) {
    handleInitModel();
    restoreValidation();
    getParentDeptOptions();
  }
});
</script>

<template>
  <NDrawer v-model:show="visible" display-directive="show" :width="400">
    <NDrawerContent :title="title" :native-scrollbar="false" closable>
      <NForm ref="formRef" :model="model" :rules="rules">
        <NFormItem :label="$t('page.manage.dept.parentDept')" path="parentId">
          <NSelect v-model:value="model.parentId" :options="parentDeptOptions" />
        </NFormItem>
        <NFormItem :label="$t('page.manage.dept.deptName')" path="deptName">
          <NInput v-model:value="model.deptName" :placeholder="$t('page.manage.dept.deptNamePlaceholder')" />
        </NFormItem>
        <NFormItem :label="$t('page.manage.dept.leader')" path="leader">
          <NInput v-model:value="model.leader" :placeholder="$t('page.manage.dept.leaderPlaceholder')" />
        </NFormItem>
        <NFormItem :label="$t('page.manage.dept.phone')" path="phone">
          <NInput v-model:value="model.phone" :placeholder="$t('page.manage.dept.phonePlaceholder')" />
        </NFormItem>
        <NFormItem :label="$t('page.manage.dept.email')" path="email">
          <NInput v-model:value="model.email" :placeholder="$t('page.manage.dept.emailPlaceholder')" />
        </NFormItem>
        <NFormItem :label="$t('page.manage.dept.sort')" path="sort">
          <NInputNumber v-model:value="model.sort" :placeholder="$t('page.manage.dept.sortPlaceholder')" />
        </NFormItem>
        <NFormItem :label="$t('page.manage.dept.remark')" path="remark">
          <NInput v-model:value="model.remark" type="textarea" :autosize="{ minRows: 3, maxRows: 6 }" :placeholder="$t('page.manage.dept.remarkPlaceholder')" />
        </NFormItem>
        <NFormItem :label="$t('page.manage.dept.deptStatus')" path="status">
          <NRadioGroup v-model:value="model.status">
            <NRadio v-for="item in enableStatusOptions" :key="item.value" :value="item.value" :label="$t(item.label)" />
          </NRadioGroup>
        </NFormItem>
      </NForm>
      <template #footer>
        <NSpace :size="16">
          <NButton @click="closeDrawer">{{ $t('common.cancel') }}</NButton>
          <NButton type="primary" @click="handleSubmit">{{ $t('common.confirm') }}</NButton>
        </NSpace>
      </template>
    </NDrawerContent>
  </NDrawer>
</template>

<style scoped></style>