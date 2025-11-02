import React, { useState } from "react";
import { addDoc, collection } from "firebase/firestore";
import { db } from "../firebase";
import { X } from "lucide-react";

export default function AddPlaceForm({ onClose, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const CITIES = {
    "new-delhi": "New Delhi",
    "mumbai": "Mumbai",
    "bangalore": "Bangalore",
    "chennai": "Chennai",
    "kolkata": "Kolkata",
  };

  // Get current city from localStorage
  const getDefaultCity = () => {
    try {
      const saved = localStorage.getItem("accesshub_city");
      return saved && CITIES[saved] ? saved : "new-delhi";
    } catch (e) {
      return "new-delhi";
    }
  };

  const [formData, setFormData] = useState({
    name: "",
    categoryId: "restaurants",
    city: getDefaultCity(),
    location: "",
    description: "",
    rating: 4.0,
    reviews: 0,
    accessibilityFeatures: {
      wheelchairAccessible: false,
      parkingAvailable: false,
      accessibleRestrooms: false,
      brailleMenu: false,
      audioGuide: false,
      staffTraining: false,
    },
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "rating" || name === "reviews" ? parseFloat(value) : value,
    }));
  };

  const handleCheckboxChange = (feature) => {
    setFormData((prev) => ({
      ...prev,
      accessibilityFeatures: {
        ...prev.accessibilityFeatures,
        [feature]: !prev.accessibilityFeatures[feature],
      },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await addDoc(collection(db, "places"), formData);
      console.log("✅ Place added successfully!");
      setFormData({
        name: "",
        categoryId: "restaurants",
        city: getDefaultCity(),
        location: "",
        description: "",
        rating: 4.0,
        reviews: 0,
        accessibilityFeatures: {
          wheelchairAccessible: false,
          parkingAvailable: false,
          accessibleRestrooms: false,
          brailleMenu: false,
          audioGuide: false,
          staffTraining: false,
        },
      });
      onSuccess?.();
      onClose?.();
    } catch (err) {
      setError(err.message);
      console.error("Error adding place:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto border-4 border-indigo-200">
        <div className="sticky top-0 bg-gradient-to-r from-indigo-600 to-pink-600 text-white border-b-2 border-indigo-300 p-4 flex justify-between items-center shadow-md">
          <h2 className="text-xl font-bold">
            Add New Place
          </h2>
          <button
            onClick={onClose}
            className="text-white hover:bg-white/20 rounded-full p-1 transition-all duration-200 hover:scale-110"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 bg-gradient-to-br from-white to-indigo-50/20">
          {error && (
            <div className="bg-gradient-to-r from-red-50 to-pink-50 border-2 border-red-300 p-4 rounded-xl text-red-800 font-semibold shadow-lg">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <input
              type="text"
              name="name"
              placeholder="Place Name"
              value={formData.name}
              onChange={handleInputChange}
              className="col-span-2 p-3 border-2 border-indigo-200 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all"
              required
            />

            <select
              name="categoryId"
              value={formData.categoryId}
              onChange={handleInputChange}
              className="p-3 border-2 border-indigo-200 rounded-lg bg-white text-indigo-700 font-medium focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 cursor-pointer transition-all"
            >
              <option value="restaurants">Restaurant</option>
              <option value="hospitals">Hospital</option>
              <option value="malls">Mall</option>
              <option value="places">Visiting Place</option>
            </select>

            <select
              name="city"
              value={formData.city}
              onChange={handleInputChange}
              className="p-3 border-2 border-indigo-200 rounded-lg bg-white text-indigo-700 font-medium focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 cursor-pointer transition-all"
              required
            >
              {Object.entries(CITIES).map(([code, name]) => (
                <option key={code} value={code}>
                  {name}
                </option>
              ))}
            </select>

            <input
              type="text"
              name="location"
              placeholder="Location (e.g., Connaught Place)"
              value={formData.location}
              onChange={handleInputChange}
              className="col-span-2 p-3 border-2 border-indigo-200 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all"
              required
            />

            <input
              type="text"
              name="description"
              placeholder="Description"
              value={formData.description}
              onChange={handleInputChange}
              className="col-span-2 p-3 border-2 border-indigo-200 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all"
              required
            />

            <input
              type="number"
              name="rating"
              placeholder="Rating (0-5)"
              value={formData.rating}
              onChange={handleInputChange}
              min="0"
              max="5"
              step="0.1"
              className="p-3 border-2 border-indigo-200 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all"
            />

            <input
              type="number"
              name="reviews"
              placeholder="Number of Reviews"
              value={formData.reviews}
              onChange={handleInputChange}
              className="p-3 border-2 border-indigo-200 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all"
            />
          </div>

          <div className="border-t-2 border-indigo-200 pt-4">
            <h3 className="font-bold mb-4 text-indigo-900 flex items-center gap-2 text-lg">
              <span className="text-2xl">♿</span>
              Accessibility Features
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {Object.keys(formData.accessibilityFeatures).map((feature) => (
                <label
                  key={feature}
                  className={`flex items-center gap-3 cursor-pointer p-3 rounded-xl border-2 transition-all duration-200 transform hover:scale-105 ${
                    formData.accessibilityFeatures[feature]
                      ? "bg-gradient-to-r from-green-100 to-emerald-100 border-green-300 shadow-md"
                      : "bg-gradient-to-r from-gray-50 to-slate-50 border-gray-200 hover:border-indigo-200"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={formData.accessibilityFeatures[feature]}
                    onChange={() => handleCheckboxChange(feature)}
                    className="w-5 h-5 cursor-pointer accent-indigo-600"
                  />
                  <span className="text-sm font-semibold text-gray-700">
                    {feature.replace(/([A-Z])/g, " $1").trim()}
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-gradient-to-r from-indigo-600 to-pink-600 text-white p-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300 disabled:opacity-50 disabled:transform-none"
            >
              {loading ? "Adding..." : "✨ Add Place"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gradient-to-r from-gray-200 to-slate-200 text-gray-700 p-3 rounded-xl font-semibold hover:from-gray-300 hover:to-slate-300 transform hover:-translate-y-1 transition-all duration-300 shadow-md"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
