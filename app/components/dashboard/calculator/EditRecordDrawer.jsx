"use client";
import React, { useState, useEffect, useMemo } from "react";
import {
  Button,
  message,
  Drawer,
  Form,
  Input,
  InputNumber,
  Spin,
  Popconfirm,
  AutoComplete,
} from "antd";

import { CloseCircle, Trash } from "iconsax-react";
import clientApi from "@/app/helpers/ClientApi";
import getButtonText from "@/app/helpers/getButtonText";
import { handleApiError } from "@/app/helpers/ErrorHandling";
import GlobalTabs from "./TabOptions";

export default function EditRecordDrawer({
  open,
  onClose,
  placement,
  editItemId,
  isDesktop,
  finProfileValues,
  fetchFinancialData,
  tax, // Received from parent (user's backend tax profile)
}) {
  const [form] = Form.useForm();
  const [isLoading, setIsLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("asset");
  const [delLoading, setDelLoading] = useState(false);

  // Term State: 'long' or 'short'
  const [selectedTerm, setSelectedTerm] = useState("long");

  // Watch form values
  const nameValue = Form.useWatch("name", form);
  const customNameValue = Form.useWatch("customName", form);
  const amountValue = Form.useWatch("value", form);
  const xirrValue = Form.useWatch("xirr", form);

  // Find editing item
  const itemToEdit = useMemo(() => {
    if (!editItemId || !finProfileValues) return null;
    return finProfileValues.find((item) => item._id === editItemId) || null;
  }, [editItemId, finProfileValues]);

  // ---------------------------------------------------------
  // VALIDATION LOGIC
  // ---------------------------------------------------------
  const isInvestmentCategory =
    selectedCategory === "asset" || selectedCategory === "monthly investment";

  const isNameValid = nameValue === "Others" ? !!customNameValue : !!nameValue;

  const isFormValid = isInvestmentCategory
    ? isNameValid && !!amountValue && !!selectedCategory && !!xirrValue
    : !!nameValue && !!amountValue && !!selectedCategory;

  // ---------------------------------------------------------
  // PRE-FILL LOGIC
  // ---------------------------------------------------------
  useEffect(() => {
    if (itemToEdit && open) {
      // Pre-fill Form Fields
      form.setFieldsValue({
        category: itemToEdit.type,
        name: itemToEdit.name, // Note: If specific logic needed for "Others", might need parsing
        value: itemToEdit.value,
        xirr: itemToEdit.xirr,
      });

      // Set Local State
      setSelectedCategory(itemToEdit.type);

      // Pre-fill Term (Default to 'long' if missing)
      if (
        itemToEdit.type === "asset" ||
        itemToEdit.type === "monthly investment"
      ) {
        setSelectedTerm(itemToEdit.term || "long");
      }
    } else if (!open) {
      // Reset when closed
      form.resetFields();
      setSelectedTerm("long");
    }
  }, [itemToEdit, form, open]);

  // ---------------------------------------------------------
  // UPDATE LOGIC
  // ---------------------------------------------------------
  const handleUpdateRecord = async (values) => {
    if (!editItemId) return;
    setIsLoading(true);

    const finalName =
      values.name === "Others" ? values.customName : values.name;

    // --- TAX CALCULATION LOGIC (Same as Add Drawer) ---
    let calculatedTaxation = null;

    if (isInvestmentCategory) {
      const lowerName = finalName?.toLowerCase() || "";

      // 1. Mutual Funds & Gold -> Fixed 12.5%
      if (lowerName.includes("mutual fund") || lowerName.includes("gold")) {
        calculatedTaxation = 12.5;
      }
      // 2. Stocks & Everything else -> Use tax from backend data
      else {
        calculatedTaxation = tax;
      }
    }

    const payload = {
      type: selectedCategory,
      name: finalName,
      value: values.value,
      // Investment specific fields
      ...(isInvestmentCategory && {
        assetType: values.assetType, // Preserved if existing
        term: selectedTerm,
        inflation: 7, // Hardcoded constant
        taxation: calculatedTaxation,
        xirr: values.xirr,
      }),
    };

    try {
      await clientApi.put(`/financial-profile/items/${editItemId}`, payload);
      handleClose();
      fetchFinancialData(false);
    } catch (error) {
      console.error("Failed to update record:", error);
      message.error(error.message || "Failed to update record.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      setDelLoading(true);
      const res = await clientApi.delete(`/financial-profile/items/${id}`);
      fetchFinancialData(false);
      onClose();
    } catch (err) {
      handleApiError(err);
    } finally {
      setDelLoading(false);
    }
  };

  const handleClose = () => {
    form.resetFields();
    onClose();
  };

  return (
    <Drawer
      title={
        <div className="flex items-center justify-between w-full">
          <span className="text-lg font-semibold">Edit Record</span>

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
      height="70%"
      width={isDesktop ? 600 : "100%"}
      className={`edit-record-drawer relative ${
        isDesktop ? "" : "rounded-t-2xl"
      } `}
      closeIcon={false}
      destroyOnClose
    >
      {/* LOADER if item not yet loaded */}
      {!itemToEdit ? (
        <div className="flex justify-center items-center h-full">
          <Spin />
        </div>
      ) : (
        <div className={`${isDesktop ? "mt-6!" : ""}`}>
          <Form
            form={form}
            layout="vertical"
            onFinish={handleUpdateRecord}
            initialValues={{
              category: itemToEdit?.type,
              name: itemToEdit?.name,
              value: itemToEdit?.value,
            }}
          >
            <Form.Item
              label={
                <span className="text-[#32323E] text-base font-medium">
                  Select Category
                </span>
              }
              name="category"
            >
              <GlobalTabs
                value={selectedCategory}
                onChange={setSelectedCategory}
                variant="simple"
                disableTabsFiltering={true}
              />
            </Form.Item>

            {/* --- CONDITIONAL NAME INPUT --- */}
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
                  <span className="text-[#707175] font-medium">
                    Specify Name
                  </span>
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
                <span className="text-[#707175] font-medium">
                  Monetary Value
                </span>
              }
              name="value"
              rules={[{ required: true, message: "Please enter a value" }]}
            >
              <InputNumber
                size="large"
                type="number"
                style={{ width: "100%" }}
                placeholder="e.g., Rs. 1000"
                className="w-full rounded-lg! h-12!"
                prefix="₹"
              />
            </Form.Item>

            {/* --- XIRR INPUT (Investments Only) --- */}
            {isInvestmentCategory && (
              <Form.Item
                label={
                  <span className="text-[#707175] font-medium">XIRR (%)</span>
                }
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

            {/* --- TERM SECTION (Investments Only) --- */}
            {isInvestmentCategory && (
              <div className="pt-2 border-t border-gray-100 animate-fade-in mb-6">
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
                  transition-all duration-200 rounded-xl! h-12!
                  ${isFormValid ? "bg-[#324cea]!" : "bg-gray-300"}
                `}
              >
                {getButtonText(selectedCategory)}
              </Button>
            </Form.Item>
          </Form>

          <Popconfirm
            title="Are you sure you want to delete this?"
            description="This action cannot be undone."
            okButtonProps={{
              style: {
                backgroundColor: "#324CEA",
                color: "white",
              },
            }}
            okText="Yes"
            cancelText="Cancel"
            onConfirm={() => handleDelete(editItemId)}
          >
            <Button
              type="text"
              size="large"
              icon={<Trash size={22} color="red" />}
              className="mb-4! bg-red-50! text-red-500! rounded-lg! w-full! h-12!"
            >
              Delete
            </Button>
          </Popconfirm>
        </div>
      )}
    </Drawer>
  );
}
