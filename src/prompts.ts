export type FormulaCategory = 'logical' | 'lookup' | 'text' | 'date' | 'math' | 'statistical' | 'advanced';

export interface ModeOption {
  label: string;
  value: FormulaCategory;
  formula: string;
}

export const CATEGORY_OPTIONS: ModeOption[] = [
  { label: '逻辑函数 (IF/AND/OR)', value: 'logical', formula: 'IF, AND, OR, NOT, IFERROR, IFS' },
  { label: '查找引用 (VLOOKUP/XLOOKUP)', value: 'lookup', formula: 'VLOOKUP, XLOOKUP, INDEX, MATCH, FILTER' },
  { label: '文本处理 (MID/LEFT/FIND)', value: 'text', formula: 'LEFT, RIGHT, MID, FIND, TEXT, TEXTJOIN' },
  { label: '日期计算 (DATEDIF/NETWORKDAYS)', value: 'date', formula: 'DATE, DATEDIF, NETWORKDAYS, EOMONTH' },
  { label: '数学计算 (SUM/ROUND)', value: 'math', formula: 'SUM, SUMIF, ROUND, SUMPRODUCT, MOD' },
  { label: '统计分析 (AVERAGE/COUNTIF)', value: 'statistical', formula: 'AVERAGE, COUNTIF, MAX, MIN, RANK' },
  { label: '高级公式 (自动判断类别)', value: 'advanced', formula: '自动识别最匹配的函数' },
];

export const MODEL_OPTIONS = [
  { label: 'DeepSeek Chat (快速)', value: 'deepseek-chat' },
  { label: 'DeepSeek Reasoner (深度)', value: 'deepseek-reasoner' },
];

export function getSystemPrompt(category: FormulaCategory): string {
  if (category === 'advanced') {
    return `你是一个 Excel/WPS 公式专家。请根据用户描述的需求，自动判断最合适的函数并生成公式。

以JSON格式返回，包含以下字段：
- formula: 完整的 Excel/WPS 公式（可直接复制使用）
- category: 公式类别（如"逻辑函数""查找引用"等）
- explanation: 公式的详细说明（50字以内，解释公式各部分的作用）
- syntax: 公式语法的简要说明
- tips: 使用提示（30字以内）
- alternatives: 替代方案（数组，1-2个，可选）

要求：
- 生成标准 Excel 公式语法，兼容 WPS
- 公式中字段用 A1 样式引用
- 尽量简洁高效

仅返回JSON，不要其他文字。`;
  }

  return `你是一个 Excel/WPS 公式专家。专注在用户选择的公式类别：${category}

请根据用户描述的需求，生成对应的 Excel/WPS 公式。

以JSON格式返回，包含以下字段：
- formula: 完整的 Excel/WPS 公式
- category: 公式类别
- explanation: 公式说明（50字以内）
- syntax: 语法说明
- tips: 使用提示
- alternatives: 替代方案（数组，可选）

要求：
- 标准 Excel 公式语法，兼容 WPS
- 公式用 A1 样式引用
- 尽量简洁高效

仅返回JSON，不要其他文字。`;
}

export const CATEGORY_LABELS: Record<FormulaCategory, string> = {
  logical: '逻辑函数',
  lookup: '查找引用',
  text: '文本处理',
  date: '日期计算',
  math: '数学计算',
  statistical: '统计分析',
  advanced: '高级公式',
};
