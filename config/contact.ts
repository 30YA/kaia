type ContactConfig = {
  email?: string;
  phone?: string;
  hours?: string;
  address?: string;
  social?: readonly { label: string; href: string }[];
};

// Add confirmed channels only when the brand owner supplies them.
export const contactConfig: ContactConfig = {};
