const monthSelect = document.querySelector("#calendarMonth");
const monthGrid = document.querySelector("#monthGrid");
const campusEnglish = document.documentElement.lang.toLowerCase().startsWith("en");
const campusDateFormat = new Intl.DateTimeFormat(campusEnglish ? "en-US" : "zh-CN", { year: "numeric", month: "long", day: "numeric" });
const campusMonthFormat = new Intl.DateTimeFormat(campusEnglish ? "en-US" : "zh-CN", { year: "numeric", month: "long" });
const today = new Date();
today.setHours(0, 0, 0, 0);
const semesterStart = new Date(2026, 7, 31);
const dayNumber = (date) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
const weekNumber = (date) => Math.floor((dayNumber(date) - dayNumber(semesterStart)) / 7) + 1;
const phase = (date) => {
  const value = dayNumber(date);
  if (value >= dayNumber(semesterStart) && value <= dayNumber(new Date(2027, 0, 1))) return "teaching";
  if (value >= dayNumber(new Date(2027, 0, 4)) && value <= dayNumber(new Date(2027, 0, 15))) return "exam";
  if (value >= dayNumber(new Date(2027, 0, 18)) && value <= dayNumber(new Date(2027, 1, 26))) return "break";
  return "";
};

function renderMonth() {
  const [year, month] = monthSelect.value.split("-").map(Number);
  const first = new Date(year, month - 1, 1);
  const start = new Date(year, month - 1, 1 - (first.getDay() + 6) % 7);
  const rowCount = Math.ceil(((first.getDay() + 6) % 7 + new Date(year, month, 0).getDate()) / 7);
  const header = document.createElement("div");
  header.className = "month-row month-weekdays";
  header.setAttribute("role", "row");
  const weekdays = campusEnglish ? ["Wk", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] : ["周", "一", "二", "三", "四", "五", "六", "日"];
  for (const name of weekdays) {
    const cell = document.createElement("span");
    cell.textContent = name;
    cell.setAttribute("role", "columnheader");
    header.append(cell);
  }
  monthGrid.replaceChildren(header);
  monthGrid.setAttribute("aria-label", campusEnglish ? `${campusMonthFormat.format(first)} academic calendar` : `${year}年${month}月校历`);
  for (let row = 0; row < rowCount; row++) {
    const line = document.createElement("div");
    line.className = "month-row";
    line.setAttribute("role", "row");
    const monday = new Date(start.getFullYear(), start.getMonth(), start.getDate() + row * 7);
    const week = weekNumber(monday);
    const weekCell = document.createElement("span");
    weekCell.className = "month-week-number";
    weekCell.textContent = week >= 1 && week <= 26 ? String(week) : "";
    weekCell.setAttribute("role", "rowheader");
    weekCell.setAttribute("aria-label", week >= 1 && week <= 26 ? (campusEnglish ? `Week ${week}` : `第${week}周`) : (campusEnglish ? "Outside this semester" : "非本学期"));
    line.append(weekCell);
    for (let day = 0; day < 7; day++) {
      const date = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + day);
      const cell = document.createElement("span");
      cell.className = "month-day";
      cell.setAttribute("role", "cell");
      cell.textContent = String(date.getDate());
      const kind = phase(date);
      if (kind) cell.classList.add(`day-${kind}`);
      if (date.getMonth() !== month - 1) cell.classList.add("day-outside");
      if (dayNumber(date) === dayNumber(today)) {
        cell.classList.add("day-today");
        cell.setAttribute("aria-current", "date");
      }
      cell.dataset.date = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
      cell.setAttribute("aria-label", campusDateFormat.format(date));
      line.append(cell);
    }
    monthGrid.append(line);
  }
}

const currentMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;
if (Array.from(monthSelect.options).some((option) => option.value === currentMonth)) monthSelect.value = currentMonth;
else monthSelect.value = "2026-09";
const status = document.querySelector("#termStatus");
const currentWeek = weekNumber(today);
status.textContent = currentWeek >= 1 && currentWeek <= 26 ? (campusEnglish ? `Week ${currentWeek}` : `第 ${currentWeek} 周`) : "2026-2027";
monthSelect.addEventListener("change", renderMonth);
renderMonth();

const search = document.querySelector("#contactSearch");
const contacts = Array.from(document.querySelectorAll("#contactRows tr"));
const searchable = contacts.map((row) => row.textContent.toLowerCase().replace(/[\s-]/g, ""));
search.addEventListener("input", () => {
  const query = search.value.toLowerCase().replace(/[\s-]/g, "");
  let count = 0;
  contacts.forEach((row, index) => {
    row.hidden = !searchable[index].includes(query);
    if (!row.hidden) count++;
  });
  document.querySelector("#contactCount").textContent = campusEnglish ? `${count} ${count === 1 ? "contact" : "contacts"}` : `${count} 条`;
  document.querySelector("#contactEmpty").hidden = count !== 0;
});
