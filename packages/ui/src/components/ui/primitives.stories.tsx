import type { Meta, StoryObj } from "@storybook/react-vite";
import { FeedbackGroup, InputsGroup, NavigationGroup, type Overlay, OverlaysGroup } from "../gallery/primitives-gallery";

/** shadcn primitives (base-nova style on Base UI), added with the CLI. Each group in English and Amharic. */
const meta = { title: "Primitives" } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const both = (Group: typeof InputsGroup) =>
  function Both() {
    return (
      <div className="grid gap-8 md:grid-cols-2">
        <Group locale="en" />
        <Group locale="am" />
      </div>
    );
  };

export const ActionsAndInputs: Story = { render: both(InputsGroup) };
export const Feedback: Story = { render: both(FeedbackGroup) };
export const NavigationAndLayout: Story = { render: both(NavigationGroup) };
const overlay = (o: Overlay, locale: "en" | "am" = "en"): Story => ({ render: () => <OverlaysGroup locale={locale} open={[o]} /> });
export const SelectOpen = overlay("select");
export const ComboboxOpen = overlay("combobox");
export const PopoverOpen = overlay("popover");
export const TooltipOpen = overlay("tooltip");
export const MenuOpen = overlay("menu");
export const DialogOpen = overlay("dialog");
export const DialogAmharic = overlay("dialog", "am");
export const AlertDialogOpen = overlay("alertDialog");
export const SheetAmharic = overlay("sheet", "am");
