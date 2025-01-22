import React, { useContext, useEffect, useState } from "react";
import axios from "axios";
import { AuthContext } from "../../../context/AuthContext";
import { motion } from "framer-motion";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

const getColor = (index) => {
  const colors = [
    "#3498db", "#2ecc71", "#e67e22", "#e74c3c", "#f39c12", "#9b59b6", "#1abc9c", 
    "#e84393", "#ff9f43", "#f1c40f", "#2980b9", "#8e44ad", "#34495e", "#d35400", 
    "#f5b041", "#c0392b", "#2c3e50", "#27ae60", "#e67e22", "#ecf0f1", "#95a5a6", 
    "#f39c12", "#3498db", "#1abc9c", "#9b59b6", "#16a085", "#f1c40f", "#e74c3c", 
    "#2ecc71", "#34495e", "#e84393", "#ff6347", "#4682b4", "#6a5acd", "#ff4500", 
    "#40e0d0", "#ff1493", "#8a2be2", "#dc143c", "#ff69b4", "#3cb371", "#20b2aa"
  ];
  return colors[index % colors.length];
};

const CustomLegend = ({ payload }) => (
  <motion.div 
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    transition={{ duration: 0.5 }}
    className="flex flex-wrap justify-center gap-2 max-h-16 overflow-y-auto text-xs"
  >
    {payload.map((entry, index) => (
      <motion.div 
        key={`item-${index}`}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: index * 0.05 }}
        className="flex items-center bg-gray-100 rounded-full px-2 py-1"
      >
        <div
          className="w-2 h-2 mr-1 rounded-full"
          style={{ backgroundColor: entry.color }}
        />
        <span className="text-gray-700 truncate">
          {`${entry.value.length > 10 ? entry.value.substring(0, 10) + '...' : entry.value} (${entry.payload.value})`}
        </span>
      </motion.div>
    ))}
  </motion.div>
);

const CombinedCharts = () => {
  const { authState } = useContext(AuthContext);
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get(
          `${process.env.REACT_APP_BACKEND_URL}/api/bulk/contracts`,
          {
            headers: {
              "x-auth-token": authState.token,
            },
          }
        );
        const contracts = response.data;

        const aggregatedData = contracts.reduce((acc, contract) => {
          const { category } = contract;
          acc[category] = (acc[category] || 0) + 1;
          return acc;
        }, {});

        const chartData = Object.entries(aggregatedData).map(
          ([category, count], index) => ({
            name: category,
            value: count,
            color: getColor(index),
          })
        );

        setChartData(chartData);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    if (authState && authState.token) {
      fetchData();
    }
  }, [authState]);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="p-4 bg-white rounded-lg shadow-md max-w-4xl mx-auto"
    >
      <motion.h2 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="text-xl font-semibold text-gray-700 text-center mb-6"
      >
        Contract Category Distribution
      </motion.h2>
      <div className="flex flex-col md:flex-row gap-6">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="w-full md:w-1/2"
        >
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Tooltip
                contentStyle={{ backgroundColor: "rgba(0,0,0,0.8)", borderRadius: "8px", padding: "8px" }}
                itemStyle={{ color: "#fff" }}
              />
              <Legend content={<CustomLegend />} />
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                innerRadius={40}
                outerRadius={60}
                paddingAngle={2}
                label={false}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </motion.div>
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
          className="w-full md:w-1/2"
        >
          <ResponsiveContainer width="100%" height={200}>
            <BarChart
              data={chartData}
              margin={{
                top: 10,
                right: 10,
                left: 0,
                bottom: 10,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" fontSize={8} angle={-45} textAnchor="end" height={50} />
              <YAxis fontSize={8} />
              <Tooltip
                contentStyle={{ backgroundColor: "rgba(0,0,0,0.8)", borderRadius: "8px", padding: "8px" }}
                itemStyle={{ color: "#fff" }}
              />
              <Bar dataKey="value">
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default CombinedCharts;
