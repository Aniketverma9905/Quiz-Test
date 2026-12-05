const test = require("node:test");
const assert = require("node:assert/strict");
const { QUESTION_BANK, listPublicQuestions } = require("../src/questionBank");
const { createSession, processTurn, UNDERSTANDING_LABELS } = require("../src/tutorEngine");

test("1. Question Bank has exactly 20 sets (6 Basic, 8 Intermediate, 6 Advanced)", () => {
  assert.equal(QUESTION_BANK.length, 20);
  const publicList = listPublicQuestions();
  assert.equal(publicList.length, 20);
  assert.equal(publicList.filter((q) => q.difficulty === "Basic").length, 6);
  assert.equal(publicList.filter((q) => q.difficulty === "Intermediate").length, 8);
  assert.equal(publicList.filter((q) => q.difficulty === "Advanced").length, 6);
  // Ensure workedSolution is never exposed in public list
  for (const item of publicList) {
    assert.equal(item.workedSolution, undefined);
  }
});

test("2. Question set session enforces 3-turn and 2-hint limits and reveals solution on Turn 3", async () => {
  const session = createSession({ questionId: "set-04" });
  assert.equal(session.questionId, "set-04");
  assert.equal(session.turnCount, 0);
  assert.equal(session.hintCount, 0);

  const r1 = await processTurn(session, "Maybe mid is 2?");
  assert.equal(r1.type, "hint");
  assert.equal(session.hintCount, 1);
  assert.equal(session.isComplete, false);

  const r2 = await processTurn(session, "Is mid equal to 3?");
  assert.equal(r2.type, "hint");
  assert.equal(session.hintCount, 2);
  assert.equal(session.isComplete, false);

  const r3 = await processTurn(session, "Still guessing index 1");
  assert.equal(r3.type, "solution");
  assert.equal(session.turnCount, 3);
  assert.equal(session.isComplete, true);
  assert.equal(session.understandingLabel, UNDERSTANDING_LABELS.GETTING_STARTED);
  assert.ok(r3.message.includes("4"));
});

test("3. Question set correct answer after 1 hint yields Developing", async () => {
  const session = createSession({ questionId: "set-05" });
  const r1 = await processTurn(session, "Maybe value 17?");
  assert.equal(r1.type, "hint");
  assert.equal(session.hintCount, 1);

  const r2 = await processTurn(session, "The value at index 4 is 23.");
  assert.equal(r2.type, "correct");
  assert.equal(session.isComplete, true);
  assert.equal(session.understandingLabel, UNDERSTANDING_LABELS.DEVELOPING);
});

test("4. Question set Show Solution reveals worked solution immediately", async () => {
  const session = createSession({ questionId: "set-14" });
  const res = await processTurn(session, "", { action: "show_solution" });
  assert.equal(res.type, "solution");
  assert.equal(session.isComplete, true);
  assert.equal(session.understandingLabel, UNDERSTANDING_LABELS.GETTING_STARTED);
  assert.ok(res.message.includes("index 5"));
});
