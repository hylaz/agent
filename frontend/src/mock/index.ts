import { setupDepartmentMock } from './department';

let mockEnabled = false;

export async function enableMock() {
  if (mockEnabled) return;

  // Setup department mock
  setupDepartmentMock();

  mockEnabled = true;
  console.log('[Mock Service] Enabled successfully');
}

export function isMockEnabled() {
  return mockEnabled;
}