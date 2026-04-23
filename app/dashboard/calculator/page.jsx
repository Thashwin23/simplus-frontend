"use client";
import { Button, Card, Spin, Statistic, Table, Tag } from "antd";
import { Suspense, useEffect, useMemo, useState } from "react";

import AddRecordDrawer from "@/app/components/dashboard/calculator/AddRecordDrawer";
import EditRecordDrawer from "@/app/components/dashboard/calculator/EditRecordDrawer";
import clientApi from "@/app/helpers/ClientApi";
import { Add, ArrowLeft, Edit2 } from "iconsax-react";
import { useRouter, useSearchParams } from "next/navigation";
import GlobalTabs from "@/app/components/dashboard/calculator/TabOptions";

import formatCurrency from "@/app/utils/calculator-page/formatCurrency";
import { getDynamicCardContent } from "@/app/utils/calculator-page/getDynamicCardContent";
import { prepareProfileData } from "@/app/utils/calculator-page/prepareProfileData";
import AddIncomeButton from "@/app/components/dashboard/common/AddIncomeButton";
import { useDashboardContext } from "@/app/context/context";

const formatValue = (value, type) => {
  const number = Number(value || 0);

  // Ratio → always percentage
  if (type?.toLowerCase().includes("ratio")) {
    return `${number.toFixed(2)}%`;
  }

  // Currency → always ₹
  if (type?.toLowerCase().includes("currency")) {
    return formatCurrency(number);
  }

  // Default → show plain number
  return number;
};

const NetworthCalculator = () => {
  const { tax, setTax } = useDashboardContext();
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlQueryType = searchParams.get("type"); // [GEMINI] Get the type from the URL

  const [profileData, setProfileData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedType, setSelectedType] = useState("");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editDrawerOpen, setEditDrawerOpen] = useState(false);
  const [ListId, setListId] = useState("");
  const [isSticky, setIsSticky] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  console.log(selectedType, "cccd side");

  //   const [filteredValues, setFilteredValues] = useState([]);
  // const [totalValue, setTotalValue] = useState(0);

  console.log("hiii");

  // [GEMINI] --- ALL HOOKS MOVED TO TOP (BEFORE EARLY RETURN) ---

  //fetch financial data

  const fetchFinancialData = async (showLoader = true) => {
    if (showLoader) setIsLoading(true);

    try {
      const response = await clientApi.get("/financial-profile");
      setTax(response?.data?.applicable_tax_rate);
      const enrichedProfile = prepareProfileData(response?.data?.profile);

      setProfileData(enrichedProfile);
    } catch (error) {
      console.error("Error fetching financial data:", error);
    } finally {
      if (showLoader) setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFinancialData(true);
  }, []);

  useEffect(() => {
    const typeParam = searchParams.get("type");

    const typeMap = {
      "net-worth": "asset",
      "monthly-cash-flow": "monthly income",
      "monthly-expense-ratio": "monthly expense",
      "monthly-emi-ratio": "monthly income", // 👈 important
      "monthly-savings-ratio": "monthly investment", // 👈 important
      "monthly-investment-ratio": "monthly investment",
    };

    if (typeMap[typeParam]) {
      setSelectedType(typeMap[typeParam]);
    } else {
      setSelectedType("asset");
    }
  }, [searchParams]);

  // Sticky header logic
  useEffect(() => {
    if (!isLoading) {
      const mainContent = document.getElementById("main-content");
      if (!mainContent) return;

      const handleScroll = () => {
        const scrollTop = mainContent.scrollTop;
        setIsSticky(scrollTop > 10);
      };

      mainContent.addEventListener("scroll", handleScroll);
      return () => mainContent.removeEventListener("scroll", handleScroll);
    }
  }, [isLoading]);

  // Effect to check screen size for drawer placement
  useEffect(() => {
    const handleResize = () => {
      setIsDesktop(window.innerWidth >= 768); // 768px is Tailwind's 'md' breakpoint
    };

    handleResize(); // Set initial value on mount
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Memoized values to calculate counts and filtered list
  const { filteredValues, counts, hasData } = useMemo(() => {
    const values = profileData?.finProfileValues || [];
    const counts = {
      asset: 0,
      liability: 0,
      "monthly income": 0,
      "monthly expense": 0,
      "monthly investment": 0,
    };
    values.forEach((item) => {
      if (counts.hasOwnProperty(item.type)) {
        counts[item.type]++;
      }
    });
    const filtered = values.filter((item) => item.type === selectedType);
    const hasData = values.length > 0;
    return { filteredValues: filtered, counts, hasData };
  }, [profileData, selectedType]);

  const totalValue = filteredValues?.reduce(
    (sum, item) => sum + Number(item.value || 0),
    0,
  );

  // Memoized dynamic content for the main card
  const dynamicCardContent = useMemo(
    () => getDynamicCardContent(profileData, urlQueryType),
    [profileData, urlQueryType],
  );

  // useEffect(() => {
  //   if (!dynamicCardContent?.description) return;

  //   const desc = dynamicCardContent.description.toLowerCase();

  //   const typeMap = [
  //     { key: "asset", match: "asset" },
  //     { key: "liability", match: "liability" },
  //     { key: "monthly income", match: "monthly income" },
  //     { key: "monthly expense", match: "monthly expense" },
  //     { key: "monthly investment", match: "monthly investment" },
  //   ];

  //   const matchedType = typeMap.find((t) => desc.includes(t.match))?.key;

  //   if (matchedType && matchedType !== selectedType) {
  //     setSelectedType(matchedType);
  //   }
  // }, [dynamicCardContent?.description]);

  const getTotalLabel = () => {
    switch (urlQueryType) {
      case "monthly-emi-ratio":
        return "Net Monthly Income";

      case "monthly-savings-ratio":
        return "Total Monthly Investment";

      case "monthly-investment-ratio":
        return "Total Monthly Investment";

      case "monthly-expense-ratio":
        return "Total Monthly Expense";

      case "monthly-cash-flow":
        return "Net Monthly Income";

      default:
        return `Total ${
          selectedType.charAt(0).toUpperCase() + selectedType.slice(1)
        } Values`;
    }
  };

  // Early return for loading state (NOW SAFE)
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <Spin size="large" />
      </div>
    );
  }

  // --- Helper Functions ---

  const handleEditDrawerOpen = (id) => {
    setEditDrawerOpen(true);
    setListId(id);
  };

  //table data
  const columns = [
    {
      title: "Asset Name",
      dataIndex: "name",
      key: "name",
      render: (text, record) => (
        <>
          <div>{text}</div>
          <div className="text-gray-500 text-sm">{record.subName}</div>
        </>
      ),
    },
    {
      title: "Current Value",
      dataIndex: "value",
      key: "value",
      render: (val) => (
        <b>₹{Math.round(Number(val)).toLocaleString("en-IN")}</b>
      ),
    },
    {
      title: "XIRR",
      dataIndex: "xirr",
      key: "xirr",
      render: (val) => (
        <span className="text-blue-600 font-semibold">{val}%</span>
      ),
    },
    {
      title: "Taxation",
      dataIndex: "taxation",
      key: "taxation",
      render: (val, record) => {
        const xirr = record?.xirr;

        // If taxation missing → show link
        if (val == null) {
          return (
            <a
              href="/dashboard/home"
              className="text-blue-600 text-sm cursor-pointer"
              style={{ textDecoration: "underline" }}
            >
              Calculate Tax
            </a>
          );
        }

        if (xirr == null) {
          return "--";
        }

        const taxValue = xirr * (val / 100);

        return (
          <div>
            <div className="font-medium">{taxValue.toFixed(2)}%</div>
            <div className="text-gray-500 text-xs">({val}% of XIRR)</div>
          </div>
        );
      },
    },
    {
      title: "Inflation",
      dataIndex: "inflation",
      key: "inflation",
      render: (val) => `${val}%`,
    },
    {
      title: "Real Rate of Return",
      key: "realReturn",
      render: (_, record) => {
        const xirr = record?.xirr;
        const tax = record?.taxation;
        const inflation = record?.inflation;

        if (xirr == null || tax == null || inflation == null) {
          return (
            <>
              <div style={{ fontWeight: 500 }}>--</div>
              <Tag color="default" style={{ borderRadius: 999 }}>
                No Data
              </Tag>
            </>
          );
        }

        const taxValue = xirr * (tax / 100);
        const real = xirr - taxValue - inflation;
        const realValue = real.toFixed(2);

        let color = "red";
        let label = "Danger Zone";

        if (real > 0) {
          color = "green";
          label = "Safe Zone";
        }

        return (
          <div className="flex items-center gap-3">
            <div style={{ fontWeight: 600, color }}>{realValue}%</div>
            <Tag
              color={color}
              style={{
                borderRadius: "9999px",
                padding: "0 10px",
                fontWeight: 500,
              }}
            >
              {label}
            </Tag>
          </div>
        );
      },
    },
    {
      title: "Edit",
      key: "action",
      render: (_, record) => (
        <Button
          type="text"
          icon={<Edit2 size={20} color="black" />}
          onClick={() => handleEditDrawerOpen(record._id)}
        />
      ),
    },
  ];

  // --- Render ---

  return (
    <div className="h-dvh flex flex-col bg-gray-100">
      {/* --- Sticky/Static Header --- */}
      <div
        className={`
          w-full z-30 transition-colors
          ${isSticky ? "sticky top-0 bg-white shadow-sm" : "bg-transparent"} 
        `}
      >
        <div
          className={`
            relative flex items-center justify-between
            ${isDesktop ? "mx-auto pr-6 pl-6" : "mx-auto px-6"}
            max-w-6xl mx-auto pt-5 pb-4 
          `}
        >
          {/* LEFT ICON (Wrapped in z-10 to stay clickable) */}
          <div className="z-10 shrink-0">
            <Button
              type="primary"
              icon={<ArrowLeft size={28} color="black" className="mt-1!" />}
              onClick={() => router.back()}
              className="bg-white! rounded-xl! w-9! h-9!"
            />
          </div>

          {/* TITLE (Absolutely Centered) */}
          {/* absolute left-1/2 -translate-x-1/2 puts it in the TRUE center */}
          <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none">
            <h1
              className={`
                text-base font-bold transition-opacity whitespace-nowrap
                ${isSticky ? "opacity-100 text-black" : "opacity-0"}
              `}
            >
              {dynamicCardContent.label}
            </h1>
          </div>

          {/* RIGHT ICONS (Wrapped in z-10 to stay clickable) */}
          <div className="z-10 flex items-center gap-3 flex-shrink-0">
            {/* Note: Ensure AddIncomeButton handles mobile responsiveness internally (e.g., hiding text on small screens) */}
            {/* <AddIncomeButton /> */}
            {hasData && (
              <Button
                type="primary"
                icon={
                  <img
                    src="/assets/download.svg"
                    className="w-7 h-7"
                    alt="Download"
                  />
                }
                className="bg-white! rounded-xl! w-9! h-9! flex items-center justify-center"
              />
            )}
          </div>
        </div>
      </div>

      {/* --- Main Scrolling Content --- */}
      <main id="main-content" className="flex-1 overflow-y-auto -mt-20">
        {/* Blue Header Section */}
        <div className="relative rounded-b-3xl text-white p-14 pb-34 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-[#111B22] to-[#2437b4]" />
          <div className="absolute inset-0 flex justify-end items-start z-0">
            <img
              src="/assets/LOGO_B.svg"
              alt="logo"
              className="object-contain w-[60%] h-auto   opacity-90 translate-y-[10px] translate-x-[10px] md:w-[30%] md:translate-y-[-90px] md:translate-x-[20px]"
              onError={(e) => (e.target.style.display = "none")}
            />
          </div>
        </div>

        {/* Content Area (Overlapping card + tabs + list) */}
        <div className="p-6  -mt-24 z-10 relative md:max-w-6xl md:mx-auto">
          {/* Overlapping Card (SS1 & SS3) */}
          <Card className="rounded-2xl! border-0">
            <div className="text-center py-1">
              {hasData ? (
                <>
                  <p className="text-base text-[#32323E] font-bold mr-6 ">
                    {dynamicCardContent.label}
                  </p>
                  {/* Value and Tag */}
                  <div className="flex items-center justify-center gap-4 flex-wrap mb-2 mt-1">
                    <span
                      className={`text-4xl max-md:text-3xl! font-bold`}
                      style={{
                        color: dynamicCardContent?.status?.color || "#1f2937",
                        fontSize: "2.4rem",
                        fontWeight: 700,
                      }}
                    >
                      {formatValue(
                        dynamicCardContent.value,
                        dynamicCardContent.type,
                      )}
                    </span>

                    {/* [GEMINI] Render Dynamic Tag */}
                    {dynamicCardContent.status && (
                      <Tag
                        color={dynamicCardContent.status.color}
                        className="border-0 rounded-xl! px-3! py-1! text-white font-semibold text-sm flex items-center justify-center "
                        style={{
                          backgroundColor: dynamicCardContent.status.color,
                          color: "white",
                        }}
                      >
                        {dynamicCardContent.status.label}
                      </Tag>
                    )}
                  </div>
                  {/* [GEMINI] Action Text (Green) - Only if Danger */}
                  {dynamicCardContent.status?.label === "Danger zone" &&
                    dynamicCardContent.actionText && (
                      <div className="flex w-full justify-center">
                        <p className="text-sm font-bold text-green-600 mb-1 px-4 max-md:px-0 w-[55%] max-md:w-full text-center ">
                          {dynamicCardContent.actionText}
                        </p>
                      </div>
                    )}
                  <p className="text-sm font-medium  max-md:font-semibold text-[#707175] ">
                    {dynamicCardContent.description}
                  </p>
                  <p className="text-sm font-medium  max-md:font-semibold text-gray-700 ">
                    {dynamicCardContent?.formulaValues}
                  </p>
                </>
              ) : (
                <>
                  <p className="text-base font-bold text-gray-700 mb-4 capitalize">
                    {/* [GEMINI] Changed this to show the selected tab */}
                    Total {selectedType}
                  </p>
                  <button
                    onClick={() => setIsDrawerOpen(true)}
                    className={`flex items-center gap-2 px-4 h-12 rounded-2xl text-lg font-semibold border border-dashed border-[#324CEA] text-[#324CEA] ${
                      isDesktop ? "mx-auto" : "ml-20!"
                    }`}
                  >
                    <Add size={28} color="#324CEA" />
                    Add Record
                  </button>
                  <p className="text-sm font-medium text-gray-400 mt-4">
                    In order to calculate your total networth, add your first{" "}
                    {selectedType}.
                  </p>
                </>
              )}
            </div>
          </Card>

          {/* --- Tab Filters (SS1 & SS3) --- */}
          <div className="flex justify-between items-center">
            <GlobalTabs
              value={selectedType}
              onChange={setSelectedType}
              variant="stat"
              hasData={hasData}
              counts={counts}
              disableTabsFiltering={true}
              description={dynamicCardContent.description}
            />

            {hasData && isDesktop && (
              <Button
                type="primary"
                size="large"
                icon={<Add size={24} color="white" />}
                onClick={() => setIsDrawerOpen(true)}
                className="w-36!  z-10 py-4! px-2! bg-[#02BA5D]! rounded-xl h-14"
              >
                Add Record
              </Button>
            )}
          </div>

          {hasData && filteredValues.length > 0 && (
            <div className="bg-white rounded-2xl p-4 mb-4 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <p className="text-md text-gray-500">{getTotalLabel()} :</p>
                <p className="text-xl font-bold text-black">
                  {formatCurrency(totalValue)}
                </p>
              </div>
            </div>
          )}

          {/* --- List Area (SS3) --- */}
          {hasData ? (
            <div className="bg-white rounded-2xl p-4">
              {filteredValues.length > 0 ? (
                selectedType === "asset" ||
                selectedType === "monthly investment" ? (
                  <Table
                    columns={columns}
                    dataSource={filteredValues}
                    pagination={false}
                    rowKey="_id"
                    // [GEMINI] Added scroll prop here
                    scroll={{ x: "max-content" }}
                    rowClassName={(record, index) =>
                      index % 2 === 0 ? "bg-white" : "bg-gray-50"
                    }
                    bordered={false}
                  />
                ) : (
                  // Default list view for other types
                  <ul className="divide-y divide-gray-200">
                    {filteredValues.map((item) => (
                      <li
                        key={item._id}
                        className="flex justify-between items-center py-3"
                      >
                        <span className="text-base font-medium! text-black">
                          {item.name}
                        </span>
                        <div className="flex items-center gap-3">
                          <span className="text-base font-semibold! text-black">
                            {formatCurrency(item.value)}
                          </span>
                          <Button
                            type="text"
                            shape="circle"
                            icon={<Edit2 size={20} color="black" />}
                            onClick={() => handleEditDrawerOpen(item?._id)}
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                )
              ) : (
                <p className="text-center text-gray-500 py-10">
                  No records found for this category.
                </p>
              )}
            </div>
          ) : (
            <p className="text-center font-medium text-[#707175] mt-25">
              Your current {selectedType}s will appear here
              <br />
              once you add an entry.
            </p>
          )}
        </div>
      </main>

      {/* --- Floating Add Button (SS3) --- */}
      <div className="w-full flex justify-end pr-8 pb-8 items-center">
        {hasData && !isDesktop && (
          <Button
            type="primary"
            size="large"
            icon={<Add size={28} color="white" />}
            onClick={() => setIsDrawerOpen(true)}
            className="w-38! text-base! z-10 bg-[#02BA5D]! rounded-xl! h-14!"
          >
            Add Record
          </Button>
        )}
      </div>
      {/* --- Drawer --- */}
      <AddRecordDrawer
        open={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        // [GEMINI] Pass placement prop
        placement={isDesktop ? "right" : "bottom"}
        isDesktop={isDesktop}
        selectedType={selectedType}
        financialData={profileData}
        tax={tax}
        fetchFinancialData={fetchFinancialData}
      />
      <EditRecordDrawer
        finProfileValues={profileData?.finProfileValues}
        editItemId={ListId}
        open={editDrawerOpen}
        onClose={() => setEditDrawerOpen(false)}
        // [GEMINI] Pass placement prop
        placement={isDesktop ? "right" : "bottom"}
        isDesktop={isDesktop}
        fetchFinancialData={fetchFinancialData}
      />
    </div>
  );
};

// [GEMINI] --- Main Page Export ---
// Wrap the component in Suspense to support useSearchParams
export default function NetworthPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-dvh flex-col bg-gray-100 items-center justify-center">
          <Spin size="large" />
        </div>
      }
    >
      <NetworthCalculator />
    </Suspense>
  );
}
