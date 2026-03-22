import React, { useState, useRef } from "react";
import * as XLSX from "xlsx";

// Chart.js imports
import {
  Chart as ChartJS,
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from "chart.js";

import { Pie, Bar, Doughnut } from "react-chartjs-2";

ChartJS.register(
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
);

function App() {
  const [data, setData] = useState([]);
  const [chartType, setChartType] = useState("pie");
  const chartRef = useRef(null);

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.readAsArrayBuffer(file);

    reader.onload = (evt) => {
      const workbook = XLSX.read(new Uint8Array(evt.target.result), {
        type: "array",
      });

      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(sheet, { defval: "" });

      const cleanedData = jsonData
        .map((row) => {
          const keys = Object.keys(row);
          if (keys.length < 2) return null;

          return {
            category: row[keys[0]],
            value: Number(row[keys[1]]) || 0,
          };
        })
        .filter(Boolean);

      setData(cleanedData);
    };
  };

  const generateColors = (count) =>
    Array.from(
      { length: count },
      (_, i) => `hsl(${(i * 360) / count}, 70%, 55%)`
    );

  const chartData = {
    labels: data.map((d) => d.category),
    datasets: [
      {
        data: data.map((d) => d.value),
        backgroundColor: generateColors(data.length),
        borderColor: "#333",
        borderWidth: 1,
      },
    ],
  };

  const options = {
    plugins: {
      legend: {
        display: false,
      },
    },
    maintainAspectRatio: false,
  };

  return (
    <div style={styles.container}>
      
      {/* Sidebar / Top bar */}
      <div style={styles.sidebar}>
        <h2 style={{ margin: 0 }}>📊 Dashboard</h2>

        <input
          type="file"
          accept=".xlsx, .xls"
          onChange={handleFile}
          style={{ marginTop: "10px", width: "100%" }}
        />

        {data.length > 0 && (
          <select
            value={chartType}
            onChange={(e) => setChartType(e.target.value)}
            style={styles.select}
          >
            <option value="pie">Pie Chart</option>
            <option value="bar">Bar Chart</option>
            <option value="doughnut">Doughnut Chart</option>
          </select>
        )}
      </div>

      {/* Main Content */}
      <div style={styles.main}>
        {data.length > 0 ? (
          <div style={styles.card}>
            <h2>📈 Data Visualization</h2>
            <p style={{ color: "#555" }}>
              This chart represents your uploaded Excel data.
            </p>

            <div style={styles.chartBox}>
              {chartType === "pie" && (
                <Pie ref={chartRef} data={chartData} options={options} />
              )}
              {chartType === "bar" && (
                <Bar ref={chartRef} data={chartData} options={options} />
              )}
              {chartType === "doughnut" && (
                <Doughnut ref={chartRef} data={chartData} options={options} />
              )}
            </div>
          </div>
        ) : (
          <h2>Upload a file to start 📂</h2>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    flexDirection: "row",
    height: "100vh",
    fontFamily: "Arial",
  },

  sidebar: {
    width: "250px",
    background: "#1e1e2f",
    color: "#fff",
    padding: "20px",
  },

  main: {
    flex: 1,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "#f4f6f8",
    padding: "10px",
  },

  card: {
    width: "700px",
    maxWidth: "95%",
    background: "#fff",
    padding: "20px",
    borderRadius: "10px",
    boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
  },

  chartBox: {
    height: "350px",
  },

  select: {
    width: "100%",
    marginTop: "15px",
    padding: "8px",
    borderRadius: "6px",
  },
};

export default App;