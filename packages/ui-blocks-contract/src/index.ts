import { z } from "zod";

export const UI_BLOCKS_OUTPUT_KIND = "ui_blocks_bundle" as const;
export const UI_BLOCKS_CONTRACT_VERSION = "v1" as const;

export type UIBlockKind = "kpi" | "pie" | "bar" | "compare" | "table" | "note";

export type UIBlockBase = {
  id: string;
  kind: UIBlockKind;
  span: number;
  title: string;
  subtitle?: string;
  footnote?: string;
};

export type UIBlockDataPoint = {
  label: string;
  value: number;
};

export type UIKPIBlock = UIBlockBase & {
  kind: "kpi";
  value: string;
};

export type UIChartBlock = UIBlockBase & {
  kind: "pie" | "bar";
  data: UIBlockDataPoint[];
};

export type UICompareBlock = UIBlockBase & {
  kind: "compare";
  leftLabel: string;
  leftValue: number;
  rightLabel: string;
  rightValue: number;
  delta?: string;
};

export type UITableBlock = UIBlockBase & {
  kind: "table";
  columns: string[];
  rows: string[][];
};

export type UINoteBlock = UIBlockBase & {
  kind: "note";
  text: string;
};

export type UIBlock =
  | UIKPIBlock
  | UIChartBlock
  | UICompareBlock
  | UITableBlock
  | UINoteBlock;

export type UIBlocksRow = {
  blocks: UIBlock[];
};

export type UIBlocksBundle = {
  title?: string;
  subtitle?: string;
  rows: UIBlocksRow[];
};

export type UIBlocksToolInput = {
  title?: string;
  subtitle?: string;
  rows: UIBlocksRow[];
};

export type UIBlocksToolOutput = {
  kind: typeof UI_BLOCKS_OUTPUT_KIND;
  contract_version: typeof UI_BLOCKS_CONTRACT_VERSION;
  bundle: UIBlocksBundle;
};

export type ValidateUIBlocksSuccess = {
  ok: true;
  bundle: UIBlocksBundle;
};

export type ValidateUIBlocksFailure = {
  ok: false;
  error: string;
  details: {
    path: string;
    block_id?: string | null;
    block_kind?: string | null;
    hint?: string | null;
    retryable: true;
  };
};

export type ValidateUIBlocksResult = ValidateUIBlocksSuccess | ValidateUIBlocksFailure;

const baseSchema = z.object({
  id: z.string().trim().min(1, "Block id is required."),
  span: z.number().int("Block span must be an integer.").min(1).max(12),
  title: z.string().trim().min(1, "Block title is required."),
  subtitle: z.string().trim().min(1).optional(),
  footnote: z.string().trim().min(1).optional()
});

const dataPointSchema = z.object({
  label: z.string().trim().min(1, "Chart labels must be non-empty."),
  value: z.number().finite("Chart values must be finite.")
});

const kpiSchema = baseSchema.extend({
  kind: z.literal("kpi"),
  value: z.string().trim().min(1, "KPI value is required.")
});

const pieSchema = baseSchema.extend({
  kind: z.literal("pie"),
  data: z.array(dataPointSchema).min(1, "Chart blocks need at least one data point.")
});

const barSchema = baseSchema.extend({
  kind: z.literal("bar"),
  data: z.array(dataPointSchema).min(1, "Chart blocks need at least one data point.")
});

const compareSchema = baseSchema.extend({
  kind: z.literal("compare"),
  leftLabel: z.string().trim().min(1, "Compare blocks need leftLabel."),
  leftValue: z.number().finite("Compare blocks need numeric leftValue."),
  rightLabel: z.string().trim().min(1, "Compare blocks need rightLabel."),
  rightValue: z.number().finite("Compare blocks need numeric rightValue."),
  delta: z.string().trim().min(1).optional()
});

const tableSchema = baseSchema.extend({
  kind: z.literal("table"),
  columns: z.array(z.string().trim().min(1, "Table columns must be non-empty.")).min(1, "Table blocks need at least one column."),
  rows: z.array(z.array(z.string())).default([])
}).superRefine((value, ctx) => {
  value.rows.forEach((row, rowIndex) => {
    if (row.length !== value.columns.length) {
      ctx.addIssue({
        code: "custom",
        path: ["rows", rowIndex],
        message: `Table row ${rowIndex + 1} has ${row.length} cells but expected ${value.columns.length}.`
      });
    }
  });
});

const noteSchema = baseSchema.extend({
  kind: z.literal("note"),
  text: z.string().trim().min(1, "Note blocks need text.")
});

export const uiBlockSchema = z.discriminatedUnion("kind", [
  kpiSchema,
  pieSchema,
  barSchema,
  compareSchema,
  tableSchema,
  noteSchema
]);

export const uiBlocksRowSchema = z.object({
  blocks: z.array(uiBlockSchema).min(1, "Each row needs at least one block.")
}).superRefine((value, ctx) => {
  const span = value.blocks.reduce((sum, block) => sum + block.span, 0);
  if (span > 12) {
    ctx.addIssue({
      code: "custom",
      path: ["blocks"],
      message: `Row span exceeds 12 (got ${span}).`
    });
  }
});

export const uiBlocksBundleSchema = z.object({
  title: z.string().trim().min(1).optional(),
  subtitle: z.string().trim().min(1).optional(),
  rows: z.array(uiBlocksRowSchema).min(1, "At least one row is required.")
}).superRefine((value, ctx) => {
  const seen = new Map<string, { rowIndex: number; blockIndex: number }>();
  value.rows.forEach((row, rowIndex) => {
    row.blocks.forEach((block, blockIndex) => {
      const existing = seen.get(block.id);
      if (existing) {
        ctx.addIssue({
          code: "custom",
          path: ["rows", rowIndex, "blocks", blockIndex, "id"],
          message: `Duplicate block id '${block.id}'.`
        });
        return;
      }
      seen.set(block.id, { rowIndex, blockIndex });
    });
  });
});

export function normalizeUIBlocksToolInput(input: UIBlocksToolInput): UIBlocksToolOutput {
  const validation = validateUIBlocksBundle(input);
  if (!validation.ok) {
    throw new Error(validation.error);
  }
  return {
    kind: UI_BLOCKS_OUTPUT_KIND,
    contract_version: UI_BLOCKS_CONTRACT_VERSION,
    bundle: validation.bundle
  };
}

export function validateUIBlocksBundle(input: unknown): ValidateUIBlocksResult {
  const parsed = uiBlocksBundleSchema.safeParse(input);
  if (parsed.success) {
    return {
      ok: true,
      bundle: parsed.data
    };
  }

  const issue = parsed.error.issues[0];
  const path = (issue?.path || []).filter((segment): segment is string | number => typeof segment === "string" || typeof segment === "number");
  const details = extractIssueDetails(input, path);

  return {
    ok: false,
    error: issue?.message || "Invalid UI blocks bundle.",
    details: {
      path: formatPath(path),
      block_id: details.blockId,
      block_kind: details.blockKind,
      hint: hintForIssue(issue?.message || "", details.blockKind),
      retryable: true
    }
  };
}

function formatPath(path: ReadonlyArray<string | number>): string {
  if (path.length === 0) {
    return "bundle";
  }
  return path.map((segment) => typeof segment === "number" ? `[${segment}]` : segment).join(".");
}

function extractIssueDetails(input: unknown, path: ReadonlyArray<string | number>) {
  let current: unknown = input;
  let blockId: string | null = null;
  let blockKind: string | null = null;

  for (const segment of path) {
    if (current == null || typeof current !== "object") {
      break;
    }

    const next = Array.isArray(current)
      ? current[Number(segment)]
      : (current as Record<string, unknown>)[String(segment)];

    current = next;
    if (current && typeof current === "object") {
      const record = current as Record<string, unknown>;
      if (typeof record.id === "string") {
        blockId = record.id;
      }
      if (typeof record.kind === "string") {
        blockKind = record.kind;
      }
    }
  }

  return { blockId, blockKind };
}

function hintForIssue(message: string, blockKind?: string | null): string | null {
  if (blockKind === "compare" || /leftLabel|rightLabel|leftValue|rightValue|Compare blocks/i.test(message)) {
    return "Compare blocks require leftLabel, leftValue, rightLabel, and rightValue.";
  }
  if (blockKind === "note" || /Note blocks need text/i.test(message)) {
    return "Note blocks require a text field.";
  }
  if (blockKind === "kpi" || /KPI value is required/i.test(message)) {
    return "KPI blocks require a non-empty value field.";
  }
  if (blockKind === "table" || /Table row|Table blocks/i.test(message)) {
    return "Table blocks require columns and rows with matching cell counts.";
  }
  if (blockKind === "pie" || blockKind === "bar" || /Chart blocks need at least one data point|Chart labels/i.test(message)) {
    return "Chart blocks require a non-empty data array of { label, value } items.";
  }
  if (/Duplicate block id/i.test(message)) {
    return "Every block in the bundle must have a unique id.";
  }
  if (/Row span exceeds 12/i.test(message)) {
    return "Each row's total span must be at most 12.";
  }
  if (/Block title is required/i.test(message)) {
    return "Every block requires a non-empty title.";
  }
  return "Use the strict JSON UI Blocks schema with valid block-specific fields.";
}

