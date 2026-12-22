import type { Meta, StoryObj } from "@storybook/react-vite";
import { DateText } from "./date-text";

const meta = {
  title: "SACCO/DateText",
  component: DateText,
  args: { value: "2026-11-29", calendar: "ethiopian", locale: "en" },
  argTypes: {
    calendar: { control: "inline-radio", options: ["ethiopian", "gregorian"] },
    locale: { control: "inline-radio", options: ["en", "am"] },
  },
} satisfies Meta<typeof DateText>;

export default meta;
type Story = StoryObj<typeof meta>;

export const EthiopianEnglish: Story = {};
export const EthiopianAmharic: Story = { args: { locale: "am" } };
export const Gregorian: Story = { args: { calendar: "gregorian" } };
export const PagumeLeapDay: Story = { args: { value: "2023-09-11" } };
