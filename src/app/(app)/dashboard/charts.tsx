"use client";

import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid,
  BarChart, Bar, PieChart, Pie, Cell, Legend,
} from "recharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

const COLORS = ["#23a26d", "#d9a441", "#2e4742", "#5b8def", "#c0564f", "#8b6fc0", "#46bd88"];
const tt = { contentStyle: { fontSize: 12, borderRadius: 8, border: "1px solid #e3eae8" } };
const short = (v: number) => (v >= 1_000_000 ? `${(v / 1_000_000).toFixed(1)}М` : v >= 1000 ? `${Math.round(v / 1000)}К` : String(v));

export function DashboardCharts({
  trend, topAgents, byCompany, byCategory, byBranch, byStatus,
}: {
  trend: { date: string; amount: number }[];
  topAgents: { name: string; amount: number }[];
  byCompany: { name: string; amount: number }[];
  byCategory: { name: string; amount: number }[];
  byBranch: { name: string; amount: number; target: number }[];
  byStatus: { name: string; count: number }[];
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card className="lg:col-span-2">
        <CardHeader><CardTitle>Борлуулалтын хандлага</CardTitle></CardHeader>
        <CardContent className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trend} margin={{ left: 8, right: 8, top: 5 }}>
              <defs>
                <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#23a26d" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="#23a26d" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e3eae8" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tickFormatter={short} tick={{ fontSize: 11 }} width={42} />
              <Tooltip {...tt} formatter={(v) => [`${Number(v).toLocaleString()} ₮`, "Борлуулалт"]} />
              <Area type="monotone" dataKey="amount" stroke="#168257" strokeWidth={2} fill="url(#g1)" />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Шилдэг агентууд</CardTitle></CardHeader>
        <CardContent className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={topAgents} layout="vertical" margin={{ left: 16 }}>
              <XAxis type="number" tickFormatter={short} tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 11 }} />
              <Tooltip {...tt} formatter={(v) => [`${Number(v).toLocaleString()} ₮`, "Борлуулалт"]} />
              <Bar dataKey="amount" fill="#23a26d" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Даатгалын компаниар</CardTitle></CardHeader>
        <CardContent className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={byCompany} dataKey="amount" nameKey="name" innerRadius={48} outerRadius={80} paddingAngle={2}>
                {byCompany.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip {...tt} formatter={(v) => [`${Number(v).toLocaleString()} ₮`, "Борлуулалт"]} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Бүтээгдэхүүний ангиллаар</CardTitle></CardHeader>
        <CardContent className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={byCategory}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e3eae8" />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} />
              <YAxis tickFormatter={short} tick={{ fontSize: 11 }} width={42} />
              <Tooltip {...tt} formatter={(v) => [`${Number(v).toLocaleString()} ₮`, "Борлуулалт"]} />
              <Bar dataKey="amount" fill="#d9a441" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Салбарын гүйцэтгэл</CardTitle></CardHeader>
        <CardContent className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={byBranch}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e3eae8" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tickFormatter={short} tick={{ fontSize: 11 }} width={42} />
              <Tooltip {...tt} formatter={(v) => `${Number(v).toLocaleString()} ₮`} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="amount" name="Борлуулалт" fill="#23a26d" radius={[4, 4, 0, 0]} />
              <Bar dataKey="target" name="Төлөвлөгөө" fill="#c5d4d0" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Гэрээний төлөв</CardTitle></CardHeader>
        <CardContent className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={byStatus} dataKey="count" nameKey="name" outerRadius={80}>
                {byStatus.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip {...tt} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
