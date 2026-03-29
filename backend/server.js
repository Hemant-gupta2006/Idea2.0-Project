const express = require('express');
const cors = require('cors');
const { detectFraud } = require('./fraudEngine');

const app = express();
app.use(cors());
app.use(express.json());

let transactions = [];
let alerts = [];

const processTx = (tx) => {
  const { isFraud, alerts: newAlerts } = detectFraud(tx, transactions);
  tx.isFraud = isFraud;
  if(newAlerts && newAlerts.length > 0) {
    // Add unique IDs to alerts for frontend rendering
    const mappedAlerts = newAlerts.map(a => ({...a, id: Date.now() + Math.random().toString(36).substring(7)}));
    alerts = [...mappedAlerts, ...alerts]; // Prepend latest alerts
    // keep only latest 50 alerts
    if (alerts.length > 50) alerts.length = 50; 
  }
}

// Initial sample data per user request
const initData = [
  { from: "A", to: "B", amount: 5000, time: Date.now() - 3000 },
  { from: "B", to: "C", amount: 5000, time: Date.now() - 2000 },
  { from: "C", to: "A", amount: 5000, time: Date.now() - 1000 } // This will trigger circular transaction
];

initData.forEach(tx => {
  transactions.push(tx);
  processTx(tx);
});


app.get('/data', (req, res) => {
  const nodesMap = new Map();
  transactions.forEach(tx => {
    if (!nodesMap.has(tx.from)) nodesMap.set(tx.from, { id: tx.from });
    if (!nodesMap.has(tx.to)) nodesMap.set(tx.to, { id: tx.to });
  });

  const nodes = Array.from(nodesMap.values());
  const links = transactions.map(tx => ({
    source: tx.from,
    target: tx.to,
    amount: tx.amount,
    isFraud: tx.isFraud
  }));

  res.json({
    nodes,
    links,
    transactions: [...transactions].reverse(), // latest first
    alerts
  });
});

app.post('/transaction', (req, res) => {
  const { from, to, amount } = req.body;
  if (!from || !to || amount == null) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const tx = { from, to, amount: Number(amount), time: Date.now(), isFraud: false };
  transactions.push(tx);
  processTx(tx);

  res.status(201).json({ message: "Transaction added successfully" });
});

app.get('/kpi', (req, res) => {
  const totalTxs = transactions.length;
  const fraudTxs = transactions.filter(tx => tx.isFraud).length;
  const fraudRate = totalTxs > 0 ? ((fraudTxs / totalTxs) * 100).toFixed(1) : 0;
  
  res.json({
    totalTransactions: totalTxs,
    fraudCount: fraudTxs,
    fraudRate: `${fraudRate}%`
  });
});

app.get('/node/:id/stats', (req, res) => {
  const nodeId = req.params.id;
  let inflow = 0;
  let outflow = 0;
  let connections = new Set();
  let latestAlerts = [];

  transactions.forEach(tx => {
    if (tx.from === nodeId) {
      outflow += tx.amount;
      connections.add(tx.to);
    }
    if (tx.to === nodeId) {
      inflow += tx.amount;
      connections.add(tx.from);
    }
  });

  // Find alerts involving this node
  alerts.forEach(a => {
    if (a.reasons.some(r => r.includes(nodeId))) {
      latestAlerts.push(a);
    }
  });
  
  // Keep only the most recent 5 relevant alerts
  latestAlerts = latestAlerts.slice(0, 5);

  res.json({
    id: nodeId,
    totalInflow: inflow,
    totalOutflow: outflow,
    netPosition: inflow - outflow,
    degree: connections.size,
    connectedNodes: Array.from(connections),
    alerts: latestAlerts
  });
});


const PORT = 3001;
app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
