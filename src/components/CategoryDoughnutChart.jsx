import { Doughnut } from 'react-chartjs-2';
import '../utils/chartSetup';
import { getCategoryMeta } from '../constants/categories';
import { formatCompactCurrency, formatCurrency } from '../utils/format';

export function CategoryDoughnutChart({ items, total, centerLabel = 'Total Spent' }) {
  const data = {
    labels: items.map((item) => item.category),
    datasets: [
      {
        data: items.map((item) => item.total),
        backgroundColor: items.map((item) => getCategoryMeta(item.category).color),
        hoverOffset: 6,
        borderWidth: 2,
        borderColor: '#ffffff',
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '68%',
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: (ctx) => {
            const item = items[ctx.dataIndex];
            return ` ${item.category}: ${formatCurrency(item.total)} (${item.percentage}%)`;
          },
        },
      },
    },
  };

  return (
    <div className="chart-box doughnut">
      <Doughnut data={data} options={options} />
      <div className="doughnut-center">
        <span className="doughnut-center-label">{centerLabel}</span>
        <span className="doughnut-center-value tabular-nums">
          {formatCompactCurrency(total)}
        </span>
      </div>
    </div>
  );
}
