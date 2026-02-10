<template>
  <div class="w-80 h-full bg-white border-r border-gray-200 flex flex-col shadow-lg">
    <!-- Header -->
    <div class="p-6 border-b border-gray-200">
      <h1 class="text-2xl font-bold text-gray-900">Gephi Web</h1>
      <p class="text-sm text-gray-500 mt-1">Network Graph Visualization</p>
    </div>

    <!-- Scrollable Content -->
    <div class="flex-1 overflow-y-auto">
      <!-- File Upload Section -->
      <div class="p-6 border-b border-gray-200">
        <h2 class="text-lg font-semibold text-gray-900 mb-3">Upload Data</h2>
        <div class="relative">
          <div v-if="isProcessing" class="absolute inset-0 bg-white/80 z-10 flex flex-col items-center justify-center rounded-lg border-2 border-primary-100">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mb-2"></div>
            <p class="text-sm font-medium text-primary-700">Analyzing Image...</p>
          </div>

          <div class="space-y-3">
            <label class="block">
              <span class="text-sm font-medium text-gray-700">File Format</span>
              <select 
                v-model="fileFormat" 
                class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 text-sm py-2 px-3 border"
              >
                <option value="json">JSON</option>
                <option value="csv">CSV (Source, Target)</option>
                <option value="image">Image (PNG/JPG) - Graph Extraction</option>
              </select>
            </label>

            <label class="block">
              <div class="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg hover:border-primary-400 transition-smooth cursor-pointer">
                <div class="space-y-1 text-center">
                  <svg 
                    class="mx-auto h-12 w-12 text-gray-400" 
                    stroke="currentColor" 
                    fill="none" 
                    viewBox="0 0 48 48"
                  >
                    <path 
                      d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" 
                      stroke-width="2" 
                      stroke-linecap="round" 
                      stroke-linejoin="round" 
                    />
                  </svg>
                  <div class="flex text-sm text-gray-600">
                    <span class="font-medium text-primary-600 hover:text-primary-500">
                      Upload file
                    </span>
                    <p class="pl-1">or drag and drop</p>
                  </div>
                  <p class="text-xs text-gray-500">
                    {{ fileFormat === 'image' ? 'PNG or JPG image' : fileFormat.toUpperCase() + ' file' }}
                  </p>
                </div>
              </div>
              <input 
                type="file" 
                class="hidden" 
                :accept="getAcceptFormat()"
                @change="handleFileUpload"
              />
            </label>

            <button 
              v-if="uploadedFiles.length === 0 && !isProcessing"
              @click="loadSampleData"
              class="w-full py-2 px-4 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-smooth text-sm font-medium"
            >
              Load Sample Data
            </button>
          </div>

          <!-- Uploaded Files List -->
          <div v-if="uploadedFiles.length > 0" class="mt-4">
            <h3 class="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Active Layers ({{ uploadedFiles.length }})</h3>
            <ul class="space-y-2 max-h-40 overflow-y-auto pr-1">
              <li v-for="(file, index) in uploadedFiles" :key="file.id" class="flex items-center justify-between p-2 bg-gray-50 rounded-md border border-gray-200 text-sm">
                <div class="flex items-center truncate">
                  <svg class="w-4 h-4 text-gray-400 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <span class="truncate text-gray-700 font-medium" :title="file.name">{{ file.name }}</span>
                </div>
                <button 
                  @click="removeFile(index)" 
                  class="ml-2 text-gray-400 hover:text-red-500 transition-colors p-1"
                  title="Remove file"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </li>
            </ul>
            <div class="mt-2 text-xs text-gray-400 text-right">
              Total: {{ stats.nodes || 0 }} nodes
            </div>
          </div>
        </div>
      </div>

      <!-- Search Section -->
      <div class="p-6 border-b border-gray-200">
        <h2 class="text-lg font-semibold text-gray-900 mb-3">Search Nodes</h2>
        <div class="relative">
          <input 
            type="text" 
            v-model="searchQuery"
            placeholder="Search by label..."
            class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
            @input="handleSearch"
          />
          <svg 
            class="absolute left-3 top-2.5 h-5 w-5 text-gray-400" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              stroke-linecap="round" 
              stroke-linejoin="round" 
              stroke-width="2" 
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" 
            />
          </svg>
        </div>
      </div>

      <!-- Statistics Section -->
      <div class="p-6 border-b border-gray-200">
        <h2 class="text-lg font-semibold text-gray-900 mb-3">Graph Statistics</h2>
        <div class="space-y-3">
          <div class="bg-gradient-to-r from-blue-50 to-blue-100 p-4 rounded-lg">
            <p class="text-sm text-blue-600 font-medium">Nodes</p>
            <p class="text-2xl font-bold text-blue-900">{{ stats.nodes || 0 }}</p>
          </div>
          <div class="bg-gradient-to-r from-green-50 to-green-100 p-4 rounded-lg">
            <p class="text-sm text-green-600 font-medium">Edges</p>
            <p class="text-2xl font-bold text-green-900">{{ stats.edges || 0 }}</p>
          </div>
          <div class="bg-gradient-to-r from-purple-50 to-purple-100 p-4 rounded-lg">
            <p class="text-sm text-purple-600 font-medium">Communities</p>
            <p class="text-2xl font-bold text-purple-900">{{ stats.communities || 0 }}</p>
          </div>
          <div class="bg-gradient-to-r from-orange-50 to-orange-100 p-4 rounded-lg">
            <p class="text-sm text-orange-600 font-medium">Avg Degree</p>
            <p class="text-2xl font-bold text-orange-900">{{ stats.avgDegree || 0 }}</p>
          </div>
          <div class="bg-gradient-to-r from-pink-50 to-pink-100 p-4 rounded-lg">
            <p class="text-sm text-pink-600 font-medium">Density</p>
            <p class="text-2xl font-bold text-pink-900">{{ stats.density || 0 }}</p>
          </div>
        </div>

        <div v-if="selectedNode" class="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
          <h3 class="text-sm font-semibold text-gray-900 mb-2">Selected Node</h3>
          <div class="space-y-1 text-sm">
            <p><span class="font-medium">Label:</span> {{ selectedNode.label }}</p>
            <p><span class="font-medium">Community:</span> {{ selectedNode.community }}</p>
            <p><span class="font-medium">Size:</span> {{ selectedNode.size?.toFixed(1) }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Controls Section -->
    <div class="p-6 border-t border-gray-200">
      <h2 class="text-lg font-semibold text-gray-900 mb-3">Controls</h2>
      <div class="flex gap-2">
        <button 
          @click="$emit('zoom-in')"
          class="flex-1 py-2 px-3 bg-gray-100 hover:bg-gray-200 rounded-md transition-smooth text-sm font-medium"
          title="Zoom In"
        >
          <svg class="w-5 h-5 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7" />
          </svg>
        </button>
        <button 
          @click="$emit('zoom-out')"
          class="flex-1 py-2 px-3 bg-gray-100 hover:bg-gray-200 rounded-md transition-smooth text-sm font-medium"
          title="Zoom Out"
        >
          <svg class="w-5 h-5 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM13 10H7" />
          </svg>
        </button>
        <button 
          @click="$emit('reset-camera')"
          class="flex-1 py-2 px-3 bg-gray-100 hover:bg-gray-200 rounded-md transition-smooth text-sm font-medium"
          title="Reset View"
        >
          <svg class="w-5 h-5 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import Papa from 'papaparse'
import { extractGraphFromImage, normalizeGraphData } from '../utils/imageToGraph'

const emit = defineEmits(['file-loaded', 'search', 'zoom-in', 'zoom-out', 'reset-camera'])

const props = defineProps({
  stats: {
    type: Object,
    default: () => ({})
  },
  selectedNode: {
    type: Object,
    default: null
  }
})

const fileFormat = ref('json')
const uploadedFiles = ref([]) // Array of { id, name, nodes, edges }
const searchQuery = ref('')
const isProcessing = ref(false)

const getAcceptFormat = () => {
  if (fileFormat.value === 'json') return '.json'
  if (fileFormat.value === 'csv') return '.csv'
  if (fileFormat.value === 'image') return 'image/png,image/jpeg,image/jpg'
  return '*'
}

// Merge all files into one graph
const mergeAndEmitGraph = () => {
  const mergedNodes = new Map()
  const mergedEdges = []

  uploadedFiles.value.forEach(file => {
    // Merge nodes (deduplicate by ID)
    file.nodes.forEach(node => {
      if (!mergedNodes.has(node.id)) {
        mergedNodes.set(node.id, { ...node })
      } else {
        // Optional: Merge attributes if node already exists
        const existing = mergedNodes.get(node.id)
        mergedNodes.set(node.id, { ...existing, ...node })
      }
    })

    // Merge edges
    mergedEdges.push(...file.edges)
  })

  emit('file-loaded', {
    nodes: Array.from(mergedNodes.values()),
    edges: mergedEdges
  })
}

const removeFile = (index) => {
  uploadedFiles.value.splice(index, 1)
  if (uploadedFiles.value.length === 0) {
    emit('file-loaded', null) // Clear graph
  } else {
    mergeAndEmitGraph()
  }
}

const handleFileUpload = async (event) => {
  const file = event.target.files[0]
  if (!file) return
  
  // Clear input value to allow same file upload again
  event.target.value = ''

  const newFileEntry = {
    id: Date.now(),
    name: file.name,
    nodes: [],
    edges: []
  }

  // Handle image files
  if (fileFormat.value === 'image') {
    try {
      isProcessing.value = true
      const rawGraphData = await extractGraphFromImage(file)
      const graphData = normalizeGraphData(rawGraphData)
      isProcessing.value = false
      
      if (graphData.nodes.length === 0) {
        alert('No nodes detected in the image.')
        return
      }

      newFileEntry.nodes = graphData.nodes
      newFileEntry.edges = graphData.edges
      uploadedFiles.value.push(newFileEntry)
      mergeAndEmitGraph()
    } catch (error) {
      isProcessing.value = false
      alert('Error processing image: ' + error.message)
    }
    return
  }

  // Handle JSON and CSV files
  const reader = new FileReader()

  reader.onload = (e) => {
    const content = e.target.result

    if (fileFormat.value === 'json') {
      try {
        const data = JSON.parse(content)
        if (data.nodes) newFileEntry.nodes = data.nodes
        if (data.edges) newFileEntry.edges = data.edges
        
        uploadedFiles.value.push(newFileEntry)
        mergeAndEmitGraph()
      } catch (error) {
        alert('Error parsing JSON file: ' + error.message)
      }
    } else if (fileFormat.value === 'csv') {
      Papa.parse(content, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          const nodes = new Map()
          const edges = []

          results.data.forEach((row) => {
            const source = (row.Source || row.source || '').trim()
            const target = (row.Target || row.target || '').trim()

            if (source && target) {
              if (!nodes.has(source)) nodes.set(source, { id: source, label: source })
              if (!nodes.has(target)) nodes.set(target, { id: target, label: target })
              edges.push({ source, target })
            }
          })

          newFileEntry.nodes = Array.from(nodes.values())
          newFileEntry.edges = edges
          uploadedFiles.value.push(newFileEntry)
          mergeAndEmitGraph()
        },
        error: (error) => {
          alert('Error parsing CSV file: ' + error.message)
        }
      })
    }
  }

  reader.readAsText(file)
}

const loadSampleData = () => {
  // Sample network data (Les Misérables characters)
  const sampleNodes = [
    { id: 'Myriel', label: 'Myriel' },
    { id: 'Napoleon', label: 'Napoleon' },
    { id: 'Valjean', label: 'Valjean' },
    { id: 'Fantine', label: 'Fantine' },
    { id: 'Cosette', label: 'Cosette' },
    { id: 'Javert', label: 'Javert' },
    { id: 'Thenardier', label: 'Thenardier' },
    { id: 'Gavroche', label: 'Gavroche' },
    { id: 'Marius', label: 'Marius' },
    { id: 'Eponine', label: 'Eponine' },
    { id: 'Enjolras', label: 'Enjolras' },
    { id: 'Combeferre', label: 'Combeferre' },
    { id: 'Courfeyrac', label: 'Courfeyrac' },
    { id: 'Bahorel', label: 'Bahorel' },
    { id: 'Bossuet', label: 'Bossuet' },
    { id: 'Joly', label: 'Joly' },
    { id: 'Grantaire', label: 'Grantaire' },
    { id: 'MotherPlutarch', label: 'Mother Plutarch' },
    { id: 'Gueulemer', label: 'Gueulemer' },
    { id: 'Babet', label: 'Babet' },
    { id: 'Claquesous', label: 'Claquesous' },
    { id: 'Montparnasse', label: 'Montparnasse' },
    { id: 'Toussaint', label: 'Toussaint' },
    { id: 'Gillenormand', label: 'Gillenormand' },
    { id: 'Magnon', label: 'Magnon' }
  ]

  const sampleEdges = [
    { source: 'Myriel', target: 'Napoleon' },
    { source: 'Myriel', target: 'Valjean' },
    { source: 'Valjean', target: 'Fantine' },
    { source: 'Valjean', target: 'Cosette' },
    { source: 'Valjean', target: 'Javert' },
    { source: 'Valjean', target: 'Thenardier' },
    { source: 'Fantine', target: 'Cosette' },
    { source: 'Thenardier', target: 'Cosette' },
    { source: 'Thenardier', target: 'Eponine' },
    { source: 'Thenardier', target: 'Gavroche' },
    { source: 'Cosette', target: 'Marius' },
    { source: 'Marius', target: 'Eponine' },
    { source: 'Marius', target: 'Enjolras' },
    { source: 'Marius', target: 'Courfeyrac' },
    { source: 'Enjolras', target: 'Combeferre' },
    { source: 'Enjolras', target: 'Courfeyrac' },
    { source: 'Enjolras', target: 'Bahorel' },
    { source: 'Enjolras', target: 'Bossuet' },
    { source: 'Enjolras', target: 'Joly' },
    { source: 'Enjolras', target: 'Grantaire' },
    { source: 'Combeferre', target: 'Courfeyrac' },
    { source: 'Combeferre', target: 'Bahorel' },
    { source: 'Combeferre', target: 'Bossuet' },
    { source: 'Combeferre', target: 'Joly' },
    { source: 'Courfeyrac', target: 'Bahorel' },
    { source: 'Courfeyrac', target: 'Bossuet' },
    { source: 'Courfeyrac', target: 'Joly' },
    { source: 'Courfeyrac', target: 'Grantaire' },
    { source: 'Courfeyrac', target: 'Gavroche' },
    { source: 'Bahorel', target: 'Bossuet' },
    { source: 'Bahorel', target: 'Joly' },
    { source: 'Bossuet', target: 'Joly' },
    { source: 'Bossuet', target: 'Grantaire' },
    { source: 'Joly', target: 'Grantaire' },
    { source: 'Eponine', target: 'Gavroche' },
    { source: 'Thenardier', target: 'Gueulemer' },
    { source: 'Thenardier', target: 'Babet' },
    { source: 'Thenardier', target: 'Claquesous' },
    { source: 'Thenardier', target: 'Montparnasse' },
    { source: 'Gueulemer', target: 'Babet' },
    { source: 'Gueulemer', target: 'Claquesous' },
    { source: 'Gueulemer', target: 'Montparnasse' },
    { source: 'Babet', target: 'Claquesous' },
    { source: 'Babet', target: 'Montparnasse' },
    { source: 'Claquesous', target: 'Montparnasse' },
    { source: 'Valjean', target: 'Toussaint' },
    { source: 'Marius', target: 'Gillenormand' },
    { source: 'Thenardier', target: 'Magnon' }
  ]

  const entry = {
    id: `sample-${Date.now()}`,
    name: 'Sample Data (Les Misérables)',
    nodes: sampleNodes,
    edges: sampleEdges
  }
  
  // Check if sample already loaded (by name prefix to allow reloading if needed but cleaner)
  const existing = uploadedFiles.value.find(f => f.name === 'Sample Data (Les Misérables)')
  if (!existing) {
      uploadedFiles.value.push(entry)
      mergeAndEmitGraph()
  }
}

let searchTimeout = null
const handleSearch = () => {
  if (searchTimeout) clearTimeout(searchTimeout)
  
  // If query is empty, emit immediately (no delay) for instant feedback
  if (!searchQuery.value) {
    emit('search', '')
    return
  }
  
  // Debounce for typing
  searchTimeout = setTimeout(() => {
    emit('search', searchQuery.value)
  }, 300)
}
</script>

<style scoped>
/* Component-specific styles */
</style>
