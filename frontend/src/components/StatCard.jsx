function StatCard({ icon: Icon, label, value, detail }) {
  return (
    <div className="pixel-panel p-4 transition duration-200 hover:-translate-y-1 hover:shadow-pink">
      <div className="relative flex items-center justify-between gap-3">
        <p className="font-pixel text-[10px] font-bold uppercase text-slate-300">
          {label}
        </p>
        <Icon className="h-4 w-4 text-arcade-blue" aria-hidden="true" />
      </div>
      <p className="relative mt-3 font-pixel text-2xl font-black text-white">
        {value}
      </p>
      {detail ? (
        <p className="relative mt-1 text-xs text-arcade-blue">{detail}</p>
      ) : null}
    </div>
  );
}

export default StatCard;
