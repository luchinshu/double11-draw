/* 盧琴樹雙11公開抽獎：名單只在瀏覽器本機處理。 */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.DrawCore = api;
  if (typeof document !== "undefined") api.mount(document);
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var NAME_HEADERS = ["姓名", "名字", "名稱", "顧客", "name", "顧客姓名", "參加者"];
  var PHONE_HEADERS = ["電話", "手機", "行動電話", "聯絡電話", "phone", "mobile", "tel", "手機號碼"];
  var INVOICE_HEADERS = ["發票號碼", "發票", "統一發票", "統一發票號碼", "invoice", "invoiceno", "invoicenumber", "invoiceid", "inv"];
  var ORDER_HEADERS = ["訂單編號", "訂單號碼", "訂單", "官網訂單", "官網訂單編號", "order", "orderno", "ordernumber", "orderid", "order_id"];

  var SAMPLE_PEOPLE = [
    { name: "範例－陳佳蓉", phone: "0912000101", invoice: "AD18325678", orderId: "" },
    { name: "範例－林志偉", phone: "0918000202", invoice: "", orderId: "LU6112081001" },
    { name: "範例－黃詩涵", phone: "0921000303", invoice: "BE29436789", orderId: "" },
    { name: "範例－張家豪", phone: "0932000404", invoice: "", orderId: "LU6112082112" },
    { name: "範例－吳宜庭", phone: "0958000505", invoice: "CF37547890", orderId: "" },
    { name: "範例－劉承恩", phone: "0963000606", invoice: "", orderId: "LU6112083223" },
    { name: "範例－蔡佩珊", phone: "0972000707", invoice: "DG45658901", orderId: "" },
    { name: "範例－鄭文傑", phone: "0988000808", invoice: "", orderId: "LU6112084334" },
    { name: "範例－周子安", phone: "0912000909", invoice: "EH53769012", orderId: "" },
    { name: "範例－許雅琪", phone: "0918001010", invoice: "", orderId: "LU6112085445" },
    { name: "範例－楊宗翰", phone: "0921001111", invoice: "FJ61870123", orderId: "" },
    { name: "範例－羅心怡", phone: "0932001212", invoice: "", orderId: "LU6112086556" },
    { name: "範例－許志明", phone: "0958001313", invoice: "GK79981234", orderId: "" },
    { name: "範例－蘇筱婷", phone: "0963001414", invoice: "", orderId: "LU6112087667" },
    { name: "範例－簡大為", phone: "0972001515", invoice: "HL87092345", orderId: "" },
    { name: "範例－葉佳玲", phone: "0988001616", invoice: "", orderId: "LU6112088778" },
    { name: "範例－何俊廷", phone: "0912001717", invoice: "JM95103456", orderId: "" },
    { name: "範例－郭美惠", phone: "0918001818", invoice: "", orderId: "LU6112089889" },
    { name: "範例－蕭立德", phone: "0921001919", invoice: "KN16214567", orderId: "" },
    { name: "範例－鄧于萱", phone: "0932002020", invoice: "", orderId: "LU6112090990" },
    { name: "範例－潘建宏", phone: "0958002121", invoice: "LP24325678", orderId: "" },
    { name: "範例－賴欣蓉", phone: "0963002222", invoice: "", orderId: "LU6112091001" },
    { name: "範例－方柏宇", phone: "0972002323", invoice: "MQ32436789", orderId: "" },
    { name: "範例－江佩芬", phone: "0988002424", invoice: "", orderId: "LU6112092112" },
    { name: "範例－鍾士傑", phone: "0912002525", invoice: "NR40547890", orderId: "" },
    { name: "範例－韓若琳", phone: "0918002626", invoice: "", orderId: "LU6112093223" },
    { name: "範例－馮冠宇", phone: "0921002727", invoice: "PS58658901", orderId: "" },
    { name: "範例－朱庭萱", phone: "0932002828", invoice: "", orderId: "LU6112094334" },
    { name: "範例－重複測試甲", phone: "0922000303", invoice: "QT66769012", orderId: "" },
    { name: "範例－重複測試甲", phone: "0922000303", invoice: "QT66769012", orderId: "" },
    { name: "範例－重複測試乙", phone: "0933000404", invoice: "", orderId: "LU6112095445" },
    { name: "範例－重複測試乙", phone: "0933000404", invoice: "", orderId: "LU6112095445" }
  ];

  var DEFAULT_PRIZES = [
    { name: "頭獎 iPhone 18 Pro 256GB", count: 1 },
    { name: "二獎 現金 NT$11,111", count: 1 },
    { name: "三獎 現金 NT$1,111", count: 3 },
    { name: "四獎 商品金 NT$111", count: 20 }
  ];

  function normalizePhone(raw) {
    var s = String(raw == null ? "" : raw).trim().replace(/[－—–−]/g, "-");
    var digits = s.replace(/[^\d+]/g, "");
    if (digits.indexOf("+886") === 0) digits = "0" + digits.slice(4);
    else if (digits.indexOf("886") === 0 && digits.length >= 11) digits = "0" + digits.slice(3);
    if (/^9\d{8}$/.test(digits)) digits = "0" + digits;
    return digits;
  }

  function isTwMobile(digits) {
    return /^09\d{8}$/.test(digits);
  }

  function maskPhone(raw) {
    var d = normalizePhone(raw);
    if (isTwMobile(d)) return d.slice(0, 4) + "-***-" + d.slice(-3);
    var compact = String(raw == null ? "" : raw).replace(/\s+/g, "");
    if (compact.length >= 7) return compact.slice(0, 4) + "-***-" + compact.slice(-3);
    return compact ? "***" : "";
  }

  function isCjkChar(ch) {
    return /[\u3400-\u9FFF]/.test(ch);
  }

  function maskName(raw) {
    var s = String(raw == null ? "" : raw).trim();
    if (!s) return "";
    var chars = Array.from(s);
    var nameChars = [];
    var cjk = 0;
    var latin = 0;
    for (var i = 0; i < chars.length; i++) {
      var ch = chars[i];
      if (isCjkChar(ch)) {
        nameChars.push(ch);
        cjk += 1;
      } else if (/[A-Za-z0-9]/.test(ch)) {
        nameChars.push(ch);
        if (/[A-Za-z]/.test(ch)) latin += 1;
      }
    }
    if (!nameChars.length) return "○";
    if (cjk >= latin && cjk > 0) {
      if (nameChars.length === 1) return "○";
      if (nameChars.length === 2) return nameChars[0] + "○";
      return nameChars[0] + "○" + nameChars[nameChars.length - 1];
    }
    return nameChars[0] + "***";
  }

  function compactRef(raw) {
    return String(raw == null ? "" : raw).trim().toUpperCase().replace(/[\s\-－—–_]/g, "");
  }

  function isInvoice(raw) {
    return /^[A-Z]{2}\d{8}$/.test(compactRef(raw));
  }

  function isOrderId(raw) {
    return /^[A-Z]{2,3}\d{9,11}$/.test(compactRef(raw));
  }

  function normalizeInvoice(raw) {
    var s = compactRef(raw);
    return isInvoice(s) ? s : "";
  }

  function normalizeOrderId(raw) {
    var s = compactRef(raw);
    return isOrderId(s) ? s : "";
  }

  function maskInvoice(raw) {
    var s = compactRef(raw);
    if (!s) return "";
    if (s.length >= 6) return s.slice(0, 2) + "****" + s.slice(-4);
    return "****";
  }

  function maskOrderId(raw) {
    var s = compactRef(raw);
    if (!s) return "";
    if (s.length >= 8) return s.slice(0, 4) + "****" + s.slice(-4);
    return "****";
  }

  function personRefs(person) {
    if (!person) return [];
    var invoiceRaw = String(person.invoice || "").trim();
    var orderRaw = String(person.orderId || "").trim();
    var invoice = normalizeInvoice(invoiceRaw) || normalizeInvoice(orderRaw);
    var orderId = normalizeOrderId(orderRaw) || normalizeOrderId(invoiceRaw);
    var refs = [];
    if (invoice) {
      refs.push({ kind: "invoice", label: "發票號碼", raw: invoice, masked: maskInvoice(invoice) });
    } else if (invoiceRaw && !normalizeOrderId(invoiceRaw)) {
      refs.push({ kind: "invoice", label: "發票號碼", raw: compactRef(invoiceRaw), masked: maskInvoice(invoiceRaw) });
    }
    if (orderId && orderId !== invoice) {
      refs.push({ kind: "order", label: "訂單編號", raw: orderId, masked: maskOrderId(orderId) });
    } else if (orderRaw && !normalizeInvoice(orderRaw) && !normalizeOrderId(orderRaw)) {
      refs.push({ kind: "order", label: "訂單編號", raw: compactRef(orderRaw), masked: maskOrderId(orderRaw) });
    }
    return refs;
  }

  function formatRefs(refs, sep) {
    return (refs || []).map(function (r) { return r.label + " " + r.masked; }).join(sep || "　");
  }

  function looksLikePhoneToken(raw) {
    var d = normalizePhone(raw);
    return isTwMobile(d) || /^0\d{8,9}$/.test(d) || /^\d{8,15}$/.test(d);
  }

  function clonePerson(person) {
    return {
      name: person.name,
      phone: person.phone,
      invoice: person.invoice || "",
      orderId: person.orderId || ""
    };
  }

  function secureRandomInt(maxExclusive) {
    if (maxExclusive <= 0) throw new Error("maxExclusive must be > 0");
    if (maxExclusive === 1) return 0;
    var maxUint = 0x100000000;
    var limit = Math.floor(maxUint / maxExclusive) * maxExclusive;
    var buf = new Uint32Array(1);
    var x;
    do {
      crypto.getRandomValues(buf);
      x = buf[0];
    } while (x >= limit);
    return x % maxExclusive;
  }

  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = secureRandomInt(i + 1);
      var tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function formatTaipei(date) {
    var d = date || new Date();
    var parts = new Intl.DateTimeFormat("zh-TW", {
      timeZone: "Asia/Taipei",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false
    }).formatToParts(d);
    var get = function (type) {
      for (var i = 0; i < parts.length; i++) if (parts[i].type === type) return parts[i].value;
      return "";
    };
    return get("year") + "/" + get("month") + "/" + get("day") + " " +
      get("hour") + ":" + get("minute") + ":" + get("second") + "（台灣時間）";
  }

  function headerKey(value) {
    return String(value || "").trim().toLowerCase().replace(/\s+/g, "");
  }

  function findColumn(headers, aliases) {
    var i, j, h, alias;
    for (i = 0; i < headers.length; i++) {
      h = headerKey(headers[i]);
      for (j = 0; j < aliases.length; j++) {
        if (h === headerKey(aliases[j])) return i;
      }
    }
    for (i = 0; i < headers.length; i++) {
      h = headerKey(headers[i]);
      if (!h) continue;
      for (j = 0; j < aliases.length; j++) {
        alias = headerKey(aliases[j]);
        if (alias.length < 2) continue;
        if (h.indexOf(alias) !== -1 || (h.length >= 2 && alias.indexOf(h) !== -1)) return i;
      }
    }
    return -1;
  }

  function looksLikeHeader(row) {
    if (!row || !row.length) return false;
    return findColumn(row, NAME_HEADERS) !== -1 ||
      findColumn(row, PHONE_HEADERS) !== -1 ||
      findColumn(row, INVOICE_HEADERS) !== -1 ||
      findColumn(row, ORDER_HEADERS) !== -1;
  }

  function cellText(row, idx) {
    if (idx < 0 || !row || row[idx] == null) return "";
    return String(row[idx]).trim();
  }

  function pickFormattedRef(row, used, kindFn) {
    for (var i = 0; i < row.length; i++) {
      if (used[i]) continue;
      if (kindFn(row[i])) return i;
    }
    return -1;
  }

  function rowsToPeople(rows) {
    if (!rows || !rows.length) return [];
    var start = 0;
    var nameIdx = 0;
    var phoneIdx = 1;
    var invoiceIdx = -1;
    var orderIdx = -1;
    if (looksLikeHeader(rows[0])) {
      var headers = rows[0];
      var ni = findColumn(headers, NAME_HEADERS);
      var pi = findColumn(headers, PHONE_HEADERS);
      nameIdx = ni === -1 ? 0 : ni;
      phoneIdx = pi === -1 ? (nameIdx === 0 ? 1 : 0) : pi;
      invoiceIdx = findColumn(headers, INVOICE_HEADERS);
      orderIdx = findColumn(headers, ORDER_HEADERS);
      start = 1;
    }
    var people = [];
    for (var r = start; r < rows.length; r++) {
      var row = rows[r] || [];
      var name = cellText(row, nameIdx);
      var phone = cellText(row, phoneIdx);
      var invoice = cellText(row, invoiceIdx);
      var orderId = cellText(row, orderIdx);
      var used = {};
      used[nameIdx] = true;
      used[phoneIdx] = true;
      if (invoiceIdx !== -1) used[invoiceIdx] = true;
      if (orderIdx !== -1) used[orderIdx] = true;
      if (!normalizeInvoice(invoice) && !isInvoice(invoice)) {
        var autoInv = pickFormattedRef(row, used, isInvoice);
        if (autoInv !== -1) {
          invoice = cellText(row, autoInv);
          used[autoInv] = true;
        }
      }
      if (!normalizeOrderId(orderId) && !isOrderId(orderId)) {
        var autoOrd = pickFormattedRef(row, used, isOrderId);
        if (autoOrd !== -1) {
          orderId = cellText(row, autoOrd);
          used[autoOrd] = true;
        }
      }
      if (!name && !phone && !invoice && !orderId) continue;
      if (!name) name = "（未填姓名）";
      people.push({
        name: name,
        phone: phone,
        invoice: normalizeInvoice(invoice) || invoice,
        orderId: normalizeOrderId(orderId) || orderId,
        sourceIndex: people.length
      });
    }
    return people;
  }

  function splitLine(line) {
    if (line.indexOf("\t") !== -1) return line.split("\t").map(function (s) { return s.trim(); });
    if (line.indexOf(",") !== -1) return line.split(",").map(function (s) { return s.trim(); });
    if (line.indexOf("，") !== -1) return line.split("，").map(function (s) { return s.trim(); });
    if (line.indexOf(";") !== -1) return line.split(";").map(function (s) { return s.trim(); });
    var tokens = line.trim().split(/[\s　]+/);
    if (tokens.length >= 3) {
      var last = tokens[tokens.length - 1];
      var mid = tokens[tokens.length - 2];
      if ((isInvoice(last) || isOrderId(last)) && looksLikePhoneToken(mid)) {
        return [tokens.slice(0, -2).join(" "), mid, last];
      }
    }
    var m = line.match(/^(.*?)[\s　]+(\+?\d[\d\-+\s]{6,})$/);
    if (m) return [m[1].trim(), m[2].trim()];
    return [line.trim()];
  }

  function parseText(text) {
    var lines = String(text || "").split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
    var rows = lines.map(splitLine);
    return rowsToPeople(rows);
  }

  function parseWorkbook(arrayBuffer) {
    if (typeof XLSX === "undefined") throw new Error("尚未載入試算表讀取元件，請改貼上文字或使用 CSV。");
    var wb = XLSX.read(arrayBuffer, { type: "array" });
    var sheet = wb.Sheets[wb.SheetNames[0]];
    var rows = XLSX.utils.sheet_to_json(sheet, { header: 1, raw: false, defval: "" });
    return rowsToPeople(rows);
  }

  function parseCsvArrayBuffer(arrayBuffer) {
    var text = new TextDecoder("utf-8").decode(arrayBuffer);
    if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
    return parseText(text);
  }

  function dedupeByPhone(people) {
    var seen = Object.create(null);
    var unique = [];
    var removed = 0;
    for (var i = 0; i < people.length; i++) {
      var key = normalizePhone(people[i].phone) || ("row-" + i + "-" + people[i].name);
      if (seen[key]) {
        removed += 1;
        continue;
      }
      seen[key] = true;
      unique.push(people[i]);
    }
    return { people: unique, removed: removed };
  }

  function sanitizePrizes(prizes) {
    var out = [];
    for (var i = 0; i < prizes.length; i++) {
      var name = String(prizes[i].name || "").trim() || ("獎項 " + (i + 1));
      var count = parseInt(prizes[i].count, 10);
      if (!isFinite(count) || count < 0) count = 0;
      if (count > 100) count = 100;
      if (count === 0) continue;
      out.push({ name: name, count: count });
    }
    return out;
  }

  function drawWinners(people, prizes) {
    var pool = shuffle(people.slice());
    var groups = [];
    var cursor = 0;
    var shortfall = 0;
    for (var i = 0; i < prizes.length; i++) {
      var prize = prizes[i];
      var winners = [];
      for (var n = 0; n < prize.count; n++) {
        if (cursor >= pool.length) {
          shortfall += prize.count - n;
          break;
        }
        winners.push({
          prizeName: prize.name,
          place: n + 1,
          name: pool[cursor].name,
          phone: pool[cursor].phone,
          invoice: pool[cursor].invoice || "",
          orderId: pool[cursor].orderId || ""
        });
        cursor += 1;
      }
      groups.push({ prizeName: prize.name, wanted: prize.count, winners: winners });
    }
    return {
      groups: groups,
      drawnCount: cursor,
      remaining: pool.length - cursor,
      shortfall: shortfall,
      poolSize: people.length
    };
  }

  function csvEscape(value) {
    var s = String(value == null ? "" : value);
    if (/[",\n\r]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  function resultsToCsv(eventName, drawnAt, groups) {
    var lines = ["活動名稱,開獎時間,獎項,名次,姓名,電話,發票號碼,訂單編號"];
    groups.forEach(function (g) {
      g.winners.forEach(function (w) {
        var invoice = normalizeInvoice(w.invoice) || (w.invoice || "");
        var orderId = normalizeOrderId(w.orderId) || (w.orderId || "");
        if (!invoice && normalizeInvoice(w.orderId)) invoice = normalizeInvoice(w.orderId);
        if (!orderId && normalizeOrderId(w.invoice)) orderId = normalizeOrderId(w.invoice);
        lines.push([eventName, drawnAt, w.prizeName, w.place, w.name, w.phone, invoice, orderId].map(csvEscape).join(","));
      });
    });
    return "\uFEFF" + lines.join("\r\n") + "\r\n";
  }

  function resultsToCopyText(eventName, drawnAt, groups) {
    var lines = [eventName, "開獎時間：" + drawnAt, ""];
    groups.forEach(function (g) {
      lines.push("【" + g.prizeName + "】共 " + g.winners.length + " 名");
      g.winners.forEach(function (w) {
        var refText = formatRefs(personRefs(w));
        lines.push(w.place + ". " + maskName(w.name) + "　" + maskPhone(w.phone) + (refText ? "　" + refText : ""));
      });
      lines.push("");
    });
    lines.push("姓名、電話、發票號碼與訂單編號皆已隱藏個資。本結果以瀏覽器加密亂數公開抽出。");
    return lines.join("\n");
  }

  function el(id) {
    return document.getElementById(id);
  }

  function mount(doc) {
    if (!doc || !el("listBody")) return;

    var state = {
      people: [],
      isSample: true,
      listExpanded: false,
      prizes: DEFAULT_PRIZES.map(function (p) { return { name: p.name, count: p.count }; }),
      result: null,
      drawing: false
    };

    function eligiblePeople() {
      if (el("excludeDuplicates").checked) return dedupeByPhone(state.people).people;
      return state.people.slice();
    }

    function setSteps(active) {
      doc.querySelectorAll(".step").forEach(function (node) {
        var n = Number(node.getAttribute("data-step"));
        node.classList.toggle("is-active", n === active);
        node.classList.toggle("is-done", n < active);
      });
    }

    function renderList() {
      var body = el("listBody");
      var table = el("listTable");
      var empty = el("listEmpty");
      var wrap = el("tableWrap");
      var toggle = el("btnToggleList");
      var shown = eligiblePeople();
      var deduped = dedupeByPhone(state.people);
      var meta = "尚未載入名單";
      if (state.people.length) {
        meta = "共 " + state.people.length + " 筆";
        if (el("excludeDuplicates").checked && deduped.removed) {
          meta += "，排除重複後 " + shown.length + " 人可抽";
        } else {
          meta += "，" + shown.length + " 人可抽";
        }
      }
      if (el("excludeDuplicates").checked && deduped.removed) {
        el("dupNote").textContent = "已排除 " + deduped.removed + " 筆重複電話。";
      } else {
        el("dupNote").textContent = deduped.removed
          ? "名單中有 " + deduped.removed + " 筆重複電話，可勾選排除。"
          : "";
      }
      el("listMeta").textContent = meta;
      el("listCount").textContent = meta;
      var badge = el("sampleBadge");
      if (badge) badge.hidden = !state.isSample;
      empty.hidden = shown.length > 0;
      toggle.hidden = shown.length === 0;
      toggle.textContent = state.listExpanded ? "收合名單" : "展開名單（已隱藏個資）";
      body.innerHTML = "";
      if (shown.length && state.listExpanded) {
        wrap.hidden = false;
        table.setAttribute("data-empty", "false");
        shown.forEach(function (person, i) {
          var tr = doc.createElement("tr");
          var sampleTag = state.isSample || String(person.name).indexOf("範例") === 0
            ? '<span class="tag">範例</span>'
            : "";
          var refText = formatRefs(personRefs(person)) || "—";
          tr.innerHTML =
            '<td class="col-idx">' + (i + 1) + "</td>" +
            "<td>" + escapeHtml(maskName(person.name)) + sampleTag + "</td>" +
            '<td class="phone">' + escapeHtml(maskPhone(person.phone)) + "</td>" +
            '<td class="ref">' + escapeHtml(refText) + "</td>";
          body.appendChild(tr);
        });
      } else {
        wrap.hidden = true;
        table.setAttribute("data-empty", "true");
      }
      updatePrizeMeta();
      if (!state.result) setSteps(state.people.length ? 2 : 1);
    }

    function escapeHtml(s) {
      return String(s)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

    function renderPrizes() {
      var box = el("prizeList");
      box.innerHTML = "";
      state.prizes.forEach(function (prize, i) {
        var row = doc.createElement("div");
        row.className = "prize-row";
        row.innerHTML =
          '<span class="idx">獎項 ' + (i + 1) + "</span>" +
          '<input type="text" data-k="name" maxlength="80" aria-label="獎項名稱">' +
          '<input type="number" data-k="count" min="1" max="100" aria-label="名額">' +
          '<button type="button" class="remove" aria-label="刪除此獎項">×</button>';
        row.querySelector('[data-k="name"]').value = prize.name;
        row.querySelector('[data-k="count"]').value = prize.count;
        row.querySelector('[data-k="name"]').addEventListener("input", function (ev) {
          state.prizes[i].name = ev.target.value;
          updatePrizeMeta();
        });
        row.querySelector('[data-k="count"]').addEventListener("input", function (ev) {
          var n = parseInt(ev.target.value, 10);
          state.prizes[i].count = isFinite(n) ? n : 0;
          updatePrizeMeta();
        });
        row.querySelector(".remove").addEventListener("click", function () {
          if (state.prizes.length === 1) return;
          state.prizes.splice(i, 1);
          renderPrizes();
        });
        box.appendChild(row);
      });
      updatePrizeMeta();
    }

    function updatePrizeMeta() {
      var prizes = sanitizePrizes(state.prizes);
      var slots = prizes.reduce(function (sum, p) { return sum + p.count; }, 0);
      var pool = eligiblePeople().length;
      el("prizeMeta").textContent = "共 " + prizes.length + " 個獎項、" + slots + " 個名額；目前可抽 " + pool + " 人";
    }

    function setPeople(people, isSample) {
      state.people = people.slice();
      state.isSample = !!isSample;
      state.listExpanded = false;
      state.result = null;
      hideResults();
      renderList();
    }

    function clearPasteSurface() {
      var input = el("pasteInput");
      if (input) input.value = "";
    }

    function ingestPastedText(text) {
      clearPasteSurface();
      var people = parseText(text);
      var status = el("pasteStatus");
      if (!people.length) {
        if (status) {
          status.hidden = false;
          status.textContent = "貼上內容裡找不到可用的姓名或電話。";
          status.style.color = "var(--danger)";
        }
        warn("貼上內容裡找不到可用的姓名或電話。");
        return;
      }
      warn("");
      if (status) {
        status.hidden = false;
        status.textContent = "已匯入 " + people.length + " 筆，原始內容已從畫面清除。";
        status.style.color = "";
      }
      var isSample = people.every(function (p) { return String(p.name).indexOf("範例") === 0; });
      setPeople(people, isSample);
    }

    function hideResults() {
      el("resultPanel").hidden = true;
      el("resultEmpty").hidden = false;
      el("resultMeta").textContent = "尚未開獎";
      el("btnRedraw").hidden = true;
    }

    function showResults(result, eventName, drawnAt) {
      state.result = { result: result, eventName: eventName, drawnAt: drawnAt };
      el("resultEmpty").hidden = true;
      el("resultPanel").hidden = false;
      el("resultEvent").textContent = eventName;
      el("resultTime").textContent = "開獎時間：" + drawnAt;
      el("resultMeta").textContent = "已抽出 " + result.drawnCount + " 名";
      el("btnRedraw").hidden = false;
      var mountEl = el("resultGroups");
      mountEl.innerHTML = "";
      result.groups.forEach(function (group, gi) {
        var block = doc.createElement("section");
        block.className = "prize-block";
        var heading = doc.createElement("h4");
        heading.innerHTML = "<span>" + escapeHtml(group.prizeName) + "</span><span>" + group.winners.length + " 名</span>";
        var ul = doc.createElement("ul");
        ul.className = "winner-list";
        group.winners.forEach(function (w, wi) {
          var li = doc.createElement("li");
          li.className = "winner";
          li.style.animationDelay = (gi * 0.12 + wi * 0.05) + "s";
          var refText = formatRefs(personRefs(w));
          li.innerHTML =
            '<span class="place">' + w.place + "</span>" +
            '<div><div class="name">' + escapeHtml(maskName(w.name)) + '</div><div class="sub">得獎者</div></div>' +
            '<div class="winner-meta"><div class="phone">' + escapeHtml(maskPhone(w.phone)) + "</div>" +
            (refText ? '<div class="ref">' + escapeHtml(refText) + "</div>" : "") + "</div>";
          ul.appendChild(li);
        });
        block.appendChild(heading);
        block.appendChild(ul);
        mountEl.appendChild(block);
      });
      setSteps(4);
      el("step4").scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function warn(msg) {
      var box = el("drawWarn");
      if (!msg) {
        box.hidden = true;
        box.textContent = "";
        return;
      }
      box.hidden = false;
      box.textContent = msg;
    }

    function loadSample() {
      clearPasteSurface();
      var status = el("pasteStatus");
      if (status) {
        status.hidden = false;
        status.textContent = "已載入範例名單 " + SAMPLE_PEOPLE.length + " 筆，畫面只顯示隱藏個資的預覽。";
        status.style.color = "";
      }
      setPeople(SAMPLE_PEOPLE.map(clonePerson), true);
    }

    el("btnLoadSample").addEventListener("click", loadSample);
    el("btnClearList").addEventListener("click", function () {
      clearPasteSurface();
      el("fileInput").value = "";
      var status = el("pasteStatus");
      if (status) {
        status.hidden = true;
        status.textContent = "";
      }
      setPeople([], false);
    });
    el("btnToggleList").addEventListener("click", function () {
      state.listExpanded = !state.listExpanded;
      renderList();
    });
    el("excludeDuplicates").addEventListener("change", function () {
      renderList();
    });

    function handlePasteEvent(ev) {
      var clip = ev.clipboardData || window.clipboardData;
      var text = clip ? clip.getData("text") || clip.getData("text/plain") : "";
      ev.preventDefault();
      ev.stopPropagation();
      ingestPastedText(text);
    }

    var pasteBox = el("pasteBox");
    if (pasteBox) {
      pasteBox.addEventListener("paste", handlePasteEvent);
      pasteBox.addEventListener("focus", function () { pasteBox.classList.add("is-focus"); });
      pasteBox.addEventListener("blur", function () { pasteBox.classList.remove("is-focus"); });
      pasteBox.addEventListener("keydown", function (ev) {
        if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "v") return;
      });
    }
    var pasteInput = el("pasteInput");
    if (pasteInput) {
      pasteInput.addEventListener("paste", handlePasteEvent);
      pasteInput.addEventListener("input", function () {
        var value = pasteInput.value;
        pasteInput.value = "";
        if (value && value.trim()) ingestPastedText(value);
      });
    }

    function ingestFile(file) {
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var people;
          var name = (file.name || "").toLowerCase();
          if (name.endsWith(".csv") && typeof XLSX === "undefined") {
            people = parseCsvArrayBuffer(reader.result);
          } else if (typeof XLSX !== "undefined") {
            people = parseWorkbook(reader.result);
          } else if (name.endsWith(".csv")) {
            people = parseCsvArrayBuffer(reader.result);
          } else {
            throw new Error("尚未載入試算表讀取元件，請改用 CSV 或貼上文字。");
          }
          if (!people.length) throw new Error("檔案裡找不到可用的名單列。");
          warn("");
          setPeople(people, false);
        } catch (err) {
          warn(err.message || "檔案讀取失敗。");
        }
      };
      reader.readAsArrayBuffer(file);
    }

    el("fileInput").addEventListener("change", function (ev) {
      ingestFile(ev.target.files && ev.target.files[0]);
    });

    var upload = doc.querySelector(".upload");
    ["dragenter", "dragover"].forEach(function (type) {
      upload.addEventListener(type, function (ev) {
        ev.preventDefault();
        upload.classList.add("is-drag");
      });
    });
    ["dragleave", "drop"].forEach(function (type) {
      upload.addEventListener(type, function (ev) {
        ev.preventDefault();
        upload.classList.remove("is-drag");
      });
    });
    upload.addEventListener("drop", function (ev) {
      var file = ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0];
      ingestFile(file);
    });

    el("btnAddPrize").addEventListener("click", function () {
      if (state.prizes.length >= 20) return;
      state.prizes.push({ name: "新獎項", count: 1 });
      renderPrizes();
    });

    function sleep(ms) {
      return new Promise(function (resolve) { setTimeout(resolve, ms); });
    }

    function fillSlot(person, multi) {
      if (multi) {
        el("slotName").textContent = multi.name;
        el("slotPhone").textContent = multi.phone || "—";
        if (el("slotRef")) el("slotRef").textContent = multi.ref || "";
        return;
      }
      el("slotName").textContent = maskName(person.name);
      el("slotPhone").textContent = maskPhone(person.phone);
      if (el("slotRef")) el("slotRef").textContent = formatRefs(personRefs(person));
    }

    function runSlot(pool, duration) {
      return new Promise(function (resolve) {
        var start = Date.now();
        var timer = setInterval(function () {
          var person = pool[secureRandomInt(pool.length)];
          fillSlot(person, null);
          if (Date.now() - start >= duration) {
            clearInterval(timer);
            resolve();
          }
        }, 70);
      });
    }

    async function animateDraw(pool, groups) {
      var overlay = el("drawOverlay");
      overlay.hidden = false;
      for (var i = 0; i < groups.length; i++) {
        var group = groups[i];
        if (!group.winners.length) continue;
        el("overlayPrize").textContent = group.prizeName;
        el("overlayTitle").textContent = group.winners.length === 1 ? "正在抽出得主" : "正在抽出 " + group.winners.length + " 名得主";
        el("overlaySub").textContent = "請稍候，加密亂數抽出中";
        await runSlot(pool, i === 0 ? 1700 : 900);
        var first = group.winners[0];
        if (group.winners.length === 1) {
          fillSlot(first, null);
        } else {
          fillSlot(null, { name: "抽出 " + group.winners.length + " 名", phone: group.prizeName, ref: "" });
        }
        el("overlaySub").textContent = "已完成「" + group.prizeName + "」";
        await sleep(700);
      }
      overlay.hidden = true;
    }

    async function startDraw() {
      if (state.drawing) return;
      warn("");
      var pool = eligiblePeople();
      var prizes = sanitizePrizes(state.prizes);
      if (!pool.length) return warn("請先匯入名單。");
      if (!prizes.length) return warn("請至少設定一個名額大於 0 的獎項。");
      var slots = prizes.reduce(function (sum, p) { return sum + p.count; }, 0);
      if (slots > pool.length) {
        var okShort = window.confirm("名額共 " + slots + " 個，但可抽人數只有 " + pool.length + " 人，將只抽出 " + pool.length + " 名。確定繼續？");
        if (!okShort) return;
      } else {
        var ok = window.confirm("即將從 " + pool.length + " 人中抽出 " + slots + " 名得獎者。開獎後可再按「重新抽獎」。確定開始？");
        if (!ok) return;
      }
      state.drawing = true;
      el("btnDraw").disabled = true;
      try {
        var result = drawWinners(pool, prizes);
        var eventName = (el("eventName").value || "盧琴樹雙11抽獎").trim();
        var drawnAt = formatTaipei(new Date());
        setSteps(3);
        await animateDraw(pool, result.groups);
        showResults(result, eventName, drawnAt);
        if (result.shortfall) warn("名單人數不足，有 " + result.shortfall + " 個名額未抽出。");
      } catch (err) {
        warn(err.message || "開獎時發生問題。");
      } finally {
        state.drawing = false;
        el("btnDraw").disabled = false;
      }
    }

    el("btnDraw").addEventListener("click", function () {
      startDraw();
    });
    el("btnRedraw").addEventListener("click", function () {
      hideResults();
      state.result = null;
      setSteps(3);
      startDraw();
    });

    el("btnExportCsv").addEventListener("click", function () {
      if (!state.result) return;
      var ok = window.confirm("下載的 CSV 含完整姓名、電話、發票號碼或訂單編號等個人資料，請妥善保管，不要公開張貼或轉寄給無關的人。確定要下載嗎？");
      if (!ok) return;
      var csv = resultsToCsv(state.result.eventName, state.result.drawnAt, state.result.result.groups);
      var blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      var a = doc.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "luchinshu-double11-winners.csv";
      a.click();
      URL.revokeObjectURL(a.href);
    });

    el("btnCopy").addEventListener("click", function () {
      if (!state.result) return;
      var text = resultsToCopyText(state.result.eventName, state.result.drawnAt, state.result.result.groups);
      function done(ok) {
        el("copyStatus").textContent = ok ? "已複製得獎名單（姓名、電話、發票號碼與訂單編號皆已隱藏個資，適合公告）。" : "複製失敗，請改用下載 CSV。";
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }).catch(function () { done(false); });
      } else {
        done(false);
      }
    });

    el("btnPrint").addEventListener("click", function () {
      window.print();
    });

    renderPrizes();
    loadSample();
  }

  return {
    SAMPLE_PEOPLE: SAMPLE_PEOPLE,
    DEFAULT_PRIZES: DEFAULT_PRIZES,
    normalizePhone: normalizePhone,
    isTwMobile: isTwMobile,
    maskPhone: maskPhone,
    maskName: maskName,
    isInvoice: isInvoice,
    isOrderId: isOrderId,
    normalizeInvoice: normalizeInvoice,
    normalizeOrderId: normalizeOrderId,
    maskInvoice: maskInvoice,
    maskOrderId: maskOrderId,
    personRefs: personRefs,
    formatRefs: formatRefs,
    secureRandomInt: secureRandomInt,
    shuffle: shuffle,
    formatTaipei: formatTaipei,
    parseText: parseText,
    rowsToPeople: rowsToPeople,
    dedupeByPhone: dedupeByPhone,
    sanitizePrizes: sanitizePrizes,
    drawWinners: drawWinners,
    resultsToCsv: resultsToCsv,
    resultsToCopyText: resultsToCopyText,
    mount: mount
  };
});
