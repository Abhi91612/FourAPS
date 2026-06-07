export type RootStackParamList = {
  Splash: undefined;
  Main: { screen?: keyof TabParamList } | undefined;
  InvoicePreview: { fromCart?: boolean; billId?: string };
  InvoiceDetail: { billId: string };
  Print: { bill: import('../types').Bill; isNew?: boolean; shareOnly?: boolean };
  ManageProducts: undefined;
};

export type TabParamList = {
  HomeTab: undefined;
  BillingTab: undefined;
  HistoryTab: undefined;
  BillTemplateTab: undefined;
  SettingsTab: undefined;
};
