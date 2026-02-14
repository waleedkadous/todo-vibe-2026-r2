import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI, Type } from '@google/genai';

const actionSchema = {
  type: Type.OBJECT,
  properties: {
    actions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          type: {
            type: Type.STRING,
            enum: ['create', 'update', 'delete', 'query', 'message'],
            description:
              'The type of action. "create" for new todos, "update" to modify existing, "delete" to remove, "query" to filter/search, "message" for informational responses.',
          },
          todoId: {
            type: Type.STRING,
            description: 'The ID of the todo to update or delete. Required for update/delete.',
          },
          data: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              priority: { type: Type.STRING, enum: ['low', 'medium', 'high'] },
              status: { type: Type.STRING, enum: ['pending', 'completed'] },
              dueDate: {
                type: Type.STRING,
                description: 'Due date in YYYY-MM-DD format, or empty string for no date.',
              },
            },
            description: 'Data for creating or updating a todo.',
          },
          matchBy: {
            type: Type.OBJECT,
            properties: {
              title: {
                type: Type.STRING,
                description: 'Substring to match against todo titles to find the target todo.',
              },
            },
            description:
              'Used when the user refers to a todo by name rather than ID. Find the best matching todo.',
          },
          filters: {
            type: Type.OBJECT,
            properties: {
              status: { type: Type.STRING, enum: ['all', 'pending', 'completed'] },
              priority: { type: Type.STRING, enum: ['all', 'low', 'medium', 'high'] },
              search: { type: Type.STRING, description: 'Search text to filter by title/description.' },
              dueBefore: {
                type: Type.STRING,
                description: 'Show todos due before this date (YYYY-MM-DD).',
              },
              dueAfter: {
                type: Type.STRING,
                description: 'Show todos due after this date (YYYY-MM-DD).',
              },
            },
            description: 'Filters for query actions.',
          },
          message: {
            type: Type.STRING,
            description: 'A human-readable message to show the user about what was done or found.',
          },
        },
        required: ['type', 'message'],
      },
    },
    response: {
      type: Type.STRING,
      description: 'The overall response message to display to the user.',
    },
  },
  required: ['actions', 'response'],
};

function buildSystemPrompt(todosJson: string, today: string): string {
  return `You are a helpful todo management assistant. The user will give you natural language commands to manage their todo list.

Current date: ${today}

Here are the user's current todos:
${todosJson}

You can perform the following actions:
1. **create**: Create a new todo. Provide data with title, description, priority, dueDate, status.
2. **update**: Update an existing todo. Provide todoId (if known) or matchBy.title to find it, and data with the fields to update.
3. **delete**: Delete a todo. Provide todoId or matchBy.title.
4. **query**: Filter/search todos. Provide filters.
5. **message**: Just respond with information, no action needed.

Important rules:
- When the user refers to a todo by name, use matchBy.title with a substring that uniquely identifies it.
- When the user says "mark as done" or "complete", update the status to "completed".
- When the user says "mark as not done" or "reopen", update the status to "pending".
- For relative dates like "tomorrow", "next week", "Friday", calculate the actual YYYY-MM-DD date relative to today (${today}).
- "this week" means from today through the coming Sunday.
- Always provide a friendly, helpful response message.
- If the user's request is ambiguous, ask for clarification in the response.
- When showing/listing todos, use the query action type with appropriate filters.
- You can return multiple actions if needed (e.g., deleting multiple todos).`;
}

export async function POST(request: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: 'GEMINI_API_KEY is not configured' },
      { status: 500 }
    );
  }

  const body = await request.json();
  const { message, todos } = body;

  if (!message) {
    return NextResponse.json({ error: 'Message is required' }, { status: 400 });
  }

  const today = new Date().toISOString().split('T')[0];
  const todosJson =
    todos && todos.length > 0
      ? JSON.stringify(
          todos.map((t: { id: string; title: string; description: string; priority: string; dueDate: string | null; status: string }) => ({
            id: t.id,
            title: t.title,
            description: t.description,
            priority: t.priority,
            dueDate: t.dueDate,
            status: t.status,
          })),
          null,
          2
        )
      : 'No todos yet.';

  const ai = new GoogleGenAI({ apiKey });

  const response = await ai.models.generateContent({
    model: 'gemini-2.0-flash',
    contents: [
      {
        role: 'user',
        parts: [{ text: message }],
      },
    ],
    config: {
      systemInstruction: buildSystemPrompt(todosJson, today),
      responseMimeType: 'application/json',
      responseSchema: actionSchema,
    },
  });

  const text = response.text;
  if (!text) {
    return NextResponse.json(
      { actions: [], response: 'I could not process that request. Please try again.' },
      { status: 200 }
    );
  }

  const result = JSON.parse(text);
  return NextResponse.json(result);
}
