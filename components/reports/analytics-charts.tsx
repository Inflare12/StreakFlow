"use client";

import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type AnalyticsChartsProps = {
  daily: { day: string; minutes: number }[];
  categories: { name: string; value: number }[];
};

const colors = ["#58CC02", "#1CB0F6", "#FFD43B", "#FF6B6B", "#CE82FF"];

export function AnalyticsCharts({ daily, categories }: AnalyticsChartsProps) {
  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <section className="rounded-3xl border-4 border-ink bg-white p-5 shadow-hard">
        <h2 className="mb-4 text-2xl font-black text-ink">Daily focus</h2>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={daily}>
              <CartesianGrid strokeDasharray="4 4" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="minutes" fill="#58CC02" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
      <section className="rounded-3xl border-4 border-ink bg-white p-5 shadow-hard">
        <h2 className="mb-4 text-2xl font-black text-ink">Task mix</h2>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={categories} dataKey="value" nameKey="name" outerRadius={102} stroke="#132033" strokeWidth={3}>
                {categories.map((entry, index) => (
                  <Cell key={entry.name} fill={colors[index % colors.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
