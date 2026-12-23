import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FormField } from "./form-field";

describe("FormField", () => {
  it("FormField connects label, hint and error to the control", () => {
    render(
      <FormField label="Phone" hint="9 to 13 digits" error="Invalid format" required>
        {(props) => <input {...props} />}
      </FormField>,
    );
    const input = screen.getByRole("textbox", { name: /Phone/ });
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("9 to 13 digits Invalid format");
    expect(screen.getByText("Invalid format")).toBeInTheDocument();
  });

  it("without an error the control is not marked invalid", () => {
    render(<FormField label="Name">{(props) => <input {...props} />}</FormField>);
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveAttribute("aria-invalid", "false");
  });
});
