import { Bar } from 'react-chartjs-2';
import '../utils/chartSetup';
import { formatCompactCurrency, formatCurrency } from '../utils/format';

export function MonthlyBarChart({ series, height = 300 }) {
  const data = {
    labels: series.map((item) => item.label),
    datasets: [
      {
        label: 'Income',
        data: series.map((item) => item.income),
        backgroundColor: '#10b981',
        hoverBackgroundColor: '#059669',
        borderRadius: 6,
        borderSkipped: false,
        maxBarThickness: 28,
      },
      {
        label: 'Expenses',
        data: series.map((item) => item.expense),
        backgroundColor: '#f43f5e',
        hoverBackgroundColor: '#dc2626',
        borderRadius: 6,
        borderSkipped: false,
        maxBarThickness: 28,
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
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: (ctx) => ` ${ctx.dataset.label}: ${formatCurrency(ctx.parsed.y)}`,
          footer: (items) => {
            if (items.length < 2) return '';
            const income = items[0]?.parsed?.y || 0;
            const expense = items[1]?.parsed?.y || 0;
            const net = income - expense;
            return `Net: ${net >= 0 ? '+' : '-'}${formatCurrency(Math.abs(net))}`;
          },
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: {
          font: { size: 12, weight: 500 },
          color: '#64748b',
        },
      },
      y: {
        beginAtZero: true,
        border: { display: false },
        grid: {
          color: '#f1f5f9',
        },
        ticks: {
          font: { size: 12 },
          color: '#64748b',
          callback: (val) => formatCompactCurrency(val),
          maxTicksLimit: 6,
        },
      },
    },
  };

  return (
    <div className="chart-box" style={{ height }}>
      <Bar data={data} options={options} />
    </div>
  );
}
