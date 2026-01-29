"use client";
import { useState } from "react";
import { Button } from "antd";
import { Add } from "iconsax-react";
import AddIncomeModal from "./AddIncomeModal";
import { useDashboardContext } from "@/app/context/context";

// Added 'financialData' to props to access the data object
export default function AddIncomeButton({ fetchFinancialData }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { tax, setTax } = useDashboardContext();

  // Check 'isGiven' inside the financialData object
  // using ?. to safely access it in case financialData is not yet loaded
  if (tax !== null && tax !== undefined) {
    // return null; // tax exists → don't show button
  }

  return (
    <>
      <Button
        size="large"
        onClick={() => setIsModalOpen(true)}
        className={`
          bg-white! text-black!
          flex items-center justify-center
          h-9! w-9! rounded-lg! p-0! md:w-auto! md:rounded-xl! md:px-6!
        `}
      >
        <div className="flex items-center gap-2">
          {/* Icon is always visible */}
          <Add size={32} color="black" />

          {/* Text is hidden on mobile, visible on md+ screens */}
          <span className="hidden md:inline font-medium">Add Income</span>
        </div>
      </Button>

      <AddIncomeModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        fetchFinancialData={fetchFinancialData}
      />
    </>
  );
}
