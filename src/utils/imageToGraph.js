/**
 * Image to Graph Extraction Utility
 * Extracts nodes and edges from graph visualization images
 */

/**
 * Process image and extract graph structure
 * @param {File} imageFile - The uploaded image file
 * @returns {Promise<{nodes: Array, edges: Array}>}
 */
export async function extractGraphFromImage(imageFile) {
    return new Promise((resolve, reject) => {
        const img = new Image()
        const reader = new FileReader()

        reader.onload = (e) => {
            img.onload = () => {
                try {
                    // Create canvas for image processing
                    const canvas = document.createElement('canvas')
                    const ctx = canvas.getContext('2d', { willReadFrequently: true })

                    canvas.width = img.width
                    canvas.height = img.height

                    // Draw image to canvas
                    ctx.drawImage(img, 0, 0)

                    // Extract graph data
                    const graphData = processImageData(ctx, canvas.width, canvas.height)

                    resolve(graphData)
                } catch (error) {
                    reject(error)
                }
            }

            img.onerror = () => reject(new Error('Failed to load image'))
            img.src = e.target.result
        }

        reader.onerror = () => reject(new Error('Failed to read file'))
        reader.readAsDataURL(imageFile)
    })
}

/**
 * Process image data to extract nodes and edges
 */
function processImageData(ctx, width, height) {
    const imageData = ctx.getImageData(0, 0, width, height)
    const data = imageData.data

    // Step 1: Detect nodes (colored circles/blobs)
    const nodes = detectNodes(data, width, height)

    // Step 2: Detect edges (lines connecting nodes)
    const edges = detectEdges(data, width, height, nodes)

    return { nodes, edges }
}

/**
 * Detect nodes using color clustering and blob detection
 */
function detectNodes(data, width, height) {
    const nodes = []
    const visited = new Set()
    const minBlobSize = 20 // Minimum pixels for a node
    const maxBlobSize = 5000 // Maximum pixels for a node

    // Color threshold for node detection
    const isColoredPixel = (r, g, b, a) => {
        // Skip white/light backgrounds
        if (r > 240 && g > 240 && b > 240) return false
        // Skip black lines (edges)
        if (r < 30 && g < 30 && b < 30) return false
        // Skip transparent
        if (a < 100) return false
        return true
    }

    // Flood fill to find blobs
    for (let y = 0; y < height; y += 3) { // Sample every 3 pixels for performance
        for (let x = 0; x < width; x += 3) {
            const idx = (y * width + x) * 4
            const key = `${x},${y}`

            if (visited.has(key)) continue

            const r = data[idx]
            const g = data[idx + 1]
            const b = data[idx + 2]
            const a = data[idx + 3]

            if (!isColoredPixel(r, g, b, a)) continue

            // Found potential node, do flood fill
            const blob = floodFill(data, width, height, x, y, visited)

            if (blob.pixels.length >= minBlobSize && blob.pixels.length <= maxBlobSize) {
                // Calculate centroid
                const centerX = blob.sumX / blob.pixels.length
                const centerY = blob.sumY / blob.pixels.length

                // Calculate average color
                const avgColor = `rgb(${Math.round(blob.sumR / blob.pixels.length)}, ${Math.round(blob.sumG / blob.pixels.length)}, ${Math.round(blob.sumB / blob.pixels.length)})`

                nodes.push({
                    id: `node_${nodes.length}`,
                    label: `Node ${nodes.length + 1}`,
                    x: centerX,
                    y: centerY,
                    size: Math.sqrt(blob.pixels.length / Math.PI) / 2, // Approximate radius
                    color: avgColor,
                    originalColor: avgColor
                })
            }
        }
    }

    return nodes
}

/**
 * Flood fill algorithm to detect blob
 */
function floodFill(data, width, height, startX, startY, visited) {
    const stack = [[startX, startY]]
    const blob = {
        pixels: [],
        sumX: 0,
        sumY: 0,
        sumR: 0,
        sumG: 0,
        sumB: 0
    }

    const startIdx = (startY * width + startX) * 4
    const targetR = data[startIdx]
    const targetG = data[startIdx + 1]
    const targetB = data[startIdx + 2]

    const colorMatch = (r, g, b) => {
        // Color similarity threshold
        const threshold = 50
        return Math.abs(r - targetR) < threshold &&
            Math.abs(g - targetG) < threshold &&
            Math.abs(b - targetB) < threshold
    }

    while (stack.length > 0 && blob.pixels.length < 5000) {
        const [x, y] = stack.pop()
        const key = `${x},${y}`

        if (visited.has(key)) continue
        if (x < 0 || x >= width || y < 0 || y >= height) continue

        const idx = (y * width + x) * 4
        const r = data[idx]
        const g = data[idx + 1]
        const b = data[idx + 2]
        const a = data[idx + 3]

        if (a < 100) continue
        if (!colorMatch(r, g, b)) continue

        visited.add(key)
        blob.pixels.push([x, y])
        blob.sumX += x
        blob.sumY += y
        blob.sumR += r
        blob.sumG += g
        blob.sumB += b

        // Add neighbors
        stack.push([x + 1, y])
        stack.push([x - 1, y])
        stack.push([x, y + 1])
        stack.push([x, y - 1])
    }

    return blob
}

/**
 * Detect edges by finding connections between nodes
 */
function detectEdges(data, width, height, nodes) {
    if (nodes.length === 0) return []

    const edges = []
    const maxDistance = Math.min(width, height) * 0.3 // Max distance to consider connection

    // For each pair of nodes, check if there's a line connecting them
    for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
            const node1 = nodes[i]
            const node2 = nodes[j]

            const distance = Math.sqrt(
                Math.pow(node2.x - node1.x, 2) +
                Math.pow(node2.y - node1.y, 2)
            )

            // Skip if nodes are too far apart
            if (distance > maxDistance) continue

            // Check if there's a line between these nodes
            if (hasLineConnection(data, width, height, node1, node2)) {
                edges.push({
                    source: node1.id,
                    target: node2.id
                })
            }
        }
    }

    return edges
}

/**
 * Check if there's a line connecting two nodes
 */
function hasLineConnection(data, width, height, node1, node2) {
    const samples = 10 // Number of points to sample along the line
    let darkPixels = 0

    for (let i = 0; i <= samples; i++) {
        const t = i / samples
        const x = Math.round(node1.x + (node2.x - node1.x) * t)
        const y = Math.round(node1.y + (node2.y - node1.y) * t)

        if (x < 0 || x >= width || y < 0 || y >= height) continue

        const idx = (y * width + x) * 4
        const r = data[idx]
        const g = data[idx + 1]
        const b = data[idx + 2]
        const a = data[idx + 3]

        // Check for dark pixels (potential edge lines)
        // Also check in a small radius around the point
        let foundDark = false
        for (let dy = -2; dy <= 2; dy++) {
            for (let dx = -2; dx <= 2; dx++) {
                const checkX = x + dx
                const checkY = y + dy
                if (checkX < 0 || checkX >= width || checkY < 0 || checkY >= height) continue

                const checkIdx = (checkY * width + checkX) * 4
                const cr = data[checkIdx]
                const cg = data[checkIdx + 1]
                const cb = data[checkIdx + 2]
                const ca = data[checkIdx + 3]

                // Dark pixel detection (edges are usually dark)
                if (ca > 100 && (cr < 80 || cg < 80 || cb < 80)) {
                    foundDark = true
                    break
                }
            }
            if (foundDark) break
        }

        if (foundDark) darkPixels++
    }

    // If more than 40% of sampled points are dark, consider it a connection
    return darkPixels / samples > 0.4
}

/**
 * Normalize coordinates to fit in standard graph space
 */
export function normalizeGraphData(graphData, targetWidth = 1000, targetHeight = 1000) {
    const { nodes, edges } = graphData

    if (nodes.length === 0) return graphData

    // Find bounding box
    const minX = Math.min(...nodes.map(n => n.x))
    const maxX = Math.max(...nodes.map(n => n.x))
    const minY = Math.min(...nodes.map(n => n.y))
    const maxY = Math.max(...nodes.map(n => n.y))

    const rangeX = maxX - minX || 1
    const rangeY = maxY - minY || 1

    // Normalize and center
    const normalizedNodes = nodes.map(node => ({
        ...node,
        x: ((node.x - minX) / rangeX) * targetWidth * 0.8 + targetWidth * 0.1,
        y: ((node.y - minY) / rangeY) * targetHeight * 0.8 + targetHeight * 0.1,
        size: Math.max(5, Math.min(20, node.size))
    }))

    return {
        nodes: normalizedNodes,
        edges: edges
    }
}
