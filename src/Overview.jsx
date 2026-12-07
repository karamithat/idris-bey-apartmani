import { createElement } from "react";
import { summarize } from "./finance";
import {
  ArrowDownLeft,
  ArrowUpRight,
  ArrowRight,
  Wallet,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  ChartNoAxesColumn,
  ListFilter,
} from "lucide-react";

const currency = new Intl.NumberFormat("tr-TR", {
  style: "currency",
  currency: "TRY",
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
});
const money = (value) => currency.format(value);
const label = (date) =>
  date.toLocaleDateString("tr-TR", { month: "long", year: "numeric" });

export default function Overview({
  transactions,
  year,
  month,
  changePeriod,
  aidatPayments,
  duesState,
  eligibleKeys,
  duesAmount,
  financeState,
  openLedger,
  openDues,
}) {
  const { trend, balance, current } = summarize(transactions, year, month);
  const last = trend[5];
  const max = Math.max(1, ...trend.flatMap((row) => [row.income, row.expense]));
  const payments =
    aidatPayments[`${year}-${String(month).padStart(2, "0")}`] || {};
  const paid = eligibleKeys.filter((key) => payments[key]?.paid).length;
  const rate = Math.round((100 * paid) / eligibleKeys.length);
  const move = (delta) => changePeriod(new Date(year, month - 1 + delta, 1));
  const unavailable = (state) =>
    state === "error" ? "Veriler alınamadı." : "Veriler yükleniyor…";
  const financeReady = financeState === "ready";
  return (
    <div className="overview">
      <div className="period-line">
        <h2>Finansal özet</h2>
        <div className="period-switch">
          <button aria-label="Önceki ay" onClick={() => move(-1)}>
            <ChevronLeft size={17} />
          </button>
          <span>
            <CalendarDays size={15} />
            {label(last.date)}
          </span>
          <button aria-label="Sonraki ay" onClick={() => move(1)}>
            <ChevronRight size={17} />
          </button>
        </div>
      </div>
      {financeReady ? (
        <div className="metrics">
          {[
            [Wallet, "Dönem sonu kasa bakiyesi", balance, "balance"],
            [ArrowDownLeft, "Aylık gelir", last.income, "income"],
            [ArrowUpRight, "Aylık gider", last.expense, "expense"],
          ].map(([Icon, title, value, tone]) => (
            <article key={tone} className={"metric " + tone}>
              <span className="metric-label">
                {createElement(Icon, { size: 19 })}
                {title}
              </span>
              <strong>{money(value)}</strong>
            </article>
          ))}
        </div>
      ) : (
        <p role="status" className="paper">
          {unavailable(financeState)}
        </p>
      )}
      <div className="analysis-grid">
        <section className="paper">
          <div className="panel-heading">
            <h3>Gelir ve gider eğilimi</h3>
            <ChartNoAxesColumn size={20} />
          </div>
          <p className="subtle">
            {label(trend[0].date)} – {label(last.date)}
          </p>
          {financeReady ? (
            <>
              <div className="legend">
                <span>Gelir</span>
                <span>Gider</span>
              </div>
              <div className="plot">
                {trend.map((row) => (
                  <div className="bar-group" key={row.date.getTime()}>
                    <div className="bars" aria-hidden="true">
                      {["income", "expense"].map((key) => (
                        <i
                          key={key}
                          className={key}
                          style={{
                            height: Math.max(0, (100 * row[key]) / max) + "%",
                          }}
                        />
                      ))}
                    </div>
                    <small>
                      {row.date.toLocaleString("tr-TR", { month: "short" })}
                    </small>
                  </div>
                ))}
              </div>
              <details>
                <summary>Aylık tutarları göster</summary>
                <table>
                  <thead>
                    <tr>
                      <th>Dönem</th>
                      <th>Gelir</th>
                      <th>Gider</th>
                    </tr>
                  </thead>
                  <tbody>
                    {trend.map((row) => (
                      <tr key={row.date.getTime()}>
                        <td>{label(row.date)}</td>
                        <td>{money(row.income)}</td>
                        <td>{money(row.expense)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </details>
            </>
          ) : (
            <p role="status">{unavailable(financeState)}</p>
          )}
        </section>
        <section className="paper dues">
          <div className="panel-heading">
            <h3>Aidat tahsilatı</h3>
            <ListFilter size={19} />
          </div>
          <p className="subtle">{label(last.date)}</p>
          {duesState === "ready" ? (
            <>
              <div className="dues-middle">
                <div className="ring" style={{ "--portion": rate + "%" }}>
                  <strong>%{rate}</strong>
                </div>
                <div>
                  <b>
                    {paid} / {eligibleKeys.length} daire
                  </b>
                  <p className="subtle">Aidatını ödedi</p>
                </div>
              </div>
              <div className="due-line">
                <span>Bekleyen tutar</span>
                <b>{money((eligibleKeys.length - paid) * duesAmount)}</b>
              </div>
            </>
          ) : (
            <p role="status">{unavailable(duesState)}</p>
          )}
          <button className="text-link" onClick={openDues}>
            Aidat takibini aç <ArrowRight size={16} />
          </button>
        </section>
      </div>
      <section className="paper">
        <div className="panel-heading">
          <h3>Son hareketler</h3>
          <button className="text-link" onClick={openLedger}>
            Gelir ve giderler <ArrowRight size={15} />
          </button>
        </div>
        {financeReady ? (
          current.length ? (
            current.slice(0, 4).map((row) => (
              <div className="activity" key={row.id}>
                <div>
                  <b>{row.description}</b>
                  <small>{row.date?.split("-").reverse().join(".")}</small>
                </div>
                <strong className={row.type}>
                  {row.type === "income" ? "+" : "−"}
                  {money(Number(row.amount))}
                </strong>
              </div>
            ))
          ) : (
            <p className="subtle empty">
              Bu ay için gelir veya gider kaydı bulunmuyor.
            </p>
          )
        ) : (
          <p role="status">{unavailable(financeState)}</p>
        )}
      </section>
    </div>
  );
}
