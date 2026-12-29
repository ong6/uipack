const Icon = ({ d }: { d: string }) => (
  <svg className="uipack-mobile-icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} />
  </svg>
);
export const BackIcon = () => <Icon d="M20 12H4m7-7-7 7 7 7" />;
export const CloseIcon = () => <Icon d="M6 6l12 12M18 6 6 18" />;
export const MinusIcon = () => <Icon d="M5 12h14" />;
export const PlusIcon = () => <Icon d="M5 12h14M12 5v14" />;
export const CheckIcon = () => (
  <svg className="uipack-mobile-icon uipack-check" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 12.5 10 17.5 19.5 7" pathLength={1} />
  </svg>
);
