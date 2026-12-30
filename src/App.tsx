import AppRouter from "./routes/AppRouter";
import { useEffect } from "react";
import { ensureCurrentMonthFees } from "./features/fees/services/fee.service";
import { getStudents } from "./features/students/services/student.service";

function App() {
  useEffect(() => {
    async function syncMonthlyFees() {
      try {
        const students = await getStudents();
        await ensureCurrentMonthFees(students);
      } catch (error) {
        console.error("Failed to sync monthly fees:", error);
      }
    }

    void syncMonthlyFees();

    const now = new Date();
    const nextMidnight = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + 1,
      0,
      0,
      5,
    );

    const midnightTimer = window.setTimeout(() => {
      void syncMonthlyFees();
    }, nextMidnight.getTime() - now.getTime());
    const monthlySyncInterval =
      window.setInterval(() => {
        void syncMonthlyFees();
      }, 60 * 60 * 1000);

    return () => {
      window.clearTimeout(midnightTimer);
      window.clearInterval(monthlySyncInterval);
    };
  }, []);

  return <AppRouter />;
}

export default App;
