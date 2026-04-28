import './App.css';
import MainComponent from './components/MainComponent';
import ModelViewer from './components/ModelViewer';
import ARViewer from './components/ARViewer';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

function App() {
  return (
    <Router>
      <Routes>
        {/* Homepage */}
        <Route path="/" element={<MainComponent />} />
        
        {/* Model Viewer Pages */}
        <Route path="/model-viewer1" element={<ModelViewer modelPath="/assets/butterfly.glb" />} />
        <Route path="/model-viewer2" element={<ModelViewer modelPath="/assets/podium.glb" />} />
        <Route path="/model-viewer3" element={<ModelViewer modelPath="/assets/neonringani.glb" />} />
        <Route path="/model-viewer4" element={<ModelViewer modelPath="/assets/map_pin.glb" />} />
        <Route path="/model-viewer5" element={<ModelViewer modelPath="/assets/location_01.glb" />} />
        
        {/* AR Viewer Pages */}
        <Route path="/ar/model-viewer1" element={<ARViewer modelPath="/assets/butterfly.glb" />} />
        <Route path="/ar/model-viewer2" element={<ARViewer modelPath="/assets/podium.glb" />} />
        <Route path="/ar/model-viewer3" element={<ARViewer modelPath="/assets/neonringani.glb" />} />
        <Route path="/ar/model-viewer4" element={<ARViewer modelPath="/assets/map_pin.glb" />} />
        <Route path="/ar/model-viewer5" element={<ARViewer modelPath="/assets/location_01.glb" />} />
      </Routes>
    </Router>
  );
}

export default App;