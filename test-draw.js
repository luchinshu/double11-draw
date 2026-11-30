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
