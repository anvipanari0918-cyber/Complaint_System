// Unit tests for the status rules (BR-2, BR-6) and complaint codes (BR-1).
const { S, canTransition, checkRemark, TRANSITIONS } = require("../src/services/workflow");
const { formatCode } = require("../src/services/complaintCode");

describe("BR-2 status transitions", () => {
  test.each([
    [S.SUBMITTED, S.UNDER_REVIEW, "ADMIN"],
    [S.SUBMITTED, S.UNDER_REVIEW, "SYSTEM"],
    [S.UNDER_REVIEW, S.IN_PROGRESS, "ADMIN"],
    [S.UNDER_REVIEW, S.REJECTED, "ADMIN"],
    [S.IN_PROGRESS, S.RESOLVED, "ADMIN"],
    [S.IN_PROGRESS, S.ESCALATED, "SYSTEM"],
    [S.ESCALATED, S.RESOLVED, "ADMIN"],
    [S.RESOLVED, S.IN_PROGRESS, "STUDENT"],
    [S.IN_PROGRESS, S.WITHDRAWN, "STUDENT"],
  ])("%s -> %s allowed for %s", (from, to, actor) => expect(canTransition(from, to, actor)).toBe(true));

  test.each([
    [S.SUBMITTED, S.RESOLVED, "ADMIN"], // must be reviewed first
    [S.UNDER_REVIEW, S.ESCALATED, "ADMIN"], // only the system escalates
    [S.UNDER_REVIEW, S.IN_PROGRESS, "STAFF"], // the staff role was removed (2026-12-21)
    [S.IN_PROGRESS, S.RESOLVED, "STAFF"],
    [S.RESOLVED, S.REJECTED, "ADMIN"],
    [S.RESOLVED, S.WITHDRAWN, "STUDENT"], // FR-16: not after resolution
    [S.IN_PROGRESS, S.RESOLVED, "STUDENT"],
    [S.REJECTED, S.IN_PROGRESS, "ADMIN"], // final
    [S.WITHDRAWN, S.SUBMITTED, "STUDENT"], // final
  ])("%s -> %s refused for %s", (from, to, actor) => expect(canTransition(from, to, actor)).toBe(false));

  test("Rejected and Withdrawn are final states", () => {
    expect(Object.keys(TRANSITIONS[S.REJECTED])).toHaveLength(0);
    expect(Object.keys(TRANSITIONS[S.WITHDRAWN])).toHaveLength(0);
  });
});

describe("BR-6 remark rule", () => {
  test("Resolved and Rejected need at least 20 characters", () => {
    expect(checkRemark(S.RESOLVED, "fixed")).toMatch(/20 characters/);
    expect(checkRemark(S.REJECTED, "   " + "x".repeat(19) + "   ")).toMatch(/20 characters/);
    expect(checkRemark(S.RESOLVED, "Replaced the fan regulator in room 12.")).toBeNull();
  });
  test("other statuses need no remark", () => expect(checkRemark(S.IN_PROGRESS, undefined)).toBeNull());
});

describe("BR-1 complaint code", () => {
  test("format CV-YYYY-NNNNNN", () => {
    expect(formatCode(2027, 123)).toBe("CV-2027-000123");
    expect(formatCode(2027, 1)).toMatch(/^CV-\d{4}-\d{6}$/);
  });
});
