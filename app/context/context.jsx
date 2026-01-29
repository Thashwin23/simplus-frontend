"use client";
import { createContext, useContext, useEffect, useRef, useState } from "react";

const DashboardContext = createContext();

export const DashboardProvider = ({ children }) => {
  const [fullName, setFullName] = useState("");
  const [panNumber, setPanNumber] = useState("");
  const [tax, setTax] = useState("");

  useEffect(() => {
    const savedName = localStorage.getItem("full_name");
    const savedPan = localStorage.getItem("pan_number");

    if (savedName) setFullName(savedName);
    if (savedPan) setPanNumber(savedPan);
  }, []);

  return (
    <DashboardContext.Provider
      value={{
        fullName,
        tax,
        setTax,
        panNumber,
        setFullName,
        setPanNumber,
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
};

export const useDashboardContext = () => useContext(DashboardContext);
