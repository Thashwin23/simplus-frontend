"use client";
import clientApi from "@/app/helpers/ClientApi";
import { handleApiError } from "@/app/helpers/ErrorHandling";
import { Button, Form, InputNumber, Modal } from "antd";
import { useState } from "react";

const AddIncomeModal = ({ open, onClose, fetchFinancialData }) => {
  const [form] = Form.useForm();
  const [isLoading, setIsLoading] = useState(false);
  const [taxRegime, setTaxRegime] = useState("new");

  const handleSubmit = async (values) => {
    setIsLoading(true);
    const payload = {
      annual_income: values.annualIncome,
      tax_regime: taxRegime,
    };

    try {
      // Adjust the endpoint to match your actual backend route
      await clientApi.put("/financial-profile/tax", payload);
      form.resetFields();
      setTaxRegime("new");
      if (fetchFinancialData) fetchFinancialData();
      onClose();
    } catch (error) {
      handleApiError(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    setTaxRegime("new");
    onClose();
  };

  return (
    <Modal
      open={open}
      onCancel={handleCancel}
      footer={null}
      centered
      title={
        <span className="text-lg font-semibold text-[#32323E]">
          Income & Tax Details
        </span>
      }
      className="[&>.ant-modal-content]:rounded-2xl! [&>.ant-modal-content]:p-6!"
      width={450}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        className="mt-6"
        initialValues={{
          taxRegime: "new",
        }}
      >
        {/* Annual Income Input */}
        <Form.Item
          label={
            <span className="text-[#707175] font-medium">Annual Income</span>
          }
          name="annualIncome"
          rules={[{ required: true, message: "Please enter annual income" }]}
        >
          <InputNumber
            size="large"
            placeholder="e.g. 12,00,000"
            style={{ width: "100%" }}
            className="rounded-lg! h-12! flex items-center"
            prefix="₹"
            formatter={(value) =>
              `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
            }
            parser={(value) => value?.replace(/\$\s?|(,*)/g, "")}
          />
        </Form.Item>

        {/* Tax Regime Selector */}
        <div className="mb-8">
          <span className="text-[#707175] font-medium block mb-2">
            Select Tax Regime
          </span>
          <div className="bg-gray-100 p-1 rounded-xl flex gap-1 h-12">
            <button
              type="button"
              onClick={() => setTaxRegime("old")}
              className={`flex-1 rounded-lg text-sm font-medium transition-all duration-200 ${
                taxRegime === "old"
                  ? "bg-[#1e293b] text-white shadow-sm"
                  : "text-gray-500 hover:bg-gray-200"
              }`}
            >
              Old Regime
            </button>
            <button
              type="button"
              onClick={() => setTaxRegime("new")}
              className={`flex-1 rounded-lg text-sm font-medium transition-all duration-200 ${
                taxRegime === "new"
                  ? "bg-[#1e293b] text-white shadow-sm"
                  : "text-gray-500 hover:bg-gray-200"
              }`}
            >
              New Regime
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button
            size="large"
            block
            onClick={handleCancel}
            className="h-12! rounded-xl! font-medium"
          >
            Cancel
          </Button>
          <Button
            type="primary"
            htmlType="submit"
            size="large"
            block
            loading={isLoading}
            className="bg-[#324CEA]! h-12! rounded-xl! font-medium"
          >
            Save Details
          </Button>
        </div>
      </Form>
    </Modal>
  );
};

export default AddIncomeModal;
