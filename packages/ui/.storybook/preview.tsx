import type { Preview } from "@storybook/react-vite";
import "@fontsource-variable/noto-sans";
import "@fontsource/noto-sans-ethiopic/400.css";
import "@fontsource/noto-sans-ethiopic/600.css";
import "./storybook.css";

const preview: Preview = {
  globalTypes: {
    locale: {
      description: "Language",
      toolbar: { icon: "globe", items: [{ value: "en", title: "English" }, { value: "am", title: "አማርኛ" }] },
    },
  },
  initialGlobals: { locale: "en" },
  decorators: [
    (Story, context) => (
      <div lang={context.globals.locale as string} className="p-4">
        <Story />
      </div>
    ),
  ],
};

export default preview;
