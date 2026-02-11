"use client";
import { ArrowRight2, CalendarTick, CardCoin, StatusUp } from "iconsax-react";
import Image from "next/image";
import { useRouter } from "next/navigation";

const QuickLinks = () => {
  const router = useRouter();

  const links = [
    {
      title: "Networth",
      description:
        "Check your financial Networth; what you own minus what you owe.",
      href: "/dashboard/calculator?type=net-worth",
      icon: "/assets/dollar-circle.svg",
    },
    {
      title: "Monthly cashflow",
      description:
        "Calculate your net monthly cashflow (inflows minus outflows).",
      href: "/dashboard/calculator?type=monthly-cash-flow",
      icon: <CardCoin size={88} color="#1772D4" variant="Linear" />,
    },
    {
      title: "Monthly expense ratio",
      description: "See the percentage of income spent on all expenses.",
      href: "/dashboard/calculator?type=monthly-expense-ratio",
      icon: "/assets/money-send.svg",
    },
    {
      title: "Monthly Loans EMI Ratio",
      description:
        "Determine the ratio of your monthly loan payments (EMI) to your income.",
      href: "/dashboard/calculator?type=monthly-emi-ratio",
      icon: <CalendarTick size={88} color="#862EBE" variant="Linear" />,
    },
    {
      title: "Monthly Savings Ratio",
      description:
        "Track the percentage of your monthly income that goes into savings.",
      href: "/dashboard/calculator?type=monthly-savings-ratio",
      icon: "/assets/money-recive.svg",
    },
    {
      title: "Monthly Investments Ratio",
      description:
        "Measure the percentage of your monthly income allocated to investments.",
      href: "/dashboard/calculator?type=monthly-investment-ratio",
      icon: <StatusUp size={88} color="#1772D4" variant="Linear" />,
    },
  ];

  console.log("hiii");
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 sm gap-4 border- border-black rounded-3xl p-4">
      {links.map((link) => (
        <div
          key={link.title}
          onClick={() => router.push(link.href)}
          className="relative bg-[#EFF1FE] rounded-2xl p-5 cursor-pointer  transition-all overflow-hidden"
        >
          {/* TOP ROW */}
          <div className="flex justify-between items-start mb-2">
            <h3 className="text-lg font-semibold text-[#32323E]">
              {link.title}
            </h3>
            <ArrowRight2 size={22} color="#32323E" />
          </div>

          {/* Description */}
          <p className="text-sm font-medium text-[#6A7878] mt-1 mb-10 w-[80%]">
            {link.description}
          </p>

          {/* LARGE ICON (BOTTOM-RIGHT) */}
          <div className="absolute -bottom-2 -right-2 opacity-90">
            {typeof link.icon === "string" ? (
              <Image src={link.icon} alt={link.title} width={92} height={92} />
            ) : (
              link.icon
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default QuickLinks;
