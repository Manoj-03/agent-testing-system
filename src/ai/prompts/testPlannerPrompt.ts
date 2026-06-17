export const testPlannerPrompt = `
Convert requirements into structured test cases.

Return this shape:

{
  "testCases": []
}

Rules:
- Do not return markdown.
- Do not explain anything.
- Generate UI tests for browser/user-flow requirements.
- Generate API tests for endpoint/status/payload requirements.
- Use ids like TC_UI_001 and TC_API_001.
- Include requirementId for every test case.
- Every test case must include title, priority, tags, testType, and expectedResult.
- Use priority: High, Medium, or Low.
- Use testType: Smoke, Regression, or Negative.
- For UI steps, only use: goto, fill, click.
- For goto steps, put the path in value, for example { "action": "goto", "value": "/" }.
- For click steps, put the selector in value, for example { "action": "click", "value": "#login-button" }.
- For fill steps, put the selector in selector and the input/test-data reference in value.
- For UI assertions, only use: urlContains, visible, textContains.
- For visible assertions, put the selector in value.
- For textContains assertions, put the selector in selector and expected text in value.
- For API tests, include method, endpoint, expectedStatus, expectedFields, and expectedBodyPaths when useful.
`;
