"use client";
import { useDashboardContext } from "@/app/context/context";
import { Button, Popconfirm, Tooltip } from "antd";
import { Logout, Profile, User } from "iconsax-react";
import { handleLogout } from "@/app/helpers/logout";
import { useRouter } from "next/navigation";
import AddIncomeButton from "../common/AddIncomeButton";

const DashboardHeader = () => {
  const { fullName, panNumber } = useDashboardContext();
  const router = useRouter();

  return (
    <div className="absolute max-md:h-48 w-full top-0 h-56 left-0 rounded-b-3xl lg:rounded-b-none text-white pb-28 overflow-hidden">
      {/* Gradient background */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#111B22] to-[#2437b4]" />

      {/* Logo */}
      <div className="absolute inset-0 flex justify-end items-start">
        <img
          src="/assets/LOGO_B.svg"
          alt="logo"
          className="object-contain w-[55%] h-auto opacity-90 -translate-y-[55px] translate-x-[10px] md:w-[30%] md:-translate-y-[90px] md:translate-x-[20px]"
          onError={(e) => (e.target.style.display = "none")}
        />
      </div>

      {/* Foreground content */}
      <div className="relative flex justify-between items-center z-10 lg:px-0 px-6  max-w-7xl mx-auto">
        <div className="mt-8">
          <h1 className="text-2xl font-semibold">{fullName || "--"}</h1>
          <p className="text-sm font-normal text-[#EBEBF0]">
            {panNumber || "--"}
          </p>
        </div>

        <div className="flex items-center gap-5 mt-10">
          <AddIncomeButton />
          <Popconfirm
            title="Logout"
            description="Are you sure you want to logout?"
            okText="Yes"
            okButtonProps={{
              style: {
                backgroundColor: "#324CEA", // change YES button background
                // borderColor: "#324CEA",
                color: "white",
              },
            }}
            cancelText="No"
            placement="left"
            onConfirm={() => handleLogout(router)}
          >
            <div className="flex font-semibold items-center justify-center w-12 h-12 bg-white rounded-2xl cursor-pointer transition-all duration-200">
              <Logout size={32} color="#e62c07" />
            </div>
          </Popconfirm>
        </div>
      </div>
    </div>
  );
};

export default DashboardHeader;
