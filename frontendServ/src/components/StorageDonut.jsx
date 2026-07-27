import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";

function formaterGo(octets) {
  return (octets / 1_000_000_000).toFixed(1);
}

export default function StorageDonut({ utilise, quotaTotal }) {
  const libre = quotaTotal - utilise;
  const donnees = [
    { name: "Utilisé", value: utilise },
    { name: "Libre", value: libre },
  ];
  const couleurs = ["#3b82f6", "#e2e8f0"];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5">
      <h2 className="text-sm font-semibold text-slate-700 mb-4">Utilisation du stockage</h2>

      <div className="flex items-center gap-6">
        <div className="w-32 h-32">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={donnees}
                dataKey="value"
                innerRadius={35}
                outerRadius={55}
                paddingAngle={2}
              >
                {donnees.map((entree, index) => (
                  <Cell key={entree.name} fill={couleurs[index]} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-blue-500 inline-block"></span>
            <span className="text-slate-600">Utilisé : {formaterGo(utilise)} GB</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-slate-200 inline-block"></span>
            <span className="text-slate-600">Libre : {formaterGo(libre)} GB</span>
          </div>
        </div>
      </div>
    </div>
  );
}