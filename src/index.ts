import {
  basekit,
  FieldType,
  FieldComponent,
  FieldCode,
} from '@lark-opdev/block-basekit-server-api';
import { callDeepSeek, extractJSON } from './ai';
import { CATEGORY_OPTIONS, MODEL_OPTIONS, getSystemPrompt, FormulaCategory, CATEGORY_LABELS } from './prompts';

basekit.addDomainList(['api.deepseek.com']);

basekit.addField({
  i18n: {
    messages: {
      'zh-CN': {
        field_name: 'Excel 公式助手',
        api_key: 'DeepSeek API Key',
        api_key_placeholder: '请输入你的 DeepSeek API Key',
        source_field: '需求描述字段',
        formula_category: '公式类别',
        model: 'AI 模型',
        no_api_key: '请先配置 DeepSeek API Key',
        no_input: '（请描述你的公式需求）',
        ai_error: '生成失败',
        result_formula: '📊 公式',
        result_explanation: '💡 说明',
        result_syntax: '📝 语法',
        result_tips: '⚡ 提示',
        result_category: '📂 类别',
        result_alternatives: '🔄 替代方案',
        formula_placeholder: '例如：计算A列大于100的数值总和',
      },
      'en-US': {
        field_name: 'Excel Formula Assistant',
        api_key: 'DeepSeek API Key',
        api_key_placeholder: 'Enter your DeepSeek API Key',
        source_field: 'Formula Description',
        formula_category: 'Formula Category',
        model: 'AI Model',
        no_api_key: 'Please configure your DeepSeek API Key',
        no_input: '(Describe your formula requirement)',
        ai_error: 'Generation failed',
        result_formula: '📊 Formula',
        result_explanation: '💡 Explanation',
        result_syntax: '📝 Syntax',
        result_tips: '⚡ Tips',
        result_category: '📂 Category',
        result_alternatives: '🔄 Alternatives',
        formula_placeholder: 'e.g. Sum all values in column A greater than 100',
      },
    },
  },
  formItems: [
    {
      key: 'apiKey',
      label: 'api_key',
      component: FieldComponent.Input,
      props: { placeholder: 'api_key_placeholder' },
      validator: { required: true },
    },
    {
      key: 'sourceField',
      label: 'source_field',
      component: FieldComponent.FieldSelect,
      props: { supportType: [FieldType.Text] },
      validator: { required: true },
    },
    {
      key: 'formulaCategory',
      label: 'formula_category',
      component: FieldComponent.SingleSelect,
      props: { options: CATEGORY_OPTIONS },
      validator: { required: true },
    },
    {
      key: 'model',
      label: 'model',
      component: FieldComponent.SingleSelect,
      props: { options: MODEL_OPTIONS },
      validator: { required: true },
    },
  ],
  resultType: { type: FieldType.Text },
  execute: async (formItemParams: Record<string, any>, context: any) => {
    const logID = context?.logID || '未知';
    try {
      const apiKey: string = formItemParams.apiKey || '';
      const sourceValue: string = formItemParams.sourceField ?? '';
      const category: FormulaCategory = formItemParams.formulaCategory || 'advanced';
      const model: string = formItemParams.model || 'deepseek-chat';

      if (!apiKey) return { code: FieldCode.Success, data: '⚠️ 请先配置 DeepSeek API Key' };
      if (!sourceValue) return { code: FieldCode.Success, data: '（请描述你的公式需求）' };

      const systemPrompt = getSystemPrompt(category);
      const userInput = `公式类别: ${CATEGORY_LABELS[category]}\n需求描述: ${String(sourceValue)}`;
      const result = await callDeepSeek(systemPrompt, userInput, { apiKey, model });

      if (!result.success) {
        return { code: FieldCode.Error, data: `⚠️ ${result.error}` };
      }

      const parsed = extractJSON(result.data!);
      const formatted = formatResult(parsed);
      return { code: FieldCode.Success, data: formatted };
    } catch (err: any) {
      return { code: FieldCode.Error, data: `⚠️ 生成异常: ${err.message || '未知错误'}` };
    }
  },
});

function formatResult(parsed: any): string {
  if (!parsed) return '⚠️ AI 返回格式异常，请重试';
  if (parsed.formula || parsed.result) {
    const lines: string[] = [];
    if (parsed.formula) lines.push(`📊 公式:\n  ${parsed.formula}`);
    if (parsed.result) lines.push(`📊 公式:\n  ${parsed.result}`);
    if (parsed.category) lines.push(`📂 类别: ${parsed.category}`);
    if (parsed.explanation) lines.push(`💡 说明: ${parsed.explanation}`);
    if (parsed.syntax) lines.push(`📝 语法: ${parsed.syntax}`);
    if (parsed.tips) lines.push(`⚡ 提示: ${parsed.tips}`);
    if (parsed.alternatives?.length) {
      lines.push(`🔄 备选方案:`);
      parsed.alternatives.forEach((alt: string, i: number) => lines.push(`  ${i + 1}. ${alt}`));
    }
    return lines.join('\n');
  }
  return parsed.formula || parsed.result || String(parsed);
}

export default basekit;
