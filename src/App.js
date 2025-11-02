import React, { useState } from "react";
import AccessibilityPlatform from "./AccessibilityPlatform";
import AddPlaceForm from "./components/AddPlaceForm";
import { Plus } from "lucide-react";

function App() {
  const [showAddForm, setShowAddForm] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleAddPlaceSuccess = () => {
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <div>
      <AccessibilityPlatform 
        key={refreshKey} 
        onAddPlaceClick={() => setShowAddForm(true)}
      />

      {showAddForm && (
        <AddPlaceForm
          onClose={() => setShowAddForm(false)}
          onSuccess={handleAddPlaceSuccess}
        />
      )}
    </div>
  );
}

export default App;
