const Connection = require('../models/Connection');
const User = require('../models/User');

const MAX_CONNECTION_DISTANCE = 3;

// Helper to get connections of a given user
const getAdjacencyList = async (userIds) => {
  const connections = await Connection.find({
    $or: [
      { sender: { $in: userIds }, status: 'accepted' },
      { receiver: { $in: userIds }, status: 'accepted' }
    ]
  });

  const adjList = new Map();
  userIds.forEach(id => adjList.set(id.toString(), new Set()));

  connections.forEach(conn => {
    const sender = conn.sender.toString();
    const receiver = conn.receiver.toString();
    
    if (!adjList.has(sender)) adjList.set(sender, new Set());
    if (!adjList.has(receiver)) adjList.set(receiver, new Set());

    adjList.get(sender).add(receiver);
    adjList.get(receiver).add(sender);
  });

  return adjList;
};

exports.getConnectionDistance = async (sourceId, targetId) => {
  sourceId = sourceId.toString();
  targetId = targetId.toString();

  if (sourceId === targetId) {
    return { distance: 0, path: [] };
  }

  // Perform BFS
  // For efficiency in a database, instead of fetching the whole graph,
  // we will fetch connections layer by layer up to MAX_CONNECTION_DISTANCE.

  const visited = new Set([sourceId]);
  let currentLayer = [sourceId];
  const parentMap = new Map(); // child -> parent

  let currentDistance = 0;

  while (currentLayer.length > 0 && currentDistance < MAX_CONNECTION_DISTANCE) {
    currentDistance++;
    
    // Fetch all connections for the current layer
    const adjList = await getAdjacencyList(currentLayer);
    
    const nextLayer = [];

    for (const node of currentLayer) {
      const neighbors = adjList.get(node) || new Set();
      for (const neighbor of neighbors) {
        if (neighbor === targetId) {
          // Found target
          parentMap.set(neighbor, node);
          
          // Reconstruct path
          const path = [];
          let curr = neighbor;
          while (curr !== sourceId) {
            path.push(curr);
            curr = parentMap.get(curr);
          }
          path.push(sourceId);
          path.reverse();

          // Populate names for the path
          const usersInPath = await User.find({ _id: { $in: path } }).select('name');
          const nameMap = new Map(usersInPath.map(u => [u._id.toString(), u.name]));
          
          const formattedPath = path.map(id => ({
            _id: id,
            name: nameMap.get(id) || 'Unknown User'
          }));

          return { distance: currentDistance, path: formattedPath };
        }

        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          parentMap.set(neighbor, node);
          nextLayer.push(neighbor);
        }
      }
    }
    
    currentLayer = nextLayer;
  }

  return { distance: -1, path: null }; // Unreachable within max distance
};
