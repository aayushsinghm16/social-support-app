import {
  getStorageItem,
  setStorageItem,
  removeStorageItem,
  clearStorageItems,
} from './storage';

/* ---------- helpers ---------- */
const TEST_KEY = 'test-key';

beforeEach(() => {
  localStorage.clear();
  jest.restoreAllMocks();
});

/* ==================== getStorageItem ==================== */

describe('getStorageItem', () => {
  it('returns null when the key does not exist', () => {
    expect(getStorageItem(TEST_KEY)).toBeNull();
  });

  it('returns a parsed string value', () => {
    localStorage.setItem(TEST_KEY, JSON.stringify('hello'));
    expect(getStorageItem<string>(TEST_KEY)).toBe('hello');
  });

  it('returns a parsed object value', () => {
    const data = { name: 'Alice', age: 30 };
    localStorage.setItem(TEST_KEY, JSON.stringify(data));
    expect(getStorageItem<typeof data>(TEST_KEY)).toEqual(data);
  });

  it('returns a parsed array value', () => {
    const arr = [1, 2, 3];
    localStorage.setItem(TEST_KEY, JSON.stringify(arr));
    expect(getStorageItem<number[]>(TEST_KEY)).toEqual(arr);
  });

  it('returns null when the stored value is invalid JSON', () => {
    localStorage.setItem(TEST_KEY, '{bad json');
    expect(getStorageItem(TEST_KEY)).toBeNull();
  });

  it('returns null when localStorage.getItem throws', () => {
    jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(getStorageItem(TEST_KEY)).toBeNull();
  });
});

/* ==================== setStorageItem ==================== */

describe('setStorageItem', () => {
  it('stores a string value and returns true', () => {
    const ok = setStorageItem(TEST_KEY, 'world');
    expect(ok).toBe(true);
    expect(localStorage.getItem(TEST_KEY)).toBe('"world"');
  });

  it('stores an object value and returns true', () => {
    const data = { x: 1 };
    const ok = setStorageItem(TEST_KEY, data);
    expect(ok).toBe(true);
    expect(JSON.parse(localStorage.getItem(TEST_KEY)!)).toEqual(data);
  });

  it('returns false when localStorage.setItem throws (quota exceeded)', () => {
    const original = localStorage.setItem.bind(localStorage);
    Object.defineProperty(localStorage, 'setItem', {
      value: () => {
        throw new DOMException('quota exceeded', 'QuotaExceededError');
      },
      writable: true,
      configurable: true,
    });
    const ok = setStorageItem(TEST_KEY, 'data');
    expect(ok).toBe(false);
    // restore
    Object.defineProperty(localStorage, 'setItem', {
      value: original,
      writable: true,
      configurable: true,
    });
  });
});

/* ==================== removeStorageItem ==================== */

describe('removeStorageItem', () => {
  it('removes an existing key', () => {
    localStorage.setItem(TEST_KEY, '"value"');
    removeStorageItem(TEST_KEY);
    expect(localStorage.getItem(TEST_KEY)).toBeNull();
  });

  it('does not throw when removing a non-existent key', () => {
    expect(() => removeStorageItem('nope')).not.toThrow();
  });

  it('does not throw when localStorage.removeItem throws', () => {
    jest.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(() => removeStorageItem(TEST_KEY)).not.toThrow();
  });
});

/* ==================== clearStorageItems ==================== */

describe('clearStorageItems', () => {
  it('removes only the specified keys', () => {
    localStorage.setItem('a', '"1"');
    localStorage.setItem('b', '"2"');
    localStorage.setItem('c', '"3"');

    clearStorageItems(['a', 'c']);

    expect(localStorage.getItem('a')).toBeNull();
    expect(localStorage.getItem('b')).toBe('"2"');
    expect(localStorage.getItem('c')).toBeNull();
  });

  it('handles an empty array gracefully', () => {
    localStorage.setItem('a', '"1"');
    clearStorageItems([]);
    expect(localStorage.getItem('a')).toBe('"1"');
  });
});
