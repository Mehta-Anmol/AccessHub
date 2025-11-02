import React, { useEffect, useMemo, useState } from "react";
import { MapPin, Star, Heart, Eye, Loader, Search, Plus, MessageSquare } from "lucide-react";
import { useFirebaseData } from "./hooks/useFirebaseData";
import { doc, updateDoc, increment } from "firebase/firestore";
import { db } from "./firebase";

// Major Indian Cities
const CITIES = {
  "new-delhi": { name: "New Delhi", code: "new-delhi" },
  "mumbai": { name: "Mumbai", code: "mumbai" },
  "bangalore": { name: "Bangalore", code: "bangalore" },
  "chennai": { name: "Chennai", code: "chennai" },
  "kolkata": { name: "Kolkata", code: "kolkata" },
};

export default function AccessibilityPlatform({ onAddPlaceClick }) {
  // Get initial city from localStorage or default to New Delhi
  const [activeCity, setActiveCity] = useState(() => {
    try {
      const saved = localStorage.getItem("accesshub_city");
      return saved && CITIES[saved] ? saved : "new-delhi";
    } catch (e) {
      return "new-delhi";
    }
  });
  const [activeCategory, setActiveCategory] = useState("restaurants");
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("relevance");
  const [favorites, setFavorites] = useState(() => {
    try {
      const raw = localStorage.getItem("accesshub_favs");
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  });

  // Fetch data from Firebase
  const {
    data: firebasePlaces,
    loading,
    error,
  } = useFirebaseData("places", activeCategory);

  // Categories
  const categories = {
    restaurants: { name: "Restaurants", icon: "🍽️" },
    hospitals: { name: "Hospitals", icon: "🏥" },
    malls: { name: "Malls", icon: "🛍️" },
    places: { name: "Visiting Places", icon: "🎪" },
  };

  // Use Firebase data if available, otherwise show empty
  const currentPlaces = useMemo(() => firebasePlaces || [], [firebasePlaces]);

  // Persist favorites and city to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("accesshub_favs", JSON.stringify(favorites));
    } catch (e) {
      // ignore
    }
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem("accesshub_city", activeCity);
    } catch (e) {
      // ignore
    }
  }, [activeCity]);

  // Close modal with Escape key
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setSelectedPlace(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Filter and sort places based on city, search and sort settings
  const filteredPlaces = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    // Filter by city first
    let list = currentPlaces.filter((p) => {
      // Normalize city names for comparison
      const placeCity = (p.city || "").toLowerCase().trim();
      const activeCityName = CITIES[activeCity]?.name.toLowerCase() || activeCity.toLowerCase();
      return placeCity === activeCityName || 
             placeCity === activeCity ||
             placeCity.includes(activeCityName) ||
             activeCityName.includes(placeCity);
    });

    // Then filter by search term
    if (term) {
      list = list.filter((p) => {
        return (
          (p.name && p.name.toLowerCase().includes(term)) ||
          (p.location && p.location.toLowerCase().includes(term)) ||
          (p.description && p.description.toLowerCase().includes(term))
        );
      });
    }

    // Sort
    if (sortBy === "rating") {
      list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (sortBy === "reviews") {
      list.sort((a, b) => (b.reviews || 0) - (a.reviews || 0));
    }

    return list;
  }, [currentPlaces, activeCity, searchTerm, sortBy]);

  const toggleFavorite = (id) => {
    setFavorites((prev) => {
      const copy = { ...prev };
      if (copy[id]) delete copy[id];
      else copy[id] = true;
      return copy;
    });
  };

  const [isAddingReview, setIsAddingReview] = useState(null);

  const handleAddReview = async (placeId) => {
    if (!window.confirm("Add a review for this place?")) {
      return;
    }

    setIsAddingReview(placeId);
    try {
      const placeRef = doc(db, "places", placeId);
      await updateDoc(placeRef, {
        reviews: increment(1)
      });
      
      // Update the selected place's review count optimistically
      if (selectedPlace && selectedPlace.id === placeId) {
        setSelectedPlace({
          ...selectedPlace,
          reviews: (selectedPlace.reviews || 0) + 1
        });
      }
      
      // Refresh the page after a short delay to show updated data
      setTimeout(() => {
        window.location.reload();
      }, 500);
    } catch (err) {
      console.error("Error updating review count:", err);
      alert("Failed to add review. Please try again.");
    } finally {
      setIsAddingReview(null);
    }
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: "var(--bg-secondary)" }}>
      {/* Fixed Header Bar */}
      <header className="header-bar">
        <div className="header-content">
          <h1 className="header-title">AccessHub</h1>
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <select
              value={activeCity}
              onChange={(e) => setActiveCity(e.target.value)}
              className="city-select"
              aria-label="Select city"
            >
              {Object.entries(CITIES).map(([code, city]) => (
                <option key={code} value={code}>
                  {city.name}
                </option>
              ))}
            </select>
            <button
              onClick={onAddPlaceClick}
              className="btn-primary"
              aria-label="Add new place"
              style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}
            >
              <Plus size={18} />
              <span>Add Place</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="main-content">
        {/* Search and Sort Section */}
        <div style={{ marginBottom: "2rem" }}>
          <div className="search-sort-container">
            <div className="search-wrapper">
              <Search className="search-icon" size={20} />
              <input
                type="text"
                aria-label="Search places"
                placeholder="Search by name, location or description"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>
            
            <div style={{ 
              display: "flex", 
              alignItems: "center", 
              gap: "0.75rem",
              flexShrink: 0
            }}>
              <label htmlFor="sort-select" style={{ 
                fontSize: "0.9375rem", 
                fontWeight: "500", 
                color: "var(--text-secondary)",
                whiteSpace: "nowrap"
              }}>
                Sort:
              </label>
              <select
                id="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="sort-select"
              >
                <option value="relevance">Relevance</option>
                <option value="rating">Top rated</option>
                <option value="reviews">Most reviews</option>
              </select>
            </div>
          </div>

          {/* Category Pills */}
          <div className="category-pills">
            {Object.entries(categories).map(([key, category]) => (
              <button
                key={key}
                onClick={() => setActiveCategory(key)}
                className={`category-pill ${activeCategory === key ? "active" : ""}`}
                aria-pressed={activeCategory === key}
              >
                <span>{category.icon}</span>
                <span>{category.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div style={{ 
            display: "flex", 
            justifyContent: "center", 
            alignItems: "center", 
            minHeight: "300px",
            flexDirection: "column",
            gap: "1rem"
          }}>
            <Loader size={40} className="animate-spin" style={{ color: "var(--primary)" }} />
            <p style={{ color: "var(--text-secondary)", fontSize: "1rem", fontWeight: "500" }}>
              Loading places...
            </p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div style={{
            backgroundColor: "#fef2f2",
            border: "1px solid #fecaca",
            borderRadius: "var(--radius)",
            padding: "1rem 1.25rem",
            marginBottom: "2rem"
          }}>
            <p style={{ color: "#991b1b", fontWeight: "600", margin: "0 0 0.5rem 0" }}>
              Error: {error}
            </p>
            <p style={{ color: "#dc2626", fontSize: "0.875rem", margin: 0 }}>
              Make sure you added data to Firebase Firestore
            </p>
          </div>
        )}

        {/* Places Grid */}
        {!loading && filteredPlaces.length > 0 && (
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
            gap: "1.5rem",
            marginBottom: "3rem"
          }}>
            {filteredPlaces.map((place) => (
              <div
                key={place.id}
                onClick={() => setSelectedPlace(place)}
                style={{
                  backgroundColor: "var(--card)",
                  borderRadius: "var(--radius)",
                  boxShadow: "var(--shadow)",
                  overflow: "hidden",
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                  border: "1px solid var(--border)"
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = "var(--shadow-md)";
                  e.currentTarget.style.transform = "translateY(-2px)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = "var(--shadow)";
                  e.currentTarget.style.transform = "translateY(0)";
                }}
              >
                <div style={{
                  padding: "1.5rem",
                  borderBottom: "1px solid var(--border)"
                }}>
                  <div style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    marginBottom: "1rem"
                  }}>
                    <h3 style={{
                      fontSize: "1.125rem",
                      fontWeight: "600",
                      color: "var(--text-primary)",
                      margin: 0,
                      flex: 1
                    }}>
                      {place.name}
                    </h3>
                    <button
                      aria-label={favorites[place.id] ? "Remove favorite" : "Add favorite"}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(place.id);
                      }}
                      style={{
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        padding: "0.25rem",
                        color: favorites[place.id] ? "#ef4444" : "var(--muted)",
                        marginLeft: "0.5rem"
                      }}
                    >
                      <Heart
                        size={20}
                        fill={favorites[place.id] ? "#ef4444" : "none"}
                      />
                    </button>
                  </div>
                  
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    marginBottom: "0.75rem",
                    color: "var(--text-secondary)",
                    fontSize: "0.875rem"
                  }}>
                    <MapPin size={16} />
                    <span>{place.location}</span>
                  </div>
                  
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    marginBottom: "0.75rem"
                  }}>
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        size={16}
                        fill={i < Math.floor(place.rating) ? "#fbbf24" : "none"}
                        style={{
                          color: i < Math.floor(place.rating) ? "#fbbf24" : "#e5e7eb"
                        }}
                      />
                    ))}
                    <span style={{
                      fontSize: "0.875rem",
                      color: "var(--text-secondary)",
                      marginLeft: "0.25rem"
                    }}>
                      ({place.reviews} reviews)
                    </span>
                  </div>
                  
                  <p style={{
                    fontSize: "0.875rem",
                    color: "var(--text-secondary)",
                    lineHeight: "1.5",
                    margin: 0
                  }}>
                    {place.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredPlaces.length === 0 && currentPlaces.length > 0 && (
          <div style={{
            textAlign: "center",
            padding: "4rem 2rem"
          }}>
            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>🔍</div>
            <p style={{
              fontSize: "1.25rem",
              fontWeight: "600",
              color: "var(--text-primary)",
              margin: "0 0 0.5rem 0"
            }}>
              No places found matching your search
            </p>
            <p style={{
              fontSize: "0.9375rem",
              color: "var(--text-secondary)",
              margin: 0
            }}>
              Try adjusting your search term or filters
            </p>
          </div>
        )}
        {!loading && filteredPlaces.length === 0 && currentPlaces.length === 0 && !error && (
          <div style={{
            textAlign: "center",
            padding: "4rem 2rem"
          }}>
            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>🏙️</div>
            <p style={{
              fontSize: "1.25rem",
              fontWeight: "600",
              color: "var(--text-primary)",
              margin: "0 0 0.5rem 0"
            }}>
              No places found in {CITIES[activeCity]?.name || activeCity}
            </p>
            <p style={{
              fontSize: "0.9375rem",
              color: "var(--text-secondary)",
              margin: 0
            }}>
              Add some places to Firebase for this city to see them here
            </p>
          </div>
        )}

        {/* Detailed View Modal */}
        {selectedPlace && (
          <div 
            className="animate-fadeIn"
            style={{
              position: "fixed",
              inset: 0,
              backgroundColor: "rgba(0, 0, 0, 0.5)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "1rem",
              zIndex: 50
            }}
            onClick={() => setSelectedPlace(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                backgroundColor: "var(--card)",
                borderRadius: "var(--radius)",
                boxShadow: "var(--shadow-md)",
                maxWidth: "42rem",
                width: "100%",
                maxHeight: "80vh",
                overflowY: "auto",
                display: "flex",
                flexDirection: "column"
              }}
            >
              <div style={{
                padding: "1.5rem",
                borderBottom: "1px solid var(--border)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}>
                <h2 style={{
                  fontSize: "1.5rem",
                  fontWeight: "700",
                  color: "var(--text-primary)",
                  margin: 0
                }}>
                  {selectedPlace.name}
                </h2>
                <button
                  onClick={() => setSelectedPlace(null)}
                  style={{
                    background: "none",
                    border: "none",
                    fontSize: "1.5rem",
                    cursor: "pointer",
                    color: "var(--muted)",
                    padding: "0.25rem",
                    lineHeight: 1
                  }}
                  aria-label="Close modal"
                >
                  ✕
                </button>
              </div>
              
              <div style={{ padding: "1.5rem" }}>
                <div style={{ marginBottom: "2rem" }}>
                  <h3 style={{
                    fontSize: "1.125rem",
                    fontWeight: "600",
                    color: "var(--text-primary)",
                    marginBottom: "1rem"
                  }}>
                    ♿ Accessibility Features
                  </h3>
                  {selectedPlace.accessibilityFeatures ? (
                    <div style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
                      gap: "0.75rem"
                    }}>
                      {Object.entries(selectedPlace.accessibilityFeatures).map(
                        ([feature, available]) => (
                          <div
                            key={feature}
                            style={{
                              padding: "0.75rem 1rem",
                              borderRadius: "var(--radius)",
                              backgroundColor: available ? "#d1fae5" : "var(--bg-secondary)",
                              color: available ? "#065f46" : "var(--text-secondary)",
                              border: `1px solid ${available ? "#86efac" : "var(--border)"}`,
                              display: "flex",
                              alignItems: "center",
                              gap: "0.5rem"
                            }}
                          >
                            {available ? (
                              <Heart size={18} fill="#10b981" style={{ color: "#10b981" }} />
                            ) : (
                              <Eye size={18} style={{ color: "var(--muted)" }} />
                            )}
                            <span style={{
                              fontSize: "0.875rem",
                              fontWeight: "500"
                            }}>
                              {feature.replace(/([A-Z])/g, " $1").trim()}
                            </span>
                          </div>
                        )
                      )}
                    </div>
                  ) : (
                    <p style={{ color: "var(--text-secondary)" }}>
                      No accessibility features listed
                    </p>
                  )}
                </div>
                
                <div style={{
                  paddingTop: "1.5rem",
                  borderTop: "1px solid var(--border)",
                }}>
                  <div style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.5rem",
                    fontSize: "0.9375rem",
                    marginBottom: "1.5rem"
                  }}>
                    <p style={{ margin: 0, color: "var(--text-primary)" }}>
                      <strong>Rating:</strong> {selectedPlace.rating}/5.0
                    </p>
                    <p style={{ margin: 0, color: "var(--text-primary)" }}>
                      <strong>Reviews:</strong> {selectedPlace.reviews || 0}
                    </p>
                  </div>
                  
                  {/* Add Review Button */}
                  <button
                    onClick={() => handleAddReview(selectedPlace.id)}
                    className="btn-primary"
                    disabled={isAddingReview === selectedPlace.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      width: "100%",
                      justifyContent: "center",
                      opacity: isAddingReview === selectedPlace.id ? 0.6 : 1
                    }}
                  >
                    {isAddingReview === selectedPlace.id ? (
                      <>
                        <Loader size={18} className="animate-spin" />
                        <span>Adding Review...</span>
                      </>
                    ) : (
                      <>
                        <MessageSquare size={18} />
                        <span>Add a Review</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Data Source Note - Bottom */}
        <div style={{
          marginTop: "3rem",
          paddingTop: "2rem",
          borderTop: "1px solid var(--border)",
          textAlign: "center"
        }}>
          <p style={{
            fontSize: "0.8125rem",
            color: "var(--muted)",
            margin: 0
          }}>
            <strong>Data Source:</strong> Firebase Firestore
            {loading && <span> (Loading...)</span>}
          </p>
        </div>
      </main>
    </div>
  );
}
