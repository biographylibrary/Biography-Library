import type { ToolDefinition } from '@/lib/agents/infomaniak-client';

export const SCREENING_VERDICT_TOOL: ToolDefinition = {
  type: 'function',
  function: {
    name: 'submit_screening_verdict',
    description:
      'Submit structured pre-publication screening verdict with flagged passages and overall severity.',
    parameters: {
      type: 'object',
      properties: {
        passages: {
          type: 'array',
          description: 'Flagged passages; empty if content is clean',
          items: {
            type: 'object',
            properties: {
              text: { type: 'string', description: 'Exact problematic sentence, max 400 chars' },
              section_key: { type: 'string', description: 'Section key e.g. childhood, freeflow' },
              reason: { type: 'string', description: 'Brief reason, max 150 chars' },
              severity: { type: 'integer', description: '1 minor, 2 moderate, 3 serious' },
            },
            required: ['text', 'section_key', 'reason', 'severity'],
          },
        },
        overall_severity: {
          type: 'integer',
          description: 'Max severity across passages, or 0 if none',
        },
        summary: {
          type: 'string',
          description: 'One or two sentence summary for moderators',
        },
      },
      required: ['passages', 'overall_severity', 'summary'],
    },
  },
};
