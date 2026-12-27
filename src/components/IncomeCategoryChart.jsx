import { Bar } from 'react-chartjs-2';
import '../utils/chartSetup';
import { getCategoryMeta } from '../constants/categories';
import { formatCompactCurrency, formatCurrency } from '../utils/format';

export function IncomeCategoryChart({ items, height = 260 }) {
  const data = {
    labels: items.map((item) => item.category),
    datasets: [
      {
        label: 'Income',
        data: items.map((item) => item.total),
        backgroundColor: items.map((item) => getCategoryMeta(item.category).color),
        borderRadius: 6,
        maxBarThickness: 30,
      },
    ],
  };

  const options = {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx) => {
            const item = items[ctx.dataIndex];
            return ` ${formatCurrency(item.total)} (${item.percentage}%)`;
          },
        },
      },
    },
    scales: {
      x: {
        beginAtZero: true,
        border: { display: false },
        grid: { color: '#f1f5f9' },
        ticks: {
          color: '#64748b',
          font: { size: 12 },
          callback: (val) => formatCompactCurrency(val),
          maxTicksLimit: 5,
        },
      },
      y: {
        border: { display: false },
        grid: { display: false },
        ticks: { color: '#0f172a', font: { size: 12, weight: 600 } },
      },
    },
  };

  return (
    <div className="chart-box" style={{ height }}>
      <Bar data={data} options={options} />
    </div>
  );
}
