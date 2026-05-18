import { AppData } from '../types';

export const INITIAL_DATA: AppData = {
  users: [
    {
      id: 'super_admin_1',
      name: 'Admin',
      email: 'kidsarea@gmail.com',
      password: 'kidsarea@2026',
      role: 'super_admin',
      branchId: null,
      isActive: true,
      createdAt: new Date().toISOString(),
    }
  ],
  branches: [],
  children: [],
  sessions: [],
  cafeteriaMenuItems: [],
  cafeteriaOrders: [],
  financeEntries: [],
  shiftConfigs: [],
  shifts: []
};
