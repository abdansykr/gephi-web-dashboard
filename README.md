# Gephi Web - Network Graph Visualization Dashboard

Dashboard web interaktif untuk visualisasi network graph yang memiliki estetika dan performa identik dengan aplikasi Gephi.

![Gephi Web Dashboard](https://img.shields.io/badge/Vue.js-3.4-4FC08D?style=for-the-badge&logo=vue.js&logoColor=white)
![Sigma.js](https://img.shields.io/badge/Sigma.js-v3-FF6B6B?style=for-the-badge)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)

## ✨ Fitur Utama

### 🎨 Rendering Engine
- **Sigma.js v3** dengan WebGL untuk performa tinggi
- Mampu menangani **ribuan nodes** dengan smooth rendering
- **Graphology** untuk graph data structure yang powerful

### 🔄 Layout Algorithm
- **ForceAtlas2** - Algoritma layout yang sama dengan Gephi
- Automatic node positioning dengan gravitasi dan repulsi
- Real-time layout computation di client-side

### 🎯 Fitur Interaktif
- **Upload Center**: Support JSON dan CSV (Source, Target) format
- **Interactive Canvas**: 
  - Zoom dengan mouse wheel
  - Pan dengan drag
  - Drag individual nodes
- **Dynamic Labeling**: Label size proporsional dengan node degree
- **Highlight on Hover**: Automatic dimming untuk nodes yang tidak terhubung
- **Cluster Coloring**: Louvain Community Detection untuk automatic clustering

### 🎨 Desain UI Modern
- Clean white background
- Curved edges untuk koneksi antar nodes
- Glassmorphism effects
- Gradient statistics cards
- Modern typography (Inter font)
- Responsive sidebar controls

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ dan npm

### Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

Server akan berjalan di `http://localhost:3000`

## 📊 Format Data

### JSON Format
```json
{
  "nodes": [
    { "id": "node1", "label": "Node 1" },
    { "id": "node2", "label": "Node 2" }
  ],
  "edges": [
    { "source": "node1", "target": "node2" }
  ]
}
```

### CSV Format
```csv
Source,Target
node1,node2
node2,node3
node1,node3
```

## 🎮 Cara Penggunaan

1. **Upload Data**
   - Pilih format file (JSON atau CSV)
   - Upload file atau klik "Load Sample Data" untuk demo

2. **Explore Graph**
   - Scroll untuk zoom in/out
   - Drag untuk pan canvas
   - Hover pada node untuk highlight neighbors
   - Klik node untuk melihat detail

3. **Search Nodes**
   - Gunakan search box untuk mencari node berdasarkan label
   - Node yang match akan di-highlight merah

4. **Lihat Statistik**
   - Nodes count
   - Edges count
   - Communities (Louvain clustering)
   - Average degree
   - Graph density

## 🏗️ Struktur Project

```
gephiWeb/
├── src/
│   ├── components/
│   │   ├── GraphCanvas.vue      # Core Sigma.js visualization
│   │   └── Sidebar.vue          # Controls & statistics
│   ├── App.vue                  # Main application
│   ├── main.js                  # Vue entry point
│   └── style.css                # Global styles
├── index.html                   # HTML template
├── package.json                 # Dependencies
├── vite.config.js               # Vite configuration
├── tailwind.config.js           # Tailwind CSS config
└── postcss.config.js            # PostCSS config
```

## 🔧 Dependencies

### Core
- **vue**: ^3.4.21 - Progressive JavaScript framework
- **vite**: ^5.2.0 - Next generation frontend tooling

### Graph Visualization
- **sigma**: ^3.0.0-beta.29 - WebGL graph rendering library
- **graphology**: ^0.25.4 - Graph data structure library
- **graphology-layout-forceatlas2**: ^0.10.1 - ForceAtlas2 layout
- **graphology-communities-louvain**: ^2.0.1 - Community detection

### Utilities
- **papaparse**: ^5.4.1 - CSV parser
- **tailwindcss**: ^3.4.3 - Utility-first CSS framework

## 🎨 Customization

### Mengubah Warna Communities
Edit array `COLORS` di `GraphCanvas.vue`:
```javascript
const COLORS = [
  '#e74c3c', '#3498db', '#2ecc71', // ... tambahkan warna
]
```

### Adjust ForceAtlas2 Settings
Edit konfigurasi di `GraphCanvas.vue`:
```javascript
fa2Layout = new FA2Layout(graph, {
  settings: {
    gravity: 0.05,        // Gravitasi pusat
    scalingRatio: 10,     // Jarak antar nodes
    slowDown: 2,          // Kecepatan konvergensi
    // ... settings lainnya
  }
})
```

## 📈 Performance Tips

1. **Untuk graph besar (>1000 nodes)**:
   - Aktifkan `barnesHutOptimize: true` di ForceAtlas2
   - Kurangi `labelRenderedSizeThreshold` untuk hide small labels

2. **Layout optimization**:
   - Sesuaikan `iterations` di ForceAtlas2 settings
   - Gunakan timeout yang lebih lama untuk graph kompleks

## 🛠️ Teknologi Stack

- **Frontend Framework**: Vue.js 3 (Composition API)
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Graph Rendering**: Sigma.js v3 + WebGL
- **Graph Library**: Graphology
- **Layout Algorithm**: ForceAtlas2
- **Community Detection**: Louvain Algorithm

## 📝 License

MIT License - Bebas digunakan untuk project personal maupun komersial.

## 🤝 Contributing

Contributions are welcome! Silakan buat pull request atau open issue untuk suggestions.

## 📧 Support

Jika ada pertanyaan atau issue, silakan buat GitHub issue.

---

**Built with ❤️ using Vue.js 3 and Sigma.js v3**
