export default function BarreProgression({ utilise, total }) {
    const pourcentage = Math.min(100, Math.round((utilise / total) * 100));
  
    let couleur = "bg-green-500";
    if (pourcentage >= 90) couleur = "bg-red-500";
    else if (pourcentage >= 70) couleur = "bg-orange-500";
  
    return (
      <div className="w-full">
        <div className="w-full bg-slate-100 rounded-full h-2">
          <div
            className={`h-2 rounded-full ${couleur}`}
            style={{ width: `${pourcentage}%` }}
          ></div>
        </div>
        <p className="text-xs text-slate-500 mt-1">{pourcentage}%</p>
      </div>
    );
  }