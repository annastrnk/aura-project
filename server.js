import express from 'express';
import neo4j from 'neo4j-driver';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();
const app = express();
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

const uri = process.env.NEO4J_URI;
const user = process.env.NEO4J_USERNAME;
const password = process.env.NEO4J_PASSWORD;

const driver = neo4j.driver(uri, neo4j.auth.basic(user, password));

app.get('/api/graph', async (req, res) => {
  const session = driver.session();
  try {
    const result = await session.run(`
      MATCH (n)-[r]->(m)
      RETURN n, r, m
      LIMIT 25
    `);

    const nodesMap = new Map();
    const edges = [];

    result.records.forEach(record => {
      const n = record.get('n');
      const m = record.get('m');
      const r = record.get('r');

      nodesMap.set(n.identity.toString(), { id: n.identity.toString(), ...n.properties });
      nodesMap.set(m.identity.toString(), { id: m.identity.toString(), ...m.properties });

      edges.push({
        source: n.identity.toString(),
        target: m.identity.toString(),
        type: r.type,
        ...r.properties
      });
    });

    res.json({
      nodes: Array.from(nodesMap.values()),
      edges
    });
  } catch (e) {
    console.error("Neo4j query error:", e);
    res.status(500).json({ error: e.message });
  } finally {
    await session.close();
  }
});

app.listen(3001, () => {
  console.log('Neo4j API Proxy listening on http://localhost:3001');
});
