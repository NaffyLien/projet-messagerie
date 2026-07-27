export default function StatCard({ icone: Icone, label, valeur, couleur, couleurTexte }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-3">
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${couleur}`}>
          <Icone size={20} className="text-white" />
        </div>
      </div>
      <p className={`text-3xl font-bold ${couleurTexte || "text-slate-800"} mb-1`}>
        {valeur.toLocaleString("fr-FR")}
      </p>
      <p className="text-sm text-slate-500">{label}</p>
    </div>
  );
}