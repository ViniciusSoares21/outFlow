import { debtsApi } from "../lib/api";
import { useEffect } from "react";

const Home = () => {
  useEffect(() => {
    const fetchDebts = async () => {
      try {
        const debts = await debtsApi.list();
        console.log("Debts:", debts);
      } catch (error) {
        console.error("Error fetching debts:", error);
      }
    };

        fetchDebts();
    }, []); 
  return (
    <div>
      <h1>Home Page</h1>
      <p>Welcome to the home page!</p>
    </div>
  );
};

export default Home;