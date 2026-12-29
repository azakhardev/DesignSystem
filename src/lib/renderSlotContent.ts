import { cloneElement, isValidElement } from "react";

/**
 * Lets a component with `asChild` add its own content, such as an icon, around the label.
 * `Slot` accepts only one element, so the content has to go inside the child.
 */
export function renderSlotContent(
  asChild: boolean | undefined,
  children: React.ReactNode,
  render: (label: React.ReactNode) => React.ReactNode,
) {
  if (asChild && isValidElement<React.PropsWithChildren>(children)) {
    return cloneElement(children, undefined, render(children.props.children));
  }

  return render(children);
}
