'use client';

export default function StatCard({ title, value, sub }: { title: string; value: React.ReactNode; sub?: string }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-6 hover:shadow-md transition-shadow">
      <p className="text-xs font-medium text-gray-500 sm:text-sm">{title}</p>
      <div className="mt-2 flex min-h-[1lh] items-center text-4xl font-bold text-gray-900">{value}</div>
      {sub && <p className="mt-1 text-sm text-gray-500">{sub}</p>}
    </div>
  );
}
