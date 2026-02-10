<template>
  <div class="w-full h-screen flex overflow-hidden bg-gray-50">
    <!-- Sidebar -->
    <Sidebar 
      :stats="graphStats"
      :selected-node="selectedNode"
      @file-loaded="handleFileLoaded"
      @search="handleSearch"
      @zoom-in="handleZoomIn"
      @zoom-out="handleZoomOut"
      @reset-camera="handleResetCamera"
    />

    <!-- Main Canvas Area -->
    <div class="flex-1 relative">
      <!-- Header Bar -->
      <div class="absolute top-0 left-0 right-0 z-10 p-4">
        <div class="glass rounded-lg p-3 shadow-md">
          <div class="flex items-center justify-between">
            <div class="flex items-center space-x-3">
              <div class="flex items-center space-x-2">
                <div class="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                <span class="text-sm font-medium text-gray-700">
                  {{ graphData ? 'Graph Loaded' : 'No Graph' }}
                </span>
              </div>
              <div v-if="graphData" class="text-sm text-gray-600">
                | ForceAtlas2 Layout
              </div>
            </div>
            <div class="flex items-center space-x-2 text-xs text-gray-500">
              <kbd class="px-2 py-1 bg-white rounded border border-gray-300">Scroll</kbd>
              <span>to zoom</span>
              <kbd class="px-2 py-1 bg-white rounded border border-gray-300">Drag</kbd>
              <span>to pan</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Graph Canvas -->
      <div class="w-full h-full">
        <GraphCanvas 
          v-if="graphData"
          ref="graphCanvas"
          :graph-data="graphData"
          :search-query="searchQuery"
          @stats-updated="handleStatsUpdated"
          @node-clicked="handleNodeClicked"
        />
        
        <!-- Empty State -->
        <div v-else class="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
          <div class="text-center">
            <svg 
              class="mx-auto h-24 w-24 text-gray-300 mb-4" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                stroke-linecap="round" 
                stroke-linejoin="round" 
                stroke-width="1.5" 
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" 
              />
            </svg>
            <h2 class="text-2xl font-semibold text-gray-700 mb-2">
              Welcome to Gephi Web
            </h2>
            <p class="text-gray-500 mb-6 max-w-md">
              Upload your network graph data or load sample data to start visualizing
            </p>
            <div class="flex items-center justify-center space-x-4 text-sm text-gray-600">
              <div class="flex items-center space-x-2">
                <svg class="w-5 h-5 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                </svg>
                <span>WebGL Rendering</span>
              </div>
              <div class="flex items-center space-x-2">
                <svg class="w-5 h-5 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                </svg>
                <span>ForceAtlas2</span>
              </div>
              <div class="flex items-center space-x-2">
                <svg class="w-5 h-5 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                </svg>
                <span>Louvain Clustering</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Floating Info Panel -->
      <div 
        v-if="selectedNode" 
        class="absolute bottom-6 right-6 glass rounded-lg p-4 shadow-lg max-w-xs"
      >
        <div class="flex items-start justify-between mb-2">
          <h3 class="text-sm font-semibold text-gray-900">Node Details</h3>
          <button 
            @click="selectedNode = null"
            class="text-gray-400 hover:text-gray-600 transition-smooth"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div class="space-y-2 text-sm">
          <div>
            <span class="text-gray-600">Label:</span>
            <span class="ml-2 font-medium text-gray-900">{{ selectedNode.label }}</span>
          </div>
          <div>
            <span class="text-gray-600">Community:</span>
            <span class="ml-2 font-medium text-gray-900">{{ selectedNode.community }}</span>
          </div>
          <div>
            <span class="text-gray-600">Color:</span>
            <span 
              class="ml-2 inline-block w-4 h-4 rounded-full border border-gray-300"
              :style="{ backgroundColor: selectedNode.color }"
            ></span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import GraphCanvas from './components/GraphCanvas.vue'
import Sidebar from './components/Sidebar.vue'

const graphData = ref(null)
const graphStats = ref({})
const searchQuery = ref('')
const selectedNode = ref(null)
const graphCanvas = ref(null)

const handleFileLoaded = (data) => {
  graphData.value = data
  selectedNode.value = null
}

const handleStatsUpdated = (stats) => {
  graphStats.value = stats
}

const handleSearch = (query) => {
  searchQuery.value = query
}

const handleNodeClicked = ({ node, attributes }) => {
  selectedNode.value = {
    id: node,
    ...attributes
  }
}

const handleZoomIn = () => {
  if (graphCanvas.value) {
    graphCanvas.value.zoomIn()
  }
}

const handleZoomOut = () => {
  if (graphCanvas.value) {
    graphCanvas.value.zoomOut()
  }
}

const handleResetCamera = () => {
  if (graphCanvas.value) {
    graphCanvas.value.resetCamera()
  }
}
</script>

<style scoped>
@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

.animate-pulse {
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}
</style>
