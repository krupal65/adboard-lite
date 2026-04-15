import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import type { Metric } from '../types';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

export function MetricsChart({ data }: { data: Metric[] }) {
  const labels = data.map((d) => new Date(d.captured_at).toLocaleTimeString());
  return (
    <Line
      data={{
        labels,
        datasets: [
          {
            label: 'Spend (USD)',
            data: data.map((d) => d.spend_micros / 1_000_000),
            borderColor: '#2563eb',
            backgroundColor: 'rgba(37, 99, 235, 0.15)',
            fill: true,
            tension: 0.3,
            yAxisID: 'y',
          },
          {
            label: 'Clicks',
            data: data.map((d) => d.clicks),
            borderColor: '#10b981',
            backgroundColor: 'rgba(16, 185, 129, 0.1)',
            tension: 0.3,
            yAxisID: 'y1',
          },
        ],
      }}
      options={{
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        scales: {
          y: { position: 'left', title: { display: true, text: 'USD' } },
          y1: { position: 'right', grid: { drawOnChartArea: false }, title: { display: true, text: 'Clicks' } },
        },
      }}
    />
  );
}
