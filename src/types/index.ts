import { User } from './user.types';
import { Branch } from './branch.types';
import { Child } from './child.types';
import { Session } from './session.types';
import { MenuItem, CafeteriaOrder } from './cafeteria.types';
import { FinanceEntry } from './finance.types';

export interface AppData {
  users: User[];
  branches: Branch[];
  children: Child[];
  sessions: Session[];
  cafeteriaMenuItems: MenuItem[];
  cafeteriaOrders: CafeteriaOrder[];
  financeEntries: FinanceEntry[];
}
