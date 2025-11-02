import { useEffect, useState } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../firebase";

export const useFirebaseData = (collectionName, categoryFilter = null) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        let q;

        if (categoryFilter) {
          q = query(
            collection(db, collectionName),
            where("categoryId", "==", categoryFilter)
          );
        } else {
          q = collection(db, collectionName);
        }

        const querySnapshot = await getDocs(q);
        const documents = [];

        querySnapshot.forEach((doc) => {
          documents.push({
            id: doc.id,
            ...doc.data(),
          });
        });

        setData(documents);
        console.log(
          `✅ Fetched ${documents.length} documents from ${collectionName}`
        );
      } catch (err) {
        setError(err.message);
        console.error("Error fetching data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [collectionName, categoryFilter]);

  return { data, loading, error };
};
