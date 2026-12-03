const SVG_NS = "http://www.w3.org/2000/svg";

export class SvgRenderer {
  constructor(board) {
    this.board = board;
  }

  render(level, state) {
    this.board.replaceChildren();

    this.addAccessibilityDescription(level);

    const positions = Object.fromEntries(
      level.nodes.map((node) => [
        node.id,
        {
          x: node.x * 1000,
          y: node.y * 620,
        },
      ]),
    );

    this.renderEdges(level.edges, positions);
    this.renderNodes(level, positions);

    this.update(state);
  }

  addAccessibilityDescription(level) {
    const title = document.createElementNS(SVG_NS, "title");
    title.id = "board-title";
    title.textContent = `Arena permainan ${level.title}`;

    const description = document.createElementNS(SVG_NS, "desc");
    description.id = "board-description";
    description.textContent =
      "Pilih simpul menggunakan sentuhan, klik, atau tombol Enter.";

    this.board.append(title, description);
  }

  renderEdges(edges, positions) {
    for (const edge of edges) {
      const line = document.createElementNS(SVG_NS, "line");

      line.setAttribute("x1", positions[edge.from].x);
      line.setAttribute("y1", positions[edge.from].y);
      line.setAttribute("x2", positions[edge.to].x);
      line.setAttribute("y2", positions[edge.to].y);

      line.classList.add("edge");
      line.dataset.from = edge.from;
      line.dataset.to = edge.to;

      this.board.append(line);
    }
  }

  renderNodes(level, positions) {
    for (const node of level.nodes) {
      const group = document.createElementNS(SVG_NS, "g");

      group.classList.add("node");
      group.dataset.nodeId = node.id;
      group.setAttribute("tabindex", "0");
      group.setAttribute("role", "button");
      group.setAttribute("aria-label", `Simpul ${node.label}`);

      const body = document.createElementNS(SVG_NS, "circle");
      body.classList.add("node__body");
      body.setAttribute("cx", positions[node.id].x);
      body.setAttribute("cy", positions[node.id].y);
      body.setAttribute("r", 43);

      const hitArea = document.createElementNS(SVG_NS, "circle");
      hitArea.classList.add("node__hit-area");
      hitArea.setAttribute("cx", positions[node.id].x);
      hitArea.setAttribute("cy", positions[node.id].y);
      hitArea.setAttribute("r", 58);

      const label = document.createElementNS(SVG_NS, "text");
      label.classList.add("node__label");
      label.setAttribute("x", positions[node.id].x);
      label.setAttribute("y", positions[node.id].y);
      label.textContent = node.label;

      group.append(body, hitArea, label);
      this.board.append(group);
    }
  }

  update(state) {
    const availableNodes = this.getAvailableNodes(state);

    this.board.querySelectorAll(".node").forEach((nodeElement) => {
      const nodeId = nodeElement.dataset.nodeId;

      const isVisited = state.visited.includes(nodeId);

      const isTarget = nodeId === state.level.targetNode;

      const isHinted = nodeId === state.highlightedNode;

      const isCurrent = nodeId === state.currentNode;

      const isDiscovered = state.discovered?.includes(nodeId) ?? false;

      const availableNodes = this.getAvailableNodes(state);

      const isAvailable =
        state.level.mode === "bfs" ? false : availableNodes.includes(nodeId);

      const isBfsExploration =
        state.level.mode === "bfs" && Boolean(state.currentNode);

      const isInteractive =
        isBfsExploration && !isVisited && !isCurrent && !isDiscovered;

      nodeElement.classList.toggle("node--visited", isVisited && !isCurrent);

      nodeElement.classList.toggle(
        "node--available",
        isAvailable && !isVisited,
      );

      nodeElement.classList.toggle(
        "node--unavailable",
        !isAvailable && !isVisited && !isInteractive,
      );

      nodeElement.classList.toggle("node--interactive", isInteractive);

      nodeElement.classList.toggle("node--current", isCurrent);

      nodeElement.classList.toggle(
        "node--discovered",
        isDiscovered && !isVisited && !isCurrent,
      );

      nodeElement.classList.toggle("node--target", isTarget);

      nodeElement.classList.toggle("node--hinted", isHinted && !isVisited);
    });

    this.updateEdges(state);
  }

  getAvailableNodes(state) {
    if (state.level.mode === "bfs") {
      return state.currentNode ? [...state.availableNeighbors] : [];
    }

    return state.level.nodes
      .map((node) => node.id)
      .filter((nodeId) => !state.visited.includes(nodeId));
  }

  updateNodeLabel(nodeElement, nodeId, isVisited, isAvailable, isTarget) {
    const descriptions = [`Simpul ${nodeId}`];

    if (isTarget) {
      descriptions.push("target");
    }

    if (isVisited) {
      descriptions.push("sudah dikunjungi");
    } else if (isAvailable) {
      descriptions.push("dapat dipilih");
    } else {
      descriptions.push("belum dapat dipilih");
    }

    nodeElement.setAttribute("aria-label", descriptions.join(", "));
  }

  updateEdges(state) {
    this.board.querySelectorAll(".edge").forEach((edgeElement) => {
      const fromVisited = state.visited.includes(edgeElement.dataset.from);

      const toVisited = state.visited.includes(edgeElement.dataset.to);

      edgeElement.classList.toggle("edge--active", fromVisited && toVisited);
    });
  }
}
