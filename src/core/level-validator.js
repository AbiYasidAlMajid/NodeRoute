import { LevelValidationError } from "./level-validation-error.js";

const SUPPORTED_MODES = ["preorder", "inorder", "postorder", "bfs"];

export class LevelValidator {
  validate(level) {
    const errors = [];
    const levelId = this.getSafeLevelId(level);

    this.validateRootObject(level, errors);

    if (!this.isPlainObject(level)) {
      throw new LevelValidationError(levelId, errors);
    }

    this.validateCommonFields(level, errors);
    this.validateNodes(level, errors);
    this.validateEdges(level, errors);
    this.validateScoring(level, errors);
    this.validateModeSpecificFields(level, errors);

    if (errors.length > 0) {
      throw new LevelValidationError(levelId, errors);
    }

    return true;
  }

  getSafeLevelId(level) {
    if (
      this.isPlainObject(level) &&
      typeof level.id === "string" &&
      level.id.trim()
    ) {
      return level.id;
    }

    return "tanpa-id";
  }

  validateRootObject(level, errors) {
    if (!this.isPlainObject(level)) {
      errors.push("Data utama level harus berupa object JSON.");
    }
  }

  validateCommonFields(level, errors) {
    this.requireNonEmptyString(level, "id", errors);

    this.requireNonEmptyString(level, "title", errors);

    this.requireNonEmptyString(level, "mode", errors);

    this.requireNonEmptyString(level, "modeLabel", errors);

    this.requireNonEmptyString(level, "objective", errors);

    this.requireNonEmptyString(level, "conceptSummary", errors);

    if (
      typeof level.mode === "string" &&
      !SUPPORTED_MODES.includes(level.mode)
    ) {
      errors.push(
        `mode "${level.mode}" belum didukung. ` +
          `Gunakan: ${SUPPORTED_MODES.join(", ")}.`,
      );
    }
  }

  validateNodes(level, errors) {
    if (!Array.isArray(level.nodes)) {
      errors.push('Field "nodes" harus berupa array.');

      return;
    }

    if (level.nodes.length === 0) {
      errors.push('Field "nodes" tidak boleh kosong.');

      return;
    }

    const nodeIds = new Set();

    level.nodes.forEach((node, index) => {
      const path = `nodes[${index}]`;

      if (!this.isPlainObject(node)) {
        errors.push(`${path} harus berupa object.`);

        return;
      }

      if (typeof node.id !== "string" || !node.id.trim()) {
        errors.push(`${path}.id harus berupa string yang tidak kosong.`);
      } else if (nodeIds.has(node.id)) {
        errors.push(`ID node "${node.id}" digunakan lebih dari satu kali.`);
      } else {
        nodeIds.add(node.id);
      }

      if (typeof node.label !== "string" || !node.label.trim()) {
        errors.push(`${path}.label harus berupa string yang tidak kosong.`);
      }

      this.validateCoordinate(node.x, `${path}.x`, errors);

      this.validateCoordinate(node.y, `${path}.y`, errors);
    });
  }

  validateCoordinate(value, path, errors) {
    if (typeof value !== "number" || !Number.isFinite(value)) {
      errors.push(`${path} harus berupa angka.`);

      return;
    }

    if (value < 0 || value > 1) {
      errors.push(`${path} harus berada pada rentang 0 sampai 1.`);
    }
  }

  validateEdges(level, errors) {
    if (!Array.isArray(level.edges)) {
      errors.push('Field "edges" harus berupa array.');

      return;
    }

    if (!Array.isArray(level.nodes)) {
      return;
    }

    const nodeIds = new Set(
      level.nodes
        .filter((node) => this.isPlainObject(node))
        .map((node) => node.id)
        .filter((id) => typeof id === "string"),
    );

    const edgeKeys = new Set();

    level.edges.forEach((edge, index) => {
      const path = `edges[${index}]`;

      if (!this.isPlainObject(edge)) {
        errors.push(`${path} harus berupa object.`);

        return;
      }

      if (typeof edge.from !== "string" || !edge.from.trim()) {
        errors.push(`${path}.from harus berupa ID node.`);
      } else if (!nodeIds.has(edge.from)) {
        errors.push(
          `${path}.from menunjuk node "${edge.from}" ` + "yang tidak tersedia.",
        );
      }

      if (typeof edge.to !== "string" || !edge.to.trim()) {
        errors.push(`${path}.to harus berupa ID node.`);
      } else if (!nodeIds.has(edge.to)) {
        errors.push(
          `${path}.to menunjuk node "${edge.to}" ` + "yang tidak tersedia.",
        );
      }

      if (typeof edge.from === "string" && edge.from === edge.to) {
        errors.push(
          `${path} tidak boleh menghubungkan node ` +
            `"${edge.from}" ke dirinya sendiri.`,
        );
      }

      if (typeof edge.from === "string" && typeof edge.to === "string") {
        const edgeKey = [edge.from, edge.to].sort().join("--");

        if (edgeKeys.has(edgeKey)) {
          errors.push(
            `${path} menduplikasi edge ` + `"${edge.from}" ke "${edge.to}".`,
          );
        } else {
          edgeKeys.add(edgeKey);
        }
      }
    });
  }

  validateScoring(level, errors) {
    if (!this.isPlainObject(level.scoring)) {
      errors.push('Field "scoring" harus berupa object.');

      return;
    }

    if (["preorder", "inorder", "postorder"].includes(level.mode)) {
      this.requireNonNegativeInteger(
        level.scoring,
        "threeStarsMaxDeviations",
        "scoring.threeStarsMaxDeviations",
        errors,
      );

      this.requireNonNegativeInteger(
        level.scoring,
        "twoStarsMaxDeviations",
        "scoring.twoStarsMaxDeviations",
        errors,
      );

      const three = level.scoring.threeStarsMaxDeviations;

      const two = level.scoring.twoStarsMaxDeviations;

      if (Number.isInteger(three) && Number.isInteger(two) && two < three) {
        errors.push(
          "Batas dua bintang tidak boleh lebih kecil " +
            "dari batas tiga bintang.",
        );
      }
    }

    if (level.mode === "bfs") {
      this.requireNonNegativeInteger(
        level.scoring,
        "threeStarsMaxInvalidAttempts",
        "scoring.threeStarsMaxInvalidAttempts",
        errors,
      );

      this.requireNonNegativeInteger(
        level.scoring,
        "twoStarsMaxInvalidAttempts",
        "scoring.twoStarsMaxInvalidAttempts",
        errors,
      );

      this.requireNonNegativeInteger(
        level.scoring,
        "twoStarsMaxHints",
        "scoring.twoStarsMaxHints",
        errors,
      );

      const threeStarsMaxInvalidAttempts =
        level.scoring.threeStarsMaxInvalidAttempts;

      const twoStarsMaxInvalidAttempts =
        level.scoring.twoStarsMaxInvalidAttempts;

      if (
        Number.isInteger(threeStarsMaxInvalidAttempts) &&
        Number.isInteger(twoStarsMaxInvalidAttempts) &&
        twoStarsMaxInvalidAttempts < threeStarsMaxInvalidAttempts
      ) {
        errors.push(
          "Batas kesalahan untuk dua bintang tidak boleh " +
            "lebih kecil dari batas kesalahan untuk tiga bintang.",
        );
      }
    }
  }

  validateModeSpecificFields(level, errors) {
    if (["preorder", "inorder", "postorder"].includes(level.mode)) {
      this.validateTreeTraversal(level, errors);
    }

    if (level.mode === "bfs") {
      this.validateBfs(level, errors);
    }
  }

  validateTreeTraversal(level, errors) {
    if (!Array.isArray(level.optimalOrder)) {
      errors.push(
        "Level Tree Traversal harus memiliki " + "optimalOrder berupa array.",
      );

      return;
    }

    if (!Array.isArray(level.nodes)) {
      return;
    }

    const nodeIds = level.nodes
      .filter((node) => this.isPlainObject(node))
      .map((node) => node.id)
      .filter((id) => typeof id === "string");

    if (level.optimalOrder.length !== nodeIds.length) {
      errors.push(
        "optimalOrder harus memuat setiap node " + "tepat satu kali.",
      );
    }

    const orderIds = new Set();

    level.optimalOrder.forEach((nodeId, index) => {
      if (typeof nodeId !== "string") {
        errors.push(`optimalOrder[${index}] harus berupa ID node.`);

        return;
      }

      if (!nodeIds.includes(nodeId)) {
        errors.push(
          `optimalOrder memuat node "${nodeId}" ` + "yang tidak tersedia.",
        );
      }

      if (orderIds.has(nodeId)) {
        errors.push(
          `optimalOrder memuat node "${nodeId}" ` + "lebih dari satu kali.",
        );
      }

      orderIds.add(nodeId);
    });

    this.validateTreeStructure(level, errors);
  }

  validateTreeStructure(level, errors) {
    if (!Array.isArray(level.nodes) || !Array.isArray(level.edges)) {
      return;
    }

    const expectedEdgeCount = level.nodes.length - 1;

    if (level.edges.length !== expectedEdgeCount) {
      errors.push(
        `Tree dengan ${level.nodes.length} node ` +
          `harus memiliki ${expectedEdgeCount} edge.`,
      );
    }

    if (!this.isConnected(level)) {
      errors.push("Semua node pada Tree harus saling terhubung.");
    }
  }

  validateBfs(level, errors) {
    const nodeIds = this.getNodeIds(level);

    this.validateNodeReference(level.startNode, "startNode", nodeIds, errors);

    this.validateNodeReference(level.targetNode, "targetNode", nodeIds, errors);

    if (
      typeof level.startNode === "string" &&
      typeof level.targetNode === "string" &&
      level.startNode === level.targetNode
    ) {
      errors.push("startNode dan targetNode harus berbeda.");
    }

    if (
      nodeIds.has(level.startNode) &&
      nodeIds.has(level.targetNode) &&
      !this.hasPath(level, level.startNode, level.targetNode)
    ) {
      errors.push(
        `Tidak ada jalur dari startNode ` +
          `"${level.startNode}" ke targetNode ` +
          `"${level.targetNode}".`,
      );
    }
  }

  validateNodeReference(value, fieldName, nodeIds, errors) {
    if (typeof value !== "string" || !value.trim()) {
      errors.push(`${fieldName} harus berupa ID node.`);

      return;
    }

    if (!nodeIds.has(value)) {
      errors.push(
        `${fieldName} menunjuk node "${value}" ` + "yang tidak tersedia.",
      );
    }
  }

  getNodeIds(level) {
    if (!Array.isArray(level.nodes)) {
      return new Set();
    }

    return new Set(
      level.nodes
        .filter((node) => this.isPlainObject(node))
        .map((node) => node.id)
        .filter((id) => typeof id === "string"),
    );
  }

  isConnected(level) {
    const nodeIds = [...this.getNodeIds(level)];

    if (nodeIds.length === 0) {
      return false;
    }

    const visited = this.traverseGraph(level, nodeIds[0]);

    return visited.size === nodeIds.length;
  }

  hasPath(level, startNode, targetNode) {
    const visited = this.traverseGraph(level, startNode);

    return visited.has(targetNode);
  }

  traverseGraph(level, startNode) {
    const adjacency = this.createAdjacency(level);

    const queue = [startNode];
    const visited = new Set();

    while (queue.length > 0) {
      const current = queue.shift();

      if (visited.has(current)) {
        continue;
      }

      visited.add(current);

      const neighbors = adjacency.get(current) ?? [];

      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          queue.push(neighbor);
        }
      }
    }

    return visited;
  }

  createAdjacency(level) {
    const nodeIds = this.getNodeIds(level);

    const adjacency = new Map([...nodeIds].map((nodeId) => [nodeId, []]));

    if (!Array.isArray(level.edges)) {
      return adjacency;
    }

    for (const edge of level.edges) {
      if (
        !this.isPlainObject(edge) ||
        !nodeIds.has(edge.from) ||
        !nodeIds.has(edge.to)
      ) {
        continue;
      }

      adjacency.get(edge.from).push(edge.to);
      adjacency.get(edge.to).push(edge.from);
    }

    return adjacency;
  }

  requireNonEmptyString(object, key, errors) {
    if (typeof object[key] !== "string" || !object[key].trim()) {
      errors.push(`Field "${key}" harus berupa string ` + "yang tidak kosong.");
    }
  }

  requireNonNegativeInteger(object, key, path, errors) {
    const value = object[key];

    if (!Number.isInteger(value) || value < 0) {
      errors.push(`${path} harus berupa bilangan bulat ` + "nol atau lebih.");
    }
  }

  requirePositiveInteger(object, key, path, errors) {
    const value = object[key];

    if (!Number.isInteger(value) || value < 1) {
      errors.push(
        `${path} harus berupa bilangan bulat ` + "lebih besar dari nol.",
      );
    }
  }

  isPlainObject(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
  }
}
