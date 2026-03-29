const detectFraud = (newTx, allTransactions) => {
  const alerts = [];
  let isFraud = false;

  const { from, to, amount, time } = newTx;

  // RULE 1: Circular Transaction
  // Check if there's an existing path from `to` back to `from` in the graph
  const buildAdjList = () => {
    const adj = {};
    for (const tx of allTransactions) {
      // only consider transactions prior to this one, though they are appended
      if (tx === newTx) continue;
      if (!adj[tx.from]) adj[tx.from] = [];
      adj[tx.from].push(tx.to);
    }
    return adj;
  };

  const hasPath = (start, target, adj) => {
    let visited = new Set();
    let queue = [start];
    while (queue.length > 0) {
      let current = queue.shift();
      if (current === target) return true;
      if (!visited.has(current)) {
        visited.add(current);
        const neighbors = adj[current] || [];
        queue.push(...neighbors);
      }
    }
    return false;
  };

  const adjList = buildAdjList();
  if (hasPath(to, from, adjList)) {
    isFraud = true;
    alerts.push({
      type: "Circular Flow",
      message: "Circular movement detected",
      reasons: [
        `Funds returned to origin account (${from})`,
        "Loop detected across multiple nodes"
      ],
      time: time
    });
  }

  // RULE 2: Repeated Amount
  // If the same amount has been sent 2 or more times before (making this the 3rd+)
  const similarAmounts = allTransactions.filter(tx => tx.amount === amount && tx !== newTx);
  if (similarAmounts.length >= 2) {
    isFraud = true;
    alerts.push({
      type: "Repeated Amount Pattern",
      message: `Repeated transaction pattern for amount $${amount}`,
      reasons: [
        `Amount $${amount} has been transferred ${similarAmounts.length + 1} times`,
        "Suspicious frequency of identical payment values"
      ],
      time: time
    });
  }

  // RULE 3: Rapid Transfers
  // Transactions involving the SAME nodes (in any direction) within 2 seconds (2000ms)
  const rapidTxs = allTransactions.filter(tx => {
    if (tx === newTx) return false;
    const sameNodes = (tx.from === from && tx.to === to) || (tx.from === to && tx.to === from);
    if (!sameNodes) return false;
    const timeDiff = Math.abs(time - tx.time);
    return timeDiff <= 2000;
  });

  if (rapidTxs.length > 0) {
    isFraud = true;
    alerts.push({
      type: "Rapid Transfers",
      message: "Multiple rapid transactions",
      reasons: [
        `Transfers between ${from} and ${to} occurred within 2 seconds`,
        "Velocity of transactions exceeds normal threshold"
      ],
      time: time
    });
  }

  return { isFraud, alerts };
};

module.exports = { detectFraud };
