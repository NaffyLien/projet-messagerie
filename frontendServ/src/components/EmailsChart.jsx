import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
  } from "recharts";
  
  function formaterDateCourte(dateStr) {
    const [, mois, jour] = dateStr.split("-");
    return `${jour}/${mois}`;
  }
  
  export default function EmailsChart({ donnees }) {
    const donneesFormatees = donnees.map((d) => ({
      date: formaterDateCourte(d.date),
      Reçus: d.recus,
      Envoyés: d.envoyes,
    }));
  
    return (
      <div className="bg-white rounded-lg shadow p-4">
        <h2 className="text-sm font-semibold text-slate-700 mb-4">E-mails (30 derniers jours)</h2>
  
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={donneesFormatees}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="date" tick={{ fontSize: 11 }} interval={4} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="Reçus" stroke="#22c55e" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="Envoyés" stroke="#a855f7" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    );
  }