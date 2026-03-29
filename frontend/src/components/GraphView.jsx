import { useRef, useEffect, useState, useMemo } from 'react';
import ForceGraph2D from 'react-force-graph-2d';

export default function GraphView({ data, onNodeClick }) {
  const containerRef = useRef();
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const handleResize = () => {
      if(containerRef.current) {
        setDimensions({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight
        });
      }
    };
    handleResize();
    const ro = new ResizeObserver(handleResize);
    if(containerRef.current) ro.observe(containerRef.current);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      ro.disconnect();
    };
  }, []);

  const graphData = useMemo(() => ({
    // Ensure nodes and links are deeply copied to prevent react-force-graph from mutating the React state
    nodes: data.nodes.map(n => ({...n, val: 5})),
    links: data.links.map(l => ({...l}))
  }), [data]);

  return (
    <div ref={containerRef} className="w-full h-full overflow-hidden flex items-center justify-center bg-transparent relative">
      {dimensions.width > 0 && (
        <ForceGraph2D
          width={dimensions.width}
          height={dimensions.height}
          graphData={graphData}
          nodeLabel="id"
          onNodeClick={(node) => onNodeClick && onNodeClick(node.id)}
          nodeColor={() => "#00fbfb"}
          nodeCanvasObject={(node, ctx, globalScale) => {
            const label = String(node.id);
            const fontSize = Math.max(12 / globalScale, 2);
            ctx.font = `600 ${fontSize}px 'Inter', sans-serif`;
            const textWidth = ctx.measureText(label).width;
            const bgHeight = fontSize + fontSize * 0.5;
            const bgWidth = textWidth + fontSize * 1.5;

            // Draw shadow for Neon Glow effect
            ctx.shadowColor = '#00dddd';
            ctx.shadowBlur = 15;
            
            // Draw Node Circle
            ctx.beginPath();
            ctx.arc(node.x, node.y, 6, 0, 2 * Math.PI, false);
            ctx.fillStyle = '#1f1e2b'; // surface_container
            ctx.fill();
            
            ctx.shadowBlur = 0; // reset shadow inner
            ctx.lineWidth = 2;
            ctx.strokeStyle = '#00fbfb'; // primary_fixed
            ctx.stroke();

            // Label Background (Glassmorphism effect)
            ctx.fillStyle = 'rgba(13, 13, 25, 0.8)'; // surface_container_lowest
            
            ctx.beginPath();
            if (ctx.roundRect) {
              ctx.roundRect(node.x - bgWidth / 2, node.y + 12, bgWidth, bgHeight, 4);
            } else {
              ctx.rect(node.x - bgWidth / 2, node.y + 12, bgWidth, bgHeight);
            }
            // thin border around text label
            ctx.lineWidth = 0.5;
            ctx.strokeStyle = 'rgba(0, 251, 251, 0.3)';
            ctx.fill();
            ctx.stroke();
            
            // Label Text
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#e3e0f3'; // on_surface
            ctx.fillText(label, node.x, node.y + 12 + bgHeight/2);
          }}
          linkColor={link => link.isFraud ? 'rgba(254,0,254,0.3)' : 'rgba(0,251,251,0.1)'}
          linkWidth={link => link.isFraud ? 2.5 : 1.5}
          linkDirectionalArrowLength={4.5}
          linkDirectionalArrowRelPos={0.8}
          linkDirectionalParticles={link => link.isFraud ? 5 : 2}
          linkDirectionalParticleSpeed={link => link.isFraud ? 0.015 : 0.005}
          linkDirectionalParticleColor={link => link.isFraud ? '#fe00fe' : '#00fbfb'}
          linkDirectionalParticleWidth={link => link.isFraud ? 3.5 : 2}
          backgroundColor="transparent"
          d3AlphaDecay={0.02}
          d3VelocityDecay={0.3}
        />
      )}
    </div>
  );
}

