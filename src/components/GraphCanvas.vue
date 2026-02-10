<template>
  <div class="w-full h-full relative">
    <div ref="container" class="w-full h-full bg-white"></div>
    
    <!-- Loading Indicator -->
    <div 
      v-if="isLayoutRunning" 
      class="absolute top-4 left-4 glass rounded-lg px-4 py-3 shadow-lg flex items-center space-x-3"
    >
      <div class="animate-spin rounded-full h-5 w-5 border-b-2 border-primary-600"></div>
      <span class="text-sm font-medium text-gray-700">Computing Layout...</span>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import Sigma from 'sigma'
import Graph from 'graphology'
import { circular } from 'graphology-layout'
import FA2Layout from 'graphology-layout-forceatlas2/worker'
import louvain from 'graphology-communities-louvain'

const props = defineProps({
  graphData: {
    type: Object,
    default: null
  },
  searchQuery: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['stats-updated', 'node-clicked'])

const container = ref(null)
const isLayoutRunning = ref(false)
let sigma = null
let graph = null
let fa2Layout = null
let hoveredNode = null
let hoveredNeighbors = new Set()

// Color palette for communities
const COLORS = [
  '#e74c3c', '#3498db', '#2ecc71', '#f39c12', '#9b59b6',
  '#1abc9c', '#e67e22', '#34495e', '#16a085', '#c0392b',
  '#27ae60', '#2980b9', '#8e44ad', '#f1c40f', '#d35400'
]

const initGraph = () => {
  if (!props.graphData || !container.value) return
  
  // Protect against 0x0 size which causes WebGL errors
  if (container.value.clientWidth === 0 || container.value.clientHeight === 0) {
    setTimeout(initGraph, 100)
    return
  }

  // Create new graph (Undirected to support Louvain community detection)
  graph = new Graph({ type: 'undirected', allowSelfLoops: true, multi: false })

  // Add nodes
  if (props.graphData.nodes) {
    props.graphData.nodes.forEach(node => {
      graph.addNode(node.id || node.key, {
        label: node.label || node.id || node.key,
        size: node.size || 10,
        x: Math.random() * 100,
        y: Math.random() * 100,
        ...node
      })
    })
  }

  // Add edges
  if (props.graphData.edges) {
    props.graphData.edges.forEach((edge, index) => {
      try {
        const source = edge.source || edge.Source
        const target = edge.target || edge.Target
        
        if (graph.hasNode(source) && graph.hasNode(target)) {
          graph.addEdge(source, target, {
            size: edge.size || 1,
            type: 'line', // Changed from 'curved' to fix WebGL error
            ...edge
          })
        }
      } catch (e) {
        console.warn(`Failed to add edge ${index}:`, e)
      }
    })
  }

  // Apply community detection (Louvain)
  const communities = louvain(graph)
  
  // Color nodes based on community
  graph.forEachNode((node, attributes) => {
    const community = communities[node]
    const communityColor = COLORS[community % COLORS.length]
    
    // Priority: Original Color > Community Color
    const finalColor = attributes.originalColor || attributes.color || communityColor
    
    graph.setNodeAttribute(node, 'color', finalColor)
    graph.setNodeAttribute(node, 'baseColor', finalColor)
    graph.setNodeAttribute(node, 'community', community)
    
    // Size based on degree
    const degree = graph.degree(node)
    const baseSize = Math.max(5, Math.log(degree + 1) * 3)
    graph.setNodeAttribute(node, 'size', baseSize)
    graph.setNodeAttribute(node, 'baseSize', baseSize)
  })

  // Apply circular layout initially
  circular.assign(graph)

  // Initialize Sigma
  sigma = new Sigma(graph, container.value, {
    renderLabels: true,
    labelRenderedSizeThreshold: 8,
    labelSize: 12,
    labelWeight: '600',
    labelColor: { color: '#000' },
    defaultNodeColor: '#999',
    defaultEdgeColor: '#e0e0e0',
    edgeLabelSize: 10,
    minCameraRatio: 0.1,
    maxCameraRatio: 10,
    enableEdgeEvents: true,
  })

  // Start ForceAtlas2 layout
  fa2Layout = new FA2Layout(graph, {
    settings: {
      barnesHutOptimize: true,
      strongGravityMode: true,
      gravity: 0.05,
      scalingRatio: 10,
      slowDown: 2,
      linLogMode: false,
      outboundAttractionDistribution: false,
      adjustSizes: false,
      edgeWeightInfluence: 1,
      iterations: 500
    }
  })

  isLayoutRunning.value = true
  fa2Layout.start()

  // Stop layout after some time
  setTimeout(() => {
    if (fa2Layout) {
      fa2Layout.stop()
      isLayoutRunning.value = false
    }
  }, 5000)

  // Hover effects
  sigma.on('enterNode', ({ node }) => {
    hoveredNode = node
    hoveredNeighbors = new Set(graph.neighbors(node))
    
    // Dim all nodes and edges except hovered and neighbors
    graph.forEachNode((n, attributes) => {
      if (n === node || hoveredNeighbors.has(n)) {
        graph.setNodeAttribute(n, 'highlighted', true)
        // Ensure highlighted nodes use baseColor (remove transparency if present)
        graph.setNodeAttribute(n, 'color', attributes.baseColor || attributes.color)
      } else {
        const baseColor = attributes.baseColor || attributes.color
        graph.setNodeAttribute(n, 'color', baseColor + '20') // Add transparency (more transparent)
      }
    })

    graph.forEachEdge((edge, attributes, source, target) => {
      if (source === node || target === node) {
        graph.setEdgeAttribute(edge, 'color', '#000')
        graph.setEdgeAttribute(edge, 'size', 2)
        graph.setEdgeAttribute(edge, 'zIndex', 10)
      } else {
        graph.setEdgeAttribute(edge, 'color', '#e0e0e0')
        graph.setEdgeAttribute(edge, 'size', 0.5)
        graph.setEdgeAttribute(edge, 'zIndex', 0)
      }
    })

    sigma.refresh()
  })

  sigma.on('leaveNode', () => {
    hoveredNode = null
    hoveredNeighbors.clear()

    // Restore original colors
    graph.forEachNode((node, attributes) => {
      const baseColor = attributes.baseColor || attributes.color
      graph.setNodeAttribute(node, 'color', baseColor)
      graph.setNodeAttribute(node, 'highlighted', false)
    })

    graph.forEachEdge((edge) => {
      graph.setEdgeAttribute(edge, 'color', '#e0e0e0')
      graph.setEdgeAttribute(edge, 'size', 1)
    })

    sigma.refresh()
  })

  sigma.on('clickNode', ({ node }) => {
    const attributes = graph.getNodeAttributes(node)
    emit('node-clicked', { node, attributes })
  })

  // Calculate and emit statistics
  const stats = {
    nodes: graph.order,
    edges: graph.size,
    avgDegree: (2 * graph.size / graph.order).toFixed(2),
    density: (2 * graph.size / (graph.order * (graph.order - 1))).toFixed(4),
    communities: new Set(Object.values(communities)).size
  }
  emit('stats-updated', stats)
}

const destroyGraph = () => {
  isLayoutRunning.value = false
  if (fa2Layout) {
    fa2Layout.kill()
    fa2Layout = null
  }
  if (sigma) {
    sigma.kill()
    sigma = null
  }
  if (graph) {
    graph.clear()
    graph = null
  }
}

const zoomIn = () => {
  if (sigma) {
    const camera = sigma.getCamera()
    // Stop any ongoing animation to get accurate state
    // camera.stop() // Not supported in all versions, let's rely on animate overriding
    
    // Zoom in (decrease ratio) with constraints
    const targetRatio = Math.max(camera.ratio / 1.5, 0.1) 
    camera.animate({ ratio: targetRatio }, { duration: 250 })
  }
}

const zoomOut = () => {
  if (sigma) {
    const camera = sigma.getCamera()
    
    // Zoom out (increase ratio) with constraints
    const targetRatio = Math.min(camera.ratio * 1.5, 5)
    camera.animate({ ratio: targetRatio }, { duration: 250 })
  }
}

const resetCamera = () => {
  if (sigma) {
    const camera = sigma.getCamera()
    // Reset to center (0,0) and default zoom (1)
    camera.animate({ x: 0, y: 0, ratio: 1, angle: 0 }, { duration: 500 })
  }
}

// Search functionality
watch(() => props.searchQuery, (query) => {
  if (!graph || !sigma) return
  
  if (!query) {
    // Reset colors and sizes
    graph.forEachNode((node, attributes) => {
      const baseColor = attributes.baseColor || attributes.color
      const baseSize = attributes.baseSize || attributes.size
      
      graph.setNodeAttribute(node, 'color', baseColor)
      graph.setNodeAttribute(node, 'size', baseSize)
    })
    sigma.refresh()
    return
  }

  const lowerQuery = query.toLowerCase()
  let foundNode = null

  graph.forEachNode((node, attributes) => {
    const label = (attributes.label || '').toLowerCase()
    
    // Always use baseSize as reference to avoid compounding size increases
    const baseSize = attributes.baseSize || attributes.size
    
    if (label.includes(lowerQuery)) {
      graph.setNodeAttribute(node, 'color', '#ff0000')
      graph.setNodeAttribute(node, 'size', baseSize * 1.5)
      
      // Save the first found node coordinates for camera focus
      if (!foundNode) {
        foundNode = { 
          x: attributes.x, 
          y: attributes.y,
          ratio: 0.5 // Zoom in to focus
        }
      }
    } else {
      const baseColor = attributes.baseColor || attributes.color
      graph.setNodeAttribute(node, 'color', baseColor + '60')
      graph.setNodeAttribute(node, 'size', baseSize) // Reset to normal size
    }
  })

  sigma.refresh()

  // Move camera to the found node
  if (foundNode) {
    const camera = sigma.getCamera()
    camera.animate(foundNode, { duration: 500 })
  }
})

onMounted(() => {
  nextTick(() => {
    // Ensure container has dimensions before initializing
    if (container.value && (container.value.clientWidth > 0 || container.value.clientHeight > 0)) {
      initGraph()
    } else {
      // Fallback if dimensions are not ready yet
      setTimeout(initGraph, 100)
    }
  })
})

onBeforeUnmount(() => {
  destroyGraph()
})

watch(() => props.graphData, () => {
  destroyGraph()
  initGraph()
}, { deep: true })

// Expose methods to parent
defineExpose({
  zoomIn,
  zoomOut,
  resetCamera
})
</script>

<style scoped>
/* Canvas will fill the container */
</style>
