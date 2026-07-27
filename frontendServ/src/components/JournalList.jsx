function formaterDateHeure(dateStr) {
    const date = new Date(dateStr);
    const jour = String(date.getDate()).padStart(2, "0");
    const mois = String(date.getMonth() + 1).padStart(2, "0");
    const annee = date.getFullYear();
    const heures = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    return `${annee}-${mois}-${jour} ${heures}:${minutes}`;
  }
  
  export default function JournalList({ journaux }) {
    return (
      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-slate-700">Derniers journaux</h2>
          <a href="/journaux" className="text-sm text-blue-600 hover:underline">
            Voir tout →
          </a>
        </div>
  
        <div className="space-y-1">
          {journaux.map((item, index) => (
            <div
              key={index}
              className="flex gap-4 text-sm py-2 border-b border-slate-100 last:border-0"
            >
              <span className="text-slate-400 whitespace-nowrap">
                {formaterDateHeure(item.date)}
              </span>
              <span className="text-slate-700">{item.action}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }