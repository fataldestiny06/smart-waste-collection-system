import type { Node, Edge, NodeId } from '../types';

export function calculatePriority(node: Node): number {
  if (node.isDepot) return 0;
  return (0.7 * node.fillLevel) + (0.3 * node.populationDensity);
}

export function isPredictedOverflow(node: Node): boolean {
  if (node.isDepot) return false;
  const predictedFill = node.fillLevel + node.growthRate;
  return predictedFill >= 80;
}

// Build adjacency list map
export function buildAdjacencyList(nodes: Node[], edges: Edge[]): Map<NodeId, { target: NodeId, distance: number }[]> {
  const adj = new Map<NodeId, { target: NodeId, distance: number }[]>();
  nodes.forEach(n => adj.set(n.id, []));
  edges.forEach(e => {
    adj.get(e.source)?.push({ target: e.target, distance: e.distance });
    adj.get(e.target)?.push({ target: e.source, distance: e.distance });
  });
  return adj;
}

// Standard Dijkstra to get shortest path
export function getShortestPath(
  startNode: NodeId, 
  endNode: NodeId, 
  nodes: Node[], 
  edges: Edge[]
): { path: NodeId[], distance: number } {
  const adj = buildAdjacencyList(nodes, edges);
  const distances = new Map<NodeId, number>();
  const previous = new Map<NodeId, NodeId | null>();
  const unvisited = new Set<NodeId>();

  nodes.forEach(n => {
    distances.set(n.id, Infinity);
    previous.set(n.id, null);
    unvisited.add(n.id);
  });
  
  distances.set(startNode, 0);

  while (unvisited.size > 0) {
    let current: NodeId | null = null;
    let minDistance = Infinity;

    // Find min distance unvisited node
    unvisited.forEach(nodeId => {
      const dist = distances.get(nodeId)!;
      if (dist < minDistance) {
        minDistance = dist;
        current = nodeId;
      }
    });

    if (current === null || minDistance === Infinity) break;
    if (current === endNode) break;

    unvisited.delete(current);

    const neighbors = adj.get(current) || [];
    for (const neighbor of neighbors) {
      if (!unvisited.has(neighbor.target)) continue;

      const alt = distances.get(current)! + neighbor.distance;
      if (alt < distances.get(neighbor.target)!) {
        distances.set(neighbor.target, alt);
        previous.set(neighbor.target, current);
      }
    }
  }

  // Reconstruct path
  const path: NodeId[] = [];
  let curr: NodeId | null = endNode;
  
  if (previous.get(curr) !== null || curr === startNode) {
    while (curr !== null) {
      path.unshift(curr);
      curr = previous.get(curr)!;
    }
  }

  return { path, distance: distances.get(endNode) || Infinity };
}

// Build Distance Matrix using all-pairs shortest paths (running Dijkstra for each relevant node)
// Or just running Dijkstra from each node we care about to every other node we care about.
export function buildDistanceMatrix(
  nodesOfInterest: NodeId[], 
  nodes: Node[], 
  edges: Edge[]
): Map<NodeId, Map<NodeId, number>> {
  const matrix = new Map<NodeId, Map<NodeId, number>>();
  
  for (const start of nodesOfInterest) {
    matrix.set(start, new Map());
    for (const end of nodesOfInterest) {
      if (start === end) {
        matrix.get(start)!.set(end, 0);
      } else {
        const { distance } = getShortestPath(start, end, nodes, edges);
        matrix.get(start)!.set(end, distance);
      }
    }
  }
  return matrix;
}

// Nearest Neighbor TSP heuristic
export function solveTSPNearestNeighbor(
  depot: NodeId, 
  binsToVisit: NodeId[], 
  distanceMatrix: Map<NodeId, Map<NodeId, number>>
): { route: NodeId[], cost: number } {
  if (binsToVisit.length === 0) return { route: [depot, depot], cost: 0 };

  const unvisited = new Set(binsToVisit);
  const route: NodeId[] = [depot];
  let cost = 0;
  let current = depot;

  while (unvisited.size > 0) {
    let nextNode: NodeId | null = null;
    let minDistance = Infinity;

    for (const candidate of unvisited) {
      const dist = distanceMatrix.get(current)?.get(candidate) ?? Infinity;
      if (dist < minDistance) {
        minDistance = dist;
        nextNode = candidate;
      }
    }

    if (nextNode !== null) {
      route.push(nextNode);
      unvisited.delete(nextNode);
      cost += minDistance;
      current = nextNode;
    } else {
      break; // Should not happen if graph is connected
    }
  }

  // Return to depot
  const returnDist = distanceMatrix.get(current)?.get(depot) ?? Infinity;
  route.push(depot);
  cost += returnDist;

  return { route, cost };
}

export function solveTSPNaive(
    depot: NodeId,
    binsToVisit: NodeId[],
    distanceMatrix: Map<NodeId, Map<NodeId, number>>
): number {
    // A completely naive approach: just visit them in arbitrary order and come back
    // This provides a baseline to calculate "Fuel Saved %" and distance saved
    let naiveDistance = 0;
    let current = depot;
    for (const bin of binsToVisit) {
        naiveDistance += distanceMatrix.get(current)?.get(bin) ?? 0;
        current = bin;
    }
    naiveDistance += distanceMatrix.get(current)?.get(depot) ?? 0;
    return naiveDistance;
}
