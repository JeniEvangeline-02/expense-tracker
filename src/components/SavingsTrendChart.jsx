import { Line } from 'react-chartjs-2';
import '../utils/chartSetup';
import { formatCompactCurrency, formatCurrency } from '../utils/format';

export function SavingsTrendChart({ series, height = 300 }) {
  const data = {
    labels: series.map((item) => item.label),
    datasets: [
      {
        label: 'Net Savings',
        data: series.map((item) => item.savings),
        borderColor: '#0284c7',
        backgroundColor: 'rgba(2, 132, 199, 0.12)',
        fill: true,
        tension: 0.35,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointBackgroundColor: '#ffffff',
        pointBorderColor: '#0284c7',
        pointBorderWidth: 2.5,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx) => {
            const val = ctx.parsed.y;
            return ` Net Savings: ${val < 0 ? '-' : ''}${formatCurrency(Math.abs(val))}`;
          },
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: { color: '#64748b', font: { size: 12, weight: 500 } },
      },
      y: {
        border: { display: false },
        grid: { color: '#f1f5f9' },
        ticks: {
          color: '#64748b',
          font: { size: 12 },
          callback: (val) => formatCompactCurrency(val),
          maxTicksLimit: 6,
        },
      },
    },
  };

  return (
    <div className="chart-box" style={{ height }}>
      <Line data={data} options={options} />
    </div>
  );
}
