import type { Request, Response } from "express";
import { asyncHandler } from "../../utils/async-handler";
import { HttpError } from "../../utils/http-error";
import { isRecord } from "../../utils/validation";
import * as questionService from "./question-service";
import * as testService from "./service";
import type { Actor } from "./service";
import {
  parseAssignTestInput,
  parseCreateTestInput,
  parseListFilters,
  parseSettingsUpdateInput,
  parseUpdateTestInput,
} from "./validation";

function requireActor(req: Request): Actor {
  if (!req.user) {
    throw HttpError.unauthorized();
  }
  return req.user;
}

export const listDesignTests = asyncHandler(
  async (req: Request, res: Response) => {
    const filters = parseListFilters(req.query as Record<string, unknown>);
    const tests = await testService.listDesignTests(requireActor(req), filters);
    res.json({ tests });
  },
);

export const createTest = asyncHandler(async (req: Request, res: Response) => {
  const input = parseCreateTestInput(req.body ?? {});
  const test = await testService.createTest(requireActor(req), input);
  res.status(201).json({ test });
});

export const getDesignTest = asyncHandler(
  async (req: Request, res: Response) => {
    const testId = String(req.params.testId);
    const test = await testService.getTestBundle(
      requireActor(req),
      testId,
      "design",
    );
    res.json({ test });
  },
);

export const getClassTest = asyncHandler(
  async (req: Request, res: Response) => {
    const testId = String(req.params.testId);
    const test = await testService.getTestBundle(
      requireActor(req),
      testId,
      "class",
    );
    res.json({ test });
  },
);

export const updateTest = asyncHandler(async (req: Request, res: Response) => {
  const testId = String(req.params.testId);
  const input = parseUpdateTestInput(req.body ?? {});
  const test = await testService.updateTest(requireActor(req), testId, input);
  res.json({ test });
});

export const updateClassTest = asyncHandler(
  async (req: Request, res: Response) => {
    const testId = String(req.params.testId);
    const input = parseUpdateTestInput(req.body ?? {});
    const test = await testService.updateClassTest(
      requireActor(req),
      testId,
      input,
    );
    res.json({ test });
  },
);

export const deleteTest = asyncHandler(async (req: Request, res: Response) => {
  const testId = String(req.params.testId);
  await testService.deleteTest(requireActor(req), testId);
  res.status(204).end();
});

export const deleteClassTest = asyncHandler(
  async (req: Request, res: Response) => {
    const testId = String(req.params.testId);
    await testService.deleteClassTest(requireActor(req), testId);
    res.status(204).end();
  },
);

export const submitTest = asyncHandler(async (req: Request, res: Response) => {
  const testId = String(req.params.testId);
  const test = await testService.submitTest(requireActor(req), testId);
  res.json({ test });
});

export const duplicateDesignTest = asyncHandler(
  async (req: Request, res: Response) => {
    const testId = String(req.params.testId);
    const test = await testService.duplicateDesignTest(
      requireActor(req),
      testId,
    );
    res.status(201).json({ test });
  },
);

export const duplicateClassTest = asyncHandler(
  async (req: Request, res: Response) => {
    const testId = String(req.params.testId);
    const test = await testService.duplicateClassTest(
      requireActor(req),
      testId,
    );
    res.status(201).json({ test });
  },
);

export const submitClassTest = asyncHandler(
  async (req: Request, res: Response) => {
    const testId = String(req.params.testId);
    const test = await testService.submitClassTest(requireActor(req), testId);
    res.json({ test });
  },
);

export const replaceQuestions = asyncHandler(
  async (req: Request, res: Response) => {
    const testId = String(req.params.testId);
    const test = await questionService.replaceQuestions(
      requireActor(req),
      testId,
      req.body ?? {},
      "design",
    );
    res.json({ test });
  },
);

export const replaceClassQuestions = asyncHandler(
  async (req: Request, res: Response) => {
    const testId = String(req.params.testId);
    const test = await questionService.replaceQuestions(
      requireActor(req),
      testId,
      req.body ?? {},
      "class",
    );
    res.json({ test });
  },
);

export const replacePassages = asyncHandler(
  async (req: Request, res: Response) => {
    const testId = String(req.params.testId);
    const test = await questionService.replacePassages(
      requireActor(req),
      testId,
      req.body ?? {},
      "design",
    );
    res.json({ test });
  },
);

export const replaceClassPassages = asyncHandler(
  async (req: Request, res: Response) => {
    const testId = String(req.params.testId);
    const test = await questionService.replacePassages(
      requireActor(req),
      testId,
      req.body ?? {},
      "class",
    );
    res.json({ test });
  },
);

export const importQuestions = asyncHandler(
  async (req: Request, res: Response) => {
    const testId = String(req.params.testId);
    const body: unknown = req.body;
    const csvText =
      typeof body === "string"
        ? body
        : isRecord(body) && typeof body.csv === "string"
          ? body.csv
          : "";

    const result = await questionService.importCsvQuestions(
      requireActor(req),
      testId,
      csvText,
    );
    res.json(result);
  },
);

export const listTests = asyncHandler(
  async (req: Request, res: Response) => {
    const filters = parseListFilters(req.query as Record<string, unknown>);
    const tests = await testService.listTests(requireActor(req), filters);
    res.json({ tests });
  },
);

export const updateTestSettings = asyncHandler(
  async (req: Request, res: Response) => {
    const testId = String(req.params.testId);
    const input = parseSettingsUpdateInput(req.body ?? {});
    const test = await testService.updateTestSettings(
      requireActor(req),
      testId,
      input,
    );
    res.json({ test });
  },
);

export const assignTest = asyncHandler(async (req: Request, res: Response) => {
  const testId = String(req.params.testId);
  const input = parseAssignTestInput(req.body ?? {});
  const test = await testService.assignTest(requireActor(req), testId, input);
  res.json({ test });
});

export const approveTest = asyncHandler(async (req: Request, res: Response) => {
  const testId = String(req.params.testId);
  const test = await testService.approveTest(testId);
  res.json({ test });
});

export const rejectTest = asyncHandler(async (req: Request, res: Response) => {
  const testId = String(req.params.testId);
  const test = await testService.rejectTest(testId);
  res.json({ test });
});
