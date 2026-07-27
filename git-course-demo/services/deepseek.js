const SUBJECT_NAMES = {
  math: '数学',
  english: '英语',
  physics: '物理',
};

function extractJson(text) {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const raw = fenced ? fenced[1].trim() : trimmed;
  return JSON.parse(raw);
}

function validateAnswer(answer) {
  if (!answer || typeof answer !== 'object') {
    throw new Error('Answer is not an object');
  }

  const required = ['summary', 'knowledgePoints', 'steps', 'example', 'reminder'];
  for (const key of required) {
    if (!(key in answer)) {
      throw new Error(`Missing answer field: ${key}`);
    }
  }

  if (!Array.isArray(answer.knowledgePoints) || !Array.isArray(answer.steps)) {
    throw new Error('knowledgePoints and steps must be arrays');
  }

  if (
    !answer.example ||
    typeof answer.example !== 'object' ||
    typeof answer.example.question !== 'string' ||
    typeof answer.example.answer !== 'string'
  ) {
    throw new Error('example must include question and answer strings');
  }

  return {
    summary: String(answer.summary),
    knowledgePoints: answer.knowledgePoints.map(String),
    steps: answer.steps.map(String),
    example: {
      question: String(answer.example.question),
      answer: String(answer.example.answer),
    },
    reminder: String(answer.reminder),
  };
}

export async function generateAnswer({ subject, grade, question }) {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey || apiKey === 'sk-your-key-here') {
    const error = new Error('DEEPSEEK_API_KEY is not configured');
    error.code = 'MISSING_API_KEY';
    throw error;
  }

  const baseUrl = (process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com').replace(
    /\/$/,
    ''
  );
  const model = process.env.DEEPSEEK_MODEL || 'deepseek-chat';
  const subjectName = SUBJECT_NAMES[subject] || subject;

  const systemPrompt = [
    '你是高中学科辅导老师，面向中国高中生作答。',
    '只输出合法 JSON，不要 Markdown，不要多余说明。',
    'JSON 结构必须是：',
    JSON.stringify({
      summary: '一句话总结',
      knowledgePoints: ['知识点1', '知识点2'],
      steps: ['步骤1', '步骤2'],
      example: { question: '例题', answer: '解答' },
      reminder: '考试提醒',
    }),
  ].join('\n');

  const userPrompt = [
    `学科：${subjectName}（${subject}）`,
    `年级：${grade}`,
    `问题：${question}`,
    '请给出适合该年级的结构化讲解。',
  ].join('\n');

  const response = await fetch(`${baseUrl}/v1/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.3,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }),
  });

  if (!response.ok) {
    const detail = await response.text();
    const error = new Error(`DeepSeek request failed: ${response.status}`);
    error.code = 'DEEPSEEK_HTTP_ERROR';
    error.detail = detail.slice(0, 500);
    throw error;
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) {
    const error = new Error('DeepSeek returned empty content');
    error.code = 'DEEPSEEK_EMPTY';
    throw error;
  }

  try {
    return validateAnswer(extractJson(content));
  } catch (parseError) {
    const error = new Error('Failed to parse DeepSeek JSON answer');
    error.code = 'DEEPSEEK_PARSE_ERROR';
    error.detail = parseError.message;
    throw error;
  }
}
