export const ticketCategories = {
  order: { label: "سوال درباره سفارش", needsOrder: true },
  payment: { label: "مشکل در پرداخت", needsOrder: false },
  product: { label: "سوال درباره محصول", needsOrder: false },
  sizing: { label: "مشکل سایزبندی", needsOrder: false },
  returns: { label: "بازگشت و تعویض", needsOrder: true },
  account: { label: "مشکل حساب کاربری", needsOrder: false },
  other: { label: "سایر موارد", needsOrder: false },
} as const;

export const ticketStatuses = {
  open: "باز",
  awaitingSupport: "در انتظار پشتیبانی",
  awaitingCustomer: "در انتظار پاسخ تو",
  resolved: "حل‌شده",
  closed: "بسته‌شده",
} as const;

export type TicketCategory = keyof typeof ticketCategories;
export type TicketStatus = keyof typeof ticketStatuses;
export type TicketMessage = {
  id: string;
  ticketId: string;
  sender: "customer" | "support" | "system";
  content: string;
  createdAt: number;
  isMock: true;
};

export type Ticket = {
  id: string;
  ticketNumber: string;
  userId: string;
  category: TicketCategory;
  subject: string;
  status: TicketStatus;
  relatedOrderId?: string;
  createdAt: number;
  updatedAt: number;
  closedAt?: number;
  messages: readonly TicketMessage[];
  isMock: true;
};

export type TicketInput = Record<"category" | "orderId" | "subject" | "description", string>;
export type TicketErrors = Partial<Record<keyof TicketInput, string>>;

export const supportPath = "/account/support";
export const newTicketPath = `${supportPath}/new`;
export const ticketHref = (id: string) => `${supportPath}/${id}`;
export const memoryNotice = "متن درخواست و پیام‌ها فقط در حافظهٔ این نشست می‌مانند و با بارگذاری دوباره یا خروج از حساب پاک می‌شوند.";
