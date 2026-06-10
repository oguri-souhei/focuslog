import { vi } from 'vitest';

export const pushMock = vi.fn();
export const replaceMock = vi.fn();
export const refreshMock = vi.fn();

export function resetNavigationMocks() {
  pushMock.mockClear();
  replaceMock.mockClear();
  refreshMock.mockClear();
}

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: pushMock,
    replace: replaceMock,
    refresh: refreshMock,
    back: vi.fn(),
    forward: vi.fn(),
    prefetch: vi.fn(),
  }),
  useSearchParams: () => new URLSearchParams(''),
  usePathname: () => '/',
}));
