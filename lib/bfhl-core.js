const identity = {
    user_id: process.env.USER_ID || 'fullname_ddmmyyyy',
    email_id: process.env.EMAIL_ID || 'your.email@college.edu',
    college_roll_number: process.env.COLLEGE_ROLL_NUMBER || 'your_roll_number',
};

function isValidEdge(entry) {
    return /^[A-Z]->[A-Z]$/.test(entry) && entry[0] !== entry[3];
}

function buildTree(root, adjacency) {
    const build = (node) => {
        const childObject = {};
        for (const child of adjacency.get(node) || []) {
            childObject[child] = build(child);
        }
        return childObject;
    };

    return { [root]: build(root) };
}

function hasCycle(nodes, adjacency) {
    const visited = new Set();
    const active = new Set();

    const visit = (node) => {
        if (active.has(node)) {
            return true;
        }
        if (visited.has(node)) {
            return false;
        }

        visited.add(node);
        active.add(node);

        for (const child of adjacency.get(node) || []) {
            if (visit(child)) {
                return true;
            }
        }

        active.delete(node);
        return false;
    };

    for (const node of nodes) {
        if (visit(node)) {
            return true;
        }
    }

    return false;
}

function getDepth(root, adjacency) {
    let maxDepth = 1;
    for (const child of adjacency.get(root) || []) {
        maxDepth = Math.max(maxDepth, 1 + getDepth(child, adjacency));
    }
    return maxDepth;
}

function processNodes(entries) {
    const invalidEntries = [];
    const duplicateEdges = [];
    const seenEdges = new Set();
    const parentByChild = new Map();
    const adjacency = new Map();
    const allNodes = new Set();
    const unionParent = new Map();
    const firstSeenAt = new Map();
    let edgeIndex = 0;

    const find = (value) => {
        if (unionParent.get(value) !== value) {
            unionParent.set(value, find(unionParent.get(value)));
        }
        return unionParent.get(value);
    };

    const union = (left, right) => {
        const rootLeft = find(left);
        const rootRight = find(right);
        if (rootLeft !== rootRight) {
            unionParent.set(rootRight, rootLeft);
        }
    };

    for (const rawEntry of Array.isArray(entries) ? entries : []) {
        const entry = String(rawEntry).trim();

        if (!isValidEdge(entry)) {
            invalidEntries.push(entry);
            continue;
        }

        if (seenEdges.has(entry)) {
            duplicateEdges.push(entry);
            continue;
        }

        seenEdges.add(entry);
        edgeIndex += 1;

        const [parent, child] = entry.split('->');

        if (parentByChild.has(child)) {
            continue;
        }

        allNodes.add(parent);
        allNodes.add(child);

        if (!firstSeenAt.has(parent)) {
            firstSeenAt.set(parent, edgeIndex);
        }
        if (!firstSeenAt.has(child)) {
            firstSeenAt.set(child, edgeIndex);
        }

        if (!unionParent.has(parent)) {
            unionParent.set(parent, parent);
        }
        if (!unionParent.has(child)) {
            unionParent.set(child, child);
        }

        parentByChild.set(child, parent);

        if (!adjacency.has(parent)) {
            adjacency.set(parent, []);
        }
        adjacency.get(parent).push(child);
        union(parent, child);
    }

    const groupedNodes = new Map();
    for (const node of allNodes) {
        const root = find(node);
        if (!groupedNodes.has(root)) {
            groupedNodes.set(root, new Set());
        }
        groupedNodes.get(root).add(node);
    }

    const hierarchies = [];
    let totalTrees = 0;
    let totalCycles = 0;
    let largestTreeRoot = '';
    let largestTreeDepth = 0;

    for (const nodes of groupedNodes.values()) {
        const componentNodes = [...nodes];
        const componentOrder = Math.min(...componentNodes.map((node) => firstSeenAt.get(node) || Number.MAX_SAFE_INTEGER));
        const cycleExists = hasCycle(componentNodes, adjacency);
        const roots = componentNodes.filter((node) => !parentByChild.has(node));

        if (cycleExists) {
            const root = roots.length > 0 ? roots.sort()[0] : componentNodes.sort()[0];
            hierarchies.push({ root, tree: {}, has_cycle: true, _order: componentOrder });
            totalCycles += 1;
            continue;
        }

        const root = roots.sort()[0];
        const tree = buildTree(root, adjacency);
        const depth = getDepth(root, adjacency);

        hierarchies.push({ root, tree, depth, _order: componentOrder });
        totalTrees += 1;

        if (depth > largestTreeDepth || (depth === largestTreeDepth && (largestTreeRoot === '' || root < largestTreeRoot))) {
            largestTreeDepth = depth;
            largestTreeRoot = root;
        }
    }

    hierarchies.sort((left, right) => left._order - right._order || left.root.localeCompare(right.root));

    return {
        ...identity,
        hierarchies: hierarchies.map(({ _order, ...hierarchy }) => hierarchy),
        invalid_entries: invalidEntries,
        duplicate_edges: duplicateEdges,
        summary: {
            total_trees: totalTrees,
            total_cycles: totalCycles,
            largest_tree_root: largestTreeRoot,
        },
    };
}

module.exports = {
    processNodes,
};