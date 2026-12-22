import type { Meta, StoryObj } from "@storybook/react-vite";
import { MoneyText } from "./money-text";

const meta = {
  title: "SACCO/MoneyText",
  component: MoneyText,
  args: { value: "1250000.50", locale: "en" },
  argTypes: { locale: { control: "inline-radio", options: ["en", "am"] } },
} satisfies Meta<typeof MoneyText>;

export default meta;
type Story = StoryObj<typeof meta>;

export const English: Story = {};
export const Amharic: Story = { args: { locale: "am" } };
export const Negative: Story = { args: { value: "-40.00" } };
export const WithoutCurrency: Story = { args: { withCurrency: false } };
