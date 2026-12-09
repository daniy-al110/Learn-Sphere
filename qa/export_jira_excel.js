const fs = require("fs");
const path = require("path");
const ExcelJS = require(path.resolve(__dirname, "../e2e/node_modules/exceljs"));
const testCases = require("./test_cases_data");

const RESULTS_JSON = path.resolve(__dirname, "../e2e/playwright-report/results.json");
const OUT_XLSX = path.resolve(__dirname, "./Academy_LMS_Test_Cases_Jira.xlsx");

function extractPlaywrightResults() {
  const map = new Map();
  if (!fs.existsSync(RESULTS_JSON)) return map;

  try {
    const raw = JSON.parse(fs.readFileSync(RESULTS_JSON, "utf8"));
    const visitSuite = (suite) => {
      if (Array.isArray(suite.specs)) {
        for (const spec of suite.specs) {
          const title = String(spec.title || "");
          const match = title.match(/\[([A-Z]+-\d+)\]/);
          if (!match) continue;
          const tcId = match[1];
          const tests = spec.tests || [];
          const first = tests[0];
          const lastResult = first && first.results && first.results[first.results.length - 1];
          if (!lastResult) continue;

          const statusMap = {
            passed: "Pass",
            failed: "Fail",
            timedOut: "Fail",
            interrupted: "Blocked",
            skipped: "Not Executed",
          };
          const status = statusMap[lastResult.status] || "Not Executed";
          const errMsg =
            lastResult.error && (lastResult.error.message || lastResult.error.value)
              ? String(lastResult.error.message || lastResult.error.value).replace(/\u001b\[[0-9;]*m/g, "").slice(0, 400)
              : "";
          const actual =
            status === "Pass"
              ? `Automated Playwright check passed (${lastResult.duration || 0} ms).`
              : errMsg || `Status: ${lastResult.status}`;

          map.set(tcId, {
            status,
            actual,
            durationMs: lastResult.duration || 0,
            testedBy: "Playwright Automated Runner",
            date: new Date().toISOString().slice(0, 10),
          });
        }
      }
      if (Array.isArray(suite.suites)) {
        suite.suites.forEach(visitSuite);
      }
    };
    (raw.suites || []).forEach(visitSuite);
  } catch (err) {
    console.warn("Could not parse Playwright results.json:", err.message);
  }
  return map;
}

async function main() {
  const resultsMap = extractPlaywrightResults();
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Academy LMS QA Automation";
  workbook.created = new Date();

  const sheet = workbook.addWorksheet("Jira Test Cases", {
    views: [{ state: "frozen", ySplit: 1 }],
  });

  sheet.columns = [
    { header: "Test Case ID", key: "id", width: 14 },
    { header: "Issue Type", key: "issueType", width: 12 },
    { header: "Module / Component", key: "module", width: 30 },
    { header: "Summary (Test Scenario)", key: "scenario", width: 42 },
    { header: "Preconditions", key: "preconditions", width: 34 },
    { header: "Test Steps", key: "steps", width: 52 },
    { header: "Expected Result", key: "expected", width: 40 },
    { header: "Priority", key: "priority", width: 12 },
    { header: "Labels", key: "labels", width: 22 },
    { header: "Test Status", key: "status", width: 16 },
    { header: "Actual Result", key: "actual", width: 42 },
    { header: "Tested By", key: "testedBy", width: 24 },
    { header: "Execution Date", key: "date", width: 15 },
    { header: "Evidence / Defect ID", key: "evidence", width: 24 },
  ];

  const headerRow = sheet.getRow(1);
  headerRow.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 11 };
  headerRow.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF0D9488" },
  };
  headerRow.alignment = { vertical: "middle", horizontal: "left", wrapText: true };
  headerRow.height = 28;

  for (const tc of testCases) {
    const res = resultsMap.get(tc.id);
    const status = tc.future
      ? "Not Executed (Future)"
      : res
      ? res.status
      : "Not Executed";

    const row = sheet.addRow({
      id: tc.id,
      issueType: "Test",
      module: tc.module,
      scenario: tc.scenario,
      preconditions: tc.preconditions,
      steps: tc.steps,
      expected: tc.expected,
      priority: tc.priority,
      labels: tc.labels,
      status,
      actual: res ? res.actual : tc.future ? "Planned future feature; not yet implemented." : "",
      testedBy: res ? res.testedBy : "",
      date: res ? res.date : "",
      evidence: res ? `allure-results (${tc.id})` : "",
    });

    row.alignment = { vertical: "top", wrapText: true };
    const statusCell = row.getCell("status");
    if (status === "Pass") {
      statusCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFD1FAE5" } };
      statusCell.font = { bold: true, color: { argb: "FF065F46" } };
    } else if (status === "Fail") {
      statusCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFEE2E2" } };
      statusCell.font = { bold: true, color: { argb: "FF991B1B" } };
    } else if (status.startsWith("Not Executed")) {
      statusCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF4F4F5" } };
      statusCell.font = { color: { argb: "FF52525B" } };
    }
  }

  sheet.autoFilter = "A1:N1";

  // Summary sheet
  const summary = workbook.addWorksheet("Execution Summary");
  summary.columns = [
    { header: "Module / Component", key: "module", width: 34 },
    { header: "Total Cases", key: "total", width: 14 },
    { header: "Pass", key: "pass", width: 12 },
    { header: "Fail", key: "fail", width: 12 },
    { header: "Not Executed", key: "notExec", width: 16 },
  ];

  const sumHeader = summary.getRow(1);
  sumHeader.font = { bold: true, color: { argb: "FFFFFFFF" } };
  sumHeader.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF18181B" } };
  sumHeader.height = 24;

  const modules = [...new Set(testCases.map((t) => t.module))];
  modules.forEach((mod, idx) => {
    const rNum = idx + 2;
    summary.addRow({
      module: mod,
      total: { formula: `COUNTIF('Jira Test Cases'!C:C, A${rNum})` },
      pass: { formula: `COUNTIFS('Jira Test Cases'!C:C, A${rNum}, 'Jira Test Cases'!J:J, "Pass")` },
      fail: { formula: `COUNTIFS('Jira Test Cases'!C:C, A${rNum}, 'Jira Test Cases'!J:J, "Fail")` },
      notExec: { formula: `COUNTIFS('Jira Test Cases'!C:C, A${rNum}, 'Jira Test Cases'!J:J, "Not Executed*")` },
    });
  });

  const totalRowNum = modules.length + 2;
  const totalRow = summary.addRow({
    module: "TOTAL",
    total: { formula: `SUM(B2:B${totalRowNum - 1})` },
    pass: { formula: `SUM(C2:C${totalRowNum - 1})` },
    fail: { formula: `SUM(D2:D${totalRowNum - 1})` },
    notExec: { formula: `SUM(E2:E${totalRowNum - 1})` },
  });
  totalRow.font = { bold: true };

  await workbook.xlsx.writeFile(OUT_XLSX);
  console.log(`✅ Wrote Jira Excel workbook to ${OUT_XLSX} (${testCases.length} test cases, ${resultsMap.size} automated results mapped).`);
}

main().catch((err) => {
  console.error("Excel export failed:", err);
  process.exit(1);
});

