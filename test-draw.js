const assert = require("assert");
const core = require("./app.js");

assert.strictEqual(core.maskPhone("0912000101"), "0912-***-101");
assert.strictEqual(core.maskPhone("0912-345-678"), "0912-***-678");
assert.strictEqual(core.maskPhone("+886912345678"), "0912-***-678");
assert.strictEqual(core.maskPhone("886918000202"), "0918-***-202");
assert.ok(core.isTwMobile(core.normalizePhone("0912-000-001")));

assert.strictEqual(core.maskName("王小明"), "王○明");
assert.strictEqual(core.maskName("王明"), "王○");
assert.strictEqual(core.maskName("王"), "○");
assert.strictEqual(core.maskName("歐陽娜娜"), "歐○娜");
assert.strictEqual(core.maskName("範例－陳佳蓉"), "範○蓉");
assert.strictEqual(core.maskName("Kevin"), "K***");
assert.strictEqual(core.maskName("Mary Jane"), "M***");

const parsed = core.parseText("範例－王小美,0912-000-001\n範例－林志偉 0918000002\n姓名,電話\n");
assert.strictEqual(parsed[0].name, "範例－王小美");
assert.strictEqual(core.normalizePhone(parsed[0].phone), "0912000001");
assert.strictEqual(parsed[1].name, "範例－林志偉");

const dupes = core.dedupeByPhone(core.SAMPLE_PEOPLE);
assert.strictEqual(core.SAMPLE_PEOPLE.length, 32);
assert.strictEqual(dupes.people.length, 30);
assert.strictEqual(dupes.removed, 2);

const prizes = core.sanitizePrizes(core.DEFAULT_PRIZES);
const slots = prizes.reduce((s, p) => s + p.count, 0);
assert.strictEqual(slots, 25);

const result = core.drawWinners(dupes.people, prizes);
assert.strictEqual(result.drawnCount, 25);
assert.strictEqual(result.shortfall, 0);
assert.strictEqual(result.groups[0].winners.length, 1);
assert.strictEqual(result.groups[2].winners.length, 3);
assert.strictEqual(result.groups[3].winners.length, 20);

const phones = [];
result.groups.forEach((g) => g.winners.forEach((w) => phones.push(core.normalizePhone(w.phone))));
assert.strictEqual(new Set(phones).size, phones.length, "each person wins at most once");

const ts = core.formatTaipei(new Date("2026-11-30T15:59:00.000Z"));
assert.strictEqual(ts, "2026/11/30 23:59:00（台灣時間）");

const copy = core.resultsToCopyText("測試活動", ts, result.groups);
assert.ok(copy.includes("0912-***-") || copy.includes("-***-"));
assert.ok(!copy.includes("0912000101"));
core.SAMPLE_PEOPLE.forEach((person) => {
  assert.ok(!copy.includes(person.name), "copy leaked name " + person.name);
  assert.ok(!copy.includes(person.phone), "copy leaked phone " + person.phone);
});
assert.ok(copy.includes("○") || copy.includes("***"));

const csv = core.resultsToCsv("測試活動", ts, result.groups);
assert.ok(csv.includes("頭獎"));
assert.ok(csv.charCodeAt(0) === 0xfeff);

for (let i = 0; i < 2000; i++) {
  const n = core.secureRandomInt(7);
  assert.ok(n >= 0 && n < 7);
}

const counts = Array(5).fill(0);
for (let i = 0; i < 5000; i++) counts[core.secureRandomInt(5)] += 1;
counts.forEach((c) => {
  assert.ok(c > 700 && c < 1300, "random distribution looks biased: " + counts.join(","));
});

console.log("ok", {
  sampleRows: core.SAMPLE_PEOPLE.length,
  unique: dupes.people.length,
  drawn: result.drawnCount,
  time: ts
});

assert.strictEqual(core.isInvoice("AB12345678"), true);
assert.strictEqual(core.isInvoice("ab-1234-5678"), true);
assert.strictEqual(core.isInvoice("LU6112508136"), false);
assert.strictEqual(core.isOrderId("LU6112508136"), true);
assert.strictEqual(core.isOrderId("lu 6112-508136"), true);
assert.strictEqual(core.isOrderId("ABC12345678901"), true);
assert.strictEqual(core.isOrderId("AB12345678"), false);
assert.strictEqual(core.normalizeInvoice("ab-12345678"), "AB12345678");
assert.strictEqual(core.normalizeOrderId("lu6112508136"), "LU6112508136");
assert.strictEqual(core.maskInvoice("AB12345678"), "AB****5678");
assert.strictEqual(core.maskOrderId("LU6112508136"), "LU61****8136");
assert.strictEqual(core.maskOrderId("ABC1234567890"), "ABC1****7890");

const sheet = core.parseText(
  "提交時間,姓名,Email,電話,消費金額,平台,帳號名稱,發票號碼,行銷同意,門市,來源,重複標記,通路類型,購買通路,訂單編號\n" +
  "2026/11/01,王小美,a@x.com,0912-000-001,1111,,,AB12345678,同意,信義店,offline-web,,門市,,\n" +
  "2026/11/02,林志偉,b@x.com,0918000002,2222,,,,,線上,online-web,,線上,官網,LU6112508001\n"
);
assert.strictEqual(sheet.length, 2);
assert.strictEqual(core.normalizeInvoice(sheet[0].invoice), "AB12345678");
assert.strictEqual(sheet[0].orderId, "");
assert.strictEqual(core.normalizeOrderId(sheet[1].orderId), "LU6112508001");
assert.strictEqual(sheet[1].invoice, "");
assert.strictEqual(core.formatRefs(core.personRefs(sheet[0])), "發票號碼 AB****5678");
assert.strictEqual(core.formatRefs(core.personRefs(sheet[1])), "訂單編號 LU61****8001");

const headedInv = core.parseText("姓名,電話,發票\n陳佳蓉,0912000101,cd87654321");
assert.strictEqual(core.normalizeInvoice(headedInv[0].invoice), "CD87654321");

const headedOrder = core.parseText("name,phone,order number\nKevin,0912000101,XYZ123456789");
assert.strictEqual(core.normalizeOrderId(headedOrder[0].orderId), "XYZ123456789");

const auto = core.parseText("範例－王小美,0912-000-001,AB12345678\n範例－林志偉 0918000002 LU6112508002");
assert.strictEqual(auto.length, 2);
assert.strictEqual(core.normalizeInvoice(auto[0].invoice), "AB12345678");
assert.strictEqual(core.normalizeOrderId(auto[1].orderId), "LU6112508002");

const noRef = core.parseText("姓名,電話\n王小美,0912000001");
assert.strictEqual(noRef[0].invoice, "");
assert.strictEqual(noRef[0].orderId, "");

core.SAMPLE_PEOPLE.forEach((person) => {
  const refs = core.personRefs(person);
  assert.ok(refs.length >= 1, "sample row missing invoice/order: " + person.name);
  assert.ok(refs.every((r) => r.masked.includes("****")), "sample ref not masked");
});

const drawn = core.drawWinners(core.dedupeByPhone(core.SAMPLE_PEOPLE).people, core.sanitizePrizes(core.DEFAULT_PRIZES));
const firstWinner = drawn.groups[0].winners[0];
assert.ok(firstWinner.invoice || firstWinner.orderId, "winner missing invoice/order field");

const copy2 = core.resultsToCopyText("測試活動", ts, drawn.groups);
core.SAMPLE_PEOPLE.forEach((person) => {
  if (person.invoice) assert.ok(!copy2.includes(person.invoice), "copy leaked invoice " + person.invoice);
  if (person.orderId) assert.ok(!copy2.includes(person.orderId), "copy leaked order " + person.orderId);
});
assert.ok(copy2.includes("發票號碼") || copy2.includes("訂單編號"));
assert.ok(copy2.includes("****"));

const csv2 = core.resultsToCsv("測試活動", ts, drawn.groups);
assert.ok(csv2.includes("發票號碼"));
assert.ok(csv2.includes("訂單編號"));
const csvBody = csv2.replace(/^\ufeff/, "");
core.SAMPLE_PEOPLE.forEach((person) => {
  const ref = person.invoice || person.orderId;
  if (ref && csvBody.includes(person.phone)) {
    // winner rows should include the full ref
  }
});
assert.ok(
  core.SAMPLE_PEOPLE.some((p) => p.invoice && csvBody.includes(p.invoice)) ||
  core.SAMPLE_PEOPLE.some((p) => p.orderId && csvBody.includes(p.orderId)),
  "CSV should include full invoice or order values"
);
assert.ok(!copy2.includes("AB12345678"));
assert.ok(!copy2.includes("LU6112508001"));

console.log("ok-refs", {
  invoiceMask: core.maskInvoice("AB12345678"),
  orderMask: core.maskOrderId("LU6112508136"),
  sampleWithRef: core.SAMPLE_PEOPLE.filter((p) => p.invoice || p.orderId).length
});
