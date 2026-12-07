export function summarize(records, year, month) {
  const end = year * 12 + month;
  const trend = Array.from({ length: 6 }, (_, i) => ({
    date: new Date(year, month - 6 + i, 1),
    income: 0,
    expense: 0,
  }));
  let balance = 0;
  const current = [];
  for (const row of records) {
    const period = Number(row.year) * 12 + Number(row.month);
    const amount = Number(row.amount);
    if (
      !Number.isFinite(period) ||
      period > end ||
      !Number.isFinite(amount) ||
      !["income", "expense"].includes(row.type)
    )
      continue;
    balance += row.type === "income" ? amount : -amount;
    const bucket = trend[5 - (end - period)];
    if (bucket) bucket[row.type] += amount;
    if (period === end) current.push(row);
  }
  current.sort((a, b) => String(b.date).localeCompare(String(a.date)));
  return { trend, balance, current };
}
