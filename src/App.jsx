import { useEffect, useState, useRef } from "react";
import ForceGraph2D from "react-force-graph-2d";

export default function App() {
  const [graph, setGraph] = useState(null);
  const fgRef = useRef();

  useEffect(() => {
    fetch("http://localhost:3001/api/graph")
      .then((r) => r.json())
      .then((data) => {
        const nodeMap = new Map();
        const links = [];

        if (Array.isArray(data.nodes)) {
          data.nodes.forEach((n, i) => {
            const id = n.id || `node-${i}`;
            if (!nodeMap.has(id)) nodeMap.set(id, { id, ...n });
          });
        }

        if (Array.isArray(data.edges)) {
          data.edges.forEach((e) => {
            const source = e.source || e.from;
            const target = e.target || e.to;

            if (source && !nodeMap.has(source)) nodeMap.set(source, { id: source });
            if (target && !nodeMap.has(target)) nodeMap.set(target, { id: target });

            if (source && target) links.push({ source, target, ...e });
          });
        }

        const graphData = { nodes: Array.from(nodeMap.values()), links };
        setGraph(graphData);

        setTimeout(() => {
          if (fgRef.current) fgRef.current.zoomToFit(400);
        }, 500);
      })
      .catch((err) => console.error("Помилка завантаження графа:", err));
  }, []);

  if (!graph) return <div>Завантаження графа...</div>;

  return (
    <div style={{ width: "100vw", height: "100vh", background: "#f9fafb" }}>
      <ForceGraph2D
        ref={fgRef}
        graphData={graph}
        nodeLabel={(n) => n.name || n.label || `ID: ${n.id}`}
        nodeAutoColorBy="label"
        linkDirectionalArrowLength={5}
        linkDirectionalArrowRelPos={1}
        linkWidth={1.5}
        linkColor={() => "rgba(50,50,50,0.4)"}
        nodeRelSize={8}
        nodeCanvasObject={(node, ctx, globalScale) => {
          const label = node.name || node.label || node.id;
          const fontSize = 12 / globalScale;
          ctx.font = `${fontSize}px Sans-Serif`;
          ctx.fillStyle = node.color || "black";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(label, node.x, node.y);
        }}
        onEngineStop={() => {
          if (fgRef.current) fgRef.current.zoomToFit(400);
        }}
      />
    </div>
  );
}
