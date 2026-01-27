"use client";
import clientApi from "@/app/helpers/ClientApi";
import { handleApiError } from "@/app/helpers/ErrorHandling";
import { Button, Drawer, Form, Input, InputNumber, AutoComplete } from "antd";
import { CloseCircle } from "iconsax-react";
import { useEffect, useState } from "react";
import GlobalTabs from "./TabOptions";

const getButtonText = (category) => {
  switch (category) {
    case "asset":
      return "Add an Asset";
    case "liability":
      return "Add a Liability";
    case "monthly income":
      return "Add Income";
    case "monthly investment":
      return "Add Investment";
    case "monthly expense":
      return "Add an Expense";
    default:
      return "Add Record";
  }
};

const AddRecordDrawer = ({
  open,
  onClose,
  placement,
  isDesktop,
  fetchFinancialData,
  selectedType,
  financialData, // Receive financialData to access default tax
}) => {
  const [form] = Form.useForm();
  const [isLoading, setIsLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(
    selectedType || "asset",
  );

  // Term State: 'long' or 'short'
  const [selectedTerm, setSelectedTerm] = useState("long");

  // Watch form values
  const nameValue = Form.useWatch("name", form);
  const customNameValue = Form.useWatch("customName", form);
  const amountValue = Form.useWatch("value", form);
  const xirrValue = Form.useWatch("xirr", form);

  // ---------------------------------------------------------
  // VALIDATION LOGIC
  // ---------------------------------------------------------

  const isInvestmentCategory =
    selectedCategory === "asset" || selectedCategory === "monthly investment";

  const isNameValid = nameValue === "Others" ? !!customNameValue : !!nameValue;

  const isFormValid = isInvestmentCategory
    ? isNameValid && !!amountValue && !!selectedCategory && !!xirrValue
    : !!nameValue && !!amountValue && !!selectedCategory;

  const handleAddRecord = async (values) => {
    setIsLoading(true);

    const finalName =
      values.name === "Others" ? values.customName : values.name;

    // --- TAX CALCULATION LOGIC ---
    let calculatedTax = 0;

    if (isInvestmentCategory) {
      const lowerName = finalName?.toLowerCase() || "";

      // 1. If Mutual Funds or Stocks -> Fixed 12.5%
      if (lowerName.includes("mutual fund") || lowerName.includes("stock")) {
        calculatedTax = 12.5;
      }
      // 2. Otherwise -> Use user's default tax slab from financialData
      else {
        // Access tax from financialData (adjust 'taxSlab' key if your backend uses a different name)
        // Default to 0 if data isn't available yet
        calculatedTax = financialData?.taxSlab || financialData?.taxation || 0;
      }
    }

    const payload = {
      type: selectedCategory,
      name: finalName,
      value: values.value,
      // Investment specific fields
      ...(isInvestmentCategory && {
        assetType: values.assetType,
        term: selectedTerm, // 'long' or 'short'
        inflation: 7, // Hardcoded as requested
        taxation: calculatedTax, // Calculated based on Name vs Profile
        xirr: values.xirr,
      }),
    };

    console.log("Payload:", payload); // Debugging

    try {
      await clientApi.post("/financial-profile/items", payload);
      handleClose();
      fetchFinancialData(false);
    } catch (error) {
      handleApiError(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    form.resetFields();
    setSelectedCategory("asset");
    setSelectedTerm("long");
    onClose();
  };

  useEffect(() => {
    if (open) {
      form.setFieldsValue({ category: selectedType || "asset" });
      setSelectedCategory(selectedType || "asset");
      // Reset term to default when opening
      if (selectedType === "asset" || selectedType === "monthly investment") {
        setSelectedTerm("long");
      }
    }
  }, [open, selectedType, form]);

  return (
    <Drawer
      title={
        <div className="flex items-center justify-between w-full">
          <span className="text-lg font-semibold">Add Record</span>
          <CloseCircle
            size={24}
            variant="Bold"
            color="black"
            className="text-red-500 cursor-pointer"
            onClick={onClose}
          />
        </div>
      }
      placement={placement}
      onClose={handleClose}
      open={open}
      width={isDesktop ? 580 : "100%"}
      height="70%"
      className={` ${isDesktop ? "" : "rounded-t-2xl"} `}
      closeIcon={false}
    >
      <Form form={form} layout="vertical" onFinish={handleAddRecord}>
        <Form.Item
          label={
            <span className="text-[#32323E] text-base font-medium">
              Select Category
            </span>
          }
          name="category"
          initialValue="asset"
        >
          <GlobalTabs
            value={selectedCategory}
            onChange={setSelectedCategory}
            variant="simple"
            disableTabsFiltering={false}
          />
        </Form.Item>

        {isInvestmentCategory ? (
          <Form.Item
            label={<span className="text-[#707175] font-medium">Name</span>}
            name="name"
            rules={[
              { required: true, message: "Please select or enter a name" },
            ]}
          >
            <AutoComplete
              size="large"
              placeholder={
                selectedCategory === "asset"
                  ? "Select or type Asset Name"
                  : "Select or type Investment Name"
              }
              allowClear
              className="rounded-lg! h-12! [&>.ant-select-selector]:rounded-lg! [&>.ant-select-selector]:h-12! [&>.ant-select-selector]:items-center"
              filterOption={(inputValue, option) =>
                option?.value
                  ?.toString()
                  .toUpperCase()
                  .includes(inputValue.toUpperCase())
              }
              options={[
                { value: "Savings Account" },
                { value: "Fixed Deposit" },
                { value: "Mutual Funds" },
                { value: "Stocks" },
                { value: "Gold" },
                { value: "Real Estate" },
                { value: "Others" },
              ]}
            />
          </Form.Item>
        ) : (
          <Form.Item
            label={<span className="text-[#707175] font-medium">Name</span>}
            name="name"
            rules={[{ required: true, message: "Please enter a name" }]}
          >
            <Input
              size="large"
              placeholder="e.g., House Rent, Groceries"
              className="rounded-lg! h-12!"
            />
          </Form.Item>
        )}

        {/* Custom Name Input if 'Others' is selected */}
        {nameValue === "Others" && (
          <Form.Item
            label={
              <span className="text-[#707175] font-medium">Specify Name</span>
            }
            name="customName"
            rules={[{ required: true, message: "Please specify the name" }]}
          >
            <Input
              size="large"
              placeholder="e.g., Crypto, Bonds"
              className="rounded-lg! h-12!"
            />
          </Form.Item>
        )}

        <Form.Item
          label={
            <span className="text-[#707175] font-medium">Monetary Value</span>
          }
          name="value"
          rules={[{ required: true, message: "Please enter a value" }]}
        >
          <InputNumber
            size="large"
            type="number"
            style={{ width: "100%" }}
            placeholder="e.g., Rs. 1000"
            className="rounded-lg! h-12!"
            prefix="₹"
          />
        </Form.Item>

        {/* XIRR INPUT */}
        {isInvestmentCategory && (
          <Form.Item
            label={<span className="text-[#707175] font-medium">XIRR (%)</span>}
            name="xirr"
            rules={[{ required: true, message: "Please enter XIRR" }]}
          >
            <InputNumber
              type="number"
              size="large"
              placeholder="e.g. 12"
              style={{ width: "100%" }}
              className="rounded-lg! h-12!"
              suffix="%"
            />
          </Form.Item>
        )}

        {/* TERM SECTION */}
        {isInvestmentCategory && (
          <div className="animate-fade-in space-y-4">
            <div className="pt-2 border-t border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-[#32323E] font-semibold text-base">
                  Investment Term
                </h3>
              </div>

              {/* Term Toggle */}
              <div className="mb-4">
                <span className="text-[#707175] font-medium block mb-2">
                  Select Term
                </span>
                <div className="bg-gray-100 p-1 rounded-xl flex gap-1 h-12">
                  <button
                    type="button"
                    onClick={() => setSelectedTerm("long")}
                    className={`flex-1 rounded-lg text-sm font-medium transition-all duration-200 ${
                      selectedTerm === "long"
                        ? "bg-[#1e293b] text-white shadow-sm"
                        : "text-gray-500 hover:bg-gray-200"
                    }`}
                  >
                    Long Term
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedTerm("short")}
                    className={`flex-1 rounded-lg text-sm font-medium transition-all duration-200 ${
                      selectedTerm === "short"
                        ? "bg-[#1e293b] text-white shadow-sm"
                        : "text-gray-500 hover:bg-gray-200"
                    }`}
                  >
                    Short Term
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        <Form.Item className={isDesktop ? "mt-10!" : "mt-8!"}>
          <Button
            type="primary"
            htmlType="submit"
            size="large"
            block
            loading={isLoading}
            disabled={!isFormValid}
            className={`
                rounded-xl! h-14! transition-all duration-200
                ${
                  isFormValid
                    ? "bg-[#324CEA]! cursor-pointer"
                    : "bg-gray-300 cursor-not-allowed text-white"
                }
              `}
          >
            {getButtonText(selectedCategory)}
          </Button>
        </Form.Item>
      </Form>
    </Drawer>
  );
};

export default AddRecordDrawer;
