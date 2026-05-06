import { DashboardWidget } from '../canvas-types';
import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Cell,
} from 'recharts';

// Custom Tooltip for Neon Aesthetic
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const mainColor = payload[0].color || '#00d2ff';
    return (
      <div 
        className="bg-black/90 border p-2 rounded shadow-2xl backdrop-blur-xl"
        style={{ borderColor: `${mainColor}80`, boxShadow: `0 0 20px ${mainColor}30` }}
      >
        <p className="text-[10px] uppercase tracking-tighter mb-1 font-bold" style={{ color: mainColor }}>{label}</p>
        {payload.map((p: any, index: number) => (
          <div key={index} className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: p.color }} />
            <span className="text-[10px] text-gray-300 font-mono">
              {p.name}: <span className="text-white">{p.value.toLocaleString()}</span>
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export const NeonLineChart = ({ data, color = "#00f3ff" }: { data: any[], color?: string }) => {
  return (
    <div className="w-full h-full min-h-[100px]">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <defs>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
          <XAxis 
            dataKey="name" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: '#666', fontSize: 8 }} 
          />
          <YAxis 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: '#666', fontSize: 8 }} 
          />
          <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#ffffff20' }} />
          <Line
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2}
            dot={{ r: 2, fill: color, strokeWidth: 0 }}
            activeDot={{ r: 4, fill: '#fff', stroke: color, strokeWidth: 2 }}
            filter="url(#glow)"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export const NeonAreaChart = ({ data, color = "#ff00ff" }: { data: any[], color?: string }) => {
  return (
    <div className="w-full h-full min-h-[100px]">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.4} />
              <stop offset="95%" stopColor={color} stopOpacity={0} />
            </linearGradient>
            <filter id="areaGlow">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
          <XAxis dataKey="name" hide />
          <YAxis hide />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="stepAfter"
            dataKey="value"
            stroke={color}
            fillOpacity={1}
            fill="url(#colorArea)"
            strokeWidth={1}
            animationDuration={2000}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export const NeonRadarChart = ({ data, color = "#00ff9d" }: { data: any[], color?: string }) => {
  return (
    <div className="w-full h-full min-h-[120px]">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
          <PolarGrid stroke="#ffffff15" />
          <PolarAngleAxis dataKey="subject" tick={{ fill: '#888', fontSize: 7 }} />
          <PolarRadiusAxis angle={30} domain={[0, 100]} hide />
          <Radar
            name="Data"
            dataKey="A"
            stroke={color}
            fill={color}
            fillOpacity={0.3}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
};

export const NeonBarChart = ({ data, color = "#ffea00" }: { data: any[], color?: string }) => {
  return (
    <div className="w-full h-full min-h-[100px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="2 2" stroke="#ffffff10" horizontal={false} />
          <XAxis dataKey="name" hide />
          <YAxis hide />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
          <Bar dataKey="value" fill={color} radius={[2, 2, 0, 0]}>
            {data.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={color} 
                fillOpacity={0.6 + (index / data.length) * 0.4} 
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

// Wrapper components to match NodeElement convention
const mockData = [
  { name: 'Jan', value: 400, A: 80 },
  { name: 'Feb', value: 300, A: 60 },
  { name: 'Mar', value: 600, A: 90 },
  { name: 'Apr', value: 800, A: 70 },
  { name: 'May', value: 500, A: 85 },
  { name: 'Jun', value: 900, A: 95 },
];

const mockRadarData = [
  { subject: 'Speed', A: 120, fullMark: 150 },
  { subject: 'Power', A: 98, fullMark: 150 },
  { subject: 'Reliability', A: 86, fullMark: 150 },
  { subject: 'Efficiency', A: 99, fullMark: 150 },
  { subject: 'Scalability', A: 85, fullMark: 150 },
  { subject: 'Latency', A: 65, fullMark: 150 },
];

export const DataVizLineWidget = ({ widget }: { widget: DashboardWidget }) => <NeonLineChart data={mockData} />;
export const DataVizAreaWidget = ({ widget }: { widget: DashboardWidget }) => <NeonAreaChart data={mockData} />;
export const DataVizBarWidget = ({ widget }: { widget: DashboardWidget }) => <NeonBarChart data={mockData} />;
export const DataVizRadarWidget = ({ widget }: { widget: DashboardWidget }) => <NeonRadarChart data={mockRadarData} />;
