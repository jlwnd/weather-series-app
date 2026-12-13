import { useQuery } from "@tanstack/react-query";
import type { Sensor, Series } from "../../types";
import { useAuth } from "../../auth/context";
import { getRejections } from "../../queries/rejections";
import { fmtTime } from "../../lib/rows";

function errMsg(e: unknown) {
  return e instanceof Error ? e.message : "Nieznany błąd";
}

export function RejectionLog({
  series,
  sensors,
}: {
  series: Series[];
  sensors: Sensor[];
}) {
  const { token } = useAuth();
  const log = useQuery({
    queryKey: ["rejections"],
    queryFn: () => getRejections(token!),
    refetchInterval: 10_000,
  });

  const seriesName = (id: number) =>
    series.find((s) => s.id === id)?.name ?? `#${id}`;
  const sensorName = (id: number | null) =>
    id === null
      ? "wyrejestrowany"
      : (sensors.find((s) => s.id === id)?.name ?? `#${id}`);

  return (
    <section className="panel log" aria-labelledby="log-title">
      <h2 id="log-title">Log odrzuconych wyników</h2>

      {log.isPending && <p className="hint">Ładowanie logu…</p>}
      {log.isError && (
        <p className="hint hint-error" role="alert">
          Nie udało się pobrać logu: {errMsg(log.error)}
        </p>
      )}
      {log.isSuccess && log.data.length === 0 && (
        <p className="hint">Brak odrzuconych wyników.</p>
      )}

      {log.isSuccess && log.data.length > 0 && (
        <div className="table-wrap">
          <table className="data-table log-table">
            <thead>
              <tr>
                <th scope="col">Czas</th>
                <th scope="col">Seria</th>
                <th scope="col">Czujnik</th>
                <th scope="col">Wartość</th>
                <th scope="col">Powód</th>
              </tr>
            </thead>
            <tbody>
              {log.data.map((r) => (
                <tr key={r.id}>
                  <td>{fmtTime(r.createdAt)}</td>
                  <td>{seriesName(r.seriesId)}</td>
                  <td>{sensorName(r.sensorId)}</td>
                  <td className="num">{r.value.toLocaleString("pl-PL")}°</td>
                  <td>{r.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
