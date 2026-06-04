import type { Node, Edge, NodeId } from '../types';

export function generateRandomCity(numNodes: number, width: number, height: number): { nodes: Node[], edges: Edge[] } {
  const nodes: Node[] = [];
  const padding = 50;
  
  // Create depot (Node 0)
  nodes.push({
    id: 0,
    x: width / 2,
    y: height / 2,
    isDepot: true,
    fillLevel: 0,
    growthRate: 0,
    populationDensity: 0,
    wasteWeight: 0,
  });

  // Create random bins
  for (let i = 1; i < numNodes; i++) {
    nodes.push({
      id: i,
      x: padding + Math.random() * (width - 2 * padding),
      y: padding + Math.random() * (height - 2 * padding),
      isDepot: false,
      fillLevel: Math.floor(Math.random() * 40), // Start relatively empty
      growthRate: Math.max(1, Math.floor(Math.random() * 10)), // 1-10% per tick
      populationDensity: Math.floor(Math.random() * 100),
      wasteWeight: 0, // Calculated based on fill later
    });
  }

  // Delaunay triangulation or simple distance-based connection
  const edges: Edge[] = [];

  for (let i = 0; i < numNodes; i++) {
    // Find closest nodes
    const distances = nodes
      .filter(n => n.id !== i)
      .map(n => {
        const dx = nodes[i].x - n.x;
        const dy = nodes[i].y - n.y;
        return {
          target: n.id,
          dist: Math.sqrt(dx * dx + dy * dy)
        };
      })
      .sort((a, b) => a.dist - b.dist);

    // Connect to 2-4 nearest neighbors
    const numConnections = 2 + Math.floor(Math.random() * 3);
    for (let j = 0; j < numConnections && j < distances.length; j++) {
      const target = distances[j].target;
      
      // Ensure symmetric edges and avoid duplicates
      const exists = edges.some(e => 
        (e.source === i && e.target === target) || 
        (e.source === target && e.target === i)
      );

      if (!exists) {
        // Distance weight
        const distance = Math.floor(distances[j].dist / 10); // scale down for readable numbers
        edges.push({
          source: i,
          target: target,
          distance: distance > 0 ? distance : 1
        });
      }
    }
  }

  // Ensure graph is connected (simple approach: connect disconnected components to depot)
  const visited = new Set<NodeId>();
  const queue = [0];
  visited.add(0);
  
  // Build adjacency list
  const adj = new Map<NodeId, NodeId[]>();
  nodes.forEach(n => adj.set(n.id, []));
  edges.forEach(e => {
    adj.get(e.source)!.push(e.target);
    adj.get(e.target)!.push(e.source);
  });

  while (queue.length > 0) {
    const current = queue.shift()!;
    for (const neighbor of adj.get(current) || []) {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push(neighbor);
      }
    }
  }

  // Connect unreachable nodes to depot
  for (let i = 1; i < numNodes; i++) {
    if (!visited.has(i)) {
      const dx = nodes[i].x - nodes[0].x;
      const dy = nodes[i].y - nodes[0].y;
      const dist = Math.floor(Math.sqrt(dx * dx + dy * dy) / 10);
      
      edges.push({
        source: 0,
        target: i,
        distance: dist > 0 ? dist : 1
      });
      visited.add(i); // Assuming it just connected, so in a real check we'd re-traverse
    }
  }

  return { nodes, edges };
}
