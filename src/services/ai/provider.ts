import { AIConfig, ChatMessage, ChatCompletionResponse, SlideOutline } from '../../types';
import { formatError } from '../../utils/errors';

function buildMessages(systemPrompt: string, userContent: string): ChatMessage[] {
  return [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userContent },
  ];
}

export async function testConnection(config: AIConfig): Promise<{ ok: boolean; modelName?: string; error?: string; latencyMs?: number }> {
  const start = Date.now();
  try {
    const response = await fetch(`${config.endpoint}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.modelName,
        messages: [{ role: 'user', content: 'Hi' }],
        max_tokens: 5,
        stream: false,
      }),
    });

    const latencyMs = Date.now() - start;

    if (!response.ok) {
      const errText = await response.text();
      return { ok: false, error: `${response.status}: ${errText.slice(0, 200)}`, latencyMs };
    }

    const data = await response.json();
    return { ok: true, modelName: data.model || config.modelName, latencyMs };
  } catch (err) {
    return { ok: false, error: formatError(err), latencyMs: Date.now() - start };
  }
}

export async function optimizeText(
  config: AIConfig,
  text: string,
  mode: string,
  customInstruction?: string
): Promise<string> {
  const prompts: Record<string, string> = {
    concise: '将以下文字改写得更加精炼，去除冗余，保留核心含义。只返回改写后的文字。',
    formal: '将以下文字改写得更加正式、专业，使用商务场合的措辞。只返回改写后的文字。',
    expand: '扩展以下文字，增加细节、案例或论证支撑。只返回扩展后的文字。',
    fixGrammar: '修正以下文字的语法、拼写和标点错误，保持原有风格和含义。只返回修正后的文字。',
    tone: '根据用户指定的语气改写以下文字。只返回改写后的文字。',
  };

  let systemPrompt = prompts[mode] || prompts.concise;
  if (mode === 'tone' && customInstruction) {
    systemPrompt = `按照用户指定的语气改写以下文字：${customInstruction}。只返回改写后的文字。`;
  }
  if (mode === 'custom' && customInstruction) {
    systemPrompt = customInstruction;
  }

  const response = await chatCompletion(config, buildMessages(systemPrompt, text), { temperature: 0.5 });
  return response.content;
}

export async function generateNotes(
  config: AIConfig,
  slideContent: string,
  style: string
): Promise<string> {
  const prompts: Record<string, string> = {
    brief: '你是演讲教练。为以下幻灯片内容撰写简明的演讲备注（每个要点1-2句）。不要逐字重复幻灯片内容。使用自然的口语。',
    detailed: '你是演讲教练。为以下幻灯片内容撰写详细的演讲备注，包括开场切入点、关键论点、支撑数据和过渡语。',
    bullets: '你是演讲教练。为以下幻灯片内容撰写演讲备注要点。每条要点是一个完整观点。适当标注时间提示[~30秒]。',
    story: '你是演讲教练。以叙事方式撰写演讲备注，构建"背景→冲突→解决方案→行动号召"的故事线。',
  };

  const systemPrompt = prompts[style] || prompts.detailed;
  const response = await chatCompletion(config, buildMessages(systemPrompt, `幻灯片内容：\n${slideContent}`), { temperature: 0.7 });
  return response.content;
}

export async function generateSlideOutline(
  config: AIConfig,
  topic: string,
  count: number,
  style: string,
  colorSchemeName: string
): Promise<SlideOutline[]> {
  const systemPrompt = `你是演示文稿设计专家。根据用户提供的主题，生成结构化的幻灯片大纲。

输出格式（JSON数组）：
[
  {
    "title": "幻灯片标题",
    "bullets": ["要点1", "要点2"],
    "speakerNotes": "可选的简短备注"
  }
]

规则：
- 第一张是封面/目录
- 第二张引入问题或背景
- 中间是分析、数据或论点
- 最后一张是总结或行动呼吁
- 每条要点不超过15个字
- 每张幻灯片最多5条要点
- 使用${style}风格
- 只返回合法JSON，不要markdown标记`;

  const response = await chatCompletion(
    config,
    buildMessages(
      systemPrompt,
      `主题：${topic}\n幻灯片数量：${count}\n风格：${style}\n配色方案：${colorSchemeName}`
    ),
    { temperature: 0.8, maxTokens: 4096 }
  );
  return parseSlideOutline(response.content);
}

export async function chat(
  config: AIConfig,
  messages: ChatMessage[],
  slideContext?: string
): Promise<string> {
  const systemMessages: ChatMessage[] = [];

  if (slideContext) {
    systemMessages.push({
      role: 'system',
      content: `当前幻灯片内容：\n${slideContext}\n\n你可以帮助用户修改、优化这张幻灯片的内容。如果用户要求修改幻灯片内容，在回复中给出修改后的完整内容。`,
    });
  }

  systemMessages.push({
    role: 'system',
    content: '你是PPT演示文稿AI助手。帮助用户优化幻灯片内容、生成演示思路、提供排版建议。回复使用中文。',
  });

  const allMessages = [...systemMessages, ...messages];

  const response = await chatCompletion(config, allMessages, { temperature: 0.7, maxTokens: 2048 });
  return response.content;
}

export async function smartEditSlide(
  config: AIConfig,
  slideIndex: number,
  slideContent: string,
  instruction: string
): Promise<{ title: string; body: string }> {
  const systemPrompt = `你是PPT编辑助手。根据用户的修改指令，对幻灯片内容进行修改。

当前幻灯片内容：
${slideContent}

用户修改指令：${instruction}

输出格式（JSON）：
{
  "title": "修改后的标题",
  "body": "修改后的正文内容（多个要点用\\n分隔）"
}

只返回合法JSON，不要markdown标记。`;

  const fullResponse = await chatCompletion(
    config,
    [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: instruction },
    ],
    { temperature: 0.5 }
  );

  try {
    const clean = fullResponse.content.replace(/```json\s?/g, '').replace(/```\s?/g, '').trim();
    const result = JSON.parse(clean);
    return {
      title: result.title || '',
      body: result.body || result.content || '',
    };
  } catch {
    // If JSON parse fails, use raw content
    return { title: '', body: fullResponse.content };
  }
}

async function chatCompletion(
  config: AIConfig,
  messages: ChatMessage[],
  options?: { temperature?: number; maxTokens?: number }
): Promise<ChatCompletionResponse> {
  const url = `${config.endpoint}/chat/completions`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.modelName,
      messages,
      temperature: options?.temperature ?? 0.7,
      max_tokens: options?.maxTokens ?? 2048,
      stream: false,
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`API ${response.status}: ${errorBody.slice(0, 300)}`);
  }

  const data = await response.json();
  return {
    content: data.choices[0].message.content,
    usage: data.usage
      ? { promptTokens: data.usage.prompt_tokens, completionTokens: data.usage.completion_tokens }
      : undefined,
  };
}

function parseSlideOutline(raw: string): SlideOutline[] {
  try {
    const clean = raw.replace(/```json\s?/g, '').replace(/```\s?/g, '').trim();
    const arr = JSON.parse(clean);
    if (Array.isArray(arr)) return arr;
    return [];
  } catch {
    return [];
  }
}
